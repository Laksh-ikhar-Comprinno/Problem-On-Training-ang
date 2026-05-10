export interface Trainer {
  id?: number;
  name: string;
  pokemon?: CollectedPokemon[];
}

export interface CollectedPokemon {
  id: number;
  name: string;
  url?: string;
}

export interface PokemonListItem {
  name: string;
  url: string;
}

export interface PokemonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: PokemonListItem[];
}

export interface PokemonSprites {
  front_default: string;
  front_shiny: string;
  other: {
    'official-artwork': {
      front_default: string;
    };
    dream_world: {
      front_default: string;
    };
  };
}

export interface PokemonType {
  slot: number;
  type: {
    name: string;
    url: string;
  };
}

export interface PokemonStat {
  base_stat: number;
  stat: {
    name: string;
  };
}

export interface Pokemon {
  id: number;
  name: string;
  sprites: PokemonSprites;
  types: PokemonType[];
  stats: PokemonStat[];
  height: number;
  weight: number;
  base_experience: number;
}

export interface DisplayPokemon {
  name: string;
  url: string;
  id: number;
  imageUrl: string;
  collected: boolean;
  details?: Pokemon;
}
