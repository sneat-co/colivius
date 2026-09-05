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
import { ICalendariusSpaceDbo, IResponsibilityOccurrence, IScheduledResponsibilitySpec } from '@sneat/extension-calendarius-contract';
import { CalendariusSpaceService, HappeningService } from '@sneat/extension-calendarius-ui';
import { SpaceBaseComponent } from '@sneat/space-components';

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
  private readonly calendarius = inject(CalendariusSpaceService);
  private readonly happenings = inject(HappeningService);
  private readonly calendariusSpace = signal<IIdAndOptionalDbo<ICalendariusSpaceDbo> | undefined>(undefined);
  private readonly upcoming = signal<Record<string, IResponsibilityOccurrence | undefined>>({});
  protected readonly choreProviderAvailable = signal(
    typeof this.happenings.listResponsibilityOccurrences === 'function',
  );
  protected readonly choresLoading = signal(true);
  protected readonly nextChore = computed(() => {
    const items = Object.entries(this.calendariusSpace()?.dbo?.recurringHappenings ?? {})
      .flatMap(([id, brief]) => {
        const spec = (brief as typeof brief & { responsibility?: IScheduledResponsibilitySpec }).responsibility;
        const occurrence = this.upcoming()[id];
        return spec && occurrence
          ? [{ title: spec.title, occurrence, assigned: occurrence.assignedContactID ? 'Assigned to a housemate' : 'Needs reassignment' }]
          : [];
      });
    return items.sort((a, b) => a.occurrence.ref.start.localeCompare(b.occurrence.ref.start))[0];
  });

  constructor() {
    super();
    this.spaceIDChanged$.subscribe((spaceID) => {
      if (!spaceID || !this.choreProviderAvailable()) {
        this.choresLoading.set(false);
        return;
      }
      this.calendarius.watchSpaceModuleRecord(spaceID).subscribe({
        next: (value) => {
          this.calendariusSpace.set(value);
          this.loadOccurrences(spaceID);
        },
        error: () => this.choresLoading.set(false),
      });
    });
  }

  private loadOccurrences(spaceID: string): void {
    const chores = Object.entries(this.calendariusSpace()?.dbo?.recurringHappenings ?? {})
      .filter(([, brief]) => !!(brief as typeof brief & { responsibility?: IScheduledResponsibilitySpec }).responsibility);
    if (!chores.length) {
      this.choresLoading.set(false);
      return;
    }
    const from = new Date().toISOString().slice(0, 10);
    const until = new Date();
    until.setDate(until.getDate() + 35);
    const to = until.toISOString().slice(0, 10);
    for (const [id] of chores) {
      this.happenings.listResponsibilityOccurrences(spaceID, id, from, to).subscribe({
        next: (values) => {
          this.upcoming.update((current) => ({ ...current, [id]: values.find((value) => !value.completion) }));
          this.choresLoading.set(false);
        },
        error: () => this.choresLoading.set(false),
      });
    }
  }
}
