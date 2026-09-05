import { sneatAuthGuard } from '@sneat/auth-core';
import { appRoutes } from './app.routes';

describe('Colivius routes', () => {
  it('keeps marketing root separate from the guarded household chooser', () => {
    expect(appRoutes.find((route) => route.path === '')?.redirectTo).toBe(
      'home',
    );
    const home = appRoutes.find((route) => route.path === 'home');
    expect(home?.canActivate).toContain(sneatAuthGuard);
  });

  it('exposes unguarded form-first create and invite entry routes', () => {
    const create = appRoutes.find((route) => route.path === 'new-household');
    const join = appRoutes.find((route) => route.path === 'join');
    const invite = appRoutes.find((route) => route.path === 'join/:spaceType');
    expect(create?.canActivate).toBeUndefined();
    expect(join?.canActivate).toBeUndefined();
    expect(typeof invite?.loadComponent).toBe('function');
  });

  it('guards cold household deep links', () => {
    const space = appRoutes.find(
      (route) => route.path === 'space/:spaceType/:spaceID',
    );
    expect(space?.canActivate).toContain(sneatAuthGuard);
    expect(typeof space?.loadChildren).toBe('function');
  });
});
