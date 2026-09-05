import { calendariusRoutes } from '@sneat/extension-calendarius';
import { ClassName } from '@sneat/ui';
import { coliviusSpaceRoutes } from './colivius-space.routes';

describe('Colivius household routes', () => {
  const children = coliviusSpaceRoutes[0]?.children ?? [];

  it('has the five first-class mobile destinations', () => {
    expect(
      ['home', 'bills', 'chores', 'calendar', 'more'].every((path) =>
        children.some((route) => route.path === path),
      ),
    ).toBe(true);
  });

  it('mounts the shared Calendarius calendar route', () => {
    const shared = calendariusRoutes.find((route) => route.path === 'calendar');
    const mounted = children.find((route) => route.path === 'calendar');
    expect(mounted).toBe(shared);
  });

  it('exposes housemates and reusable invitation creation', () => {
    expect(children.some((route) => route.path === 'housemates')).toBe(true);
    expect(children.some((route) => route.path === 'invite/:role')).toBe(true);
  });

  it('provides the shared space logging context', () => {
    expect(coliviusSpaceRoutes[0]?.providers).toContainEqual({
      provide: ClassName,
      useValue: 'ColiviusHouseholdSpace',
    });
  });
});
