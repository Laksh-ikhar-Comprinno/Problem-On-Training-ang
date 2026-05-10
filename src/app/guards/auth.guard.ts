import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TrainerStateService } from '../services/trainer-state.service';

export const authGuard: CanActivateFn = () => {
  const trainerState = inject(TrainerStateService);
  const router = inject(Router);

  if (trainerState.isLoggedIn()) {
    return true;
  }
  return router.createUrlTree(['/']);
};
