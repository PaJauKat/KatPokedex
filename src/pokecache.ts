export type CacheEntry<T> = {
    createdAt: number;
    val: T
}

export class Cache{
    #cache = new Map<string, CacheEntry<any>>();
    #reapIntervalId: NodeJS.Timeout | undefined = undefined;
    #interval: number;

    constructor(interval:number){
        this.#interval = interval;
        this.#startReapLoop();
    }

    add<T>(key:string, val: T) {
        let createdAt: number = Date.now();
        this.#cache.set(key, {createdAt, val});
    }

    get<T>(key:string): T{
        return this.#cache.get(key)?.val;
    }

    #reap(){
        console.log(`Putarina=${this.#cache.size}`)
        for(const [k,v] of this.#cache){
            console.log(`createdAt:${v.createdAt}    meow=${Date.now() - this.#interval}`)
            if(v.createdAt < Date.now() - this.#interval){
                console.log("KAtdelet: "+k)
                this.#cache.delete(k);
            }
        }
    }

    #startReapLoop(){
        this.#reapIntervalId = setInterval(() => {
            this.#reap();
        }, this.#interval);
    }

    stopReapLoop(){
        clearInterval(this.#reapIntervalId);
        this.#reapIntervalId = undefined;
    }
}