import { createInterface, type Interface } from "readline";
import { PokeAPI, PokeLocation, Pokemon, ShallowLocations } from "./pokeapi.js";
import { stat } from "fs";

export type State = {
    rl: Interface,
    commands: Record<string,CLICommand>,
    pokeapi: PokeAPI,
    nextLocationsURL: string | null,
    prevLocationsURL: string | null,
    pokemonOwned: Record<string, Pokemon>
}

export type CLICommand = {
    name: string;
    description: string;
    callback: (state: State, ...args: string[]) => Promise<void>;
};

export function initState(): State {
    const rl = createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: "Katarina> "
    });

    const commands = getCommands();
    const pokeapi = new PokeAPI();
    const nextLocationsURL = null;
    const prevLocationsURL = null;
    const pokemonOwned = {};

    return {
        rl,
        commands,
        pokeapi,
        nextLocationsURL,
        prevLocationsURL,
        pokemonOwned
    }
}


export function getCommands(): Record<string, CLICommand> {
  return {
    exit: {
        name: "exit",
        description: "Exits the pokedex",
        callback: commandExit,
    },
    help: {
        name: "help",
        description: "Displays a help message",
        callback: commandHelp
    },
    map: {
        name: "map",
        description: "Nose q es estio",
        callback: commandMap
    },
    mapb:{
        name: "mapb",
        description: "atras",
        callback: commandMapb
    },
    explore:{
        name: "explore",
        description: "ver los poke del area",
        callback: commandExplore
    },
    catch: {
        name: "catch",
        description: "Pescar un pokemon",
        callback: commandCatch
    },
    inspect: {
        name: "inspect",
        description: "Ver un pokemon",
        callback: commandInspect
    },
    pokedex: {
        name: "pokedex",
        description: "Show pokemons owned",
        callback: commandPokedex
    }
    // can add more commands here
  };
}

export async function commandPokedex(state: State, ...args: string[]): Promise<void> {
    console.log(`You have ${Object.keys(state.pokemonOwned).length} pokemons`)
    Object.values(state.pokemonOwned).forEach(pokemon => {
        console.log(` - ${pokemon.name}`)
    })
}

export async function commandInspect(state: State, ...args: string[]): Promise<void> {
    let pokeName:string = args[0];
    let pokemon = state.pokemonOwned[pokeName];
    if(!pokemon){
        console.log(`Uncatched ${pokeName}`)
        return;
    }

    console.log(`weight: ${pokemon.weight}`)
    console.log(`height: ${pokemon.height}`)
    console.log(`Abilities: ${pokemon.abilities.length}`)
    try {
        for (const ability of pokemon.abilities) {
        console.log(` - ${ability.ability.name}`)
    }
    } catch (error) {
        console.log(error)
    }
    
}

const MAX_EXP_RATE = 1000;
export async function commandCatch(state: State, ...args: string[]): Promise<void> {
    let pokemonName: string = args[0];
    try {
        let pokemon: Pokemon = await state.pokeapi.fetchPokemon(pokemonName);
        console.log(`Throwing a Pokeball at ${pokemon.name}...`);
        if(getRandomInt(0,1000) > Math.min(MAX_EXP_RATE, pokemon.base_experience)){
            console.log(`${pokemon.name} was caught!`);
            state.pokemonOwned[pokemon.name] = pokemon;
        }else{
            console.log(`${pokemon.name} escaped!`)
        }

    } catch (error) {
        console.log("No funciono la wea")
    }
}

function getRandomInt(min: number, max: number) {
  const minCeiled = Math.ceil(min);
  const maxFloored = Math.floor(max);
  return Math.floor(Math.random() * (maxFloored - minCeiled) + minCeiled); // The maximum is exclusive and the minimum is inclusive
}

export async function commandExplore(state: State, ...args:string[]): Promise<void> {
    try {
        const area = args[0];
        const loc: PokeLocation = await state.pokeapi.fetchLocation(area);
        let pokemons = loc.pokemon_encounters.map(x => x.pokemon.name);
        console.log(`Found ${pokemons.length} pokemons\n`)
        for (const name of pokemons) {
            console.log(` - ${name}`)
        }
    } catch (error) {
        console.error("No se pudo encontrar el área o hubo un error en la API.");
    }
    
}


export async function commandExit(state: State){
    console.log("Closing the Pokedex... Goodbye!");
    state.rl.close()
    process.exit(0)
}

export async function commandHelp(state: State): Promise<void> {
    console.log("Commandos:");
    Object.entries(state.commands).forEach(([k,v])=>{
        console.log(`${v.name}: ${v.description}`)
    })
}

export async function commandMap(state: State): Promise<void> {
    let nextUrl = state.nextLocationsURL;
    let locs: ShallowLocations = await state.pokeapi.fetchLocations(nextUrl ?? undefined);

    locs.results.forEach(c => {
        console.log(c.name)
    })

    state.nextLocationsURL = locs.next;
    state.prevLocationsURL = locs.previous;
}

export async function commandMapb(state: State): Promise<void> {
    let locs: ShallowLocations = await state.pokeapi.fetchLocations(state.prevLocationsURL ?? undefined);

    locs.results.forEach(c => {
        console.log(c.name)
    })

    state.nextLocationsURL = locs.next;
    state.prevLocationsURL = locs.previous;
}




