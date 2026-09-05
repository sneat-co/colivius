import { Component } from '@angular/core';
import { IonCard } from '@ionic/angular/ion-card';
import { IonCardContent } from '@ionic/angular/ion-card-content';
import { IonContent } from '@ionic/angular/ion-content';
import { IonHeader } from '@ionic/angular/ion-header';
import { IonNote } from '@ionic/angular/ion-note';
import { IonTitle } from '@ionic/angular/ion-title';
import { IonToolbar } from '@ionic/angular/ion-toolbar';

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
  ],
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
        <ion-card data-state="unavailable"
          ><ion-card-content
            ><h2>Chores due</h2>
            <ion-note
              >Chore information is not available in this preview yet.</ion-note
            ></ion-card-content
          ></ion-card
        >
        <ion-card
          ><ion-card-content
            ><h2>Shared calendar</h2>
            <p>
              Household dates appear together in Calendar.
            </p></ion-card-content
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
export class HouseholdDashboardPageComponent {}
