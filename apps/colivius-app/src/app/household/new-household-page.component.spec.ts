import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { SneatAuthStateService } from '@sneat/auth-core';
import { SpaceService } from '@sneat/space-services';
import { BehaviorSubject, EMPTY } from 'rxjs';
import { vi } from 'vitest';
import { loadHouseholdDraft } from './household-draft';
import { NewHouseholdPageComponent } from './new-household-page.component';

function setup(status: 'authenticated' | 'notAuthenticated') {
  const createSpace = vi.fn((_request: object) => EMPTY);
  TestBed.configureTestingModule({
    imports: [NewHouseholdPageComponent],
    providers: [
      provideRouter([]),
      {
        provide: SneatAuthStateService,
        useValue: { authStatus: new BehaviorSubject(status) },
      },
    ],
  });
  // The page provides SpaceService itself. Override that provider so the
  // signed-in create path can be asserted without a live backend.
  TestBed.overrideComponent(NewHouseholdPageComponent, {
    set: {
      providers: [{ provide: SpaceService, useValue: { createSpace } }],
    },
  });
  const navigate = vi
    .spyOn(TestBed.inject(Router), 'navigate')
    .mockResolvedValue(true);
  const fixture = TestBed.createComponent(NewHouseholdPageComponent);
  fixture.detectChanges();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cmp = fixture.componentInstance as any;
  return { cmp, navigate, createSpace };
}

describe('NewHouseholdPageComponent', () => {
  beforeEach(() => sessionStorage.clear());
  afterEach(() => TestBed.resetTestingModule());

  it('sends a signed-out visitor to the Sign up tab, keeping reason, return fragment and draft', () => {
    const { cmp, navigate, createSpace } = setup('notAuthenticated');
    cmp.title = '  12 Oak Street ';
    cmp.continue();
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(['/login'], {
      fragment: '/new-household',
      queryParams: {
        mode: 'sign-up',
        reason: 'Sign in to create your household',
        reasonDetail: 'Your household name is saved.',
      },
    });
    expect(loadHouseholdDraft()).toEqual({ title: '12 Oak Street' });
    expect(createSpace).not.toHaveBeenCalled();
  });

  it('creates the household for a signed-in user instead of opening login', () => {
    const { cmp, navigate, createSpace } = setup('authenticated');
    cmp.title = '12 Oak Street';
    cmp.continue();
    expect(navigate).not.toHaveBeenCalled();
    expect(createSpace).toHaveBeenCalledTimes(1);
    expect(createSpace).toHaveBeenCalledWith({
      type: 'group',
      groupKind: 'housemates',
      requestID: expect.any(String),
      title: '12 Oak Street',
    });
    expect(loadHouseholdDraft()).toMatchObject({ title: '12 Oak Street' });
  });

  it('does nothing for a blank name', () => {
    const { cmp, navigate, createSpace } = setup('notAuthenticated');
    cmp.title = '   ';
    cmp.continue();
    expect(navigate).not.toHaveBeenCalled();
    expect(createSpace).not.toHaveBeenCalled();
    expect(loadHouseholdDraft()).toBeUndefined();
  });
});
