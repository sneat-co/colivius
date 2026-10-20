import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { SneatAuthStateService } from '@sneat/auth-core';
import { BehaviorSubject } from 'rxjs';
import { vi } from 'vitest';
import { loadHouseholdDraft } from './household-draft';
import { NewHouseholdPageComponent } from './new-household-page.component';

function setup(status: 'authenticated' | 'notAuthenticated') {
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
  const navigate = vi
    .spyOn(TestBed.inject(Router), 'navigate')
    .mockResolvedValue(true);
  const fixture = TestBed.createComponent(NewHouseholdPageComponent);
  fixture.detectChanges();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cmp = fixture.componentInstance as any;
  return { cmp, navigate };
}

describe('NewHouseholdPageComponent', () => {
  beforeEach(() => sessionStorage.clear());
  afterEach(() => TestBed.resetTestingModule());

  it('sends a signed-out visitor to the Sign up tab, keeping reason, return fragment and draft', () => {
    const { cmp, navigate } = setup('notAuthenticated');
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
  });

  it('does not navigate to login for a signed-in user', () => {
    const { cmp, navigate } = setup('authenticated');
    cmp.title = '12 Oak Street';
    cmp.continue();
    expect(navigate).not.toHaveBeenCalled();
    expect(cmp.providerUnavailable()).toBe(true);
  });

  it('does nothing for a blank name', () => {
    const { cmp, navigate } = setup('notAuthenticated');
    cmp.title = '   ';
    cmp.continue();
    expect(navigate).not.toHaveBeenCalled();
    expect(loadHouseholdDraft()).toBeUndefined();
  });
});
