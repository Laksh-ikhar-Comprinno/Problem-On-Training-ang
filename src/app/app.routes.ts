import { Routes } from '@angular/router';
import { LandingComponent } from './components/landing/landing.component';
import { TrainerComponent } from './components/trainer/trainer.component';
import { CatalogueComponent } from './components/catalogue/catalogue.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'trainer', component: TrainerComponent, canActivate: [authGuard] },
  { path: 'catalogue', component: CatalogueComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];
