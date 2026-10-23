import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular/ion-button';
import { IonCard } from '@ionic/angular/ion-card';
import { IonCardContent } from '@ionic/angular/ion-card-content';
import { IonContent } from '@ionic/angular/ion-content';
import { IonHeader } from '@ionic/angular/ion-header';
import { IonInput } from '@ionic/angular/ion-input';
import { IonItem } from '@ionic/angular/ion-item';
import { IonNote } from '@ionic/angular/ion-note';
import { IonSpinner } from '@ionic/angular/ion-spinner';
import { IonTitle } from '@ionic/angular/ion-title';
import { IonToolbar } from '@ionic/angular/ion-toolbar';
import { SneatAuthStateService } from '@sneat/auth-core';
import { SpaceService } from '@sneat/space-services';
import {
  clearHouseholdDraft,
  householdCreateRequest,
  loadHouseholdDraft,
  saveHouseholdDraft,
} from './household-draft';

@Component({
  selector: 'colivius-new-household-page',
  imports: [
    FormsModule,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardContent,
    IonItem,
    IonInput,
    IonButton,
    IonNote,
    IonSpinner,
  ],
  providers: [SpaceService],
  template: `
    <ion-header
      ><ion-toolbar
        ><ion-title>Create a household</ion-title></ion-toolbar
      ></ion-header
    >
    <ion-content class="ion-padding"
      ><main class="focused">
        <ion-card
          ><ion-card-content>
            <h1>What do you call your home?</h1>
            <p>You can invite housemates after the household is created.</p>
            <ion-item
              ><ion-input
                label="Household name"
                labelPlacement="stacked"
                autocomplete="organization"
                placeholder="12 Oak Street"
                [disabled]="isSubmitting()"
                [(ngModel)]="title"
                (ngModelChange)="saveDraft()"
            /></ion-item>
            @if (errorMessage()) {
              <p data-state="error" role="alert">
                <ion-note color="danger">{{ errorMessage() }}</ion-note>
              </p>
            }
            <ion-button
              expand="block"
              [disabled]="!title.trim() || isSubmitting()"
              (click)="continue()"
              >@if (isSubmitting()) {
                <ion-spinner name="crescent" />
              } @else {
                {{ isAuthenticated() ? 'Create household' : 'Continue to sign in' }}
              }</ion-button
            >
            <ion-button expand="block" fill="clear" routerLink="/home" [disabled]="isSubmitting()"
              >Cancel</ion-button
            >
          </ion-card-content></ion-card
        >
        <p class="site-link">
          <a href="https://colivius.com">Back to colivius.com</a>
        </p>
      </main></ion-content
    >
  `,
  styles: `
    .focused {
      max-width: 36rem;
      margin: 0 auto;
    }
    .site-link {
      text-align: center;
    }
  `,
})
export class NewHouseholdPageComponent {
  private readonly router = inject(Router);
  private readonly spaceService = inject(SpaceService);
  private readonly authStatus = toSignal(
    inject(SneatAuthStateService).authStatus,
  );
  private requestID = loadHouseholdDraft()?.requestID;
  protected title = loadHouseholdDraft()?.title ?? '';
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly isAuthenticated = computed(
    () => this.authStatus() === 'authenticated',
  );

  protected saveDraft(): void {
    saveHouseholdDraft({ title: this.title, requestID: this.requestID });
    this.errorMessage.set('');
  }

  protected continue(): void {
    if (this.isSubmitting()) return;
    this.title = this.title.trim();
    if (!this.title) return;
    this.saveDraft();
    if (!this.isAuthenticated()) {
      void this.router.navigate(['/login'], {
        fragment: '/new-household',
        queryParams: {
          // First-time visitors arrive here from a signup-at-submit form, so
          // open the shared login form on its Sign up tab.
          mode: 'sign-up',
          reason: 'Sign in to create your household',
          reasonDetail: 'Your household name is saved.',
        },
      });
      return;
    }
    this.requestID ||= crypto.randomUUID();
    this.saveDraft();
    this.isSubmitting.set(true);
    const request = householdCreateRequest({
      requestID: this.requestID,
      title: this.title,
    });
    this.spaceService.createSpace(request).subscribe({
      next: (space) => {
        clearHouseholdDraft();
        void this.router.navigate(['/space', 'group', space.id, 'home'], {
          replaceUrl: true,
        });
      },
      error: (error: unknown) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(
          error instanceof Error
            ? error.message
            : 'We could not create your household. Please try again.',
        );
      },
    });
  }
}
