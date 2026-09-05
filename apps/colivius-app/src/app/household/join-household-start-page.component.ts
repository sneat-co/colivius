import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular/ion-button';
import { IonCard } from '@ionic/angular/ion-card';
import { IonCardContent } from '@ionic/angular/ion-card-content';
import { IonContent } from '@ionic/angular/ion-content';
import { IonHeader } from '@ionic/angular/ion-header';
import { IonTitle } from '@ionic/angular/ion-title';
import { IonToolbar } from '@ionic/angular/ion-toolbar';

@Component({
  selector: 'colivius-join-household-start-page',
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardContent,
    IonButton,
  ],
  template: `
    <ion-header
      ><ion-toolbar
        ><ion-title>Join a household</ion-title></ion-toolbar
      ></ion-header
    >
    <ion-content class="ion-padding"
      ><ion-card class="focused"
        ><ion-card-content>
          <h1>Open your invitation</h1>
          <p>
            Ask a housemate to send you the Colivius invitation link. It
            identifies the household and keeps the joining code private.
          </p>
          <ion-button expand="block" fill="outline" routerLink="/home"
            >Back to households</ion-button
          >
        </ion-card-content></ion-card
      ></ion-content
    >
  `,
  styles: `
    .focused {
      max-width: 36rem;
      margin: 0 auto;
    }
  `,
})
export class JoinHouseholdStartPageComponent {}
