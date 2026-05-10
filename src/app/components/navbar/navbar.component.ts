import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TrainerStateService } from '../../services/trainer-state.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar" [class.hidden]="!trainerState.isLoggedIn()">
      <div class="nav-brand">
        <div class="pokeball-icon">
          <div class="pb-top"></div>
          <div class="pb-middle">
            <div class="pb-button"></div>
          </div>
          <div class="pb-bottom"></div>
        </div>
        <span class="brand-text">POKÉ<span class="brand-accent">TRAINER</span></span>
      </div>

      <div class="nav-links" *ngIf="trainerState.isLoggedIn()">
        <a routerLink="/catalogue" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">⚡</span>
          CATALOGUE
        </a>
        <a routerLink="/trainer" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">🏆</span>
          MY TEAM
          @if (trainerState.collectedCount() > 0) {
            <span class="nav-badge">{{ trainerState.collectedCount() }}</span>
          }
        </a>
      </div>

      @if (trainerState.isLoggedIn()) {
        <div class="nav-trainer">
          <span class="trainer-label">TRAINER</span>
          <span class="trainer-name">{{ trainerState.trainerName() }}</span>
          <button class="btn-logout" (click)="logout()">LOGOUT</button>
        </div>
      }
    </nav>
  `,
  styles: [`
    .navbar {
      position: sticky;
      top: 0;
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 32px;
      height: 70px;
      background: rgba(4, 8, 16, 0.95);
      border-bottom: 1px solid var(--border-color);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
    }

    .navbar::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, var(--primary), transparent);
      animation: shimmer 3s ease infinite;
    }

    @keyframes shimmer {
      0%, 100% { opacity: 0.3; }
      50% { opacity: 1; }
    }

    .navbar.hidden {
      display: none;
    }

    .nav-brand {
      display: flex;
      align-items: center;
      gap: 14px;
      text-decoration: none;
    }

    .pokeball-icon {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 2px solid var(--primary);
      overflow: hidden;
      position: relative;
      box-shadow: 0 0 15px var(--primary-glow);
      animation: pulse-glow 3s ease infinite;
    }

    .pb-top {
      height: 14px;
      background: var(--pokeball-red);
    }

    .pb-middle {
      height: 8px;
      background: #111;
      display: flex;
      align-items: center;
      justify-content: center;
      border-top: 2px solid #333;
      border-bottom: 2px solid #333;
    }

    .pb-button {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--primary);
      border: 2px solid #111;
      box-shadow: 0 0 8px var(--primary);
    }

    .pb-bottom {
      height: 14px;
      background: var(--pokeball-white);
      opacity: 0.9;
    }

    .brand-text {
      font-family: var(--font-display);
      font-size: 1.1rem;
      font-weight: 900;
      letter-spacing: 0.1em;
      color: var(--text-primary);
    }

    .brand-accent {
      color: var(--primary);
      text-shadow: 0 0 10px var(--primary-glow);
    }

    .nav-links {
      display: flex;
      gap: 8px;
    }

    .nav-link {
      font-family: var(--font-display);
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.15em;
      color: var(--text-secondary);
      text-decoration: none;
      padding: 10px 20px;
      border: 1px solid transparent;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      gap: 8px;
      clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%);
      position: relative;
    }

    .nav-link:hover, .nav-link.active {
      color: var(--primary);
      border-color: var(--border-hot);
      background: rgba(0, 229, 255, 0.05);
      box-shadow: 0 0 20px rgba(0, 229, 255, 0.1);
    }

    .nav-icon {
      font-size: 0.9rem;
    }

    .nav-badge {
      background: var(--secondary);
      color: white;
      font-size: 0.6rem;
      padding: 2px 6px;
      border-radius: 10px;
      min-width: 20px;
      text-align: center;
      animation: pulse-glow 2s ease infinite;
    }

    .nav-trainer {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .trainer-label {
      font-family: var(--font-mono);
      font-size: 0.6rem;
      color: var(--text-dim);
      letter-spacing: 0.15em;
    }

    .trainer-name {
      font-family: var(--font-display);
      font-size: 0.8rem;
      color: var(--accent-gold);
      text-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
      letter-spacing: 0.1em;
      max-width: 120px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .btn-logout {
      font-family: var(--font-display);
      font-size: 0.6rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      color: var(--secondary);
      background: transparent;
      border: 1px solid var(--secondary);
      padding: 6px 14px;
      cursor: pointer;
      transition: all 0.2s ease;
      clip-path: polygon(4px 0%, 100% 0%, calc(100% - 4px) 100%, 0% 100%);
    }

    .btn-logout:hover {
      background: var(--secondary);
      color: white;
      box-shadow: 0 0 20px var(--secondary-glow);
    }

    @media (max-width: 768px) {
      .navbar {
        padding: 0 16px;
        height: 60px;
      }
      .trainer-label, .trainer-name { display: none; }
      .brand-text { font-size: 0.9rem; }
    }
  `]
})
export class NavbarComponent {
  trainerState = inject(TrainerStateService);
  private router = inject(Router);

  logout(): void {
    this.trainerState.logout();
    this.router.navigate(['/']);
  }
}
