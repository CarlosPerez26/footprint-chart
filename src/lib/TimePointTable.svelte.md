# Gemelo Auditable: `src/lib/TimePointTable.svelte`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/TimePointTable.svelte` en la referencia Git `b5779d9` (huella física SHA-256 `4f9ca934100ed03459cf206e6163f0176970dc2038dc121cbb5168f2ee8cb38b`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `investigated`, `extraction_capability`: `with_unresolved_references`. Consolida 3 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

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

### `svelte_template` (`L19-L79`)

Dentro de la dimensión `capabilities` (bloque `svelte_template` en las líneas 19-79), renderiza la vela footprint minimalista con barras de dos tonos, volumen, '#puesto / %' interior y límites OHLC. En cuanto a su contrato de entrada y salida, espera propiedad point (ComputedTimePoint), selectedPrice opcional y callback onSelectPrice y devuelve tabla minimalista HTML/CSS de un punto OHLC con ranking por volumen ejecutado.

Respecto a su lógica e invariantes, cada celda ocupa 100% de su volumen disponible, muestra volumen y '#puesto / %' dentro de la barra, y dibuja cuerpo/mechas OHLC en el centro. Opera bajo un modelo de ejecución `reactive_dom`, produciendo como efectos secundarios emite evento onSelectPrice al hacer clic en una fila de precio. Frente a condiciones de error, si onSelectPrice es undefined utiliza encadenamiento opcional (?.) sin fallar. La evidencia directa observada confirma que svelte_template muestra volumen y formatRankPct dentro de cada barra neutra y resalta top-exec cuando rank === 1.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-52dfa600-6373-4a34-9721-147c214ecf44` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `037971075db242802ec35532359a0d14ab48744e44bc97a4cacc92a97ade82f0`. Como observación de auditoría adicional: Destaca sutilmente rank === 1 (mayor negociación real de la vela) y mantiene barras neutras con color direccional reservado al cuerpo/mechas OHLC.

