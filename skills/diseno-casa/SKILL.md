---
name: diseno-casa
description: "Antes de crear, cambiar o arreglar algo del proyecto (una pantalla, un informe, una regla, una herramienta), lleva el pedido del dueño a un diseño aprobado y a su spec, pregunta por pregunta."
---

<!-- Parte de este texto adapta un trabajo de terceros con licencia MIT; el aviso, en LICENCIA-DE-TERCEROS, en la raíz del plugin. -->

# Del pedido del dueño a una spec aprobada

Lee antes `${CLAUDE_PLUGIN_ROOT}/duet.md`, entero, y síguelo: aquí manda en lo que nombra. Y, si existen, `.casa/propio/diseno-casa.md` (manda sobre esta skill) y `.casa/casa.json`. Al dueño, siempre de usted.

Si no hay `.casa/` y `git ls-files -co '*casa.json'` encuentra uno en otra carpeta, para y díselo: antes va la mudanza de nombres, que está en `docs/cambio-de-cada-repo.md` del repo de la casa. `/casa:iniciar` va después, y no la hace.

Hasta que el dueño apruebe lo que pide el tamaño del pedido, no se escribe código, no se instala nada y no se despacha a nadie que implemente. Leer el repo sí se puede, desde el principio.

## 1. Entender qué se busca

1. **El propósito:** qué quiere conseguir el dueño, para quién y cómo se sabrá que salió bien. Si falta, se pregunta antes de proponer nada; si el pedido ya lo trae, no se pregunta otra vez.
2. **La nota de lo entendido,** corta: qué se busca, qué limita y la vara de éxito, separando lo que él dijo de lo que supones. Invítale a corregirla. Una vara supuesta va en su propia pregunta.
3. Cada propuesta se contrasta con esa nota.

## 2. Tres tamaños

Antes de la primera pregunta, di en una línea de qué tamaño parece el pedido.

| Tamaño | Qué es | Qué se le presenta | Qué queda escrito |
|---|---|---|---|
| Consulta | «¿Se puede…?»: la salida es una respuesta | La pregunta y qué se va a probar, en dos o tres frases | Nada; lo que se construya para probar va en una copia temporal y se tira |
| Cambio pequeño | Un cambio acotado sobre algo que ya existe, o un fallo que él encuentra, también en una obra cerrada | Las preguntas que importan y un diseño corto en el chat | Un plan de una tanda, sin spec: con su sí, sigue con `casa:plan-casa`, §9 |
| Obra | Algo nuevo, o un cambio en cómo encajan varias partes | El proceso de §4 | La spec, y después el plan |

Sin plan ni revisión entra sólo lo que él dicta letra a letra (un texto, un color, un número), y pasa la suite.

En la duda, el mayor. Si aparece más de lo previsto, para, dilo y sube; sólo el dueño lo baja. Una consulta que sale bien no aprueba el cambio que le sigue.

## 3. Cómo se pregunta

**Sólo tres cosas:** qué entra, cómo sabremos que salió bien y cómo lo usa él (con lo que ve en pantalla). Lo demás lo decides con lo que le habrías recomendado, y va a la spec, a «Lo que decidí sin preguntarle».

- **Una pregunta por mensaje** (salvo que `preferencias.preguntas` diga `en-bloque`), y la siguiente, a la luz de la respuesta.
- **Con `AskUserQuestion`,** la recomendada primero y con «(Recomendado)».
- **Con lo que el dueño ve en pantalla:** qué se ve, dónde se elige, qué pasa en otro equipo. Sin columnas, migraciones ni claves.
- **La premisa, medida antes:** lo que la pregunta dice de cómo está hoy la app lleva su `fichero:renglón` en tus notas. Sin medir, no entra.
- **Lo que necesita para decidir va en el texto de la pregunta** y en sus opciones: el `preview` y el mensaje de al lado a veces no le llegan. Una lista larga va como fichero, y después se pregunta.
- **Cómo se ve algo se pregunta con la lámina delante,** ya enviada, con un «Después» por candidato (§5). Un dibujo de texto no vale.
- **El coste, si lo hay,** va en la opción.
- Si contesta con una pregunta, respóndele y vuelve a preguntarle lo mismo.
- Frases formales, cortas y entendibles.

## 4. El proceso de una obra

1. **Abre la carpeta de la obra,** con la fecha y el tema que llevará su spec. Para «tareas vencidas», el 2027-01-15: `.casa/obras/2027-01-15-tareas-vencidas/diseno-notas.md`. Su primer renglón, con la hora de `date -u +%Y-%m-%dT%H:%M:%SZ`:

   `Empieza: 2027-01-15T14:02:11Z · Sesión: ${CLAUDE_SESSION_ID}`

   Cada decisión del dueño se apunta ahí en el momento, con su respuesta tal cual. Si la carpeta ya existe, el diseño quedó a medias: lee las notas, añade el renglón `Empieza:` de esta sesión si no está y sigue por el primer paso que falte.
2. **Mira lo que hay:** ficheros, papeles y commits recientes. Si el pedido junta varias cosas independientes, dilo y pártelo: cada una, su spec y su plan. El orden que él apruebe va a `.casa/orden.md` (o a la lista de `.casa/propio/continuar.md`, si ya la hay), detrás de lo que haya o, si parte una que ya estaba, en su lugar: un renglón por obra, con el nombre que llevará su spec y lo ya decidido de ella. La carpeta que abriste pasa a ser la de la primera: renómbrala con su tema. `continuar` lee la lista y el cierre la marca; la que él descarte la marcas tú. A ésa, y a la que baje a cambio pequeño, ponles `Sin obra: <fecha>` como primer renglón de sus notas, si las hay, o `continuar` las dará por a medias. Cada cambio de la lista, en un commit:

   `- [ ] **Tareas vencidas:** lo que vencía ayer, en rojo. De 8 a 16 USD, estimado`
3. **Busca, si hace falta,** con el agente `Explore`: qué huecos deja el pedido, qué código se puede reutilizar. Comprueba cada cita que traiga un agente antes de usarla: abre el fichero, y si el renglón no dice eso, no se usa.
4. **Pregunta,** como en §3.
5. **Piensa dos o tres maneras,** con lo que cuesta y arriesga cada una, sin nada que no se pidiera. Si cambian una de las tres cosas de §3, se las propones; si no, eliges tú.
6. **Las láminas,** si cambian pantallas o papeles impresos (§5).
7. **Presenta el diseño por partes:** qué se ve, qué se guarda, qué pasa cuando algo falla, cómo se prueba y qué no se hace. Pide su visto bueno; sólo con él se escribe la spec.
8. **Escribe la spec** (§6) y haz su commit.
9. **Si la obra es de riesgo** (toca algo de `riesgo` de `.casa/casa.json`), despacha `casa:auditor` con la ruta de la spec y «la spec contra el código», sin `model` ni topes tuyos, y espera lo que traiga. Apúntalo en `diseno-notas.md`, tal cual y con su gravedad: el cierre de la obra lo cuenta. Corrige lo que sea claro; lo que cambie algo que el dueño aprobó, pregúntaselo. En una obra sin riesgo no hay auditor.
10. **Pide su visto bueno a la spec escrita:** «La spec está guardada en `<ruta>`. Le pido que la revise y me diga si quiere cambiar algo antes del plan». Con su sí, cambia el `Estado:` y haz el commit. Con una sola tanda, sigue con `casa:plan-casa`. Con dos o más, el plan va en una conversación limpia, porque releer ésta en cada paso cuesta más que leer la spec: mira que las notas traigan todo lo que él decidió y dale la orden entera, para una sesión nueva o tras un `/clear`: `/casa:plan-casa docs/casa/specs/2027-01-15-tareas-vencidas.md`.

Cada visto bueno aprueba lo que se le presentó y nada más: ni la idea aprueba la spec, ni la spec el plan.

Se siguen los patrones del repo. Una mejora de lo que ya hay entra sólo si estorba al pedido.

## 5. Láminas «Hoy / Después»

- Una por pantalla que cambia: «Hoy» arriba y «Después» abajo, con capturas reales. El «Después» dibuja lo ya decidido o un candidato; no decide nada.
- Las hace `laminas`, si el proyecto trae `.claude/agents/laminas.md`; si no, `casa:laminas`. Dale las pantallas, qué cambia en cada una, los textos exactos, la carpeta de la obra y `preferencias.appEscondida` (sin ella, la ventana va escondida).
- Se envían como fichero y después se pregunta, nombrando cada una por su número. Si dice que no la ve, vuelve a preguntarle con ella delante.
- Sin `rutas.capturas` en `.casa/casa.json` no hay láminas: díselo, y que la spec lo diga.

## 6. La spec

Va en `docs/casa/specs/2027-01-15-tareas-vencidas.md`, con las palabras del dueño copiadas sin reescribir y estas partes:

- **La cabeza:** `**Estado:** borrador`; con el sí del dueño, `**Estado:** aprobada (dueño, 2027-01-15: «Sí, así»)`.
- **Propósito.**
- **Vara de éxito:** criterios numerados, cada uno con su comprobación:

  `**C1.** Una tarea que vencía ayer sale en rojo; una que vence hoy, no. Se comprueba con: la prueba «vencida ayer, en rojo»`
- **El diseño,** por partes.
- `## Lo que decidí sin preguntarle`: diez renglones como mucho, los que más le importarían, cada uno con lo decidido y su porqué: `Una tarea sin fecha no sale en rojo: sin fecha no hay vencimiento`.
- **Qué NO se hace,** y lo anotado para después.
- **Estimación gruesa y vigencia:**
  - cuántas tandas, cuáles de riesgo, y el rango en minutos y USD: por las tandas cerradas de `.casa/obras/*/progress.md` cuyo bloque lleva `Empieza:` (las otras son de la casa de antes); si no hay, escrito «estimado» y por tanda: de 2 a 15 minutos y de 0,5 a 3 USD, si toca pocos ficheros y la suite tarda segundos; si no, de 45 a 90 y de 5 a 8, o de 8 a 16 si es de riesgo. Con dos tandas o más, suma el cierre, de 30 a 80 minutos y de 4 a 9 USD. Di también el total de la obra, con el diseño y el plan;
  - `**BASE:**` y el hash del commit sobre el que se diseñó;
  - **«Lo que esta spec da por hecho»:** cada fichero del repo en que se apoya, con su ruta entera desde la raíz y entre acentos graves; lo de fuera del repo, aparte.

Antes de enseñarla: nada «por definir» ni a medias, ninguna sección contradice a otra, cada requisito se lee de una sola manera y cabe en un solo plan.

## 7. Lo que no hace

No escribe código ni pruebas, salvo lo dictado letra a letra; no abre ramas y no reparte las tandas: eso es del plan.
