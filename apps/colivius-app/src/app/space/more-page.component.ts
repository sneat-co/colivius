import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular/ion-content';
import { IonHeader } from '@ionic/angular/ion-header';
import { IonIcon } from '@ionic/angular/ion-icon';
import { IonItem } from '@ionic/angular/ion-item';
import { IonLabel } from '@ionic/angular/ion-label';
import { IonList } from '@ionic/angular/ion-list';
import { IonTitle } from '@ionic/angular/ion-title';
import { IonToolbar } from '@ionic/angular/ion-toolbar';

@Component({
  selector: 'colivius-more-page',
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonIcon,
    IonLabel,
  ],
  template: `<ion-header
      ><ion-toolbar><ion-title>More</ion-title></ion-toolbar></ion-header
    ><ion-content
      ><ion-list inset>
        <ion-item button routerLink="../housemates"
          ><ion-icon name="people-outline" slot="start" /><ion-label
            >Housemates</ion-label
          ></ion-item
        >
        <ion-item button routerLink="../lists">
          <ion-icon name="cart-outline" slot="start" />
          <ion-label>Shopping</ion-label>
        </ion-item>
        <ion-item button routerLink="../lists">
          <ion-icon name="checkbox-outline" slot="start" />
          <ion-label>To do lists</ion-label>
        </ion-item>
      </ion-list></ion-content
    >`,
})
export class MorePageComponent {}
