import { Component, inject, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TrainerStateService } from '../../services/trainer-state.service';
import { TrainerApiService } from '../../services/trainer-api.service';
import { PokemonApiService } from '../../services/pokemon-api.service';
import { CollectedPokemon } from '../../models/pokemon.model';

@Component({
  selector: 'app-trainer',
  standalone: true,
  template: `
    <div class="trainer-page">
      <!-- Hero Section -->
      <div class="trainer-hero">
        <div class="hero-bg-pattern"></div>
        <div class="trainer-avatar-wrap">
          <div class="avatar-rings">
            <div class="a-ring r1"></div>
            <div class="a-ring r2"></div>
            <div class="a-ring r3"></div>
          </div>
          <div class="trainer-avatar">
            <span class="avatar-icon">🏆</span>
          </div>
        </div>
        <div class="trainer-info">
          <span class="trainer-rank">POKÉMON TRAINER</span>
          <h1 class="trainer-name-display">{{ trainerState.trainerName() }}</h1>
          <div class="trainer-stats">
            <div class="t-stat">
              <span class="t-stat-val">{{ trainerState.collectedCount() }}</span>
              <span class="t-stat-label">CAUGHT</span>
            </div>
            <div class="t-stat-sep"></div>
            <div class="t-stat">
              <span class="t-stat-val">{{ getStreak() }}</span>
              <span class="t-stat-label">STREAK</span>
            </div>
            <div class="t-stat-sep"></div>
            <div class="t-stat">
              <span class="t-stat-val">{{ getRank() }}</span>
              <span class="t-stat-label">RANK</span>
            </div>
          </div>
        </div>
        <button class="go-catch-btn" (click)="goToCatalogue()">
          <span>⚡ CATCH MORE</span>
        </button>
      </div>

      <!-- Collection Section -->
      <div class="collection-section">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-tag">// MY_COLLECTION</span>
            <h2 class="section-title">POKÉMON TEAM</h2>
          </div>
          @if (trainerState.collectedCount() > 0) {
            <span class="collection-badge">{{ trainerState.collectedCount() }} CAUGHT</span>
          }
        </div>

        @if (trainerState.collectedCount() === 0) {
          <div class="empty-state">
            <div class="empty-pokeball">
              <div class="ep-top"></div>
              <div class="ep-band"><div class="ep-btn"></div></div>
              <div class="ep-bottom"></div>
            </div>
            <h3>YOUR COLLECTION IS EMPTY</h3>
            <p>Head to the Catalogue to start catching Pokémon!</p>
            <button class="btn-primary" (click)="goToCatalogue()">
              VIEW CATALOGUE →
            </button>
          </div>
        }

        @if (trainerState.collectedCount() > 0) {
          <div class="collection-grid">
            @for (poke of trainerState.collectedPokemon(); track poke.id) {
              <div class="collected-card" [class.releasing]="releasingId() === poke.id">
                <div class="card-glow"></div>

                <!-- Number -->
                <span class="card-num">#{{ poke.id.toString().padStart(3, '0') }}</span>

                <!-- Pokeball top-right -->
                <div class="card-pokeball">
                  <div class="cp-top"></div>
                  <div class="cp-band"><div class="cp-btn"></div></div>
                  <div class="cp-bottom"></div>
                </div>

                <!-- Image -->
                <div class="card-img-wrap">
                  <div class="img-halo"></div>
                  <img
                    class="card-img"
                    [src]="getImageUrl(poke.id)"
                    [alt]="poke.name"
                    loading="lazy"
                  />
                </div>

                <!-- Info -->
                <div class="card-details">
                  <h3 class="card-name">{{ poke.name.toUpperCase() }}</h3>
                  <div class="card-id">NO.{{ poke.id.toString().padStart(3, '0') }}</div>
                </div>

                <!-- Release button -->
                <button
                  class="release-btn"
                  (click)="release(poke)"
                  [disabled]="releasingId() !== null"
                >
                  @if (releasingId() === poke.id) {
                    <span class="releasing-text">RELEASING...</span>
                  } @else {
                    <span>⊖ RELEASE</span>
                  }
                </button>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .trainer-page {
      animation: slideInUp 0.5s ease;
    }

    /* HERO */
    .trainer-hero {
      position: relative;
      display: flex;
      align-items: center;
      gap: 40px;
      padding: 48px 48px;
      background: linear-gradient(135deg, rgba(0, 229, 255, 0.06) 0%, rgba(4,8,16,0) 60%);
      border-bottom: 1px solid var(--border-color);
      overflow: hidden;
    }

    .hero-bg-pattern {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(rgba(0,229,255,0.04) 1px, transparent 1px),
        linear-gradient(90deg, rgba(0,229,255,0.04) 1px, transparent 1px);
      background-size: 30px 30px;
      pointer-events: none;
    }

    /* AVATAR */
    .trainer-avatar-wrap {
      position: relative;
      flex-shrink: 0;
    }

    .avatar-rings {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
    }

    .a-ring {
      position: absolute;
      border-radius: 50%;
      border: 1px solid rgba(0, 229, 255, 0.2);
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
    }

    .a-ring.r1 { width: 100px; height: 100px; animation: rotate360 8s linear infinite; }
    .a-ring.r2 { width: 130px; height: 130px; animation: rotate360 12s linear infinite reverse; border-style: dashed; }
    .a-ring.r3 { width: 160px; height: 160px; animation: rotate360 16s linear infinite; }

    .trainer-avatar {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: linear-gradient(135deg, rgba(0,229,255,0.2), rgba(0,229,255,0.05));
      border: 2px solid var(--primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2rem;
      position: relative;
      z-index: 1;
      box-shadow: 0 0 30px var(--primary-glow);
    }

    /* TRAINER INFO */
    .trainer-info {
      flex: 1;
      position: relative;
      z-index: 1;
    }

    .trainer-rank {
      font-family: var(--font-mono);
      font-size: 0.65rem;
      color: var(--primary);
      letter-spacing: 0.25em;
      display: block;
      margin-bottom: 8px;
    }

    .trainer-name-display {
      font-family: var(--font-display);
      font-size: clamp(1.5rem, 4vw, 2.8rem);
      font-weight: 900;
      color: var(--accent-gold);
      text-shadow: 0 0 20px rgba(255,215,0,0.5);
      letter-spacing: 0.08em;
      margin-bottom: 20px;
    }

    .trainer-stats {
      display: flex;
      align-items: center;
      gap: 24px;
    }

    .t-stat {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .t-stat-val {
      font-family: var(--font-display);
      font-size: 1.6rem;
      font-weight: 900;
      color: var(--primary);
    }

    .t-stat-label {
      font-family: var(--font-mono);
      font-size: 0.55rem;
      color: var(--text-dim);
      letter-spacing: 0.15em;
    }

    .t-stat-sep {
      width: 1px;
      height: 36px;
      background: var(--border-color);
    }

    .go-catch-btn {
      font-family: var(--font-display);
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.15em;
      color: var(--bg-deep);
      background: linear-gradient(135deg, var(--primary), #33eeff);
      border: none;
      padding: 16px 28px;
      cursor: pointer;
      clip-path: polygon(10px 0%, 100% 0%, calc(100% - 10px) 100%, 0% 100%);
      transition: all 0.2s ease;
      box-shadow: 0 0 20px var(--primary-glow);
      position: relative;
      z-index: 1;
      flex-shrink: 0;
    }

    .go-catch-btn:hover {
      box-shadow: 0 0 40px var(--primary);
      transform: translateY(-2px);
    }

    /* COLLECTION */
    .collection-section {
      padding: 40px 48px;
    }

    .section-header {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      margin-bottom: 32px;
    }

    .section-tag {
      font-family: var(--font-mono);
      font-size: 0.65rem;
      color: var(--primary);
      letter-spacing: 0.2em;
      display: block;
      margin-bottom: 6px;
    }

    .section-title {
      font-family: var(--font-display);
      font-size: 1.8rem;
      font-weight: 900;
      color: var(--text-primary);
      letter-spacing: 0.1em;
    }

    .collection-badge {
      font-family: var(--font-mono);
      font-size: 0.7rem;
      color: var(--accent-green);
      border: 1px solid var(--accent-green);
      padding: 6px 16px;
      clip-path: polygon(6px 0%, 100% 0%, calc(100% - 6px) 100%, 0% 100%);
      letter-spacing: 0.1em;
    }

    /* EMPTY STATE */
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
      padding: 80px;
      text-align: center;
      border: 1px dashed var(--border-color);
    }

    .empty-pokeball {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      overflow: hidden;
      border: 2px solid var(--border-color);
      opacity: 0.4;
    }

    .ep-top { height: 28px; background: #444; }
    .ep-band {
      height: 24px;
      background: #222;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .ep-btn {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: #555;
      border: 3px solid #222;
    }
    .ep-bottom { height: 28px; background: #333; }

    .empty-state h3 {
      font-family: var(--font-display);
      font-size: 1rem;
      color: var(--text-secondary);
      letter-spacing: 0.15em;
    }

    .empty-state p {
      font-family: var(--font-mono);
      font-size: 0.75rem;
      color: var(--text-dim);
    }

    /* COLLECTION GRID */
    .collection-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 20px;
    }

    /* COLLECTED CARD */
    .collected-card {
      background: var(--bg-card);
      border: 1px solid rgba(0, 255, 136, 0.25);
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24px 20px 18px;
      gap: 12px;
      transition: all 0.3s ease;
    }

    .collected-card::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(0,255,136,0.05) 0%, transparent 50%);
      pointer-events: none;
    }

    .collected-card:hover {
      border-color: var(--accent-green);
      transform: translateY(-4px);
      box-shadow:
        0 20px 40px rgba(0,0,0,0.4),
        0 0 30px rgba(0, 255, 136, 0.15);
    }

    .collected-card.releasing {
      opacity: 0.5;
      pointer-events: none;
      animation: fadeOut 0.5s ease forwards;
    }

    .card-glow {
      position: absolute;
      top: -30px;
      left: 50%;
      transform: translateX(-50%);
      width: 100px;
      height: 60px;
      background: radial-gradient(ellipse, rgba(0,255,136,0.15), transparent);
      pointer-events: none;
    }

    .card-num {
      font-family: var(--font-mono);
      font-size: 0.55rem;
      color: var(--text-dim);
      letter-spacing: 0.1em;
      align-self: flex-start;
    }

    /* Card pokeball */
    .card-pokeball {
      position: absolute;
      top: 10px;
      right: 10px;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      overflow: hidden;
      border: 1.5px solid var(--accent-green);
      box-shadow: 0 0 10px rgba(0, 255, 136, 0.5);
    }

    .cp-top { height: 8px; background: var(--pokeball-red); }
    .cp-band {
      height: 8px;
      background: #000;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .cp-btn {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--accent-green);
    }
    .cp-bottom { height: 8px; background: #f0f0f0; }

    /* Image */
    .card-img-wrap {
      position: relative;
      width: 120px;
      height: 120px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .img-halo {
      position: absolute;
      width: 100px;
      height: 100px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(0,255,136,0.15), transparent 70%);
    }

    .card-img {
      width: 110px;
      height: 110px;
      object-fit: contain;
      position: relative;
      z-index: 1;
      filter: drop-shadow(0 4px 16px rgba(0, 255, 136, 0.3));
      transition: transform 0.3s ease;
      animation: float 4s ease-in-out infinite;
    }

    .collected-card:hover .card-img {
      transform: scale(1.1) translateY(-4px);
    }

    /* Details */
    .card-details {
      text-align: center;
    }

    .card-name {
      font-family: var(--font-display);
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--text-primary);
      letter-spacing: 0.08em;
    }

    .card-id {
      font-family: var(--font-mono);
      font-size: 0.6rem;
      color: var(--accent-green);
      letter-spacing: 0.1em;
      margin-top: 4px;
    }

    /* Release button */
    .release-btn {
      width: 100%;
      font-family: var(--font-display);
      font-size: 0.65rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      padding: 10px;
      border: 1px solid var(--secondary);
      background: rgba(255, 61, 113, 0.05);
      color: var(--secondary);
      cursor: pointer;
      transition: all 0.15s ease;
      clip-path: polygon(5px 0%, 100% 0%, calc(100% - 5px) 100%, 0% 100%);
      position: relative;
      overflow: hidden;
    }

    .release-btn::before {
      content: '';
      position: absolute;
      inset: 0;
      background: var(--secondary);
      transform: scaleX(0);
      transform-origin: left;
      transition: transform 0.15s ease;
    }

    .release-btn:hover::before {
      transform: scaleX(1);
    }

    .release-btn:hover {
      color: white;
      box-shadow: 0 0 20px var(--secondary-glow);
    }

    .release-btn span {
      position: relative;
      z-index: 1;
    }

    .release-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .releasing-text {
      position: relative;
      z-index: 1;
      animation: type-cursor 0.5s ease infinite;
    }

    @media (max-width: 768px) {
      .trainer-hero {
        flex-wrap: wrap;
        padding: 24px;
        gap: 24px;
      }
      .collection-section { padding: 24px; }
      .collection-grid { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; }
    }
  `]
})
export class TrainerComponent implements OnInit {
  trainerState = inject(TrainerStateService);
  private trainerApi = inject(TrainerApiService);
  private pokemonApi = inject(PokemonApiService);
  private router = inject(Router);

  releasingId = signal<number | null>(null);

  ngOnInit(): void {
    if (!this.trainerState.isLoggedIn()) {
      this.router.navigate(['/']);
    }
  }

  getImageUrl(id: number): string {
    return this.pokemonApi.getImageUrl(id);
  }

  getRank(): string {
    const count = this.trainerState.collectedCount();
    if (count >= 100) return 'MASTER';
    if (count >= 50) return 'ELITE';
    if (count >= 20) return 'ACE';
    if (count >= 5) return 'ROOKIE';
    return 'NOVICE';
  }

  getStreak(): number {
    return this.trainerState.collectedCount();
  }

  release(poke: CollectedPokemon): void {
    this.releasingId.set(poke.id);
    setTimeout(() => {
      this.trainerState.removePokemon(poke.id);
      const trainerId = this.trainerState.trainerId();
      if (trainerId) {
        this.trainerApi.removePokemon(trainerId, poke.id).subscribe();
      }
      this.releasingId.set(null);
    }, 400);
  }

  goToCatalogue(): void {
    this.router.navigate(['/catalogue']);
  }
}
