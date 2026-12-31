# La casa en Duet

Aquí la obra corre en una tarea de Duet, en un equipo prestado que se borra, y no en una ventana del equipo del dueño. Esto manda sobre las skills en lo que nombra; en lo demás valen como están, y `.casa/propio/` manda sobre las dos. **Ninguna revisión, prueba ni tope se afloja por estar aquí.**

Si tu sesión tiene la herramienta `AskUserQuestion`, no estás en Duet: díselo al dueño y para, que en su equipo se usa la casa de siempre.

Mientras corre la casa no cargues skills de otro plugin que diseñe, planee, implemente o revise (las de Superpowers, por ejemplo): el dueño eligió ésta al pedirla.

## 1. Una tarea por paso

- «Una sesión nueva» o «tras un `/clear`» es aquí **una tarea nueva**, y ahí no llega nada de ésta: sólo lo que esté guardado en la rama. No le pidas `/clear`, ni modelo, ni esfuerzo.
- La orden que le das para seguir lleva la rama y los dos permisos, para que los dé él al escribirla:

  `En una tarea nueva, con el repo <repo>: /casa:obra docs/casa/plans/2027-01-15-tareas-vencidas.md, desde la rama <rama>. Puede instalar las dependencias del proyecto y guardar en su rama.`

  La rama es la que tiene guardado lo último de la obra: la tuya, si guardaste algo; si sólo leíste, la de la obra. Tiene que salir en `git ls-remote --heads origin`.
- Un cambio pequeño sigue entero en su tarea.
- Si te llaman donde no hay un repo clonado, no empieces: di que la tarea se abre con el repo del proyecto.

## 2. La rama es el disco

**Al empezar,** antes de leer papeles:

1. `git config remote.origin.fetch '+refs/heads/*:refs/remotes/origin/*'` y `git fetch origin`; con `--unshallow` si `git rev-parse --is-shallow-repository` dice `true`. El clon puede llegar recortado y con una sola rama: así no se encuentra la obra ni se miden la vigencia, los rangos y lo que falta por subir.
2. La rama de la obra es la que diga la orden. Sin ella, busca las de `origin` con commits que `origin/main` no tiene en `docs/casa` o `.casa`. Si una contiene a otra (`git merge-base --is-ancestor`), vale la más avanzada: cada tarea deja la suya. Con una, ésa; si quedan varias, pregunta; con ninguna, sigue en la tuya.
3. Si la tuya no tiene commits propios (`git rev-list --count origin/main..HEAD` da 0), ponla ahí: `git checkout -B <la tuya> origin/<la de la obra>`. Si los tiene y no son de esa obra, para y dilo.

**Guardar** es hacer commit y `git push -u origin <la tuya>`. Se guarda al abrir cada tanda, tras cada commit tuyo, cuando vuelve un agente que hizo commits, y **siempre antes de preguntar**: mientras el dueño contesta, el equipo se puede borrar.

- La carpeta de la obra va también, aunque git la ignore: `git add -f -- <carpeta> ':!<carpeta>/*-suite.txt' ':!<carpeta>/probador/capturas'`, en un commit sólo suyo, `casa: registro de <obra>`. En el registro apunta el hash en que corrió cada suite, porque su salida no se guarda.
- El dueño no puede correr órdenes aquí: donde `iniciar` le deja el commit a él, enséñale los cambios, y con su sí lo haces tú y guardas.
- Guardar no es subir: es la rama de esta tarea y nada más. `main`, las etiquetas y los pull requests van con `/casa:subir` y su sí. Nunca `--force`. Los agentes no guardan: lo haces tú.

## 3. Con el dueño

- Sólo le llega lo que mandas con la herramienta de responder de la tarea. El texto suelto no lo ve nadie.
- **Una pregunta** va donde las skills dicen `AskUserQuestion`: guarda, pon la tarea a esperarle con esa pregunta y sus opciones, mándala también como mensaje, con las opciones numeradas, la recomendada primero y lo que cuesta cada una, y acaba el turno. Donde piden casillas, que conteste con los números. Nada de lo que preguntas se hace hasta su respuesta, y ésta va al registro tal cual.
- **El avance** va en la lista de estado de la tarea, con un renglón por tanda: al cerrarla, su resultado y sus minutos. No le mandes un mensaje por tanda: sólo una pregunta, una parada o el cierre de la obra.
- **Un fichero** (el plan, una lámina, el bloque del cierre) se copia a `/mnt/project-files/casa/<repo>/` y se adjunta. Sin esa carpeta, di su ruta en la rama.

## 4. Los agentes

- `Agent` espera solo; no lleva `run_in_background`. El informe puede llegar en un mensaje aparte, detrás del resultado: léelo antes de darlo por cortado.
- No acabes el turno con un agente o la suite en marcha: el equipo se apaga. Espera con órdenes en primer plano, de cuatro minutos como mucho.
- Sonnet y Haiku no están: los papeles que los piden corren en Opus. No pongas `model: haiku` ni `model: sonnet`, tampoco si los pide la columna «Escribe».
- Si `casa:<papel>` no sale entre los agentes que puedes despachar, o sale y `Agent` contesta que no pudo cargarlo, usa `general-purpose` con el `effort` de su cabecera y, delante de los datos: «Lee `<ruta del plugin>/agents/<papel>.md` y síguelo al pie de la letra: es tu definición. Donde dice `${CLAUDE_PLUGIN_ROOT}`, es `<ruta del plugin>`. Usa sólo las herramientas de su cabecera». Apúntalo en el registro.

## 5. El coste

`casa-coste` lee las transcripciones de la sesión, y aquí no están: sale 2. No es un fallo ni se busca otra manera. Donde una skill pide minutos y USD, pon los minutos, desde `Empieza:` hasta ahora, los tokens de cada agente (`subagent_tokens`, en su resultado) y «USD sin medir en Duet». No pases tokens a USD.

`**Lo que costó diseñar:** 42 min de reloj, 310.000 tokens de agentes y USD sin medir en Duet`

Los rangos en USD de las skills se midieron en el equipo del dueño: si los das, dilo. El tope del 25 % se mira en minutos.

## 6. El proyecto, en Linux

- El repo llega sin sus dependencias. Si su orden no dio el permiso, pregúntale una vez antes de instalarlas, sólo con la orden del proyecto que respeta su lista cerrada (`npm ci`).
- **Antes de la primera tanda que corras,** si el registro no trae ya la suite de partida de Duet, córrela una vez, como en el paso 6 de `obra`, a `<carpeta>/partida-suite.txt`. En rojo, mira por qué cae cada una:
  - **Es un fallo de verdad,** o no lo sabes, o un fichero no llega a cargar, o la suite no llega a correr: para y di cuál. Se arregla antes, en su propio cambio.
  - **Es por el equipo:** pide Windows, o un programa que aquí no hay. Cuando sólo queden ésas, van a la lista: `node "${CLAUDE_PLUGIN_ROOT}/guiones/casa-rojas.mjs" --lista "<carpeta>/rojas.txt" --guardar "<carpeta>/partida-suite.txt"`. Corre otra vez, a otro `…-suite.txt` y con la misma herramienta, sólo los ficheros que cayeron, y guárdalo también: alguna no cae siempre. Pon el porqué en la lista, en renglones con `#`, y dile al dueño cuántas son y que aquí quedan sin comprobar.
- **Con `rojas.txt`,** la suite de una tanda que acaba en `EXIT=1` se pasa por `casa-rojas.mjs --lista "<carpeta>/rojas.txt" "<su …-suite.txt>"`. Si sale 0, vale por `EXIT=0`, y al registro va «verde, salvo las <n> de rojas.txt»; si no, es roja. La lista no crece después de la partida. Si sale 2, lee por qué: si pide otro informe de la suite, córrela con él; si no, para y dilo.
- A cada agente, un dato más, también en la ronda y con «suite»: «Las de `<carpeta>/rojas.txt` ya caían en este equipo antes de la obra: no son un hallazgo ni un bloqueo, y no se corren solas. La suite vale si `node <ruta del plugin>/guiones/casa-rojas.mjs --lista <carpeta>/rojas.txt <su …-suite.txt>` sale 0. Esto manda sobre tu papel». Si la tanda toca una de ésas, o el código que prueba, el cierre dice que falta correrla en el equipo del dueño.
- Ninguna prueba se salta ni se afloja para que pase aquí.
- **Las láminas** piden la app en marcha. Si para eso hay que instalar algo, pregúntaselo al llegar a ellas: con su sí se instala, aunque el diseño no esté aprobado todavía; sin él, no hay láminas, y se dice en la spec.
- Si el `.claude/agents/laminas.md` del proyecto pide Windows (PowerShell, un `.exe`, rutas `C:\`), va `casa:laminas`, y el despacho le dice que ese fichero no es para este equipo.
- Si la herramienta de `rutas.capturas` no arranca en Linux, haz como si no la hubiera, y dilo en la spec y en el cierre.

## 7. Al subir

- `remoto` y `origin` son el mismo si coinciden el servidor, el dueño y el repo: aquí cambian las mayúsculas y el `.git` del final.
- Si no hay `main` local: `git branch main origin/main`, antes de medir.
- El commit de la última suite en verde está en el registro, y no en `…-suite.txt`.
- La casilla de la rama sobra si ya está guardada: quedan `main` y las etiquetas.
- Si la obra trae `rojas.txt`, antes de preguntar por `main` di cuántas son y que conviene correr la suite en su equipo.
