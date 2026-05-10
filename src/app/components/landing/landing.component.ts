import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TrainerStateService } from '../../services/trainer-state.service';
import { TrainerApiService } from '../../services/trainer-api.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="landing-page">
      <!-- Animated BG particles -->
      <div class="particles">
        @for (p of particles; track $index) {
          <div class="particle" [style]="p.style"></div>
        }
      </div>

      <!-- Rotating rings -->
      <div class="ring ring-1"></div>
      <div class="ring ring-2"></div>
      <div class="ring ring-3"></div>

      <!-- Giant pokeball bg -->
      <div class="bg-pokeball">
        <div class="bg-pb-top"></div>
        <div class="bg-pb-band">
          <div class="bg-pb-btn"></div>
        </div>
        <div class="bg-pb-bottom"></div>
      </div>

      <div class="landing-content">
        <!-- Header -->
        <div class="landing-header">
          <div class="header-eyebrow">
            <span class="eyebrow-line"></span>
            <span class="eyebrow-text">ELITE TRAINER SYSTEM v3.0</span>
            <span class="eyebrow-line"></span>
          </div>
          <h1 class="title">
            <span class="title-line-1">POKÉMON</span>
            <span class="title-line-2">TRAINER</span>
          </h1>
          <p class="subtitle">INITIALIZE YOUR JOURNEY. CLAIM YOUR DESTINY.</p>
        </div>

        <!-- Login Form -->
        <div class="login-panel corner-deco">
          <div class="panel-header">
            <div class="panel-dot red"></div>
            <div class="panel-dot yellow"></div>
            <div class="panel-dot green"></div>
            <span class="panel-title">TRAINER_REGISTRATION.exe</span>
          </div>

          <div class="panel-body">
            <div class="input-group">
              <label class="input-label">
                <span class="label-icon">▶</span>
                TRAINER DESIGNATION
              </label>
              <div class="input-wrapper">
                <input
                  type="text"
                  class="trainer-input"
                  [(ngModel)]="trainerName"
                  (keydown.enter)="register()"
                  placeholder="ENTER YOUR NAME..."
                  [disabled]="loading()"
                  maxlength="20"
                />
                <div class="input-cursor"></div>
              </div>
              @if (error()) {
                <span class="error-msg">⚠ {{ error() }}</span>
              }
            </div>

            <button
              class="register-btn"
              (click)="register()"
              [disabled]="loading() || !trainerName.trim()"
            >
              @if (loading()) {
                <span class="btn-loading">
                  <span class="spinner-small"></span>
                  INITIALIZING...
                </span>
              } @else {
                <span class="btn-text">
                  <span class="btn-icon">⚡</span>
                  BEGIN ADVENTURE
                  <span class="btn-arrow">→</span>
                </span>
              }
            </button>

            <div class="panel-footer">
              <span class="footer-text">Already a trainer? Your session will be restored automatically.</span>
            </div>
          </div>
        </div>

        <!-- Stats Bar -->
        <div class="stats-bar">
          <div class="stat">
            <span class="stat-num">898</span>
            <span class="stat-label">POKÉMON</span>
          </div>
          <div class="stat-divider">|</div>
          <div class="stat">
            <span class="stat-num">18</span>
            <span class="stat-label">TYPES</span>
          </div>
          <div class="stat-divider">|</div>
          <div class="stat">
            <span class="stat-num">∞</span>
            <span class="stat-label">POSSIBILITIES</span>
          </div>
        </div>
      </div>

      <!-- Pokemon silhouettes -->
      <div class="silhouettes">
        <img class="sil sil-1" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/149.png" alt="">
        <img class="sil sil-2" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png" alt="">
        <img class="sil sil-3" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/94.png" alt="">
      </div>
    </div>
  `,
  styles: [`
    .landing-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
      background: radial-gradient(ellipse at 50% 50%, #030d1a 0%, #020408 70%);
    }

    /* PARTICLES */
    .particles {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }

    .particle {
      position: absolute;
      width: 2px;
      height: 2px;
      background: var(--primary);
      border-radius: 50%;
      box-shadow: 0 0 6px var(--primary);
      animation: particle-float linear infinite;
    }

    @keyframes particle-float {
      0% { transform: translateY(100vh) scale(0); opacity: 0; }
      10% { opacity: 1; }
      90% { opacity: 1; }
      100% { transform: translateY(-100px) scale(1); opacity: 0; }
    }

    /* RINGS */
    .ring {
      position: absolute;
      border-radius: 50%;
      border: 1px solid rgba(0, 229, 255, 0.1);
      pointer-events: none;
    }

    .ring-1 {
      width: 600px;
      height: 600px;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      animation: rotate360 20s linear infinite;
    }

    .ring-2 {
      width: 900px;
      height: 900px;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      animation: rotate360 35s linear infinite reverse;
      border-style: dashed;
    }

    .ring-3 {
      width: 1200px;
      height: 1200px;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      animation: rotate360 50s linear infinite;
    }

    /* BIG POKEBALL BACKGROUND */
    .bg-pokeball {
      position: absolute;
      width: 500px;
      height: 500px;
      border-radius: 50%;
      overflow: hidden;
      opacity: 0.04;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      border: 3px solid var(--primary);
    }

    .bg-pb-top { height: 195px; background: var(--pokeball-red); }
    .bg-pb-band {
      height: 60px;
      background: #000;
      display: flex;
      align-items: center;
      justify-content: center;
      border-top: 6px solid #333;
      border-bottom: 6px solid #333;
    }
    .bg-pb-btn {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: var(--primary);
      border: 8px solid #000;
    }
    .bg-pb-bottom { height: 195px; background: var(--pokeball-white); }

    /* CONTENT */
    .landing-content {
      position: relative;
      z-index: 10;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 40px;
      padding: 40px 20px;
      animation: slideInUp 0.8s ease;
    }

    /* HEADER */
    .landing-header {
      text-align: center;
    }

    .header-eyebrow {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 20px;
      justify-content: center;
    }

    .eyebrow-line {
      width: 60px;
      height: 1px;
      background: linear-gradient(90deg, transparent, var(--primary));
    }

    .eyebrow-line:last-child {
      background: linear-gradient(90deg, var(--primary), transparent);
    }

    .eyebrow-text {
      font-family: var(--font-mono);
      font-size: 0.7rem;
      color: var(--primary);
      letter-spacing: 0.2em;
    }

    .title {
      display: flex;
      flex-direction: column;
      line-height: 1;
      margin-bottom: 16px;
    }

    .title-line-1 {
      font-family: var(--font-display);
      font-size: clamp(3rem, 8vw, 6rem);
      font-weight: 900;
      color: var(--text-primary);
      letter-spacing: 0.15em;
    }

    .title-line-2 {
      font-family: var(--font-display);
      font-size: clamp(3rem, 8vw, 6rem);
      font-weight: 900;
      color: var(--primary);
      letter-spacing: 0.15em;
      text-shadow: 0 0 20px var(--primary), 0 0 60px var(--primary-glow);
      animation: neon-flicker 6s ease infinite;
    }

    .subtitle {
      font-family: var(--font-mono);
      font-size: 0.75rem;
      color: var(--text-secondary);
      letter-spacing: 0.25em;
    }

    /* LOGIN PANEL */
    .login-panel {
      width: 100%;
      max-width: 460px;
      background: rgba(8, 15, 26, 0.9);
      border: 1px solid var(--border-color);
      backdrop-filter: blur(20px);
      box-shadow:
        0 0 60px rgba(0, 229, 255, 0.08),
        0 30px 60px rgba(0, 0, 0, 0.5);
    }

    .panel-header {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 20px;
      border-bottom: 1px solid var(--border-color);
      background: rgba(0, 229, 255, 0.03);
    }

    .panel-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }

    .panel-dot.red { background: #ff3b30; box-shadow: 0 0 6px #ff3b30; }
    .panel-dot.yellow { background: #ffcc00; box-shadow: 0 0 6px #ffcc00; }
    .panel-dot.green { background: #34c759; box-shadow: 0 0 6px #34c759; }

    .panel-title {
      font-family: var(--font-mono);
      font-size: 0.65rem;
      color: var(--text-dim);
      margin-left: 8px;
      letter-spacing: 0.1em;
    }

    .panel-body {
      padding: 32px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .input-group {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .input-label {
      font-family: var(--font-mono);
      font-size: 0.65rem;
      color: var(--text-secondary);
      letter-spacing: 0.15em;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .label-icon {
      color: var(--primary);
      font-size: 0.5rem;
    }

    .input-wrapper {
      position: relative;
    }

    .trainer-input {
      width: 100%;
      background: rgba(0, 229, 255, 0.03);
      border: 1px solid var(--border-color);
      border-bottom: 2px solid var(--primary);
      color: var(--primary);
      font-family: var(--font-mono);
      font-size: 1rem;
      padding: 14px 18px;
      letter-spacing: 0.1em;
      outline: none;
      transition: all 0.3s ease;
      clip-path: polygon(6px 0%, 100% 0%, calc(100% - 6px) 100%, 0% 100%);
    }

    .trainer-input::placeholder {
      color: var(--text-dim);
      font-size: 0.75rem;
      letter-spacing: 0.2em;
    }

    .trainer-input:focus {
      border-color: var(--primary);
      background: rgba(0, 229, 255, 0.07);
      box-shadow: 0 0 20px rgba(0, 229, 255, 0.15), 0 0 0 1px rgba(0, 229, 255, 0.2);
    }

    .trainer-input:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .error-msg {
      font-family: var(--font-mono);
      font-size: 0.65rem;
      color: var(--secondary);
      letter-spacing: 0.1em;
    }

    /* REGISTER BUTTON */
    .register-btn {
      width: 100%;
      background: linear-gradient(135deg, var(--primary) 0%, #33eeff 100%);
      border: none;
      color: var(--bg-deep);
      font-family: var(--font-display);
      font-size: 0.85rem;
      font-weight: 900;
      letter-spacing: 0.2em;
      padding: 18px 32px;
      cursor: pointer;
      position: relative;
      clip-path: polygon(10px 0%, 100% 0%, calc(100% - 10px) 100%, 0% 100%);
      transition: all 0.3s ease;
      overflow: hidden;
    }

    .register-btn::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
      transition: left 0.5s ease;
    }

    .register-btn:hover::before {
      left: 100%;
    }

    .register-btn:hover:not(:disabled) {
      box-shadow: 0 0 40px var(--primary), 0 0 80px var(--primary-glow);
      transform: translateY(-2px);
    }

    .register-btn:active:not(:disabled) {
      transform: translateY(0);
    }

    .register-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-text, .btn-loading {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
    }

    .btn-icon { font-size: 1.1rem; }
    .btn-arrow { font-size: 1.2rem; margin-left: 4px; }

    .spinner-small {
      width: 16px;
      height: 16px;
      border: 2px solid rgba(0,0,0,0.3);
      border-top-color: var(--bg-deep);
      border-radius: 50%;
      animation: rotate360 0.8s linear infinite;
    }

    .panel-footer {
      border-top: 1px solid var(--border-color);
      padding-top: 16px;
    }

    .footer-text {
      font-family: var(--font-mono);
      font-size: 0.6rem;
      color: var(--text-dim);
      letter-spacing: 0.05em;
      line-height: 1.6;
    }

    /* STATS BAR */
    .stats-bar {
      display: flex;
      align-items: center;
      gap: 24px;
      padding: 16px 32px;
      border: 1px solid var(--border-color);
      background: rgba(0, 229, 255, 0.02);
      clip-path: polygon(12px 0%, 100% 0%, calc(100% - 12px) 100%, 0% 100%);
    }

    .stat {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }

    .stat-num {
      font-family: var(--font-display);
      font-size: 1.4rem;
      font-weight: 900;
      color: var(--primary);
      text-shadow: 0 0 15px var(--primary-glow);
    }

    .stat-label {
      font-family: var(--font-mono);
      font-size: 0.55rem;
      color: var(--text-dim);
      letter-spacing: 0.15em;
    }

    .stat-divider {
      color: var(--border-color);
      font-size: 1.5rem;
    }

    /* SILHOUETTES */
    .silhouettes {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
    }

    .sil {
      position: absolute;
      opacity: 0.05;
      filter: brightness(0) invert(1) sepia(1) saturate(10) hue-rotate(180deg);
    }

    .sil-1 {
      width: 350px;
      right: -80px;
      bottom: -30px;
      animation: float 6s ease-in-out infinite;
    }

    .sil-2 {
      width: 200px;
      left: 5%;
      top: 15%;
      animation: float 8s ease-in-out infinite 2s;
      opacity: 0.03;
    }

    .sil-3 {
      width: 150px;
      right: 8%;
      top: 20%;
      animation: float 7s ease-in-out infinite 1s;
      opacity: 0.04;
    }

    @media (max-width: 600px) {
      .silhouettes { display: none; }
      .stats-bar { gap: 16px; padding: 12px 20px; }
      .ring-2, .ring-3 { display: none; }
    }
  `]
})
export class LandingComponent implements OnInit {
  trainerName = '';
  loading = signal(false);
  error = signal('');
  particles: { style: string }[] = [];

  private trainerState = inject(TrainerStateService);
  private trainerApi = inject(TrainerApiService);
  private router = inject(Router);

  ngOnInit(): void {
    if (this.trainerState.isLoggedIn()) {
      this.router.navigate(['/catalogue']);
      return;
    }
    this.generateParticles();
  }

  generateParticles(): void {
    this.particles = Array.from({ length: 30 }, (_, i) => ({
      style: `
        left: ${Math.random() * 100}%;
        width: ${Math.random() * 3 + 1}px;
        height: ${Math.random() * 3 + 1}px;
        animation-duration: ${Math.random() * 8 + 4}s;
        animation-delay: ${Math.random() * 5}s;
        opacity: ${Math.random() * 0.7 + 0.3};
      `
    }));
  }

  register(): void {
    const name = this.trainerName.trim();
    if (!name) {
      this.error.set('TRAINER NAME REQUIRED');
      return;
    }
    if (name.length < 2) {
      this.error.set('NAME MUST BE AT LEAST 2 CHARACTERS');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.trainerApi.createTrainer(name).subscribe({
      next: (trainer) => {
        this.trainerState.setTrainer(trainer);
        this.router.navigate(['/catalogue']);
      },
      error: () => {
        // Fallback to local only
        this.trainerState.setTrainer({ name, pokemon: [] });
        this.router.navigate(['/catalogue']);
      },
      complete: () => this.loading.set(false)
    });
  }
}
