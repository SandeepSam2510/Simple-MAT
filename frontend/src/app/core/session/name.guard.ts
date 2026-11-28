import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router, UrlTree } from '@angular/router';
import { PersonSessionService } from './person-session.service';

function requireName(url: string): true | UrlTree {
  if (inject(PersonSessionService).name()) {
    return true;
  }
  return inject(Router).createUrlTree(['/welcome'], { queryParams: { returnUrl: url } });
}

export const nameGuard: CanActivateFn = (_route, state) => requireName(state.url);

export const nameChildGuard: CanActivateChildFn = (_route, state) => requireName(state.url);
