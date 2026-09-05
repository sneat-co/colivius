// Main entry point for colivius.app
import { bootstrapApplication } from '@angular/platform-browser';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import {
  getStandardSneatProviders,
  provideAppInfo,
  provideRolesByType,
} from '@sneat/app';
import type { SneatApp } from '@sneat/core';
import { SneatApiBaseUrl } from '@sneat/api-public';
import { authRoutes } from '@sneat/auth-ui';
import { provideContactus } from '@sneat/extension-contactus';
import { App } from './app/app';
import { appRoutes } from './app/app.routes';
import { coliviusAppEnvironmentConfig } from './environments/environment';
import { registerIonicons } from './register-ionicons';

bootstrapApplication(App, {
  providers: [
    provideZonelessChangeDetection(),
    ...getStandardSneatProviders(coliviusAppEnvironmentConfig),
    ...(coliviusAppEnvironmentConfig.production
      ? []
      : [
          {
            provide: SneatApiBaseUrl,
            useValue: 'https://sneat-api.dev.localhost:4310/v0/',
          },
        ]),
    ...provideContactus(),
    provideAppInfo({ appId: 'colivius' as SneatApp, appTitle: 'Colivius' }),
    provideRouter([...appRoutes, ...authRoutes]),
    provideRolesByType(undefined),
  ],
}).catch((err) => console.error(err));

registerIonicons();
