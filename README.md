# La casa

Un plugin de Claude Code para llevar una obra del pedido al código revisado, por tandas. Pone cuatro cosas: el orden del
trabajo, lo aprendido en texto corto, tus preferencias y las pocas comprobaciones que un texto no garantiza. No trae
ningún hook y no frena ninguna herramienta.

## Cómo se monta en un proyecto

1. Una vez por máquina, se registra de dónde viene:

   ```sh
   claude plugin marketplace add juannarvaezc97-hue/la-casa
   ```

2. En la carpeta del proyecto, que tiene que ser de confianza. Queda apuntado en su `.claude/settings.json`:

   ```sh
   claude plugin install casa@casa-estable --scope project
   ```

3. En una sesión nueva del proyecto:

   ```text
   /casa:iniciar
   ```

**Una versión nueva** no llega sola. Se pide en cada proyecto, sin ninguna obra a medias, y la carga la sesión siguiente:

```sh
claude plugin marketplace update casa-estable
claude plugin update casa@casa-estable --scope project
```

## Una obra, paso a paso

1. **Diseñar.** `/casa:diseno-casa` con lo que quieres. Te pregunta tres cosas, una por mensaje: qué entra, cómo sabremos
   que salió bien y cómo lo usas. Lo demás lo decide y lo deja escrito. Si cambian pantallas, ves una lámina «Hoy /
   Después» antes de aprobar. Con tu sí queda la spec, con criterios numerados. Un cambio pequeño,
   o un fallo que encuentres después, se aprueba en el chat y va en una sola tanda, sin spec: se escribe, se revisa y pasa la suite.
2. **Planear.** `/casa:plan-casa`. El plan reparte la spec en tandas, cada una con sus decisiones y sus casos. Antes de
   empezar, el auditor lee contra el código cada tanda de riesgo y, una vez, la obra entera con su spec. Sólo te
   pregunta si cuesta mucho más de lo previsto, si hay un riesgo que no se anunció o una decisión tuya.
3. **Correr.** En una sesión nueva o tras un `/clear`, en Opus 5.6 · medium: `/casa:obra <plan>`. Por cada tanda, un
   implementador la escribe con sus pruebas, un revisor la mira, hay una ronda de arreglos si hace falta, la suite corre
   entera una vez y la tanda se cierra con su commit y su coste. Lo técnico lo decide quien dirige, y te lo dice al cerrar.
4. **Cerrar.** Al acabar la última: se revisa la obra entera, el probador usa la app si cambiaron pantallas, se arregla lo
   grave en una pasada y recibes el bloque final: decisiones, preguntas, lo que no se verificó y el coste.
5. **Subir.** `/casa:subir`, cuando tú quieras: nada sube solo. Cada cierre, de tanda o de obra, te recuerda cuántos commits
   están sólo en tu equipo.
6. **La siguiente.** Si apruebas un orden de varias obras, queda en `.casa/orden.md`. El cierre marca la que acaba y te dice
   cuál sigue.

Si te cortas o limpias la conversación, `/casa:continuar` dice dónde quedó y con qué orden se sigue;
sin obra abierta, la siguiente de esa lista.

## Las skills

- **`iniciar`** monta la casa en un proyecto, nuevo o ya montado, sin pisar nada. Enseña cada cambio y espera tu sí; el
  commit lo haces tú.
- **`diseno-casa`** lleva un pedido a un diseño aprobado y a su spec, pregunta por pregunta. No escribe código.
- **`plan-casa`** convierte la spec aprobada en tandas con sus casos, y apunta lo que costó diseñar.
- **`obra`** dirige la obra tanda por tanda. No lee código: despacha a los agentes, corre la suite y apunta el registro.
- **`continuar`** mira el registro, el plan y el repo y contesta con la orden que sigue. Sólo lee.
- **`subir`** mide lo que hay sin subir, te pregunta con casillas y ejecuta sólo lo marcado. Nunca fuerza.

## Los agentes

No se llaman a mano: los despachan las skills.

- **`implementador`** (Sonnet 5.6 · medium; en riesgo, Opus) escribe la tanda o su ronda, con sus pruebas vistas caer
  antes y sus commits.
- **`revisor`** (Opus 5.6 · high) revisa la tanda contra su sección del plan, sin tocar el código, y quita reglas en una
  copia para ver si alguna prueba cae.
- **`auditor`** (Opus 5.6 · high) lee contra el código, antes de que se escriba nada: la spec de una obra de riesgo, cada
  tanda de riesgo y, una vez, la obra entera.
- **`probador`** (Haiku 5.5 · xhigh) al cerrar una obra con pantallas, usa la app escondida como un usuario difícil y trae
  cada fallo con su captura y sus pasos.
- **`laminas`** (Haiku 5.5 · high) hace las láminas «Hoy / Después» con capturas reales. No decide nada.

Además, `casa-coste` dice los minutos y los dólares de una sesión con sus agentes, `casa-coste --sesion <id>`, o los de una
obra entera, `casa-coste --obra <su carpeta>`.

## Lo temporal

Los agentes trabajan con copias del repo, y una que se queda pesa cientos de megas. Cada uno borra la suya y, al cerrar cada
tanda y la obra, `casa-limpiar --obra <su carpeta> --borrar` borra lo que dejó un agente cortado y las corridas cortadas de la
suite. Sin `--borrar`, sólo lo enseña.

- **Sólo toca lo de esa obra:** la carpeta `casa-<repo>--<obra>` de la carpeta temporal de cada sesión y, si
  `.casa/casa.json` trae `prefijoTemporales` y `prefijoCorrida`, las corridas cortadas de la suite, sin mirar los repos de
  prueba que hiciera. Nada se borra por viejo.
- **La carpeta de la obra se borra entera o se queda entera, y te dice por qué.** Espera tu sí si dentro hay un repo, de quien
  sea, con commits que el tuyo no tiene o que git no lee. Y no la borra nunca si hay un worktree de un repo que sigue ahí, algo
  que no se deja leer o, en Windows, algo abierto en un programa.
- **Lo que no llegó a un commit sí se borra:** esas copias son de usar y tirar.
- **Un enlace se quita sin seguirlo:** las dependencias del proyecto no se tocan.
- **Una copia del repo en otro sitio** te la enseña con su peso, y se borra sólo con tu sí.

## Qué se guarda y dónde

| Qué | Dónde |
|---|---|
| La configuración del proyecto | `.casa/casa.json` |
| Tus añadidos a una skill o a un agente | `.casa/propio/<nombre>.md`: mandan sobre el plugin |
| Las specs y los planes | `docs/casa/specs/` y `docs/casa/plans/`, en git |
| El orden de las obras que siguen, si lo hay | `.casa/orden.md`, en git: un renglón por obra, con su casilla |
| El registro de cada obra | `.casa/obras/<obra>/`: `diseno-notas.md`, `progress.md` y `menores.md`; git no lo guarda |

En `.casa/casa.json`: la orden de la suite y las de tipos (`comprobaciones`), qué es `riesgo`, si hay `pantallas`, la
carpeta de la herramienta de capturas (`rutas.capturas`), tus `preferencias` y el `remoto`.

## Cuando algo falla

| Qué pasa | Qué hace la casa |
|---|---|
| Un agente se corta o no avanza | Mira lo que dejó y despacha otro, una vez. Al segundo corte, para y te lo dice |
| La suite sale roja | El implementador la arregla, o demuestra que lo rojo es ajeno y pasa solo; el revisor lo mira. Si no, para |
| La tanda toca algo de riesgo | Sube a riesgo: auditor, implementador en Opus y revisor con más tiempo. Nunca baja |
| Hace falta una decisión tuya | Si bloquea o es grave, te la pregunta en el momento; si no, va en el bloque del cierre |
| `casa-coste` no tiene precio de un modelo | No da un total: dice «incompleto» y nombra el modelo |
| Algo temporal sigue abierto en un programa | La limpieza lo deja entero, y el cierre dice, si se sabe, qué programa es |

**Parar** es apuntarlo en el registro, no marcar la tanda y decirte qué falló y con qué orden se sigue.

Nada se sube, se borra ni se instala sin tu sí, salvo lo temporal de la obra. Parte de dos skills adapta un trabajo de
terceros con licencia MIT; el aviso está en `LICENCIA-DE-TERCEROS`.
