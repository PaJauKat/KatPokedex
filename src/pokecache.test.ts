import { expect, test, vi } from "vitest";
import { Cache } from "./pokecache";

test("Debe guardar y recuperar datos de la caché", () => {
    const interval = 1000;
    const cache = new Cache(interval);

    const key = "https://pokeapi.co/api/v2/location-area/1";
    const val = { name: "canalave-city-area" };

    cache.add(key, val);
    const actual = cache.get(key);

    expect(actual).toEqual(val);
    cache.stopReapLoop(); // Limpieza para que el test no quede colgado
});

test("Debe eliminar entradas expiradas después del intervalo", async () => {
    // Usamos un intervalo corto para el test (10ms)
    const interval = 1000;
    const cache = new Cache(interval);

    const key = "test-key";
    cache.add(key, "test-value");

    // Verificamos que existe
    expect(cache.get(key)).toBe("test-value");

    // Esperamos el doble del tiempo del intervalo para asegurar que el 'reap' actúe
    await new Promise((resolve) => setTimeout(resolve, interval * 3));

    // Ahora debería ser undefined
    expect(cache.get(key)).toBeUndefined();

    cache.stopReapLoop();
});