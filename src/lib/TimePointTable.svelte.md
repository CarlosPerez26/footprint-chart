# Gemelo Auditable: `src/lib/TimePointTable.svelte`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/TimePointTable.svelte` en la referencia Git `98963a9` (huella física SHA-256 `4d4d783ee846e811ff436ef7fe6efef88753e736e1d87b67901731ab2716ad1b`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `investigated`, `extraction_capability`: `with_unresolved_references`. Consolida 3 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

> **Limitaciones de extracción (`with_unresolved_references`):** El markup <template> de .svelte no se analiza estáticamente; las referencias provienen únicamente de <script>.

## Comprensión y Auditoría Vigente

### `formatNumber` (`L12-L14`)

Dentro de la dimensión `capabilities` (bloque `formatNumber` en las líneas 12-14), formatea el valor numérico de volumen para mostrarlo en las celdas de la tabla. En cuanto a su contrato de entrada y salida, espera un número entero o decimal y devuelve cadena formateada para mostrar volumen dentro de la barra.

Respecto a su lógica e invariantes, aplica formato numérico localizado 'es-ES'. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, delega en toLocaleString sin estado mutable. La evidencia directa observada confirma que formatNumber convierte n usando toLocaleString('es-ES').

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-05fc9828-9cba-4ec3-8e1f-2504466d59bc` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `3cf0909eec5c9fd0a95deaade905f77609ca5ed53da5366c4d28f527539670c0`. Como observación de auditoría adicional: Formatea con locale 'es-ES' de forma pura para lectura rápida dentro de barras compactas.

### `formatRankPct` (`L16-L18`)

Dentro de la dimensión `capabilities` (bloque `formatRankPct` en las líneas 16-18), formatea de forma segura la etiqueta combinada de puesto por columna y porcentaje ejecutado dentro de cada barra. En cuanto a su contrato de entrada y salida, espera el puesto opcional rank (number | null | undefined) y el porcentaje ejecutado pct y devuelve cadena formateada '#1 / 81.6%' o '- / 0%'.

Respecto a su lógica e invariantes, antepone '#' solo cuando typeof rank === 'number'. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, si rank es null o undefined muestra '- / pct%'. La evidencia directa observada confirma que formatRankPct verifica typeof rank === 'number' antes de formatear '#rank / pct%'.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-1ba8e538-e498-47ee-b7a0-becd2763f726` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `83df1b89e365321c3dbe473e4a1c38d125106312196ad2e4a3d327d6bdb5b578`. Como observación de auditoría adicional: Valida typeof rank === 'number' para evitar mostrar '#undefined' durante recargas HMR o valores nulos.

### `svelte_template` (`L26-L99`)

Dentro de la dimensión `capabilities` (bloque `svelte_template` en las líneas 26-99), renderiza la vela footprint minimalista asegurando lectura en una sola línea por fila. En cuanto a su contrato de entrada y salida, espera point, selectedPrice, compact, showFooter y onSelectPrice y devuelve tabla minimalista HTML/CSS de un punto OHLC legible en 1 línea por fila.

Respecto a su lógica e invariantes, cada fila mantiene puesto, %, volumen y precio en una sola línea sin solapamiento; pie opcional según showFooter. Opera bajo un modelo de ejecución `reactive_dom`, produciendo como efectos secundarios emite evento onSelectPrice al hacer clic en una fila. Frente a condiciones de error, si onSelectPrice es undefined utiliza encadenamiento opcional (?.) sin fallar. La evidencia directa observada confirma que svelte_template con compact a 360px y white-space: nowrap en .bar-text y .price-val.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-52dfa600-6373-4a34-9721-147c214ecf44` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `697d8be27dffe9e8489ac42a3f0fbb05fe53fbdc69caa26c5f99c15c202e206c`. Como observación de auditoría adicional: Modo compact ajustado a 360px con white-space: nowrap en .bar-text y .price-val para mantener todos los valores en una sola línea.

