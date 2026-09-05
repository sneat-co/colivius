import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular/ion-button';
import { IonButtons } from '@ionic/angular/ion-buttons';
import { IonContent } from '@ionic/angular/ion-content';
import { IonHeader } from '@ionic/angular/ion-header';
import { IonIcon } from '@ionic/angular/ion-icon';
import { IonTitle } from '@ionic/angular/ion-title';
import { IonToolbar } from '@ionic/angular/ion-toolbar';
import { ContactusSpaceContextService } from '@sneat/extension-contactus';
import { IContactusSpaceDbo } from '@sneat/extension-contactus-contract';
import { MembersListComponent } from '@sneat/extension-contactus-ui';
import { IIdAndOptionalDbo } from '@sneat/core';
import { SpaceBaseComponent } from '@sneat/space-components';
import { zipMapBriefsWithIDs } from '@sneat/space-models';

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
    <ion-content class="ion-padding"
      ><sneat-members-list [$space]="$space()" [$members]="members()"
    /></ion-content>`,
})
export class HousematesPageComponent extends SpaceBaseComponent {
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

  constructor() {
    super();
    const context = new ContactusSpaceContextService(
      this.destroyed$,
      this.spaceIDChanged$,
      this.spaceDboChanged$,
    );
    context.contactusSpaceContext$.subscribe(this.contactusSpace.set);
  }
}
