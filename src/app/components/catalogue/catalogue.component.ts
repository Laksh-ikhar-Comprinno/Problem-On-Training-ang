import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PokemonApiService } from '../../services/pokemon-api.service';
import { TrainerStateService } from '../../services/trainer-state.service';
import { TrainerApiService } from '../../services/trainer-api.service';
import { DisplayPokemon } from '../../models/pokemon.model';

@Component({
  selector: 'app-catalogue',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="catalogue-page">
      <!-- Header -->
      <div class="page-header">
        <div class="header-left">
          <span class="page-tag">// POKÉMON_DATABASE</span>
          <h1 class="page-title">CATALOGUE</h1>
          <p class="page-sub">{{ filteredPokemon().length }} SPECIES DETECTED</p>
        </div>
        <div class="header-right">
          <div class="search-box">
            <span class="search-icon">⌕</span>
            <input
              class="search-input"
              type="text"
              placeholder="SEARCH POKÉMON..."
              [(ngModel)]="searchQuery"
            />
          </div>
          <div class="filter-row">
            @for (filter of typeFilters; track filter) {
              <button
                class="type-filter"
                [class.active]="activeFilter() === filter"
                (click)="setFilter(filter)"
              >{{ filter }}</button>
            }
          </div>
        </div>
      </div>

      <!-- Progress Bar -->
      <div class="progress-section">
        <div class="progress-info">
          <span class="progress-label">COLLECTION PROGRESS</span>
          <span class="progress-count">{{ trainerState.collectedCount() }} / {{ pokemon().length }}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" [style.width.%]="collectionPercent()"></div>
        </div>
        <span class="progress-pct">{{ collectionPercent().toFixed(1) }}%</span>
      </div>

      <!-- Loading State -->
      @if (loading()) {
        <div class="loading-screen">
          <div class="pokeball-loader">
            <div class="pb-loader-top"></div>
            <div class="pb-loader-band">
              <div class="pb-loader-btn"></div>
            </div>
            <div class="pb-loader-bottom"></div>
          </div>
          <p class="loading-text">SCANNING DATABASE<span class="dots">...</span></p>
        </div>
      }

      <!-- Grid -->
      @if (!loading()) {
        <div class="pokemon-grid">
          @for (poke of filteredPokemon(); track poke.id) {
            <div
              class="poke-card"
              [class.collected]="poke.collected"
              [class.catching]="catchingId() === poke.id"
            >
              <!-- Collected glow overlay -->
              @if (poke.collected) {
                <div class="collected-overlay">
                  <div class="collected-ring"></div>
                </div>
              }

              <!-- Pokemon Number -->
              <span class="poke-number">#{{ poke.id.toString().padStart(3, '0') }}</span>

              <!-- Pokeball collected indicator -->
              @if (poke.collected) {
                <div class="poke-ball-badge">
                  <div class="mini-pb">
                    <div class="mini-pb-top"></div>
                    <div class="mini-pb-band"><div class="mini-pb-btn"></div></div>
                    <div class="mini-pb-bottom"></div>
                  </div>
                </div>
              }

              <!-- Image -->
              <div class="poke-image-wrap">
                <div class="poke-glow-ring" [class.active]="poke.collected"></div>
                <img
                  class="poke-image"
                  [src]="poke.imageUrl"
                  [alt]="poke.name"
                  loading="lazy"
                  (error)="onImageError($event, poke)"
                />
                @if (catchingId() === poke.id) {
                  <div class="catch-animation">
                    <div class="catch-ring r1"></div>
                    <div class="catch-ring r2"></div>
                    <div class="catch-ring r3"></div>
                  </div>
                }
              </div>

              <!-- Name -->
              <div class="poke-info">
                <h3 class="poke-name">{{ poke.name.toUpperCase() }}</h3>
              </div>

              <!-- Action Button -->
              <button
                class="catch-btn"
                [class.release-btn]="poke.collected"
                (click)="toggleCatch(poke)"
                [disabled]="catchingId() !== null"
              >
                @if (catchingId() === poke.id) {
                  <span class="btn-catching">
                    <span class="mini-spin">◌</span>
                    CATCHING...
                  </span>
                } @else if (poke.collected) {
                  <span>⊖ RELEASE</span>
                } @else {
                  <span>⊕ CATCH</span>
                }
              </button>
            </div>
          }

          @if (filteredPokemon().length === 0 && !loading()) {
            <div class="no-results">
              <span class="no-results-icon">?</span>
              <p>NO POKÉMON FOUND</p>
              <span>Try a different search</span>
            </div>
          }
        </div>
      }
    </div>

    <!-- Toast notification -->
    @if (toast()) {
      <div class="toast" [class.toast-release]="toastRelease()">
        {{ toast() }}
      </div>
    }
  `,
  styles: [`
    .catalogue-page {
      padding: 32px;
      max-width: 1600px;
      margin: 0 auto;
      animation: slideInUp 0.5s ease;
    }

    /* HEADER */
    .page-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 24px;
      margin-bottom: 32px;
      flex-wrap: wrap;
    }

    .header-left {}

    .page-tag {
      font-family: var(--font-mono);
      font-size: 0.65rem;
      color: var(--primary);
      letter-spacing: 0.2em;
      display: block;
      margin-bottom: 6px;
    }

    .page-title {
      font-family: var(--font-display);
      font-size: 2.5rem;
      font-weight: 900;
      color: var(--text-primary);
      letter-spacing: 0.1em;
      line-height: 1;
    }

    .page-sub {
      font-family: var(--font-mono);
      font-size: 0.7rem;
      color: var(--text-secondary);
      margin-top: 6px;
      letter-spacing: 0.1em;
    }

    .header-right {
      display: flex;
      flex-direction: column;
      gap: 12px;
      min-width: 300px;
    }

    .search-box {
      display: flex;
      align-items: center;
      border: 1px solid var(--border-color);
      background: var(--bg-card);
      overflow: hidden;
      clip-path: polygon(6px 0%, 100% 0%, calc(100% - 6px) 100%, 0% 100%);
    }

    .search-icon {
      padding: 0 14px;
      color: var(--primary);
      font-size: 1.2rem;
    }

    .search-input {
      flex: 1;
      background: transparent;
      border: none;
      color: var(--primary);
      font-family: var(--font-mono);
      font-size: 0.8rem;
      padding: 12px 0;
      outline: none;
      letter-spacing: 0.1em;
    }

    .search-input::placeholder {
      color: var(--text-dim);
      font-size: 0.7rem;
      letter-spacing: 0.15em;
    }

    .filter-row {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .type-filter {
      font-family: var(--font-mono);
      font-size: 0.6rem;
      letter-spacing: 0.1em;
      padding: 5px 12px;
      border: 1px solid var(--border-color);
      background: transparent;
      color: var(--text-secondary);
      cursor: pointer;
      transition: all 0.2s ease;
      clip-path: polygon(4px 0%, 100% 0%, calc(100% - 4px) 100%, 0% 100%);
    }

    .type-filter:hover, .type-filter.active {
      border-color: var(--primary);
      color: var(--primary);
      background: rgba(0, 229, 255, 0.05);
    }

    /* PROGRESS */
    .progress-section {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 32px;
      padding: 16px 20px;
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%);
    }

    .progress-info {
      display: flex;
      flex-direction: column;
      min-width: 140px;
    }

    .progress-label {
      font-family: var(--font-mono);
      font-size: 0.55rem;
      color: var(--text-dim);
      letter-spacing: 0.15em;
    }

    .progress-count {
      font-family: var(--font-display);
      font-size: 1rem;
      color: var(--primary);
      font-weight: 700;
    }

    .progress-track {
      flex: 1;
      height: 6px;
      background: var(--bg-void);
      border: 1px solid var(--border-color);
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--primary), var(--accent-green));
      transition: width 0.6s ease;
      box-shadow: 0 0 10px var(--primary-glow);
    }

    .progress-pct {
      font-family: var(--font-mono);
      font-size: 0.75rem;
      color: var(--accent-green);
      min-width: 50px;
      text-align: right;
    }

    /* LOADING */
    .loading-screen {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 32px;
      min-height: 400px;
    }

    .pokeball-loader {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      overflow: hidden;
      border: 3px solid var(--primary);
      animation: pokeball-spin 1.5s ease-in-out infinite;
      box-shadow: 0 0 30px var(--primary-glow);
    }

    .pb-loader-top { height: 28px; background: var(--pokeball-red); }
    .pb-loader-band {
      height: 24px;
      background: #000;
      display: flex;
      align-items: center;
      justify-content: center;
      border-top: 3px solid #333;
      border-bottom: 3px solid #333;
    }
    .pb-loader-btn {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: var(--primary);
      border: 3px solid #000;
      box-shadow: 0 0 10px var(--primary);
    }
    .pb-loader-bottom { height: 28px; background: #f0f0f0; }

    .loading-text {
      font-family: var(--font-display);
      font-size: 0.9rem;
      color: var(--primary);
      letter-spacing: 0.3em;
    }

    .dots {
      animation: type-cursor 1.2s ease infinite;
    }

    /* GRID */
    .pokemon-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
      gap: 16px;
    }

    /* POKEMON CARD */
    .poke-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px 16px 16px;
      gap: 10px;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      cursor: default;
    }

    .poke-card::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(0,229,255,0.03) 0%, transparent 100%);
      pointer-events: none;
    }

    .poke-card:hover {
      border-color: var(--primary);
      transform: translateY(-4px) scale(1.02);
      box-shadow:
        0 20px 40px rgba(0,0,0,0.4),
        0 0 30px rgba(0, 229, 255, 0.15);
    }

    .poke-card.collected {
      border-color: var(--accent-green);
      background: linear-gradient(180deg, rgba(0,255,136,0.05) 0%, var(--bg-card) 100%);
    }

    .poke-card.collected:hover {
      border-color: var(--accent-green);
      box-shadow:
        0 20px 40px rgba(0,0,0,0.4),
        0 0 30px rgba(0, 255, 136, 0.2);
    }

    .poke-card.catching {
      animation: catch-pulse 0.5s ease infinite alternate;
    }

    @keyframes catch-pulse {
      from { border-color: var(--primary); box-shadow: 0 0 20px var(--primary-glow); }
      to { border-color: var(--accent-gold); box-shadow: 0 0 40px rgba(255, 215, 0, 0.4); }
    }

    /* COLLECTED OVERLAY */
    .collected-overlay {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }

    .collected-ring {
      position: absolute;
      inset: 4px;
      border: 1px solid rgba(0, 255, 136, 0.2);
      animation: pulse-ring 2s ease infinite;
    }

    @keyframes pulse-ring {
      0%, 100% { opacity: 0.3; transform: scale(1); }
      50% { opacity: 0.8; transform: scale(1.02); }
    }

    .poke-number {
      font-family: var(--font-mono);
      font-size: 0.55rem;
      color: var(--text-dim);
      letter-spacing: 0.1em;
      align-self: flex-start;
    }

    /* POKEBALL BADGE */
    .poke-ball-badge {
      position: absolute;
      top: 8px;
      right: 8px;
    }

    .mini-pb {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      overflow: hidden;
      border: 1.5px solid var(--accent-green);
      box-shadow: 0 0 8px rgba(0, 255, 136, 0.6);
      animation: pulse-glow 2s ease infinite;
    }

    .mini-pb-top { height: 6px; background: var(--pokeball-red); }
    .mini-pb-band {
      height: 6px;
      background: #000;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .mini-pb-btn {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--accent-green);
    }
    .mini-pb-bottom { height: 6px; background: #f0f0f0; }

    /* IMAGE */
    .poke-image-wrap {
      position: relative;
      width: 110px;
      height: 110px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .poke-glow-ring {
      position: absolute;
      width: 100px;
      height: 100px;
      border-radius: 50%;
      border: 1px solid transparent;
      transition: all 0.3s ease;
    }

    .poke-glow-ring.active {
      border-color: rgba(0, 255, 136, 0.4);
      box-shadow: 0 0 20px rgba(0, 255, 136, 0.2);
      animation: rotate360 4s linear infinite;
    }

    .poke-image {
      width: 100px;
      height: 100px;
      object-fit: contain;
      position: relative;
      z-index: 1;
      transition: all 0.3s ease;
      filter: drop-shadow(0 4px 12px rgba(0,0,0,0.5));
    }

    .poke-card:hover .poke-image {
      transform: scale(1.1) translateY(-4px);
      filter: drop-shadow(0 8px 20px rgba(0,229,255,0.3));
    }

    .poke-card.collected .poke-image {
      filter: drop-shadow(0 4px 12px rgba(0,255,136,0.3));
    }

    /* CATCH ANIMATION */
    .catch-animation {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
    }

    .catch-ring {
      position: absolute;
      border-radius: 50%;
      border: 2px solid var(--primary);
      animation: energy-wave 1s ease-out infinite;
    }

    .catch-ring.r1 { width: 60px; height: 60px; animation-delay: 0s; }
    .catch-ring.r2 { width: 90px; height: 90px; animation-delay: 0.2s; }
    .catch-ring.r3 { width: 120px; height: 120px; animation-delay: 0.4s; }

    /* INFO */
    .poke-info { text-align: center; }

    .poke-name {
      font-family: var(--font-display);
      font-size: 0.7rem;
      font-weight: 700;
      color: var(--text-primary);
      letter-spacing: 0.08em;
    }

    /* CATCH BUTTON */
    .catch-btn {
      width: 100%;
      font-family: var(--font-display);
      font-size: 0.65rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      padding: 10px;
      border: 1px solid var(--primary);
      background: rgba(0, 229, 255, 0.05);
      color: var(--primary);
      cursor: pointer;
      transition: all 0.15s ease;
      clip-path: polygon(5px 0%, 100% 0%, calc(100% - 5px) 100%, 0% 100%);
      position: relative;
      overflow: hidden;
    }

    .catch-btn::before {
      content: '';
      position: absolute;
      inset: 0;
      background: var(--primary);
      transform: scaleX(0);
      transform-origin: left;
      transition: transform 0.15s ease;
    }

    .catch-btn:hover::before {
      transform: scaleX(1);
    }

    .catch-btn:hover {
      color: var(--bg-deep);
      box-shadow: 0 0 20px var(--primary-glow);
    }

    .catch-btn span {
      position: relative;
      z-index: 1;
    }

    .catch-btn.release-btn {
      border-color: var(--secondary);
      color: var(--secondary);
      background: rgba(255, 61, 113, 0.05);
    }

    .catch-btn.release-btn::before {
      background: var(--secondary);
    }

    .catch-btn.release-btn:hover {
      color: white;
      box-shadow: 0 0 20px var(--secondary-glow);
    }

    .catch-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-catching {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }

    .mini-spin {
      animation: rotate360 0.6s linear infinite;
      display: inline-block;
    }

    /* NO RESULTS */
    .no-results {
      grid-column: 1 / -1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 80px;
      color: var(--text-dim);
    }

    .no-results-icon {
      font-size: 3rem;
      color: var(--border-color);
    }

    .no-results p {
      font-family: var(--font-display);
      font-size: 1rem;
      letter-spacing: 0.2em;
    }

    .no-results span {
      font-family: var(--font-mono);
      font-size: 0.7rem;
    }

    /* TOAST */
    .toast {
      position: fixed;
      bottom: 32px;
      right: 32px;
      background: var(--accent-green);
      color: var(--bg-deep);
      font-family: var(--font-display);
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.15em;
      padding: 14px 24px;
      clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%);
      animation: slideInUp 0.3s ease, fadeOut 0.3s ease 2s forwards;
      z-index: 9999;
      box-shadow: 0 0 30px rgba(0, 255, 136, 0.4);
    }

    .toast.toast-release {
      background: var(--secondary);
      box-shadow: 0 0 30px var(--secondary-glow);
    }

    @keyframes fadeOut {
      to { opacity: 0; transform: translateY(20px); }
    }

    @media (max-width: 768px) {
      .catalogue-page { padding: 16px; }
      .pokemon-grid { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
      .page-header { flex-direction: column; }
      .header-right { min-width: unset; width: 100%; }
    }
  `]
})
export class CatalogueComponent implements OnInit {
  pokemon = signal<DisplayPokemon[]>([]);
  loading = signal(true);
  catchingId = signal<number | null>(null);
  searchQuery = '';
  activeFilter = signal('ALL');
  toast = signal('');
  toastRelease = signal(false);
  private toastTimer: any;

  typeFilters = ['ALL', 'COLLECTED', 'UNCAUGHT'];

  trainerState = inject(TrainerStateService);
  private pokemonApi = inject(PokemonApiService);
  private trainerApi = inject(TrainerApiService);

  collectionPercent = computed(() => {
    const total = this.pokemon().length;
    if (total === 0) return 0;
    return (this.trainerState.collectedCount() / total) * 100;
  });

  filteredPokemon = computed(() => {
    let list = this.pokemon();
    const q = this.searchQuery.toLowerCase();
    if (q) {
      list = list.filter(p => p.name.includes(q) || p.id.toString().includes(q));
    }
    const f = this.activeFilter();
    if (f === 'COLLECTED') list = list.filter(p => p.collected);
    if (f === 'UNCAUGHT') list = list.filter(p => !p.collected);
    return list;
  });

  ngOnInit(): void {
    this.loadPokemon();
  }

  loadPokemon(): void {
    this.loading.set(true);
    this.pokemonApi.getAllPokemon(151).subscribe({
      next: (response) => {
        const list: DisplayPokemon[] = response.results.map(p => {
          const id = this.pokemonApi.getIdFromUrl(p.url);
          return {
            name: p.name,
            url: p.url,
            id,
            imageUrl: this.pokemonApi.getImageUrl(id),
            collected: this.trainerState.isPokemonCollected(id)
          };
        });
        this.pokemon.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  setFilter(filter: string): void {
    this.activeFilter.set(filter);
  }

  toggleCatch(poke: DisplayPokemon): void {
    if (this.catchingId() !== null) return;

    if (poke.collected) {
      this.releasePokemon(poke);
    } else {
      this.catchPokemon(poke);
    }
  }

  catchPokemon(poke: DisplayPokemon): void {
    this.catchingId.set(poke.id);

    setTimeout(() => {
      this.trainerState.addPokemon({ id: poke.id, name: poke.name });
      const trainerId = this.trainerState.trainerId();
      if (trainerId) {
        this.trainerApi.addPokemon(trainerId, { id: poke.id, name: poke.name }).subscribe();
      }

      this.updateCardState(poke.id, true);
      this.catchingId.set(null);
      this.showToast(`⚡ ${poke.name.toUpperCase()} CAUGHT!`, false);
    }, 800);
  }

  releasePokemon(poke: DisplayPokemon): void {
    this.trainerState.removePokemon(poke.id);
    const trainerId = this.trainerState.trainerId();
    if (trainerId) {
      this.trainerApi.removePokemon(trainerId, poke.id).subscribe();
    }
    this.updateCardState(poke.id, false);
    this.showToast(`${poke.name.toUpperCase()} RELEASED`, true);
  }

  updateCardState(id: number, collected: boolean): void {
    this.pokemon.update(list =>
      list.map(p => p.id === id ? { ...p, collected } : p)
    );
  }

  showToast(msg: string, isRelease: boolean): void {
    clearTimeout(this.toastTimer);
    this.toast.set(msg);
    this.toastRelease.set(isRelease);
    this.toastTimer = setTimeout(() => this.toast.set(''), 2500);
  }

  onImageError(event: Event, poke: DisplayPokemon): void {
    const img = event.target as HTMLImageElement;
    img.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${poke.id}.png`;
  }
}
