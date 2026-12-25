# El cierre de la obra

Abre en el registro `## Cerrando`, con el renglón `Empieza:` de una tanda, y apunta ahí cada paso. Si ya está, sigue por lo que falte. Los despachos van como en una tanda; si alguna fue de riesgo, con «riesgo» y el implementador con `model: opus` y `effort: medium`.

1. **La obra entera.** Con dos tandas o más, `casa:revisor` con «obra entera» y el rango `<base de la primera>..HEAD`.
2. **El probador, a la vez que 1,** si cambiaron pantallas. Sin `rutas.capturas` en `.casa/casa.json`, o en un plan sin spec, no va: compila igual, y el bloque dice por qué no corrió y los pasos para mirar a mano cada pantalla. Si va, compila y despacha `probador`, si existe `.claude/agents/probador.md`; si no, `casa:probador`. Dale el plan, las pantallas, la carpeta de la obra, `rutas.capturas` y `preferencias.appEscondida`. Clasifica tú sus fallos, como el revisor.
3. **Los arreglos.** Los Críticos e Importantes de 1 y 2, en una ronda: di que sus ficheros son los que nombran los hallazgos (en uno del probador, los que pida el arreglo) y sus pruebas; los Menores van a `menores.md` y, después, si trae alguno sin hacer que no sea `Pregunta:`, `casa:implementador` con «Menores» y ese fichero, una pasada. Si algo cambió, la suite y la mirada de todo, como en los pasos 5 y 6 de una tanda.
4. **El bloque para el dueño,** sólo sobre este proyecto. Limpia y márcala en `.casa/orden.md`, si está. Al registro, bajo `## Cierre de la obra`: ese título la da por cerrada. Como en una tanda, haz el commit, con esa lista, y díselo, con los commits sin subir y la obra que sigue:
   - **Decisiones:** las suyas y las tuyas.
   - **Preguntas pendientes:** también las de `menores.md`, sus Menores sin hacer y lo que la limpieza deja.
   - **Sin verificar:** criterios que no se pueden saber, lo que un agente dejó sin comprobar, los fallos que no se repitieron, recetas y lo que no corrió.
   - **Coste:** minutos y USD de diseño, tandas y cierre. El total: `casa-coste --obra <su carpeta>`.
   - `Puerta de salida: auditor, 2 graves y 1 que nadie más vio · auditor de la obra entera, 1 y 1 · probador, no corrió · miradas de la ronda, 0 graves`. Grave es Crítico o Importante; cuéntalos en el registro y en `diseno-notas.md`.
   - `Seguridad:` la revisión pendiente y cuándo, o «ninguna pendiente».

   El registro acaba en `## Después de cerrar`, vacío, con la forma en un comentario:
   `<!-- 2027-02-03: el botón de guardar no se ve en el móvil. Debió verlo: el probador -->`
   Un fallo que él encuentre después se apunta ahí y se arregla como un cambio pequeño, con `/casa:diseno-casa`: nunca a mano.

   Lo último, sus preguntas pendientes, con `AskUserQuestion`. Lo que decida va al registro; lo que pida código, a un cambio pequeño.

## El revisor

Mira la obra contra la spec, no cada tanda otra vez: lo que falla entre tandas y cada criterio. No quites reglas ni repitas las pruebas. En «Casos», un renglón por criterio de la spec, aunque el plan lo olvide (sin spec, por caso del plan): `C1: cumple | no cumple | no se puede saber`. Un «cumple» dice la entrada más cercana a romperlo y el `fichero:renglón` que la para: una prueba en verde no basta. Un «no cumple» es un Crítico.

## El implementador

Lee `menores.md`. Arregla los literales o claros, aunque su fichero no esté en una tanda; si cambia lo que hace el código, con su prueba. Los que piden una decisión, no. Tras cada uno, `Hecho: <hash>` o `Pregunta: <la pregunta>`, y copia las preguntas en tu respuesta. Acaba como en una tanda.
