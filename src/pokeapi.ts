import { Cache } from "./pokecache.js";

export class PokeAPI {
    
    private static readonly baseURL = "https://pokeapi.co/api/v2";
    private static pokeCache: Cache = new Cache(100_000);

    constructor() { 

    }

    async fetchPokemon(pokemonName: string): Promise<Pokemon> {
        let url = PokeAPI.baseURL + "/pokemon/"+ pokemonName;
        let response = await fetch(url);
        if(!response.ok){
            throw new Error(`fetchPokemon failed (${response.status})`);
        }
        const pokemon: Pokemon = await response.json();
        return pokemon;
    }

    async fetchLocations(pageURL?: string): Promise<ShallowLocations> {
        
        const url = pageURL ?? `${PokeAPI.baseURL}/location-area`;

        const cached = PokeAPI.pokeCache.get<ShallowLocations>(url);
        if(cached){
            console.log("From cache")
            return cached;
        }
        let resp = await fetch(url);
        if (!resp.ok) {
            throw new Error(`fetchLocations failed (${resp.status})`);
        }
        const locs: ShallowLocations = await resp.json();
        PokeAPI.pokeCache.add<ShallowLocations>(url, locs);
        return locs;
    }

    async fetchLocation(locationName: string): Promise<PokeLocation> {
        // implement this
        const cached: PokeLocation = PokeAPI.pokeCache.get<PokeLocation>(locationName);
        if (cached) {
            console.log("From cache");
            return cached;
        }
        let url = PokeAPI.baseURL + "/location-area/" + locationName;
        const resp = await fetch(url);
        if (!resp.ok) {
            throw new Error(`fetchLocation failed (${resp.status})`);
        }

        let loc = await resp.json() as PokeLocation;
        PokeAPI.pokeCache.add(locationName, loc);
        return loc;
    }
}

export type Pokemon = {
    name: string;
    base_experience: number;
    height: number;
    weight: number;
    abilities: {
        ability: Ability
    }[];
}

export type Ability={
    name: string;
}

export type ShallowLocations = {
  // add properties here
  count: number;
  next: string;
  previous: string | null;
  results: City[];
};

export type City = {
    name: string;
    url: string;
}

export type PokeLocation = {
  // add properties here
  name: string;
  pokemon_encounters: {
        pokemon: PokeInfo
    }[]
}

export type PokeInfo = {
    name: string;
    url: string;
}