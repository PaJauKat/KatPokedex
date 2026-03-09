import { CLICommand, State } from './state.js';

export function cleanInput(input: string): string[] {
  // logic goes here
  
  return input.toLowerCase().trim().split(" ").filter(x=>x !== "")
}

export function startREPL(state: State){

    const commands = state.commands
    const rl = state.rl;

    console.log("Welcome to the Pokedex!")
    rl.prompt()
    rl.on("line", async (input:string)=>{
        let i = cleanInput(input)

        if(!i){
            rl.prompt()
            return;
        }

        //console.log("Your command was: "+i[0])
        let commandRan: CLICommand = commands[i[0]];
        if(!commandRan){
            console.log("Unknown command")
        }else{
            try{
                console.log("")
                await commandRan.callback(state, ...i.slice(1));
            }catch(err){
                console.log("anal")
            }
            
            
        }
    
        rl.prompt()
    });

}



