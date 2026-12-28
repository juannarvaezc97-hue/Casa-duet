---
name: iniciar
description: "Monta la casa en un proyecto, nuevo o ya montado, sin pisar nada. Sólo cuando el dueño escribe /casa:iniciar o pide montarla."
---

# Montar la casa en un proyecto

Lee antes `${CLAUDE_PLUGIN_ROOT}/duet.md`, entero, y síguelo: aquí manda en lo que nombra. Y, si existen, `.casa/propio/iniciar.md` (manda sobre esta skill) y `.casa/casa.json`. Trabaja en la raíz del repo (`git rev-parse --show-toplevel`). Al dueño, siempre de usted.

**Nada se borra ni se cambia sin el sí del dueño, punto por punto.** Enseña cada cambio antes de hacerlo y no pises nada: a lo que ya existe sólo se le añade lo que falta.

Si no hay `.casa/` y `git ls-files -co '*casa.json'` encuentra uno en otra carpeta, para: antes va la mudanza de nombres, que está en `docs/cambio-de-cada-repo.md` del repo de la casa.

## 1. Lo que falta

Pregunta, una por mensaje y con la recomendada primero, sólo lo que no esté en `.casa/casa.json`:

| Qué | Clave | Recomendado |
|---|---|---|
| La orden de la suite | `comprobaciones.suite` | La del proyecto: `npm test --`, `python -m pytest`… |
| Las de tipos | `comprobaciones.tsc`, una lista | Las del proyecto, o `[]` |
| Qué es riesgo | `riesgo`, una lista | Una entrada por cada cosa de éstas que el proyecto toque: dinero y sus cálculos; datos guardados y su forma (migraciones); permisos, claves y datos personales; borrar ficheros del usuario; subir a un remoto. Así: `{ "frase": "borra ficheros del usuario", "toca": "borra ficheros" }` |
| Si tiene pantallas, y la carpeta de la herramienta que las captura | `pantallas` (`true` o `false`) y `rutas.capturas` | Lo que se vea en el repo. Sin herramienta, no hay láminas ni probador |
| El remoto | `remoto` | El de `git remote get-url origin`; `null` si no sube a ninguno |

Las claves que no conozcas se quedan como están. Si la suite deja cada corrida en una carpeta fija del temporal del sistema, con el número de su proceso en el nombre, añade `prefijoTemporales` (la carpeta) y `prefijoCorrida` (lo que va antes del número): así la limpieza borra las cortadas.

Con las respuestas, corre una vez la suite y los tipos, y dile cuántas pruebas son, lo que tardan y si salen en verde. En rojo o sin ninguna prueba, eso va antes que la primera obra.

## 2. Los cuatro ficheros

- `.casa/casa.json`, con las respuestas.
- `CLAUDE.md`: al final, este apartado, o los renglones que le falten:

  ```markdown
  ## La casa

  - La configuración está en `.casa/casa.json`; los añadidos del proyecto, en `.casa/propio/`.
  - Las specs van en `docs/casa/specs/`; los planes, en `docs/casa/plans/`; el registro de cada obra, en `.casa/obras/<obra>/progress.md`: git lo ignora, y desde Duet se guarda igual en la rama de la obra.
  - Un fallo que el dueño encuentre en una obra ya cerrada se apunta en el registro de esa obra, bajo «Después de cerrar», y se arregla con `/casa:diseno-casa`, como un cambio pequeño.
  ```
- `.gitattributes`, con `* -text`. Si ya había uno, no se toca; y no se pone si `git ls-files --eol` da algún `i/lf` con `w/crlf`: git daría por cambiados todos sus renglones. Dile cuál de las dos fue.
- `.gitignore`, con el renglón `.casa/obras/`.

## 3. En un repo ya montado, además

1. **`.casa/casa.json`** vale como está: sólo se pregunta lo que falte de la tabla, también en `riesgo`.
2. **`.casa/propio/`:** los añadidos valen. `implementador-codigo.md` y `auditor-de-brief.md` se leen todavía: propón renombrarlos a `implementador.md` y `auditor.md`, si no existen ya. De los demás, lista los que no se llaman como una skill o un agente del plugin (`${CLAUDE_PLUGIN_ROOT}/skills/` y `${CLAUDE_PLUGIN_ROOT}/agents/`): nadie los lee.
3. **`.casa/controlador-del-proyecto.md`** ya no se lee. Dilo y propón un `.casa/propio/obra.md` corto, sólo con lo del proyecto: el saludo y los cierres. El dueño aprueba el texto.
4. **`CLAUDE.md`:** enseña los renglones que nombran piezas que el plugin no trae (la compilación por guion, cualquier orden `casa-…` que no sea `casa-coste` ni `casa-limpiar`) y propón su cambio.
5. **Las obras viejas** se quedan como están, con su texto intacto. La casa no las continúa.

## 4. El final

No hagas el commit: enseña las dos órdenes, sólo con los ficheros que cambiaste, y dile qué escribiste, qué ya estaba y qué falta.

`git add .casa/casa.json CLAUDE.md .gitattributes .gitignore`

`git commit -m "chore: la casa, montada; la suite, 412 pruebas en verde"`

Lo que sigue es `/casa:diseno-casa`, con lo que quiera hacer.
