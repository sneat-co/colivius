import { Route } from '@angular/router';
import {
  provideCalendarius,
  calendariusRoutes,
} from '@sneat/extension-calendarius';
import { provideContactus } from '@sneat/extension-contactus';
import { SpaceComponentBaseParams } from '@sneat/space-components';
import { SpaceService } from '@sneat/space-services';
import { HouseholdTabsComponent } from './household-tabs.component';

export const coliviusSpaceRoutes: Route[] = [
  {
    path: '',
    providers: [
      SpaceComponentBaseParams,
      SpaceService,
      ...provideContactus(),
      ...provideCalendarius(),
    ],
    component: HouseholdTabsComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'home' },
      {
        path: 'home',
        loadComponent: () =>
          import('./household-dashboard-page.component').then(
            (m) => m.HouseholdDashboardPageComponent,
          ),
        data: { title: 'Home' },
      },
      {
        path: 'bills',
        loadComponent: () =>
          import('./provider-pending-page.component').then(
            (m) => m.ProviderPendingPageComponent,
          ),
        data: {
          title: 'Bills',
          feature: 'Bills',
          message: 'Bill setup is not available in this preview yet.',
        },
      },
      {
        path: 'chores',
        loadComponent: () =>
          import('./provider-pending-page.component').then(
            (m) => m.ProviderPendingPageComponent,
          ),
        data: {
          title: 'Chores',
          feature: 'Chores',
          message: 'Chore setup is not available in this preview yet.',
        },
      },
      ...calendariusRoutes,
      {
        path: 'more',
        loadComponent: () =>
          import('./more-page.component').then((m) => m.MorePageComponent),
        data: { title: 'More' },
      },
      {
        path: 'housemates',
        loadComponent: () =>
          import('./housemates-page.component').then(
            (m) => m.HousematesPageComponent,
          ),
        data: { title: 'Housemates' },
      },
      {
        path: 'invite/:role',
        loadComponent: () =>
          import('@sneat/extension-contactus-ui').then(
            (m) => m.InviteMemberPageComponent,
          ),
        data: { title: 'Invite a housemate' },
      },
    ],
  },
];
