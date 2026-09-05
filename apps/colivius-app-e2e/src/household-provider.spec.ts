import { randomUUID } from 'node:crypto';
import { test, expect, request, APIRequestContext } from '@playwright/test';

const api = new URL(
  process.env['COLIVIUS_TEST_API'] || 'https://localhost:4311',
);
if (
  api.protocol !== 'https:' ||
  !['localhost', '127.0.0.1', '[::1]'].includes(api.hostname)
) {
  throw new Error(
    'The provider journey requires a local HTTPS API, never a deployed API.',
  );
}

// This checks provider integration, not the browser UI or recurring Bills.
// Every product write uses the public API; Firestore is read with member tokens.
test('household invitations, rotating chores and reusable lists survive retries and leaving', async () => {
  const clients: APIRequestContext[] = [];
  const publicClient = await request.newContext();
  clients.push(publicClient);
  const run = randomUUID();
  const firestore =
    'http://127.0.0.1:8080/v1/projects/demo-local-sneat-app/databases/(default)/documents/';

  async function user(name: string) {
    const email = `colivius-${name.toLowerCase()}-${run}@example.test`;
    const signup = await publicClient.post(
      'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=local-test',
      { data: { email, password: randomUUID(), returnSecureToken: true } },
    );
    expect(signup.status()).toBe(200);
    const auth = await signup.json();
    const client = await request.newContext({
      baseURL: api.origin,
      extraHTTPHeaders: {
        Authorization: `Bearer ${auth.idToken}`,
        Origin: 'http://localhost:4200',
      },
    });
    clients.push(client);
    const initialized = await client.post('/v0/users/init_user_record', {
      data: {
        authProvider: 'password',
        email,
        names: { firstName: name, lastName: 'Test' },
        ianaTimezone: 'Europe/Dublin',
      },
    });
    expect(initialized.status()).toBe(200);
    return { client, uid: auth.localId as string };
  }

  try {
    const alice = await user('Alice');
    const bob = await user('Bob');
    const outsider = await user('Outsider');
    const createRequest = {
      type: 'group',
      groupKind: 'housemates',
      title: `Provider journey ${run}`,
      requestID: randomUUID(),
    };
    const created = await alice.client.post('/v0/spaces/create_space', {
      data: createRequest,
    });
    expect(created.status()).toBe(201);
    const { space } = await created.json();
    expect(space.dbo).toMatchObject({ type: 'group', groupKind: 'housemates' });
    const replayCreate = await alice.client.post('/v0/spaces/create_space', {
      data: createRequest,
    });
    expect(replayCreate.status()).toBe(201);
    expect((await replayCreate.json()).space.id).toBe(space.id);

    const memberResponse = await alice.client.post(
      '/v0/contactus/create_member',
      {
        data: {
          spaceID: space.id,
          type: 'person',
          status: 'active',
          gender: 'unknown',
          ageGroup: 'adult',
          title: 'Bob Test',
          names: { firstName: 'Bob', lastName: 'Test' },
        },
      },
    );
    expect(memberResponse.status()).toBe(201);
    const member = await memberResponse.json();
    const invitation = await alice.client.get(
      '/v0/invites/invite_link_for_member',
      { params: { space: space.id, member: member.id } },
    );
    expect(invitation.status()).toBe(200);
    const { invite } = await invitation.json();
    const accepted = await bob.client.post(
      '/v0/invites/accept_personal_invite',
      {
        data: {
          spaceID: space.id,
          inviteID: invite.id,
          pin: invite.pin,
          operation: 'accept',
        },
      },
    );
    expect(accepted.status()).toBe(200);
    const contactsResponse = await alice.client.get(
      `${firestore}spaces/${space.id}/ext/contactus`,
    );
    expect(contactsResponse.status()).toBe(200);
    const contacts = (await contactsResponse.json()).fields.contacts.mapValue
      .fields;
    const aliceContact = Object.keys(contacts).find(
      (id) => contacts[id].mapValue.fields.userID?.stringValue === alice.uid,
    );
    expect(aliceContact).toBeTruthy();

    // Weekly dates remain Calendarius-owned. Use a future Wednesday and RFC3339 bounds.
    const first = new Date();
    first.setUTCHours(0, 0, 0, 0);
    first.setUTCDate(
      first.getUTCDate() + ((3 - first.getUTCDay() + 7) % 7 || 7),
    );
    const until = new Date(first);
    until.setUTCDate(until.getUTCDate() + 15);
    const happeningIDs: string[] = [];

    for (const { listType, titles, destination } of [
      {
        listType: 'buy',
        titles: ['Milk', 'Bread'],
        destination: 'buy!groceries',
      },
      {
        listType: 'do',
        titles: ['Kitchen sink', 'Toilet'],
        destination: 'do!tasks',
      },
    ]) {
      await test.step(`${listType}: restore regular items without changing unrelated items`, async () => {
        const templateResponse = await alice.client.post(
          '/v0/listus/create_list',
          {
            data: {
              spaceID: space.id,
              type: listType,
              title: `Regular ${listType}`,
            },
          },
        );
        expect(templateResponse.status()).toBe(201);
        const template = await templateResponse.json();
        const itemsResponse = await alice.client.post(
          '/v0/listus/list_items_create',
          {
            data: {
              spaceID: space.id,
              listID: template.id,
              items: titles.map((title) => ({ title })),
            },
          },
        );
        expect(itemsResponse.status()).toBe(201);
        const choreResponse = await alice.client.post(
          '/v0/responsibilities/create',
          {
            data: {
              spaceID: space.id,
              requestID: randomUUID(),
              spec: {
                title: `Wednesday ${listType}`,
                timeZone: 'Europe/Dublin',
                firstDate: first.toISOString().slice(0, 10),
                weekday: 'we',
                startTime: '18:00',
                assignment: {
                  mode: 'rotating',
                  rosterContactIDs: [aliceContact, member.id],
                },
              },
              happeningFields: {
                ext: {
                  listus: {
                    listTemplate: {
                      sourceListID: template.id,
                      destinationListID: destination,
                    },
                  },
                },
                related: {
                  listus: { lists: { [template.id]: {}, [destination]: {} } },
                },
              },
            },
          },
        );
        expect(choreResponse.status()).toBe(201);
        const chore = (await choreResponse.json()).responsibility;
        happeningIDs.push(chore.id);
        const linked = await bob.client.get(
          `${firestore}spaces/${space.id}/ext/calendarius/happenings/${chore.id}`,
        );
        expect(linked.status()).toBe(200);
        const linkedFields = (await linked.json()).fields;
        const listLink =
          linkedFields.ext.mapValue.fields.listus.mapValue.fields.listTemplate
            .mapValue.fields;
        expect(listLink.sourceListID.stringValue).toBe(template.id);
        expect(listLink.destinationListID.stringValue).toBe(destination);
        expect(
          Object.keys(
            linkedFields.related.mapValue.fields.listus.mapValue.fields.lists
              .mapValue.fields,
          ).sort(),
        ).toEqual([template.id, destination].sort());
        const params = {
          spaceID: space.id,
          happeningID: chore.id,
          from: first.toISOString(),
          to: until.toISOString(),
        };
        const occurrenceResponse = await alice.client.get(
          '/v0/responsibilities/occurrences',
          { params },
        );
        expect(occurrenceResponse.status()).toBe(200);
        const occurrences = await occurrenceResponse.json();
        expect(
          occurrences
            .slice(0, 2)
            .map(
              (item: { assignedContactID: string }) => item.assignedContactID,
            ),
        ).toEqual([aliceContact, member.id]);
        const calendarResponse = await bob.client.get(
          `${firestore}spaces/${space.id}/ext/calendarius`,
        );
        expect(calendarResponse.status()).toBe(200);
        expect(
          (await calendarResponse.json()).fields.recurringHappenings.mapValue
            .fields,
        ).toHaveProperty(chore.id);

        const apply = {
          spaceID: space.id,
          sourceListID: template.id,
          destinationListID: destination,
          requestID: randomUUID(),
        };
        const appliedResponse = await alice.client.post(
          '/v0/listus/list_templates_apply',
          { data: apply },
        );
        expect(appliedResponse.status()).toBe(200);
        const applied = await appliedResponse.json();
        expect(applied.added).toHaveLength(2);
        const outsiderApply = await outsider.client.post(
          '/v0/listus/list_templates_apply',
          { data: { ...apply, requestID: randomUUID() } },
        );
        expect(outsiderApply.status()).toBe(401);
        const checked = await bob.client.post(
          '/v0/listus/list_items_set_is_done',
          {
            data: {
              spaceID: space.id,
              listID: destination,
              itemIDs: [applied.added[0].id],
              isDone: true,
            },
          },
        );
        expect(checked.status()).toBe(204);
        const extra = await bob.client.post('/v0/listus/list_items_create', {
          data: {
            spaceID: space.id,
            listID: destination,
            items: [{ title: 'Housemate extra' }],
          },
        });
        expect(extra.status()).toBe(201);
        const replay = await alice.client.post(
          '/v0/listus/list_templates_apply',
          { data: apply },
        );
        expect(replay.status()).toBe(200);
        expect((await replay.json()).disposition).toBe('reused');
        const afterReplay = await bob.client.get(
          `${firestore}spaces/${space.id}/ext/listus/lists/${destination}`,
        );
        expect(afterReplay.status()).toBe(200);
        const replayItems = (await afterReplay.json()).fields.items.arrayValue
          .values;
        const checkedItem = replayItems.find(
          (item: { mapValue: { fields: { id: { stringValue: string } } } }) =>
            item.mapValue.fields.id.stringValue === applied.added[0].id,
        );
        expect(checkedItem.mapValue.fields.status.stringValue).toBe('done');
        const fresh = await alice.client.post(
          '/v0/listus/list_templates_apply',
          { data: { ...apply, requestID: randomUUID() } },
        );
        expect(fresh.status()).toBe(200);
        const restored = await fresh.json();
        expect(restored.restored).toHaveLength(1);
        const listResponse = await bob.client.get(
          `${firestore}spaces/${space.id}/ext/listus/lists/${destination}`,
        );
        expect(listResponse.status()).toBe(200);
        const values = (await listResponse.json()).fields.items.arrayValue
          .values;
        expect(
          values
            .map(
              (item: {
                mapValue: { fields: { title: { stringValue: string } } };
              }) => item.mapValue.fields.title.stringValue,
            )
            .sort(),
        ).toEqual([...titles, 'Housemate extra'].sort());

        const completionRequest = {
          spaceID: space.id,
          requestID: randomUUID(),
          ref: occurrences[0].ref,
        };
        const completed = await bob.client.post(
          '/v0/responsibilities/complete',
          { data: completionRequest },
        );
        expect(completed.status()).toBe(200);
        const completion = (await completed.json()).completion;
        expect(completion.completedBy).toBe(bob.uid);
        const replayCompletion = await bob.client.post(
          '/v0/responsibilities/complete',
          { data: completionRequest },
        );
        expect(replayCompletion.status()).toBe(200);
        expect(await replayCompletion.json()).toMatchObject({
          disposition: 'reused',
          completion,
        });
        const history = await alice.client.get(
          '/v0/responsibilities/occurrences',
          { params },
        );
        expect(history.status()).toBe(200);
        expect((await history.json())[0].completion.completedBy).toBe(bob.uid);
        const refused = await outsider.client.post(
          '/v0/responsibilities/complete',
          { data: { ...completionRequest, requestID: randomUUID() } },
        );
        expect(refused.status()).toBe(403);
      });
    }

    const left = await bob.client.post('/v0/contactus/remove_space_member', {
      data: { spaceID: space.id, contactID: member.id },
    });
    expect(left.status()).toBe(200);
    const retainedCalendar = await alice.client.get(
      `${firestore}spaces/${space.id}/ext/calendarius`,
    );
    expect(retainedCalendar.status()).toBe(200);
    const oldHomeRead = await bob.client.get(
      `${firestore}spaces/${space.id}/ext/calendarius`,
    );
    expect(oldHomeRead.status()).toBe(403);
    for (const happeningID of happeningIDs) {
      const remaining = await alice.client.get(
        '/v0/responsibilities/occurrences',
        {
          params: {
            spaceID: space.id,
            happeningID,
            from: first.toISOString(),
            to: until.toISOString(),
          },
        },
      );
      expect(remaining.status()).toBe(200);
      const next = (await remaining.json())[1];
      expect(next).toMatchObject({
        assignedContactID: member.id,
        needsReassignment: true,
      });
      const formerMemberComplete = await bob.client.post(
        '/v0/responsibilities/complete',
        { data: { spaceID: space.id, requestID: randomUUID(), ref: next.ref } },
      );
      expect(formerMemberComplete.status()).toBe(403);
      const needsReassignment = await alice.client.post(
        '/v0/responsibilities/complete',
        { data: { spaceID: space.id, requestID: randomUUID(), ref: next.ref } },
      );
      expect(needsReassignment.status()).toBe(400);
    }
    const nextHome = await bob.client.post('/v0/spaces/create_space', {
      data: {
        ...createRequest,
        requestID: randomUUID(),
        title: `Bob next home ${run}`,
      },
    });
    expect(nextHome.status()).toBe(201);
  } finally {
    await Promise.all(clients.map((client) => client.dispose()));
  }
});
