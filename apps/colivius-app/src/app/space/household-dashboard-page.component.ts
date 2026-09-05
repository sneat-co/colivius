import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonCard } from '@ionic/angular/ion-card';
import { IonCardContent } from '@ionic/angular/ion-card-content';
import { IonContent } from '@ionic/angular/ion-content';
import { IonHeader } from '@ionic/angular/ion-header';
import { IonNote } from '@ionic/angular/ion-note';
import { IonTitle } from '@ionic/angular/ion-title';
import { IonToolbar } from '@ionic/angular/ion-toolbar';
import { IonButton } from '@ionic/angular/ion-button';
import { IonSpinner } from '@ionic/angular/ion-spinner';
import { IIdAndOptionalDbo } from '@sneat/core';
import { SneatUserService } from '@sneat/auth-core';
import { ICalendariusSpaceDbo, IResponsibilityOccurrence, IScheduledResponsibilitySpec } from '@sneat/extension-calendarius-contract';
import { CalendariusSpaceService } from '@sneat/extension-calendarius-ui';
import { ResponsibilityService } from '@sneat/extension-calendarius-ui/responsibility';
import { SpaceBaseComponent } from '@sneat/space-components';
import { ContactusSpaceContextService } from '@sneat/extension-contactus';
import { IContactusSpaceDbo } from '@sneat/extension-contactus-contract';
import { zipMapBriefsWithIDs } from '@sneat/space-models';
import { householdMemberTitle, localMidnightInstant } from './chore-contracts';
import { EMPTY, forkJoin, map, merge, of, Subject, switchMap } from 'rxjs';
import { catchError, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'colivius-household-dashboard-page',
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardContent,
    IonNote,
    IonButton,
    IonSpinner,
    RouterLink,
  ],
  providers: [CalendariusSpaceService],
  template: `<ion-header
      ><ion-toolbar
        ><ion-title>Household Home</ion-title></ion-toolbar
      ></ion-header
    >
    <ion-content class="ion-padding"
      ><main class="dashboard">
        <h1>At home</h1>
        <ion-card data-state="unavailable"
          ><ion-card-content
            ><h2>Upcoming bills</h2>
            <ion-note
              >Bill information is not available in this preview yet.</ion-note
            ></ion-card-content
          ></ion-card
        >
        @if (!choreProviderAvailable()) {
          <ion-card data-state="unavailable"><ion-card-content><h2>Chores due</h2>
            <ion-note>Chore information is temporarily unavailable.</ion-note>
          </ion-card-content></ion-card>
        } @else if (choresLoading()) {
          <ion-card data-state="loading"><ion-card-content><h2>Chores due</h2><ion-spinner name="crescent" /> Loading…</ion-card-content></ion-card>
        } @else if (choresError()) {
          <ion-card data-state="error"><ion-card-content><h2>Chores due</h2>
            <ion-note color="danger" role="alert">{{ choresError() }}</ion-note>
            <p><ion-button size="small" fill="outline" (click)="retryChores()">Try again</ion-button></p>
          </ion-card-content></ion-card>
        } @else if (nextChore(); as chore) {
          <ion-card><ion-card-content><h2>Next chore</h2>
            <p><strong>{{ chore.title }}</strong></p>
            <p>{{ chore.occurrence.ref.date }} · {{ chore.assigned }}</p>
            <ion-button size="small" fill="outline" routerLink="../chores">Open chores</ion-button>
          </ion-card-content></ion-card>
        } @else {
          <ion-card data-state="empty"><ion-card-content><h2>Chores due</h2>
            <p>No upcoming chores.</p><ion-button size="small" fill="outline" routerLink="../chores">Add a chore</ion-button>
          </ion-card-content></ion-card>
        }
        <ion-card
          ><ion-card-content
            ><h2>Shared calendar</h2>
            <p>Household dates appear together in Calendar.</p>
            <ion-button size="small" fill="outline" routerLink="../calendar">Open calendar</ion-button></ion-card-content
          ></ion-card
        >
      </main></ion-content
    >`,
  styles: `
    .dashboard {
      max-width: 48rem;
      margin: 0 auto;
    }
    h2 {
      margin-top: 0;
    }
  `,
})
export class HouseholdDashboardPageComponent extends SpaceBaseComponent {
  private readonly currentUserService = inject(SneatUserService);
  private readonly calendarius = inject(CalendariusSpaceService);
  private readonly responsibilities = inject(ResponsibilityService);
  private readonly calendariusSpace = signal<IIdAndOptionalDbo<ICalendariusSpaceDbo> | undefined>(undefined);
  private readonly upcoming = signal<Record<string, IResponsibilityOccurrence | undefined>>({});
  private readonly retryChoresRequest = new Subject<void>();
  private readonly contactusSpace = signal<IIdAndOptionalDbo<IContactusSpaceDbo> | undefined>(undefined);
  protected readonly choreProviderAvailable = signal(
    typeof this.responsibilities.listResponsibilityOccurrences === 'function',
  );
  protected readonly choresLoading = signal(true);
  protected readonly choresError = signal('');
  protected readonly nextChore = computed(() => {
    const items = Object.entries(this.calendariusSpace()?.dbo?.recurringHappenings ?? {})
      .flatMap(([id, brief]) => {
        const spec = (brief as typeof brief & { responsibility?: IScheduledResponsibilitySpec }).responsibility;
        const occurrence = this.upcoming()[id];
        return spec && occurrence
          ? [{ title: spec.title, occurrence, assigned: this.contactTitle(occurrence.assignedContactID) }]
          : [];
      });
    return items.sort((a, b) => a.occurrence.ref.start.localeCompare(b.occurrence.ref.start))[0];
  });

  constructor() {
    super();
    const contactContext = new ContactusSpaceContextService(
      this.destroyed$, this.spaceIDChanged$, this.spaceDboChanged$,
    );
    contactContext.contactusSpaceContext$.pipe(takeUntil(this.destroyed$)).subscribe(this.contactusSpace.set);
    merge(
      this.spaceIDChanged$,
      this.retryChoresRequest.pipe(map(() => this.$spaceID())),
    ).pipe(
      switchMap((spaceID) => {
        this.calendariusSpace.set(undefined);
        this.upcoming.set({});
        this.choresError.set('');
        if (!spaceID || !this.choreProviderAvailable()) {
          this.choresLoading.set(false);
          return EMPTY;
        }
        this.choresLoading.set(true);
        return this.calendarius.watchSpaceModuleRecord(spaceID).pipe(
          map((value) => ({ spaceID, value })),
          catchError(() => {
            this.choresLoading.set(false);
            this.choresError.set('Upcoming chores could not be loaded.');
            return EMPTY;
          }),
        );
      }),
      takeUntil(this.destroyed$),
    ).subscribe({
        next: (value) => {
          this.calendariusSpace.set(value.value);
          this.loadOccurrences(value.spaceID);
        },
    });
  }

  private loadOccurrences(spaceID: string): void {
    const chores = Object.entries(this.calendariusSpace()?.dbo?.recurringHappenings ?? {})
      .filter(([, brief]) => !!(brief as typeof brief & { responsibility?: IScheduledResponsibilitySpec }).responsibility);
    if (!chores.length) {
      this.upcoming.set({});
      this.choresLoading.set(false);
      return;
    }
    const from = localMidnightInstant(new Date());
    const until = new Date();
    until.setDate(until.getDate() + 35);
    const to = localMidnightInstant(until);
    this.choresLoading.set(true);
    this.choresError.set('');
    forkJoin(chores.map(([id]) =>
      this.responsibilities.listResponsibilityOccurrences(spaceID, id, from, to).pipe(
        map((values) => ({ id, value: values.find((value) => !value.completion), failed: false })),
        catchError(() => of({ id, value: undefined, failed: true })),
      ),
    )).pipe(takeUntil(this.destroyed$)).subscribe((entries) => {
      if (this.$spaceID() !== spaceID) return;
      this.upcoming.set(Object.fromEntries(entries.map(({ id, value }) => [id, value])));
      this.choresLoading.set(false);
      if (entries.some(({ failed }) => failed)) {
        this.choresError.set('Upcoming chore turns could not be loaded.');
      }
    });
  }

  protected retryChores(): void {
    this.retryChoresRequest.next();
  }

  private contactTitle(contactID?: string): string {
    if (!contactID) return 'Needs reassignment';
    const contacts = this.contactusSpace()?.dbo?.contacts;
    return householdMemberTitle(
      (contacts ? zipMapBriefsWithIDs(contacts) : [])
        .find((contact) => contact.id === contactID),
      this.currentUserService.currentUserID,
    );
  }
}
