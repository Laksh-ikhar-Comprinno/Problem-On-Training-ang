import { Injectable, signal, computed } from '@angular/core';
import { CollectedPokemon, Trainer } from '../models/pokemon.model';

@Injectable({
  providedIn: 'root'
})
export class TrainerStateService {
  private _trainerName = signal<string>('');
  private _trainerId = signal<number | null>(null);
  private _collectedPokemon = signal<CollectedPokemon[]>([]);

  readonly trainerName = computed(() => this._trainerName());
  readonly trainerId = computed(() => this._trainerId());
  readonly collectedPokemon = computed(() => this._collectedPokemon());
  readonly isLoggedIn = computed(() => !!this._trainerName());
  readonly collectedCount = computed(() => this._collectedPokemon().length);

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    const name = localStorage.getItem('trainer_name') || '';
    const id = localStorage.getItem('trainer_id');
    const pokemon = localStorage.getItem('trainer_pokemon');

    this._trainerName.set(name);
    this._trainerId.set(id ? parseInt(id, 10) : null);
    this._collectedPokemon.set(pokemon ? JSON.parse(pokemon) : []);
  }

  setTrainer(trainer: Trainer): void {
    this._trainerName.set(trainer.name);
    this._trainerId.set(trainer.id ?? null);
    this._collectedPokemon.set(trainer.pokemon || []);

    localStorage.setItem('trainer_name', trainer.name);
    if (trainer.id) localStorage.setItem('trainer_id', String(trainer.id));
    localStorage.setItem('trainer_pokemon', JSON.stringify(trainer.pokemon || []));
  }

  addPokemon(pokemon: CollectedPokemon): void {
    const current = this._collectedPokemon();
    if (!current.find(p => p.id === pokemon.id)) {
      const updated = [...current, pokemon];
      this._collectedPokemon.set(updated);
      localStorage.setItem('trainer_pokemon', JSON.stringify(updated));
    }
  }

  removePokemon(pokemonId: number): void {
    const updated = this._collectedPokemon().filter(p => p.id !== pokemonId);
    this._collectedPokemon.set(updated);
    localStorage.setItem('trainer_pokemon', JSON.stringify(updated));
  }

  isPokemonCollected(pokemonId: number): boolean {
    return this._collectedPokemon().some(p => p.id === pokemonId);
  }

  logout(): void {
    this._trainerName.set('');
    this._trainerId.set(null);
    this._collectedPokemon.set([]);
    localStorage.removeItem('trainer_name');
    localStorage.removeItem('trainer_id');
    localStorage.removeItem('trainer_pokemon');
  }
}
