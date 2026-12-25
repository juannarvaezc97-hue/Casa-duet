# Una tanda de riesgo

En una tanda de riesgo cambian tres cosas. Lo demás va como en la skill. En su bloque del registro apunta `Riesgo: sí`.

## 1. El auditor, antes del implementador

Si la tanda trae `**Auditada:**` y las de antes dejaron lo que el plan decía, no va: sigue en el 2. Si falta ese renglón, o algo que esta tanda usa quedó distinto, despacha `casa:auditor` con el plan, la tanda, «la tanda contra el código», la carpeta de la obra y lo que quedó distinto. Lo corregido no se vuelve a auditar.

Con lo que traiga:

- **Apúntalo en el registro,** tal cual y con su gravedad: el cierre de la obra lo cuenta. Si no trae nada, `Auditor: sin defectos`.
- **Los Críticos e Importantes entran al encargo:** copia el texto que dicta en la sección de la tanda del plan, donde dice. Así lo leen quien implementa y quien revisa. Pon `**Auditada:** <fecha>` bajo su título, traiga algo o no, y haz un commit sólo con el plan.
- **Una «decisión del dueño»** se pregunta antes de implementar. Si nadie contesta, decides tú y lo apuntas. La respuesta también entra en la sección.

## 2. El implementador, en Opus

Cada despacho de `casa:implementador` en esta tanda, también el de la ronda y el de la suite, lleva `model: opus`, `effort: medium` y «riesgo», diga lo que diga la columna «Escribe».

## 3. El revisor, con más tiempo

Cada despacho de `casa:revisor` dice «riesgo»: así prueba todas las reglas del plan, y no diez. Si la auditoría fue en la tanda, dile también cuál es su commit, para que no lo dé por ajeno.

## Una tanda que sube

Sube cuando el implementador termina en `BLOQUEADO: riesgo:`, cuando el revisor trae un Crítico que empieza por «riesgo:» o cuando lo ves tú. Una tanda sube y nunca baja, aunque al final toque menos de lo que parecía.

1. Para lo que estuvieras haciendo, apunta en el registro `Sube a riesgo: <qué toca>` y pon «sí» en su columna «Riesgo» del plan.
2. Haz el punto 1, aunque ya haya código escrito: los commits hechos se quedan.
3. Despacha al implementador como en el punto 2, con lo que falta y, si los hay, los hallazgos del revisor. Si la tanda ya tenía revisión, ésta se repite entera, con «riesgo» y desde la base; no cuenta como la ronda.
