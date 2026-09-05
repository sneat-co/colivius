import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular/ion-button';
import { IonButtons } from '@ionic/angular/ion-buttons';
import { IonCard } from '@ionic/angular/ion-card';
import { IonCardContent } from '@ionic/angular/ion-card-content';
import { IonContent } from '@ionic/angular/ion-content';
import { IonHeader } from '@ionic/angular/ion-header';
import { IonIcon } from '@ionic/angular/ion-icon';
import { IonItem } from '@ionic/angular/ion-item';
import { IonLabel } from '@ionic/angular/ion-label';
import { IonList } from '@ionic/angular/ion-list';
import { IonTitle } from '@ionic/angular/ion-title';
import { IonToolbar } from '@ionic/angular/ion-toolbar';
import { SneatUserService } from '@sneat/auth-core';

@Component({
  selector: 'colivius-home-page',
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonContent,
    IonCard,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonIcon,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Colivius</ion-title>
        <ion-buttons slot="end"
          ><ion-button routerLink="/my">Account</ion-button></ion-buttons
        >
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <main class="chooser">
        <p class="eyebrow">Shared living, made simple.</p>
        <h1>Your households</h1>
        @if (households(); as households) {
          @if (households.length) {
            <ion-card>
              <ion-list>
                @for (household of households; track household.id) {
                  <ion-item
                    button
                    [routerLink]="['/space', 'group', household.id, 'home']"
                  >
                    <ion-icon name="home-outline" slot="start" />
                    <ion-label>{{ household.title }}</ion-label>
                  </ion-item>
                }
              </ion-list>
            </ion-card>
          } @else {
            <ion-card data-state="empty"
              ><ion-card-content>
                <h2>No household yet</h2>
                <p>
                  Create a shared home or open an invitation from a housemate.
                </p>
              </ion-card-content></ion-card
            >
          }
        } @else {
          <ion-card data-state="loading"
            ><ion-card-content
              >Loading your households…</ion-card-content
            ></ion-card
          >
        }
        <ion-button expand="block" routerLink="/new-household"
          >Create a household</ion-button
        >
        <ion-button expand="block" fill="outline" routerLink="/join"
          >Join a household</ion-button
        >
        <p class="site-link">
          <a href="https://colivius.com">About Colivius</a>
        </p>
      </main>
    </ion-content>
  `,
  styles: `
    .chooser {
      max-width: 42rem;
      margin: 0 auto;
    }
    .eyebrow {
      color: var(--ion-color-primary);
      font-weight: 700;
      margin-bottom: 0;
    }
    h1 {
      margin-top: 0.35rem;
    }
    .site-link {
      text-align: center;
      margin-top: 1.5rem;
    }
  `,
})
export class ColiviusHomePageComponent {
  private readonly userState = toSignal(inject(SneatUserService).userState);
  protected readonly households = computed(() => {
    const record = this.userState()?.record;
    if (!record) return undefined;
    return Object.entries(record.spaces ?? {})
      .filter(
        ([, brief]) =>
          brief.type === 'group' &&
          'groupKind' in brief &&
          brief.groupKind === 'housemates',
      )
      .map(([id, brief]) => ({ id, title: brief.title || 'Household' }))
      .sort((a, b) => a.title.localeCompare(b.title));
  });
}
