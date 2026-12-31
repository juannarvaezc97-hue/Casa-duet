# Lo que cambia respecto a la casa 1.4.0

La base es `la-casa` en `ca81b58`, la 1.4.0, y su historia está en este repo: `git diff ca81b58` enseña todo lo que cambia. Los cinco agentes,
sus dos guiones, `riesgo.md` y `cierre.md` son idénticos.

| Qué | Por qué |
|---|---|
| Entra `duet.md`, y cada skill lo lee al empezar | Todo lo que depende del sitio, en un solo papel: así las skills casi no se tocan y una versión nueva se trae sin rehacerlas |
| Sale `bin/` | claude.ai no instala un plugin con esa carpeta. Los guiones se corren con `node` y su ruta: por eso cambian un renglón de `obra` y otro de `plan-casa` |
| El registro de la obra se guarda en la rama, y se guarda antes de preguntar | El equipo de una tarea se borra. Va con `git add -f`: el `.gitignore` del proyecto no cambia, y la casa del equipo sigue igual en ese repo |
| Cada paso, en su tarea, con la rama en la orden | No hay `/clear`. Cada tarea abre su propia rama y no ve lo de otra |
| Las preguntas, por la tarea y por mensaje; y el commit de `iniciar`, con su sí, lo hace la sesión | No hay `AskUserQuestion`, y el dueño no puede correr órdenes en ese equipo |
| El avance, en la lista de estado, y no un mensaje por tanda | Cada mensaje de Duet es un aviso en el teléfono |
| La suite, una vez antes de la primera tanda | El proyecto puede no haber corrido nunca en Linux: un rojo de antes se confundiría con uno de la tanda |
| Entra `guiones/casa-rojas.mjs`, y `rojas.txt` en la carpeta de la obra (`duet.2`) | Un proyecto que pide Windows no sale nunca en verde en Linux, y la obra no podía empezar: pasó en los dos primeros. Lo que ya cae por el equipo va a una lista fija, y la suite vale si no cae nada más |
| Un agente `casa:…` que sale en la lista y no carga va también por `general-purpose` (`duet.2`) | Pasó en una tarea, tres veces seguidas; en otra cargaron |
| Las láminas pueden pedir una instalación antes de aprobar el diseño, y un `laminas.md` del proyecto sólo de Windows no se sigue (`duet.2`) | Sin instalar no había láminas que aprobar, y ese papel mandaba usar lo que aquí no hay |
| El coste, en minutos y tokens | Las transcripciones que lee `casa-coste` no están en el equipo de la tarea |
| La regla 6 dice `/tmp` | Las tareas no tienen carpeta temporal propia. `casa-limpiar` ya miraba ahí |
| El renglón del registro que `iniciar` pone en `CLAUDE.md` | Decía que git no lo guarda |
| `subir` compara `remoto` y `origin` sin mirar mayúsculas ni `.git` | El clon de Duet escribe la dirección de otra manera, y pararía siempre |
| El nombre del marketplace y la versión; el plugin se sigue llamando `casa` | Con el mismo nombre, donde esté la del equipo gana ella; y las órdenes de los planes valen en los dos sitios |

## Traer una versión nueva de la casa

```sh
git fetch https://github.com/juannarvaezc97-hue/la-casa main
git merge FETCH_HEAD
```

Ensayado con la 1.3.0 y la 1.4.0: sólo chocan `plugin.json`, `README.md` y el renglón de `iniciar`. Si `bin/` vuelve, se quita: `git rm -r bin`. En la
versión queda el número nuevo, con `-duet.1` detrás; un arreglo sólo de la variante sube ese último número. Después,
`node --test pruebas/duet.test.mjs`, y leer lo que cambió buscando algo nuevo que dependa del sitio: eso va a `duet.md`.

## Lo probado y lo que no (2026-12-31)

- **Los papeles y los guiones:** `claude plugin validate --strict` pasa; los guiones corren en Linux; y un agente que no escribió estos papeles los siguió en un repo de
  juguete, de `continuar` hasta el primer despacho y la pregunta al dueño. Encontró ocho fallos; siete están corregidos. El octavo es una frase de la 1.4.0 y se deja igual.
- **La instalación:** añadida en una cuenta de claude.ai, una tarea nueva de Duet carga las seis skills y los cinco agentes `casa:…`.
- **Una obra chica, de principio a fin,** en una app de juguete de reservas con un fallo contado con palabras de dueño; una corrida, con la regla escrita antes. Diseño, plan de
  una tanda, implementador, revisor, una ronda por dos Importantes, su mirada y la suite. La prueba escondida pasa de 8 a 16 de 16; 7 minutos en total; 828.000 tokens entre cinco
  agentes. Todo quedó en la rama, `main` sin tocar, y otro clon la recuperó y pasó la suite.
- **Lo que esa obra no dice:** corrió con agentes `general-purpose` que leían los papeles, y no con el plugin cargado; a quien diseñó se le dijo qué skill tocaba; y la dirigió
  la sesión que montó la prueba.
- **La vara del taller, una corrida con la `duet.1`,** con la regla escrita antes: 43 de 43 pruebas escondidas, 113 de 120 mutantes cazados (94 %) y ningún caso cambiado fuera de
  los permitidos. La 1.4.0, en su corrida: 43 de 43, 109 de 118 (92 %) y lo mismo. 32 minutos y 1.057.000 tokens entre cuatro despachos. Una corrida dice que nada empeoró, no que
  sean iguales; el tiempo no se compara, porque aquí escribe Opus y el equipo es otro. La dirigió la sesión que montó la prueba, y los agentes fueron `general-purpose`.
- **Una obra de verdad,** con el plugin cargado, en un proyecto de Windows: de ahí y de la vara salen los tres cambios de la `duet.2`.
- **`casa-rojas`,** con sus pruebas y con dos pasadas de una suite real de vitest: las mismas 39, aunque sus temporales cambian de nombre. Lee vitest y `node --test`; con otra
  herramienta sale 2 y la obra para.
- **Los papeles de la `duet.2`,** seguidos en un juguete por un agente que no los escribió, hasta cerrar una tanda. Encontró tres fallos graves en la lista: valía una suite que no
  llega a correr, no se leía `node --test` con la salida a un fichero, y las de la lista atascaban la ronda de la suite. Corregidos y comprobados con pruebas y en el juguete, menos el
  tercero, que es una frase del despacho. Nadie de fuera los ha vuelto a leer.
- **Sin probar:** la `duet.2` en una obra entera; y la vara con los agentes `casa:…`.
- **Peor que en el equipo:** los USD no se miden; sin herramienta de capturas que corra en Linux no hay láminas ni probador; y los papeles pasan del tope de
  80.000 bytes del taller, por `duet.md`.
