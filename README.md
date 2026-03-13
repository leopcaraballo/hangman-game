# Ahorcado - Inteligencia Emocional 360

Juego educativo del ahorcado construido con HTML, CSS y JavaScript modular.

## Funcionalidades destacadas

- Temporizador por ronda segun la dificultad.
- Sistema de puntuacion por dificultad, tiempo restante e intentos disponibles.
- Racha actual y mejor racha persistidas en `localStorage`.
- Categorias pedagogicas: emociones, autoconocimiento y autoestima y bienestar.
- Audio ligero con Web Audio API y control para activarlo o desactivarlo.
- Progreso acumulado por categoria y estadisticas generales.

## Arquitectura

- `src/core`: reglas del dominio y motor del juego.
- `src/ui`: componentes visuales desacoplados.
- `src/controllers`: coordinacion entre modelo y vista.
- `src/utils`: validacion, seleccion aleatoria y persistencia de progreso.
- `src/data`: dataset del juego.
- `src/tests`: pruebas unitarias con Vitest.

## Patrones aplicados

- `Singleton`: `GameEngine` centraliza el estado activo del juego.
- `Strategy`: las dificultades cambian el numero de intentos sin tocar la logica principal.
- `Observer`: la vista se suscribe a cambios del motor y se actualiza automaticamente.
- `Factory`: `WordRepository.createWordEntry` construye palabras validas con pista.
- `MVC`: controlador, vistas y logica de juego estan separados.

## Ejecucion

```bash
npm install
npm run dev
```

## Pruebas

```bash
npm test
```
