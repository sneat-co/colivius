import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IonCard } from '@ionic/angular/ion-card';
import { IonCardContent } from '@ionic/angular/ion-card-content';
import { IonContent } from '@ionic/angular/ion-content';
import { IonHeader } from '@ionic/angular/ion-header';
import { IonNote } from '@ionic/angular/ion-note';
import { IonTitle } from '@ionic/angular/ion-title';
import { IonToolbar } from '@ionic/angular/ion-toolbar';

@Component({
  selector: 'colivius-provider-pending-page',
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
        ><ion-title>{{ feature }}</ion-title></ion-toolbar
      ></ion-header
    >
    <ion-content class="ion-padding"
      ><ion-card data-state="unavailable"
        ><ion-card-content
          ><h1>{{ feature }}</h1>
          <p>{{ message }}</p>
          <ion-note
            >Your household data has not been changed.</ion-note
          ></ion-card-content
        ></ion-card
      ></ion-content
    >`,
})
export class ProviderPendingPageComponent {
  private readonly data = inject(ActivatedRoute).snapshot.data;
  protected readonly feature = String(this.data['feature'] ?? 'Feature');
  protected readonly message = String(
    this.data['message'] ?? 'This feature is not available yet.',
  );
}
