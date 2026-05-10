import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Trainer, CollectedPokemon } from '../models/pokemon.model';

@Injectable({
  providedIn: 'root'
})
export class TrainerApiService {
  private baseUrl = 'https://noroff-pokeapi.herokuapp.com/api/v1';

  constructor(private http: HttpClient) {}

  createTrainer(name: string): Observable<Trainer> {
    return this.http.post<Trainer>(`${this.baseUrl}/trainer`, { name }).pipe(
      catchError(() => {
        // Fallback: return mock for demo if API is down
        return of({ id: Date.now(), name, pokemon: [] });
      })
    );
  }

  getTrainer(name: string): Observable<Trainer[]> {
    return this.http.get<Trainer[]>(`${this.baseUrl}/trainer?name=${name}`).pipe(
      catchError(() => of([]))
    );
  }

  addPokemon(trainerId: number, pokemon: CollectedPokemon): Observable<any> {
    return this.http.post(`${this.baseUrl}/trainer/${trainerId}/pokemon`, pokemon).pipe(
      catchError(() => of(null))
    );
  }

  removePokemon(trainerId: number, pokemonId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/trainer/${trainerId}/pokemon/${pokemonId}`).pipe(
      catchError(() => of(null))
    );
  }

  updateTrainerPokemon(trainerId: number, pokemon: CollectedPokemon[]): Observable<any> {
    return this.http.put(`${this.baseUrl}/trainer/${trainerId}`, { pokemon }).pipe(
      catchError(() => of(null))
    );
  }
}
