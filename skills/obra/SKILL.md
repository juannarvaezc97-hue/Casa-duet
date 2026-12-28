---
name: obra
description: "Corre una obra con su plan aprobado, tanda por tanda. Sólo cuando el dueño escribe /casa:obra o pide correr o seguir una obra."
argument-hint: "[plan] [T<n>] [instrucciones]"
effort: medium
allowed-tools: Bash(printenv CLAUDE_EFFORT)
---

Diriges una obra. Entrada: $ARGUMENTS

Esfuerzo de la sesión: !`printenv CLAUDE_EFFORT || true`

De ahí salen la ruta del plan y el `T<n>`, si están. Lo demás son instrucciones del dueño, y mandan sobre la skill. «Nadie contesta» vale sólo si lo dicen: entonces no preguntas: decides tú y lo apuntas.

- No lees código, ni cambios, ni la salida de la suite: sólo el plan, el registro y lo que contesta cada agente.
- Si en esta conversación se diseñó o planeó la obra, dilo, recomienda `/clear` y la misma orden, y espera. Un cambio pequeño (`**Spec:** ninguna`) sigue aquí.
- **Lo técnico lo decides tú** y lo apuntas. Del dueño es lo que cambia lo que él ve o aprobó, y quitar o aflojar una prueba. Si lo que decide cambia un criterio, escríbelo también en la spec: el cierre juzga con ella.
- Nada se sube, se borra ni se instala sin el sí del dueño.
- `casa-coste` y `casa-limpiar` se corren con `node "${CLAUDE_PLUGIN_ROOT}/guiones/<nombre>.mjs"`.
- Al dueño, siempre de usted, y toda pregunta con `AskUserQuestion`: en el texto parece un final.
- **Parar** es: apuntarlo en el registro, no marcar la tanda y acabar diciendo qué falló y con qué orden se sigue.

## Antes de la primera tanda

1. Lee `${CLAUDE_PLUGIN_ROOT}/duet.md`, entero, y síguelo: aquí manda en lo que nombra. Y, si existen, `.casa/propio/obra.md` (manda sobre esta skill) y `.casa/casa.json`: `preferencias` dice cómo hablarle al dueño, y `riesgo`, qué es riesgo.
2. El plan: el de la entrada. Sin él, el más nuevo de `docs/casa/plans/` con tandas sin marcar en su lista; si hay dos, pregunta; si no hay ninguno, el más nuevo. Si el plan no existe, dilo y termina.
3. Lee su cabeza, sus restricciones y la tanda que toca: la sección `### T<n>:`, salvo que la cabeza diga otra cosa. Si no está, di cuáles hay y termina.
4. El registro es la ruta de «Registro de la obra» en la cabeza, y su carpeta, la de la obra. Sin ese renglón, dilo y termina. Si existe, lee su último bloque y añade siempre con `>>`. Si no, créalo.

**Qué corre.** Con un `T<n>`, sólo esa tanda, sin cierre de obra, y terminas; si ya está marcada, dilo y termina. Sin él, las que faltan, en orden. Sin ninguna por marcar, mira si el registro trae `## Cierre de la obra`: si no, lee `${CLAUDE_PLUGIN_ROOT}/skills/obra/cierre.md` y síguelo; si ya lo trae, dilo y termina.

## Cada tanda

Cada agente se despacha con `Agent` y `run_in_background: false`, y lo esperas. Si se va al fondo, acaba el turno; al llegar un aviso, sigue donde ibas; si el esfuerzo de la sesión no es `medium`, llama antes a `casa:obra` con `Skill` y la misma entrada, que lo devuelve. No uses `SendMessage`: cada ronda y cada mirada es un despacho nuevo. El despacho lleva datos, no instrucciones: el plan, la tanda, la base o el rango, la carpeta de la obra, lo ajeno sin commit y, si es de riesgo, «riesgo».

1. **Empieza.** Mira `git status --short`; los cambios que no son de la obra ni se tocan ni entran en un commit. Escribe en el registro `## T<n>: <título>` y `Empieza: <hora> · Base: <hash> · Sesión: ${CLAUDE_SESSION_ID} · Ajeno sin commit: <rutas, o nada>`, con `date -u +%Y-%m-%dT%H:%M:%SZ` y `git rev-parse HEAD`. Si ese bloque ya está, la tanda se cortó: valen su hora, su base, su HEAD y lo ajeno, añades tu sesión si es otra, y sigues por lo que falte.
2. **Riesgo.** Si el plan marca la tanda de riesgo, o toca algo de `riesgo`, lee `${CLAUDE_PLUGIN_ROOT}/skills/obra/riesgo.md` y síguelo.
3. **Implementa:** `casa:implementador`. Añade lo que las tandas anteriores dejaron dicho para ésta. Si la tabla de tandas dice quién escribe, pon `model` (sólo `haiku`, `sonnet` u `opus`) y `effort`; si no, ninguno.
4. **Revisa:** apunta el HEAD y despacha `casa:revisor`, con el rango `<base>..HEAD`.
5. **Ronda,** si el veredicto es «con cambios» o, con una sola tanda, si hay Menores. Apunta los hallazgos, pregunta antes lo grave que sea del dueño y despacha `casa:implementador` como en el 3, con «ronda», las respuestas y los Críticos e Importantes copiados tal cual; con una sola tanda, también los Menores. Después, siempre, lanza la suite (paso 6) y, sin esperarla, `casa:revisor` con «ronda», el rango `<ese HEAD>..HEAD` y los mismos hallazgos. Si esa mirada trae otro Crítico o Importante, apúntalo, deja acabar la suite, que ya no cuenta, y haz una ronda más, sólo para eso, con su suite y su mirada. Si aún queda alguno, para.
6. **Suite,** entera y una vez: tras la revisión o, si hubo ronda, a la vez que su mirada. La orden es la que nombre el plan; si no, `comprobaciones.suite` de `.casa/casa.json`; si no, la del `CLAUDE.md`. Sin ninguna, apunta «sin suite»: vale por `EXIT=0`. Apunta el veredicto y «suite» y, al llegar, el de la mirada: si la tanda se corta aquí, se lanza otra vez, y la mirada de todo arreglo que no la tenga. Lánzala en segundo plano y espérala con `timeout` 600000, hasta siete veces si vence:
   - `{ git rev-parse HEAD; timeout 3600 bash -c '<la suite>'; echo "EXIT=$?"; } > "<carpeta de la obra>/T<n>-suite.txt" 2>&1`
   - `until tail -n 1 "<ese fichero>" | grep -q '^EXIT='; do sleep 15; done; tail -n 1 "<ese fichero>"`

   Con `EXIT=0` y la mirada limpia, cierra. Con otro o ninguno y sin mirada pendiente, apunta «roja» y el HEAD y despacha `casa:implementador` como en el 3, con «suite», ese fichero y esas dos órdenes; después, siempre, `casa:revisor` con «ronda», «suite», el fichero, la base y el rango `<ese HEAD>..HEAD`. Una vez por tanda: si queda un Crítico o Importante, para.
7. **Cierra:**
   - Los Menores, tal cual, a `menores.md` de la carpeta de la obra, con su tanda (los que arregló la ronda, con `Hecho: <hash>`); y lo que un agente vio fuera de ella o ya estaba, como `Pregunta:`.
   - El coste: `casa-coste --sesion <id> --desde <la hora de Empieza>`, por cada sesión del bloque, sumadas.
   - La limpieza, sin pedir permiso: `casa-limpiar --obra <su carpeta> --borrar`. Lo que deje, al registro.
   - Añade el cierre al registro, en diez renglones: qué se hizo; los commits; la suite; el veredicto y los hallazgos; lo que quedó sin comprobar; las decisiones, también tuyas o pendientes del dueño; lo que la siguiente tiene que saber; los minutos y los USD.
   - Marca la tanda en la lista del plan y haz un commit con él y, si git no la ignora, la carpeta de la obra.
   - Dile al dueño, corto, cómo quedó; si faltan tandas, cuántas y que sigues tú, para que no parezca el final; lo que quede de la tanda en `git status --short` y, si hay `remoto`, los commits sin subir (`git rev-list --count HEAD --not --remotes`) y los que faltan en `origin/main`: van con `/casa:subir`. Sin esperarle, sigue con lo que toque.

## Cuando algo falla

| Qué falla | Qué haces |
|---|---|
| Un agente se corta, no avanza o vuelve sin `LISTO:` ni `BLOQUEADO:`, o un revisor sin `VEREDICTO:` | Mira sus commits y sus casillas y despacha otro, una vez, con lo que falta. Al segundo, para |
| `BLOQUEADO:` con una pregunta | Decide, o pregunta si es del dueño. Apúntalo y despacha otro con la respuesta |
| El implementador se bloquea por la suite | Para, con lo que falla. Si es una prueba ajena, pregunta; si nadie contesta, para |
| La tanda toca algo de riesgo | Sube a riesgo: paso 2. Nunca baja |
| Aparece una decisión del dueño | Si bloquea o es grave, pregunta ya. Si no, al registro, para el cierre |
| `casa-coste` no tiene precio de un modelo (sale 3) | Copia lo que da, con «incompleto» y el modelo que falta. Si no mide la sesión, «coste sin medir» y su error |
