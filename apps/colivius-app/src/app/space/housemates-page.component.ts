import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular/ion-button';
import { IonButtons } from '@ionic/angular/ion-buttons';
import { IonContent } from '@ionic/angular/ion-content';
import { IonHeader } from '@ionic/angular/ion-header';
import { IonIcon } from '@ionic/angular/ion-icon';
import { IonTitle } from '@ionic/angular/ion-title';
import { IonToolbar } from '@ionic/angular/ion-toolbar';
import { IonCard } from '@ionic/angular/ion-card';
import { IonCardContent } from '@ionic/angular/ion-card-content';
import { IonNote } from '@ionic/angular/ion-note';
import { IonSpinner } from '@ionic/angular/ion-spinner';
import { ContactusSpaceContextService } from '@sneat/extension-contactus';
import { CONTACT_SERVICE, IContactusSpaceDbo } from '@sneat/extension-contactus-contract';
import { MembersListComponent } from '@sneat/extension-contactus-ui';
import { IIdAndOptionalDbo } from '@sneat/core';
import { SpaceBaseComponent } from '@sneat/space-components';
import { zipMapBriefsWithIDs } from '@sneat/space-models';
import { SneatUserService } from '@sneat/auth-core';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'colivius-housemates-page',
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonCard,
    IonCardContent,
    IonNote,
    IonSpinner,
    MembersListComponent,
  ],
  template: `<ion-header
      ><ion-toolbar
        ><ion-title>Housemates</ion-title
        ><ion-buttons slot="end"
          ><ion-button routerLink="../invite/housemate"
            ><ion-icon
              name="person-add-outline"
              slot="start"
            />Invite</ion-button
          ></ion-buttons
        ></ion-toolbar
      ></ion-header
    >
    <ion-content class="ion-padding">
      <main class="housemates">
        <sneat-members-list [$space]="$space()" [$members]="members()" />
        @if (selfMember()) {
          <ion-card class="leave-card"><ion-card-content>
            <h2>Leaving this household?</h2>
            <p>Your Sneat platform account and personal data stay with you. The shared household and its history continue.</p>
            @if (isLastMember()) {
              <p><ion-note color="warning">Invite another housemate before leaving so the household can continue.</ion-note></p>
            } @else if (reviewingLeave()) {
              <div class="leave-review" role="group" aria-label="Confirm leaving household">
                <p>You are about to leave <strong>{{ householdTitle() }}</strong>. You will lose access to its shared bills, chores and history.</p>
                <ion-button fill="clear" [disabled]="leaving()" (click)="reviewingLeave.set(false)">Keep membership</ion-button>
                <ion-button color="danger" [disabled]="leaving()" (click)="leaveHousehold()">
                  @if (leaving()) { <ion-spinner name="crescent" /> } @else { Confirm leave }
                </ion-button>
              </div>
            }
            @if (leaveError()) {
              <p role="alert"><ion-note color="danger">{{ leaveError() }}</ion-note></p>
            }
            @if (!reviewingLeave()) {
              <ion-button color="danger" fill="outline" [disabled]="leaving() || isLastMember()" (click)="reviewingLeave.set(true)">Leave household</ion-button>
            }
          </ion-card-content></ion-card>
        }
      </main>
    </ion-content>`,
  styles: `
    .housemates { max-width: 48rem; margin: 0 auto; }
    .leave-card { margin-top: 2rem; }
    .leave-card h2 { margin-top: 0; font-size: 1.1rem; }
    .leave-review { border-left: .25rem solid var(--ion-color-danger); padding-left: 1rem; }
    ion-spinner { margin-right: .5rem; }
  `,
})
export class HousematesPageComponent extends SpaceBaseComponent {
  private readonly contactService = inject(CONTACT_SERVICE);
  private readonly currentUserService = inject(SneatUserService);
  private readonly router = inject(Router);
  private readonly contactusSpace = signal<
    IIdAndOptionalDbo<IContactusSpaceDbo> | undefined
  >(undefined);
  protected readonly members = computed(() => {
    const dbo = this.contactusSpace()?.dbo;
    return dbo === undefined
      ? undefined
      : dbo === null
        ? null
        : zipMapBriefsWithIDs(dbo.contacts);
  });
  protected readonly leaving = signal(false);
  protected readonly leaveError = signal('');
  protected readonly reviewingLeave = signal(false);
  protected readonly selfMember = computed(() =>
    this.members()?.find((member) => member.brief.userID === this.currentUserService.currentUserID),
  );
  protected readonly isLastMember = computed(() => (this.$space()?.dbo?.userIDs?.length ?? 0) <= 1);
  protected readonly householdTitle = computed(() => this.$space()?.brief?.title || 'this household');

  constructor() {
    super();
    const context = new ContactusSpaceContextService(
      this.destroyed$,
      this.spaceIDChanged$,
      this.spaceDboChanged$,
    );
    context.contactusSpaceContext$.pipe(takeUntil(this.destroyed$)).subscribe(this.contactusSpace.set);
  }

  protected leaveHousehold(): void {
    const spaceID = this.$spaceID();
    const contactID = this.selfMember()?.id;
    if (!spaceID || !contactID || this.leaving() || !this.reviewingLeave() || this.isLastMember()) return;
    this.leaving.set(true);
    this.leaveError.set('');
    this.contactService.removeSpaceMember({ spaceID, contactID }).pipe(takeUntil(this.destroyed$)).subscribe({
      next: () => {
        this.leaving.set(false);
        void this.router.navigate(['/home'], { replaceUrl: true });
      },
      error: (error: unknown) => {
        this.leaving.set(false);
        this.leaveError.set(error instanceof Error ? error.message : 'You could not leave this household. If you are the last member, invite someone before leaving.');
      },
    });
  }
}
