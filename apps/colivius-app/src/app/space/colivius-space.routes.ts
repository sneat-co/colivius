import { Route } from '@angular/router';
import {
  provideCalendarius,
  calendariusRoutes,
} from '@sneat/extension-calendarius';
import { provideContactus } from '@sneat/extension-contactus';
import { provideListus } from '@sneat/extension-listus-runtime';
import { listusRoutes } from '@sneat/extension-listus-ui';
import { SpaceComponentBaseParams } from '@sneat/space-components';
import { SpaceService } from '@sneat/space-services';
import { ClassName } from '@sneat/ui';
import { HouseholdTabsComponent } from './household-tabs.component';

export const coliviusSpaceRoutes: Route[] = [
  {
    path: '',
    providers: [
      { provide: ClassName, useValue: 'ColiviusHouseholdSpace' },
      SpaceComponentBaseParams,
      SpaceService,
      ...provideContactus(),
      ...provideCalendarius(),
      ...provideListus(),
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
          import('./chores-page.component').then(
            (m) => m.ChoresPageComponent,
          ),
        data: { title: 'Chores' },
      },
      ...calendariusRoutes,
      ...listusRoutes,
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
