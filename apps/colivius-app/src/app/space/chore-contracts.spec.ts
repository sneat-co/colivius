import type { IScheduledResponsibilitySpec } from '@sneat/extension-calendarius-contract';
import {
  activeHouseholdMembers,
  assignmentSummary,
} from './chore-contracts';

describe('Colivius chore policy', () => {
  it('offers only active user-backed household members', () => {
    const contacts = [
      { id: 'alice', brief: { title: 'Alice', type: 'person', userID: 'u1', roles: ['member'] } },
      { id: 'invited', brief: { title: 'Invited', type: 'person', roles: ['member'] } },
      { id: 'cleaner', brief: { title: 'Cleaner', type: 'person', userID: 'u2', roles: ['service'] } },
      { id: 'supplier', brief: { title: 'Supplier', type: 'company', userID: 'u3', roles: ['member'] } },
    ] as const;
    expect(activeHouseholdMembers(contacts, ['u1', 'u2', 'u3']).map(({ id }) => id)).toEqual(['alice']);
  });

  it('preserves the selected order in the rotating turn preview', () => {
    const spec: IScheduledResponsibilitySpec = {
      title: 'Bathroom',
      timeZone: 'Europe/Dublin',
      firstDate: '2026-09-05',
      weekday: 'sa',
      startTime: '10:00',
      assignment: { mode: 'rotating', rosterContactIDs: ['alice', 'bob', 'charlie'] },
    };
    expect(assignmentSummary(spec, (id) => id[0].toUpperCase() + id.slice(1)))
      .toBe('Rotates: Alice → Bob → Charlie → …');
  });
});
