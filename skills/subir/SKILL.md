---
name: subir
description: "Mide lo que hay sin subir, le pregunta al dueño con casillas qué sube (la rama, main, las etiquetas) y ejecuta sólo lo marcado. Sólo cuando el dueño escribe /casa:subir o pide push, ff o merge."
---

# Subir, decidiendo el dueño cada vez

Lee antes `${CLAUDE_PLUGIN_ROOT}/duet.md`, entero, y síguelo: aquí manda en lo que nombra. Y, si existen, `.casa/propio/subir.md` (manda sobre esta skill) y `.casa/casa.json`. Al dueño, siempre de usted.

1. **Antes de nada,** para y dilo si:
   - `git status --porcelain` no sale vacío, o hay un agente trabajando;
   - `.casa/casa.json` no trae `remoto`: «este proyecto no sube a ningún remoto»;
   - `git remote get-url origin` no da, letra por letra, ese `remoto`.
2. **Mide,** con git y en el momento:
   - `git fetch origin`;
   - la rama, por delante y por detrás: `git rev-list --count @{u}..HEAD` y `git rev-list --count HEAD..@{u}`. Si aún no está en el remoto, cuenta desde `origin/main`;
   - `git rev-parse --short=8 <ref>`, una orden por ref: `HEAD`, `main`, `origin/main` y la remota de la rama. Apúntalos: son los hashes de antes;
   - si `main` puede avanzar directo: `git merge-base --is-ancestor origin/main HEAD`;
   - las etiquetas de `git tag -l 'v*'` que no salen en `git ls-remote --tags origin`, con su commit y si ya está en el remoto;
   - si el plan más nuevo de `docs/casa/plans/` tiene tandas sin marcar, o su registro no trae `## Cierre de la obra`: dónde quedó esa obra, y si hay commits de código después del de su última suite en verde (primer renglón de su `…-suite.txt`).
3. **Si el remoto trae commits que aquí no están,** esa casilla no se ofrece. Enseña cuántos son y sus títulos (`git log --oneline HEAD..@{u}`, o `HEAD..origin/main`), y no traigas, mezcles ni fuerces nada: se decide aparte.
4. **Pregunta** con `AskUserQuestion` y casillas (`multiSelect`), sólo las que apliquen y con sus cifras también en el texto, y ahí mismo la obra a medias, si la hay: subir la rama (N commits; si hay un gancho, lo que tarda); avanzar `main` hasta `HEAD` y subirla; subir la etiqueta `vX.Y.Z`. Si la rama es `main`, es una sola casilla. Si no hay nada que subir, dilo y acaba. Si marca `main` o una etiqueta sin la rama y eso llevaría commits sin subir, díselo y vuelve a preguntar.
5. **Ejecuta sólo lo marcado,** en este orden, cada orden por separado, con `timeout` 600000 y la salida entera:
   1. la rama: `git push origin <rama>`;
   2. `main`: `git fetch . HEAD:main`, que se niega si no es avance directo (si ya estás en `main`, sobra), y `git push origin main`;
   3. cada etiqueta: `git push origin vX.Y.Z`.
6. **Si algo falla o el gancho bloquea,** para ahí, no ejecutes lo que quedaba y enseña la salida entera. Sólo una caída por tiempo agotado se repite, una vez.
7. **Vuelve a medir** y acaba con un renglón por cada ref subida, con su hash de antes y el de después:

   `origin/main: 0175a605 → 1c36e634 (3 commits)`

   Una ref que no estaba en el remoto lleva `nueva` en lugar del hash de antes. Lo que no marcó no sale.

## Lo que no hace

- Nunca `--force` ni `--no-verify`, ni otra manera de saltarse el gancho.
- No trae ni mezcla commits del remoto (`pull`, `merge`, `rebase`).
- No sube nada que el dueño no haya marcado; la orden de un día no vale para el siguiente.
- No crea etiquetas, no instala, no hace commits y no escribe en ningún registro.
