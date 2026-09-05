import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular/ion-button';
import { IonCard } from '@ionic/angular/ion-card';
import { IonCardContent } from '@ionic/angular/ion-card-content';
import { IonChip } from '@ionic/angular/ion-chip';
import { IonContent } from '@ionic/angular/ion-content';
import { IonHeader } from '@ionic/angular/ion-header';
import { IonInput } from '@ionic/angular/ion-input';
import { IonItem } from '@ionic/angular/ion-item';
import { IonLabel } from '@ionic/angular/ion-label';
import { IonList } from '@ionic/angular/ion-list';
import { IonNote } from '@ionic/angular/ion-note';
import { IonSegment } from '@ionic/angular/ion-segment';
import { IonSegmentButton } from '@ionic/angular/ion-segment-button';
import { IonSelect } from '@ionic/angular/ion-select';
import { IonSelectOption } from '@ionic/angular/ion-select-option';
import { IonSpinner } from '@ionic/angular/ion-spinner';
import { IonTextarea } from '@ionic/angular/ion-textarea';
import { IonTitle } from '@ionic/angular/ion-title';
import { IonToolbar } from '@ionic/angular/ion-toolbar';
import { IIdAndOptionalDbo } from '@sneat/core';
import { SneatUserService } from '@sneat/auth-core';
import {
  ICalendariusSpaceDbo,
  ICreateScheduledResponsibilityRequest,
  IHappeningBrief,
  IResponsibilityOccurrence,
  IScheduledResponsibilitySpec,
} from '@sneat/extension-calendarius-contract';
import { CalendariusSpaceService } from '@sneat/extension-calendarius-ui';
import { ResponsibilityService } from '@sneat/extension-calendarius-ui/responsibility';
import {
  IContactusSpaceDbo,
  IContactWithBriefAndSpace,
} from '@sneat/extension-contactus-contract';
import { ContactusSpaceContextService } from '@sneat/extension-contactus';
import { ContactsSelectorService } from '@sneat/extension-contactus-ui';
import {
  IListInfo,
  IApplyListTemplateResult,
  IListTemplateHappeningLink,
  IListusHappeningExtension,
  IListusSpaceDbo,
  listusHappeningFields,
} from '@sneat/extension-listus-contract';
import {
  ApplyListTemplateButtonComponent,
  ListTemplateLinkEditorComponent,
} from '@sneat/extension-listus-ui';
import { ListusSpaceService } from '@sneat/extension-listus-runtime';
import { SpaceBaseComponent } from '@sneat/space-components';
import { zipMapBriefsWithIDs } from '@sneat/space-models';
import {
  activeHouseholdMembers,
  assignmentSummary,
  destinationListRoute,
  householdMemberTitle,
  localDateString,
  localMidnightInstant,
  nextLocalDateForWeekday,
  responsibilityOccurrenceIdentity,
  weekdayForLocalDate,
} from './chore-contracts';
import { EMPTY, catchError, map, switchMap } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

type ChoreBrief = IHappeningBrief & {
  readonly responsibility?: IScheduledResponsibilitySpec;
};

@Component({
  selector: 'colivius-chores-page',
  imports: [
    FormsModule,
    RouterLink,
    IonButton,
    IonCard,
    IonCardContent,
    IonChip,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonSegment,
    IonSegmentButton,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonTextarea,
    IonTitle,
    IonToolbar,
    ApplyListTemplateButtonComponent,
    ListTemplateLinkEditorComponent,
  ],
  providers: [CalendariusSpaceService, ContactsSelectorService],
  template: `
    <ion-header><ion-toolbar><ion-title>Chores</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <main class="chores">
        <section class="intro">
          <div>
            <p class="eyebrow">Fair responsibility, on repeat</p>
            <h1>Whose turn is it?</h1>
          </div>
          <ion-button size="small" [disabled]="saving()" (click)="showForm.set(!showForm())">
            {{ showForm() ? 'Close' : 'Add chore' }}
          </ion-button>
        </section>

        @if (!providerAvailable()) {
          <ion-card data-state="unavailable"><ion-card-content>
            <h2>Chores are temporarily unavailable</h2>
            <p>Please try again later.</p>
          </ion-card-content></ion-card>
        } @else {
          @if (showForm()) {
            <ion-card><ion-card-content>
              <h2>New repeating chore</h2>
              <ion-list>
                <ion-item><ion-input label="Chore" labelPlacement="stacked" placeholder="Bathroom cleaning" [disabled]="saving()" [(ngModel)]="title" /></ion-item>
                <ion-item><ion-textarea label="Notes (optional)" labelPlacement="stacked" autoGrow [disabled]="saving()" [(ngModel)]="description" /></ion-item>
                <ion-item>
                  <ion-select label="Repeats every" labelPlacement="stacked" [disabled]="saving()" [(ngModel)]="weekday" (ngModelChange)="onWeekdayChanged($event)">
                    @for (day of weekdays; track day.value) {
                      <ion-select-option [value]="day.value">{{ day.label }}</ion-select-option>
                    }
                  </ion-select>
                </ion-item>
                <ion-item><ion-input type="date" label="Starting" labelPlacement="stacked" [disabled]="saving()" [(ngModel)]="firstDate" (ngModelChange)="onFirstDateChanged($event)" /></ion-item>
                <ion-item><ion-input type="time" label="Due at" labelPlacement="stacked" [disabled]="saving()" [(ngModel)]="startTime" /></ion-item>
              </ion-list>
              <ion-segment [(ngModel)]="mode" [disabled]="saving()" (ionChange)="onModeChanged()" aria-label="Assignment">
                <ion-segment-button value="rotating"><ion-label>Rotate turns</ion-label></ion-segment-button>
                <ion-segment-button value="fixed"><ion-label>Same person</ion-label></ion-segment-button>
              </ion-segment>
              <div class="people">
                <ion-button fill="outline" size="small" [disabled]="saving()" (click)="chooseMembers()">
                  {{ roster().length ? 'Change housemates' : 'Choose housemates' }}
                </ion-button>
                @for (person of roster(); track person.id; let turn = $index) {
                  <ion-chip>
                    {{ mode === 'rotating' ? (turn + 1) + '. ' : '' }}{{ memberTitle(person) }}
                    @if (mode === 'rotating') {
                      <ion-button fill="clear" size="small" aria-label="Move {{ memberTitle(person) }} earlier" [disabled]="saving() || turn === 0" (click)="moveMember(turn, -1)">↑</ion-button>
                      <ion-button fill="clear" size="small" aria-label="Move {{ memberTitle(person) }} later" [disabled]="saving() || turn === roster().length - 1" (click)="moveMember(turn, 1)">↓</ion-button>
                    }
                  </ion-chip>
                }
              </div>
              @if (mode === 'rotating' && roster().length > 1) {
                <p class="turn-preview">Turns repeat in this order, starting with {{ memberTitle(roster()[0]) }}.</p>
              }
              <section class="regular-items">
                <h3>Regular items (optional)</h3>
                <ion-segment [(ngModel)]="listType" [disabled]="saving()" (ionChange)="onListTypeChanged()" aria-label="Regular item list type">
                  <ion-segment-button value="do"><ion-label>Checklist</ion-label></ion-segment-button>
                  <ion-segment-button value="buy"><ion-label>Supplies</ion-label></ion-segment-button>
                </ion-segment>
                @if (listusLoading()) {
                  <ion-note>Loading saved household lists…</ion-note>
                } @else if (listusError()) {
                  <ion-note color="danger" role="alert">Saved household lists are unavailable. You can still save this chore.</ion-note>
                } @else if (saving()) {
                  <ion-note>Saving regular-item choices…</ion-note>
                } @else {
                  <listus-list-template-link-editor
                    [lists]="householdLists()"
                    [listType]="listType"
                    [value]="listTemplateLink()"
                    (valueChange)="listTemplateLink.set($event)"
                    (createTemplate)="openLists()"
                  />
                }
              </section>
              @if (formError()) { <ion-note color="danger" role="alert">{{ formError() }}</ion-note> }
              <ion-button expand="block" [disabled]="!canSave() || saving()" (click)="save()">
                @if (saving()) { <ion-spinner name="crescent" /> } @else { Save chore }
              </ion-button>
            </ion-card-content></ion-card>
          }

          @if (loading()) {
            <ion-card data-state="loading"><ion-card-content><ion-spinner name="crescent" /> Loading chores…</ion-card-content></ion-card>
          } @else if (loadError()) {
            <ion-card data-state="error"><ion-card-content><ion-note color="danger">{{ loadError() }}</ion-note></ion-card-content></ion-card>
          } @else if (!chores().length) {
            <ion-card data-state="empty"><ion-card-content><h2>No chores yet</h2><p>Add a repeating responsibility and choose who takes each turn.</p></ion-card-content></ion-card>
          } @else {
            @for (chore of chores(); track chore.id) {
              <ion-card><ion-card-content>
                <h2>{{ chore.brief.title }}</h2>
                <p>{{ assignmentSummary(chore.brief.responsibility) }}</p>
                @if (occurrenceErrors()[chore.id]) {
                  <ion-note color="danger" role="alert">This chore's next turn could not be loaded.</ion-note>
                } @else if (occurrenceLoading()[chore.id]) {
                  <p><ion-spinner name="crescent" /> Loading next turn…</p>
                } @else if (occurrences()[chore.id]; as occurrence) {
                  <p><strong>{{ occurrence.ref.date }}</strong> · {{ contactTitle(occurrence.assignedContactID) }}</p>
                  @if (occurrence.needsReassignment) {
                    <ion-note color="warning">This turn needs reassignment because its housemate has left.</ion-note>
                  } @else {
                  <ion-button size="small" [disabled]="!!occurrence.completion || completing() === occurrenceIdentity(occurrence)" (click)="complete(occurrence)">
                    {{ occurrence.completion ? 'Completed' : 'Mark done' }}
                  </ion-button>
                  @if (completionErrors()[occurrenceIdentity(occurrence)]; as error) {
                    <ion-note color="danger" role="alert">{{ error }} Retry Mark done to safely try again.</ion-note>
                  }
                  }
                } @else {
                  <ion-note>No upcoming turn in the next 35 days.</ion-note>
                }
                @if (recentCompletions()[chore.id]?.length) {
                  <details class="history">
                    <summary>Recent completions</summary>
                    <ul>
                      @for (item of recentCompletions()[chore.id]; track item.ref.date + item.ref.slotID) {
                        <li>{{ item.ref.date }} · completed by {{ completionActor(item) }}</li>
                      }
                    </ul>
                  </details>
                }
                @if (listTemplateLinkFor(chore.brief); as link) {
                  <div class="regular-items-action">
                    <listus-apply-list-template-button
                      [spaceID]="$spaceID()!"
                      [link]="link"
                      label="Add regular items"
                      (applied)="onTemplateApplied(chore.id, $event)"
                    />
                    @if (templateApplied()?.choreID === chore.id) {
                      <ion-note color="success" role="status">The household list is up to date.</ion-note>
                      <ion-button size="small" fill="clear" [routerLink]="destinationListUrl(templateApplied()!.result)">Open list</ion-button>
                    }
                  </div>
                }
              </ion-card-content></ion-card>
            }
          }
        }
      </main>
    </ion-content>
  `,
  styles: `
    .chores { max-width: 48rem; margin: 0 auto; }
    .intro { display: flex; align-items: start; justify-content: space-between; gap: 1rem; }
    .eyebrow { color: var(--ion-color-primary); font-weight: 700; margin-bottom: .2rem; }
    h1, h2 { margin-top: 0; }
    .people { margin: 1rem 0 .4rem; }
    .turn-preview { color: var(--ion-color-medium-shade); font-size: .9rem; }
    .regular-items { margin-top: 1rem; }
    .regular-items h3 { font-size: 1rem; margin-bottom: .25rem; }
    .regular-items-action { display: flex; align-items: center; flex-wrap: wrap; gap: .5rem; margin-top: .75rem; }
    .history { margin-top: .75rem; }
    .history summary { cursor: pointer; font-weight: 600; }
    ion-spinner { margin-right: .5rem; }
  `,
})
export class ChoresPageComponent extends SpaceBaseComponent {
  private readonly responsibilityService = inject(ResponsibilityService);
  private readonly calendariusSpaceService = inject(CalendariusSpaceService);
  private readonly listusSpaceService = inject(ListusSpaceService);
  private readonly selector = inject(ContactsSelectorService);
  private readonly currentUserService = inject(SneatUserService);
  private readonly contactusSpace = signal<IIdAndOptionalDbo<IContactusSpaceDbo> | undefined>(undefined);
  private readonly calendariusSpace = signal<IIdAndOptionalDbo<ICalendariusSpaceDbo> | undefined>(undefined);
  private readonly listusSpace = signal<IIdAndOptionalDbo<IListusSpaceDbo> | undefined>(undefined);

  protected readonly showForm = signal(false);
  protected readonly loading = signal(true);
  protected readonly loadError = signal('');
  protected readonly formError = signal('');
  protected readonly listusLoading = signal(true);
  protected readonly listusError = signal('');
  protected readonly saving = signal(false);
  protected readonly completing = signal('');
  protected readonly roster = signal<readonly IContactWithBriefAndSpace[]>([]);
  protected readonly occurrences = signal<Record<string, IResponsibilityOccurrence | undefined>>({});
  protected readonly occurrenceLoading = signal<Record<string, boolean>>({});
  protected readonly occurrenceErrors = signal<Record<string, boolean>>({});
  protected readonly completionErrors = signal<Record<string, string>>({});
  protected readonly recentCompletions = signal<Record<string, readonly IResponsibilityOccurrence[]>>({});
  protected readonly listTemplateLink = signal<IListTemplateHappeningLink | undefined>(undefined);
  protected readonly templateApplied = signal<{ choreID: string; result: IApplyListTemplateResult } | undefined>(undefined);
  protected title = '';
  protected description = '';
  protected weekday: IScheduledResponsibilitySpec['weekday'] = weekdayForLocalDate(localDateString(new Date()));
  protected firstDate = localDateString(new Date());
  protected startTime = '10:00';
  protected mode: 'fixed' | 'rotating' = 'rotating';
  protected listType: 'buy' | 'do' = 'do';
  private saveRequestID = '';
  private pendingCreateRequest?: ICreateScheduledResponsibilityRequest;
  private occurrenceLoadToken = 0;
  private readonly completionRequestIDs: Record<string, string> = {};
  private pendingRosterIDs: readonly string[] = [];
  protected readonly weekdays = [
    { value: 'mo', label: 'Monday' }, { value: 'tu', label: 'Tuesday' },
    { value: 'we', label: 'Wednesday' }, { value: 'th', label: 'Thursday' },
    { value: 'fr', label: 'Friday' }, { value: 'sa', label: 'Saturday' },
    { value: 'su', label: 'Sunday' },
  ] as const;
  protected readonly providerAvailable = signal(
    typeof this.responsibilityService.createScheduledResponsibility === 'function',
  );
  protected readonly members = computed(() => {
    const contacts = this.contactusSpace()?.dbo?.contacts;
    return contacts ? zipMapBriefsWithIDs(contacts) : [];
  });
  protected readonly chores = computed(() =>
    Object.entries(this.calendariusSpace()?.dbo?.recurringHappenings ?? {})
      .filter((entry): entry is [string, ChoreBrief] => !!(entry[1] as ChoreBrief).responsibility)
      .map(([id, brief]) => ({ id, brief })),
  );
  protected readonly householdLists = computed<readonly IListInfo[]>(() =>
    (this.listusSpace()?.dbo?.listGroups ?? [])
      .flatMap((group) => group.lists ?? [])
      .filter((list) => !!list.id),
  );

  constructor() {
    super();
    const contactContext = new ContactusSpaceContextService(
      this.destroyed$, this.spaceIDChanged$, this.spaceDboChanged$,
    );
    contactContext.contactusSpaceContext$
      .pipe(takeUntil(this.destroyed$))
      .subscribe((value) => {
        this.contactusSpace.set(value);
        this.restoreDraftRoster();
      });
    this.spaceIDChanged$.pipe(
      switchMap((spaceID) => {
        this.listusSpace.set(undefined);
        this.listusError.set('');
        if (!spaceID) {
          this.listusLoading.set(false);
          return EMPTY;
        }
        this.listusLoading.set(true);
        return this.listusSpaceService.watchSpaceModuleRecord(spaceID).pipe(
          catchError(() => {
            this.listusLoading.set(false);
            this.listusError.set('Saved household lists could not be loaded.');
            return EMPTY;
          }),
        );
      }),
      takeUntil(this.destroyed$),
    ).subscribe({
      next: (value) => {
        this.listusSpace.set(value);
        this.listusLoading.set(false);
      },
    });
    this.spaceIDChanged$.pipe(
      switchMap((spaceID) => {
        this.occurrenceLoadToken++;
        this.calendariusSpace.set(undefined);
        this.occurrences.set({});
        this.recentCompletions.set({});
        this.occurrenceErrors.set({});
        if (!spaceID || !this.providerAvailable()) {
          this.loading.set(false);
          return EMPTY;
        }
        this.restoreFormDraft(spaceID);
        this.loading.set(true);
        this.loadError.set('');
        return this.calendariusSpaceService.watchSpaceModuleRecord(spaceID).pipe(
          map((value) => ({ spaceID, value })),
        );
      }),
      takeUntil(this.destroyed$),
    ).subscribe({
        next: (value) => {
          this.calendariusSpace.set(value.value);
          this.loading.set(false);
          this.loadOccurrences(value.spaceID);
        },
        error: (error: unknown) => {
          this.loading.set(false);
          this.loadError.set(error instanceof Error ? error.message : 'Chores could not be loaded.');
        },
    });
  }

  protected async chooseMembers(): Promise<void> {
    if (this.saving()) return;
    const space = this.$space();
    if (!space) return;
    const activeMembers = activeHouseholdMembers(this.members(), this.$space()?.dbo?.userIDs ?? []);
    const activeMemberIDs = new Set(activeMembers.map((contact) => contact.id));
    const selected = await this.selector.selectMultipleContacts({
      selectedItems: this.roster(),
      max: this.mode === 'fixed' ? 1 : undefined,
      componentProps: {
        space,
        contactRoleID: 'member',
        contactType: 'person',
        allowCreate: false,
        excludeContactIDs: this.members()
          .filter((contact) => !activeMemberIDs.has(contact.id))
          .map((contact) => contact.id),
        okButtonLabel: 'Use this order',
      },
    });
    if (selected) this.roster.set(selected);
  }

  protected save(): void {
    const spaceID = this.$spaceID();
    if (!spaceID || !this.canSave() || this.saving()) return;
    const link = this.listTemplateLink();
    const requestWithoutID = {
      spaceID,
      ...(link?.sourceListID && link.destinationListID
        ? { happeningFields: listusHappeningFields(link) }
        : {}),
      spec: {
        title: this.title.trim(),
        description: this.description.trim() || undefined,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        firstDate: this.firstDate,
        weekday: this.weekday,
        startTime: this.startTime,
        assignment: {
          mode: this.mode,
          rosterContactIDs: this.roster().map((contact) => contact.id),
        },
      },
    };
    const previousPayload = this.pendingCreateRequest
      ? JSON.stringify({ ...this.pendingCreateRequest, requestID: undefined })
      : '';
    const currentPayload = JSON.stringify(requestWithoutID);
    if (!this.pendingCreateRequest || previousPayload !== currentPayload) {
      this.saveRequestID = crypto.randomUUID();
      this.pendingCreateRequest = { ...requestWithoutID, requestID: this.saveRequestID };
    }
    this.saving.set(true);
    this.formError.set('');
    this.responsibilityService.createScheduledResponsibility(this.pendingCreateRequest).subscribe({
      next: () => {
        this.saving.set(false);
        this.showForm.set(false);
        this.title = '';
        this.description = '';
        this.roster.set([]);
        this.listTemplateLink.set(undefined);
        this.saveRequestID = '';
        this.pendingCreateRequest = undefined;
        sessionStorage.removeItem(this.draftKey(spaceID));
      },
      error: (error: unknown) => {
        this.saving.set(false);
        const message = error instanceof Error ? error.message : 'The chore could not be saved.';
        this.formError.set(`${message} Retry unchanged, or edit the form to start a new attempt.`);
      },
    });
  }

  private loadOccurrences(spaceID: string): void {
    const loadToken = ++this.occurrenceLoadToken;
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - 35);
    const from = localMidnightInstant(fromDate);
    const until = new Date();
    until.setDate(until.getDate() + 35);
    const to = localMidnightInstant(until);
    for (const chore of this.chores()) {
      this.occurrenceLoading.update((current) => ({ ...current, [chore.id]: true }));
      this.occurrenceErrors.update((current) => ({ ...current, [chore.id]: false }));
      this.responsibilityService.listResponsibilityOccurrences(spaceID, chore.id, from, to)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
        next: (items) => {
          if (loadToken !== this.occurrenceLoadToken || this.$spaceID() !== spaceID) return;
          this.occurrenceLoading.update((current) => ({ ...current, [chore.id]: false }));
          this.occurrences.update((current) => ({
            ...current,
            [chore.id]: items.find((item) => !item.completion) ?? items[0],
          }));
          this.recentCompletions.update((current) => ({
            ...current,
            [chore.id]: items.filter((item) => !!item.completion).slice(-3).reverse(),
          }));
        },
        error: () => {
          if (loadToken !== this.occurrenceLoadToken || this.$spaceID() !== spaceID) return;
          this.occurrenceLoading.update((current) => ({ ...current, [chore.id]: false }));
          this.occurrenceErrors.update((current) => ({ ...current, [chore.id]: true }));
        },
      });
    }
  }

  protected complete(occurrence: IResponsibilityOccurrence): void {
    const spaceID = this.$spaceID();
    if (!spaceID) return;
    const key = responsibilityOccurrenceIdentity(spaceID, occurrence.ref);
    if (this.completing()) return;
    this.completionRequestIDs[key] ||= crypto.randomUUID();
    this.completionErrors.update((current) => ({ ...current, [key]: '' }));
    this.completing.set(key);
    this.responsibilityService.completeResponsibilityOccurrence({
      spaceID, requestID: this.completionRequestIDs[key], ref: occurrence.ref,
    }).pipe(takeUntil(this.destroyed$)).subscribe({
      next: () => {
        this.completing.set('');
        delete this.completionRequestIDs[key];
        this.completionErrors.update((current) => ({ ...current, [key]: '' }));
        this.loadOccurrences(spaceID);
      },
      error: (error: unknown) => {
        this.completing.set('');
        this.completionErrors.update((current) => ({
          ...current,
          [key]: error instanceof Error ? error.message : 'Completion could not be saved.',
        }));
      },
    });
  }

  protected occurrenceIdentity(occurrence: IResponsibilityOccurrence): string {
    return responsibilityOccurrenceIdentity(this.$spaceID() ?? '', occurrence.ref);
  }

  protected onModeChanged(): void {
    if (this.mode === 'fixed' && this.roster().length > 1) {
      this.roster.set(this.roster().slice(0, 1));
    }
  }

  protected onWeekdayChanged(weekday: IScheduledResponsibilitySpec['weekday']): void {
    this.firstDate = nextLocalDateForWeekday(this.firstDate, weekday);
  }

  protected onFirstDateChanged(firstDate: string): void {
    if (firstDate) this.weekday = weekdayForLocalDate(firstDate);
  }

  protected onListTypeChanged(): void {
    if (this.saving()) return;
    this.listTemplateLink.set(undefined);
  }

  protected canSave(): boolean {
    return !!this.title.trim() && !!this.firstDate && !!this.startTime &&
      this.roster().length > 0 &&
      (this.mode === 'rotating' || this.roster().length === 1);
  }

  protected moveMember(index: number, offset: -1 | 1): void {
    if (this.saving()) return;
    const target = index + offset;
    const roster = [...this.roster()];
    if (target < 0 || target >= roster.length) return;
    [roster[index], roster[target]] = [roster[target], roster[index]];
    this.roster.set(roster);
  }

  protected contactTitle(contactID?: string): string {
    if (!contactID) return 'Needs reassignment';
    return this.memberTitle(this.members().find((contact) => contact.id === contactID));
  }

  protected memberTitle(contact?: IContactWithBriefAndSpace): string {
    return householdMemberTitle(contact, this.currentUserService.currentUserID);
  }

  protected assignmentSummary(spec?: IScheduledResponsibilitySpec): string {
    if (!spec) return '';
    return assignmentSummary(spec, (id) => this.contactTitle(id));
  }

  protected listTemplateLinkFor(brief: IHappeningBrief): IListTemplateHappeningLink | undefined {
    return (brief.ext?.['listus'] as IListusHappeningExtension | undefined)?.listTemplate;
  }

  protected openLists(): void {
    if (this.saving()) return;
    this.saveFormDraft();
    void this.navigateForwardToSpacePage('lists');
  }

  protected onTemplateApplied(choreID: string, result: IApplyListTemplateResult): void {
    this.templateApplied.set({ choreID, result });
  }

  protected destinationListUrl(result: IApplyListTemplateResult): string | undefined {
    return this.spacePageUrl(destinationListRoute(result));
  }

  protected completionActor(item: IResponsibilityOccurrence): string {
    const userID = item.completion?.completedBy;
    if (!userID) return this.contactTitle(item.assignedContactID);
    return householdMemberTitle(
      this.members().find((contact) => contact.brief.userID === userID),
      this.currentUserService.currentUserID,
    );
  }

  private draftKey(spaceID: string): string {
    return `colivius:chore-draft:${spaceID}`;
  }

  private saveFormDraft(): void {
    const spaceID = this.$spaceID();
    if (!spaceID) return;
    sessionStorage.setItem(this.draftKey(spaceID), JSON.stringify({
      title: this.title,
      description: this.description,
      weekday: this.weekday,
      firstDate: this.firstDate,
      startTime: this.startTime,
      mode: this.mode,
      listType: this.listType,
      listTemplateLink: this.listTemplateLink(),
      rosterContactIDs: this.roster().map((contact) => contact.id),
    }));
  }

  private restoreFormDraft(spaceID: string): void {
    const value = sessionStorage.getItem(this.draftKey(spaceID));
    if (!value) return;
    try {
      const draft = JSON.parse(value) as {
        title?: string; description?: string; weekday?: IScheduledResponsibilitySpec['weekday'];
        firstDate?: string; startTime?: string; mode?: 'fixed' | 'rotating'; listType?: 'buy' | 'do';
        listTemplateLink?: IListTemplateHappeningLink; rosterContactIDs?: string[];
      };
      this.title = draft.title ?? this.title;
      this.description = draft.description ?? this.description;
      this.weekday = draft.weekday ?? this.weekday;
      this.firstDate = draft.firstDate ?? this.firstDate;
      this.startTime = draft.startTime ?? this.startTime;
      this.mode = draft.mode ?? this.mode;
      this.listType = draft.listType ?? this.listType;
      this.listTemplateLink.set(draft.listTemplateLink);
      this.pendingRosterIDs = draft.rosterContactIDs ?? [];
      this.showForm.set(true);
      this.restoreDraftRoster();
    } catch {
      sessionStorage.removeItem(this.draftKey(spaceID));
    }
  }

  private restoreDraftRoster(): void {
    if (!this.pendingRosterIDs.length) return;
    const contacts = this.members();
    const roster = this.pendingRosterIDs
      .map((id) => contacts.find((contact) => contact.id === id))
      .filter((contact): contact is IContactWithBriefAndSpace => !!contact);
    if (roster.length === this.pendingRosterIDs.length) {
      this.roster.set(roster);
      this.pendingRosterIDs = [];
    }
  }
}
