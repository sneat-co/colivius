import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SneatUserService } from '@sneat/auth-core';
import { BehaviorSubject } from 'rxjs';
import { ColiviusHomePageComponent } from './colivius-home-page.component';

describe('ColiviusHomePageComponent', () => {
  it('lists only housemates groups, preserving other group identities', () => {
    const userState = new BehaviorSubject({
      status: 'authenticated',
      record: {
        spaces: {
          home1: { type: 'group', groupKind: 'housemates', title: '12 Oak Street' },
          friends1: { type: 'group', groupKind: 'friends', title: 'Friday friends' },
          legacy1: { type: 'group', title: 'Legacy group' },
          family1: { type: 'family', title: 'My family' },
          personal1: { type: 'personal', title: 'Personal' },
        },
      },
    });
    TestBed.configureTestingModule({
      imports: [ColiviusHomePageComponent],
      providers: [
        provideRouter([]),
        { provide: SneatUserService, useValue: { userState } },
      ],
    });
    const fixture = TestBed.createComponent(ColiviusHomePageComponent);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('12 Oak Street');
    expect(text).not.toContain('My family');
    expect(text).not.toContain('Personal');
    expect(text).not.toContain('Friday friends');
    expect(text).not.toContain('Legacy group');
  });
});
