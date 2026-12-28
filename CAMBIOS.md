# Lo que cambia respecto a la casa 1.4.0

La base es `la-casa` en `ca81b58`, la 1.4.0, y su historia está en este repo: `git diff ca81b58` enseña todo lo que cambia. Los cinco agentes,
los dos guiones, `riesgo.md` y `cierre.md` son idénticos.

| Qué | Por qué |
|---|---|
| Entra `duet.md`, y cada skill lo lee al empezar | Todo lo que depende del sitio, en un solo papel: así las skills casi no se tocan y una versión nueva se trae sin rehacerlas |
| Sale `bin/` | claude.ai no instala un plugin con esa carpeta. Los guiones se corren con `node` y su ruta: por eso cambian un renglón de `obra` y otro de `plan-casa` |
| El registro de la obra se guarda en la rama, y se guarda antes de preguntar | El equipo de una tarea se borra. Va con `git add -f`: el `.gitignore` del proyecto no cambia, y la casa del equipo sigue igual en ese repo |
| Cada paso, en su tarea, con la rama en la orden | No hay `/clear`. Cada tarea abre su propia rama y no ve lo de otra |
| Las preguntas, por la tarea y por mensaje; y el commit de `iniciar`, con su sí, lo hace la sesión | No hay `AskUserQuestion`, y el dueño no puede correr órdenes en ese equipo |
| El avance, en la lista de estado, y no un mensaje por tanda | Cada mensaje de Duet es un aviso en el teléfono |
| La suite, una vez antes de la primera tanda | El proyecto puede no haber corrido nunca en Linux: un rojo de antes se confundiría con uno de la tanda |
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
versión queda el número nuevo, con `-duet.1` detrás. Después,
`node --test pruebas/duet.test.mjs`, y leer lo que cambió buscando algo nuevo que dependa del sitio: eso va a `duet.md`.

## Lo probado y lo que no (2026-12-28)

- **Los papeles y los guiones:** `claude plugin validate --strict` pasa; los guiones corren en Linux; y un agente que no escribió estos papeles los siguió en un repo de
  juguete, de `continuar` hasta el primer despacho y la pregunta al dueño. Encontró ocho fallos; siete están corregidos. El octavo es una frase de la 1.4.0 y se deja igual.
- **La instalación:** añadida en una cuenta de claude.ai, una tarea nueva de Duet carga las seis skills y los cinco agentes `casa:…`.
- **Una obra chica, de principio a fin,** en una app de juguete de reservas con un fallo contado con palabras de dueño; una corrida, con la regla escrita antes. Diseño, plan de
  una tanda, implementador, revisor, una ronda por dos Importantes, su mirada y la suite. La prueba escondida pasa de 8 a 16 de 16; 7 minutos en total; 828.000 tokens entre cinco
  agentes. Todo quedó en la rama, `main` sin tocar, y otro clon la recuperó y pasó la suite.
- **Lo que esa obra no dice:** corrió con agentes `general-purpose` que leían los papeles, y no con el plugin cargado; a quien diseñó se le dijo qué skill tocaba; y la dirigió
  la sesión que montó la prueba.
- **Sin probar:** esa misma obra con el plugin cargado; una pregunta al dueño a mitad de obra; dos tandas o más, el riesgo y el cierre entero; y la vara.
- **Peor que en el equipo:** los USD no se miden; sin herramienta de capturas que corra en Linux no hay láminas ni probador; y los papeles pasan del tope de
  80.000 bytes del taller, por `duet.md`.
