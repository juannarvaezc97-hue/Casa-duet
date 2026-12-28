---
name: continuar
description: "Tras un clear, o cuando el dueño escribe «continuemos», dice dónde quedó el trabajo y con qué orden se sigue."
---

# Dónde quedó el trabajo

Lee antes `${CLAUDE_PLUGIN_ROOT}/duet.md`, entero, y síguelo: aquí manda en lo que nombra. Y, si existen, `.casa/propio/continuar.md` (manda sobre esta skill) y `.casa/casa.json`. Sólo lees: no abres nada, dices la orden. Al dueño, siempre de usted.

Si no hay `.casa/` y `git ls-files -co '*casa.json'` encuentra uno en otra carpeta, para y díselo: antes va la mudanza de nombres, que está en `docs/cambio-de-cada-repo.md` del repo de la casa. `/casa:iniciar` va después, y no la hace.

1. **La obra abierta** es la del plan más nuevo de `docs/casa/plans/` con el renglón «Registro de la obra» en su cabeza (los que no lo traen son de la casa de antes) y con tandas sin marcar en su lista, o marcado entero y con un registro sin `## Cierre de la obra`. Si hay dos planes así, pregunta cuál.
2. **Con obra abierta,** lee el último bloque de su registro, la sección de la primera tanda sin marcar (sin ninguna, falta cerrarla) y `git status --short`. La orden es `/casa:obra <ruta del plan>`; si la cabeza trae `Falta su sí:` (di esa pregunta), o si lleva spec y no acaba en `Lo que costó diseñar`, es `/casa:plan-casa <ruta del plan>`.
3. **Sin ella,** mira la carpeta más nueva de `.casa/obras/` cuyo `diseno-notas.md` empieza por `Empieza:` (las demás no cuentan), y la spec y el plan de su mismo nombre:
   - sin spec, o con la spec en `borrador`: el diseño está a medias → `/casa:diseno-casa <esa carpeta>`;
   - spec `aprobada` y sin plan → `/casa:plan-casa <ruta de la spec>`;
   - cerrada, o ninguna así: sigue la primera sin marcar de `.casa/orden.md`. Di su nombre, su estimado y `/casa:diseno-casa la obra «<nombre>» de .casa/orden.md`. Sin ninguna, di que no hay obra abierta y propón `/casa:diseno-casa` con lo que quiera hacer.

Contesta en dos a cuatro renglones: dónde quedó (con lo que haya sin commit) y la orden que sigue, entera. `/casa:obra` va en una sesión nueva o tras un `/clear`, en Opus 5.6 · medium.
