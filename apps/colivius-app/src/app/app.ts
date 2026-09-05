import { Component } from '@angular/core';
import { IonApp } from '@ionic/angular/ion-app';
import { IonRouterOutlet } from '@ionic/angular/ion-router-outlet';
import { BaseAppComponent } from '@sneat/app';

// Extends BaseAppComponent for the shared app lifecycle (redirect sign-in
// completion, title strategy, analytics and current-space clearing). Colivius
// navigation lives in the household tab shell rather than a generic module menu.
@Component({
  selector: 'colivius-root',
  template: `
    <ion-app>
      <ion-router-outlet />
    </ion-app>
  `,
  imports: [IonApp, IonRouterOutlet],
})
export class App extends BaseAppComponent {}
