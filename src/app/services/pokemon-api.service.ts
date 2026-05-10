import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { PokemonListResponse, Pokemon } from '../models/pokemon.model';

@Injectable({
  providedIn: 'root'
})
export class PokemonApiService {
  private baseUrl = 'https://pokeapi.co/api/v2';
  private sessionKey = 'pokemon_list_cache';

  constructor(private http: HttpClient) {}

  getAllPokemon(limit = 151): Observable<PokemonListResponse> {
    const cached = sessionStorage.getItem(this.sessionKey);
    if (cached) {
      return of(JSON.parse(cached));
    }
    return this.http.get<PokemonListResponse>(`${this.baseUrl}/pokemon?limit=${limit}&offset=0`).pipe(
      tap(data => sessionStorage.setItem(this.sessionKey, JSON.stringify(data))),
      catchError(() => of({ count: 0, next: null, previous: null, results: [] }))
    );
  }

  getPokemonDetails(nameOrId: string | number): Observable<Pokemon> {
    return this.http.get<Pokemon>(`${this.baseUrl}/pokemon/${nameOrId}`).pipe(
      catchError(() => of({} as Pokemon))
    );
  }

  getIdFromUrl(url: string): number {
    const parts = url.split('/').filter(Boolean);
    return parseInt(parts[parts.length - 1], 10);
  }

  getImageUrl(id: number): string {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
  }

  getAnimatedUrl(id: number): string {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.gif`;
  }
}
