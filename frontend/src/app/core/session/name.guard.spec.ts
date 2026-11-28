import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { nameGuard } from './name.guard';
import { PersonSessionService } from './person-session.service';

describe('nameGuard', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  const run = () =>
    TestBed.runInInjectionContext(() =>
      nameGuard({} as ActivatedRouteSnapshot, { url: '/meetings/3' } as RouterStateSnapshot),
    );

  it('sends a nameless visitor to the welcome page with a return address', () => {
    const result = run() as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(result)).toBe('/welcome?returnUrl=%2Fmeetings%2F3');
  });

  it('lets a named person through', () => {
    TestBed.inject(PersonSessionService).set('Sheba');
    expect(run()).toBe(true);
  });
});
