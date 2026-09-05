import { Route } from '@angular/router';
import { sneatAuthGuard } from '@sneat/auth-core';

export const appRoutes: Route[] = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  {
    path: 'home',
    loadComponent: () =>
      import('./home/colivius-home-page.component').then(
        (m) => m.ColiviusHomePageComponent,
      ),
    canActivate: [sneatAuthGuard],
    data: { title: 'Your households' },
  },
  {
    path: 'new-household',
    loadComponent: () =>
      import('./household/new-household-page.component').then(
        (m) => m.NewHouseholdPageComponent,
      ),
    data: { title: 'Create a household' },
  },
  {
    path: 'join',
    loadComponent: () =>
      import('./household/join-household-start-page.component').then(
        (m) => m.JoinHouseholdStartPageComponent,
      ),
    data: { title: 'Join a household' },
  },
  {
    path: 'join/:spaceType',
    loadComponent: () =>
      import('@sneat/extension-contactus-ui').then(
        (m) => m.JoinSpacePageComponent,
      ),
    data: { title: 'Join a household' },
  },
  {
    path: 'space/:spaceType/:spaceID',
    loadChildren: () =>
      import('./space/colivius-space.routes').then(
        (m) => m.coliviusSpaceRoutes,
      ),
    canActivate: [sneatAuthGuard],
  },
  { path: 'signed-out', pathMatch: 'full', redirectTo: 'home' },
  {
    path: 'my',
    loadComponent: () =>
      import('./my/my-profile-page.component').then(
        (m) => m.MyProfilePageComponent,
      ),
    canActivate: [sneatAuthGuard],
    data: { title: 'My profile' },
  },
];
