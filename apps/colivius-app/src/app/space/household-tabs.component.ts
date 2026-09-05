import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IonIcon } from '@ionic/angular/ion-icon';
import { IonLabel } from '@ionic/angular/ion-label';
import { IonRouterOutlet } from '@ionic/angular/ion-router-outlet';
import { IonTabBar } from '@ionic/angular/ion-tab-bar';
import { IonTabButton } from '@ionic/angular/ion-tab-button';
import { IonTabs } from '@ionic/angular/ion-tabs';

@Component({
  selector: 'colivius-household-tabs',
  imports: [
    RouterLink,
    RouterLinkActive,
    IonTabs,
    IonRouterOutlet,
    IonTabBar,
    IonTabButton,
    IonIcon,
    IonLabel,
  ],
  template: `<ion-tabs
    ><ion-router-outlet /><ion-tab-bar
      slot="bottom"
      aria-label="Household navigation"
    >
      @for (tab of tabs; track tab.path) {
        <ion-tab-button [routerLink]="tab.path" routerLinkActive="tab-selected"
          ><ion-icon [name]="tab.icon" /><ion-label>{{
            tab.label
          }}</ion-label></ion-tab-button
        >
      }
    </ion-tab-bar></ion-tabs
  >`,
})
export class HouseholdTabsComponent {
  protected readonly tabs = [
    { path: 'home', label: 'Home', icon: 'home-outline' },
    { path: 'bills', label: 'Bills', icon: 'receipt-outline' },
    { path: 'chores', label: 'Chores', icon: 'checkmark-circle-outline' },
    { path: 'calendar', label: 'Calendar', icon: 'calendar-outline' },
    { path: 'more', label: 'More', icon: 'ellipsis-horizontal-outline' },
  ] as const;
}
