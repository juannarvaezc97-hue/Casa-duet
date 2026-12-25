---
name: plan-casa
description: "Con una spec aprobada por el dueño y antes de tocar código, escribe el plan de la obra: sus tandas, con las decisiones y los casos de cada una."
---

<!-- Parte de este texto adapta un trabajo de terceros con licencia MIT; el aviso, en LICENCIA-DE-TERCEROS, en la raíz del plugin. -->

# De la spec aprobada a las tandas

Lee antes, si existen, `.casa/propio/plan-casa.md` (manda sobre esta skill) y `.casa/casa.json`. Al dueño, siempre de usted.

El plan registra decisiones y casos, sin código. Se llama como su spec: `docs/casa/plans/2027-01-15-tareas-vencidas.md`. Si la spec no está `aprobada` en su `Estado:`, para y pide el visto bueno. Si te dan un plan con `Falta su sí:`, ya está escrito: ve al §7 y haz esa pregunta.

## 1. Antes de repartir

- **La sesión:** si `diseno-notas.md`, en la carpeta de la obra, no trae el renglón de ésta, añádelo: `Empieza: <date -u +%Y-%m-%dT%H:%M:%SZ> · Sesión: ${CLAUDE_SESSION_ID}`.
- **La vigencia:** `git diff --stat <BASE> -- <rutas de «Lo que esta spec da por hecho»>`.
  - Sin salida, sigue. Pero una ruta mal escrita tampoco da salida: mira que cada una esté en `git ls-tree -r --name-only <BASE>`.
  - Un nombre o un renglón que cambió de sitio: ajústalo en el plan.
  - Cambió algo que el dueño aprobó (lo que se ve, lo que hace): para y pregúntaselo.
  - Una spec sin BASE, o sin esas rutas: pónselas y repite. La BASE es el commit anterior al que añadió la spec.
- **El alcance:** si la spec junta cosas independientes, un plan por cada una.

## 2. Las tandas

- Una tanda lleva sus propias pruebas y merece su propia revisión. **Lo pequeño se junta con su vecina** si es de la misma clase: cada tanda de más cuesta unos 12 minutos y 1,5 USD (calculado).
- **Riesgo, sí o no,** por lo que toca y no por su tamaño. Con `"riesgo": [{ "frase": "borra ficheros del usuario", "toca": "borra ficheros" }]`, la tanda que vacía la papelera lleva «sí»; la que pinta la papelera, «no».
- **El coste:** la mediana de las tandas cerradas en `.casa/obras/*/progress.md` cuyo bloque lleva `Empieza:` (las otras son de la casa de antes); si no hay, «estimado» y el rango de la spec.

## 3. Los casos

**Cada regla es un caso:** cada regla y cada fallo que la tanda decide lleva el suyo, con su entrada y su resultado exactos y valores de verdad. Si no lo hay, la regla sobra. Al lado va lo que no cuenta:

`una tarea del 14 de enero, vista el 15, sale en rojo; una del 15, no`

Los casos límite, por su nombre, donde puedan darse: **el cero, el otro signo, el último día, la misma acción dos veces** y **cuál de dos procesos acaba antes**. Si la tanda guarda algo desde una pantalla, un caso más: la tabla de la regla 9 de `${CLAUDE_PLUGIN_ROOT}/reglas.md`, con las ventanas que recorre.

**Con una sola tanda,** cada criterio de la spec va entre sus casos: `- [ ] 1.1 (C1) Una tarea que vencía ayer sale en rojo; una que vence hoy, no`. Así no hace falta revisar la obra entera.

**Sin huecos:** no valen «por definir», «manejar los casos límite», «validar lo que haga falta» ni «como en la tanda N» (quien lee una no lee las otras), ni un nombre que nada define.

## 4. La plantilla

```markdown
# Plan: [la obra]

**Meta:** [una frase]

**Dónde vive el cambio:** [dos o tres frases]

**Con qué:** [lenguaje, corredor de pruebas; las órdenes de la suite y de los tipos]

**Spec:** `docs/casa/specs/2027-01-15-tareas-vencidas.md` (BASE `[hash]`; aprobada por el dueño el [fecha]: «[sus palabras]»)

**Registro de la obra:** .casa/obras/2027-01-15-tareas-vencidas/progress.md

## Lo que medir precisó

- [lo que se midió al planear y lo que cambia en el plan]

## Tandas

- [ ] T1: [título]

| Tanda | Qué (spec) | Riesgo | Depende de |
|---|---|---|---|
| T1 | [qué] (§…) | no | ninguna |

**Estimado:** [minutos y USD, y de dónde salen]

## Restricciones de toda tanda

- [lo que la spec exige a todas, con sus valores]

## Foco de la revisión

1. **[lo que podría fallar sin que nadie lo vea]** (T1): [cómo se vería]. Caso 1.2.

### T1: [título] (spec §…)

**Ficheros:** [todos, también los de pruebas]
- Crear: `ruta/exacta`
- Modificar: `ruta/exacta`

**Depende de:** [ninguna | T…]

**Usa / deja:** [lo que toma de otras; cada pieza nueva que deja: su fichero, su nombre y qué hace, sin su código]

**Pruebas existentes que cambian:** [fichero, caso y qué pasa a esperar | ninguna]

**Decisiones:**
- [valores, textos de pantalla y reglas que quien implementa no debe decidir]

**Casos que deben cumplirse:**
- [ ] 1.1 [entrada → resultado; al lado, lo que no cuenta]

**Verificación:** [qué se corre y qué debe dar]
```

Las pruebas que cambian se miden buscando en ellas lo que la tanda toca. Si una tanda pide otro modelo que el de siempre, la tabla lleva la columna «Escribe» (`Opus · medium`).

## 5. El repaso

Antes de enseñarlo, con la spec delante, y arreglando en el sitio:

1. ¿Cada regla y cada fallo tiene un caso que caería sin ella?
2. ¿Cada texto exacto sale entero, con valores, y dice en qué se aparta del que imita?
3. ¿Cada orden está como la llama quien la usa?
4. ¿Algo se contradice, o el código lo desmiente?

Y mira que cada criterio de la spec tenga su tanda.

## 6. Lo que costó diseñar

Por cada renglón `Empieza:` de `diseno-notas.md`, corre `casa-coste --sesion <id> --desde <esa hora>` (si no está en el PATH, `node "${CLAUDE_PLUGIN_ROOT}/guiones/casa-coste.mjs"`). Suma los `reloj` y los `TOTAL`; el plan acaba así:

`**Lo que costó diseñar:** 42 min de reloj y 6,10 USD (casa-coste, 2027-01-15)`

Una sesión que no se puede medir va detrás, con `sin medir` y su error; si falta un precio, «incompleto» y el modelo.

## 7. El visto bueno: preaprobado, con tres topes

Haz el commit del plan y mándaselo al dueño como fichero, sin esperar respuesta. Para y pregúntale sólo si:

- cuesta más que la estimación de la spec más un 25 %;
- hay una tanda de riesgo que la spec no anunciaba;
- aparece una decisión suya.

Entonces la pregunta, con `AskUserQuestion`, lleva dentro las tandas, el coste y lo que hay que decidir, y hasta su sí no se implementa nada: antes del commit, pon bajo el título del plan `**Falta su sí:** <la pregunta>`; con su sí, quítalo y haz otro commit. Subir, instalar y borrar piden siempre su sí.

**Lo último que le dices** es la orden entera, y que la dé en una sesión nueva o tras un `/clear`, en Opus 5.6 · medium:

`/casa:obra docs/casa/plans/2027-01-15-tareas-vencidas.md`

Esta skill no abre la obra ni ramas.
