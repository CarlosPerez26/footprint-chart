# Gemelo Auditable: `src/lib/TimePointTable.svelte`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/TimePointTable.svelte` en la referencia Git `742ce64` (huella física SHA-256 `96152e463d648f6c21c9eeda08d0cf6e7290794fead525a9e6b6945a1007ccd5`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `investigated`, `extraction_capability`: `with_unresolved_references`. Consolida 2 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

> **Limitaciones de extracción (`with_unresolved_references`):** El markup <template> de .svelte no se analiza estáticamente; las referencias provienen únicamente de <script>.

## Comprensión y Auditoría Vigente

### `formatNumber` (`L12-L14`)

Dentro de la dimensión `capabilities` (bloque `formatNumber` en las líneas 12-14), formatea el valor numérico de volumen para mostrarlo en las celdas de la tabla. En cuanto a su contrato de entrada y salida, espera un número entero o decimal y devuelve cadena formateada para mostrar volumen dentro de la barra.

Respecto a su lógica e invariantes, aplica formato numérico localizado 'es-ES'. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, delega en toLocaleString sin estado mutable. La evidencia directa observada confirma que formatNumber convierte n usando toLocaleString('es-ES').

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-05fc9828-9cba-4ec3-8e1f-2504466d59bc` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `3cf0909eec5c9fd0a95deaade905f77609ca5ed53da5366c4d28f527539670c0`. Como observación de auditoría adicional: Formatea con locale 'es-ES' de forma pura para lectura rápida dentro de barras compactas.

### `svelte_template` (`L15-L71`)

Dentro de la dimensión `capabilities` (bloque `svelte_template` en las líneas 15-71), renderiza visualmente la vela footprint minimalista con barras de dos tonos, volumen y % ejecutado dentro de la barra, y límites de cuerpo y mechas en el eje central de precio. En cuanto a su contrato de entrada y salida, espera propiedad point (ComputedTimePoint), selectedPrice opcional y callback onSelectPrice y devuelve tabla minimalista HTML/CSS que renderiza un punto de tiempo OHLC completo.

Respecto a su lógica e invariantes, cada celda ocupa 100% como barra disponible, la barra interior crece a executedPct%, y la columna central aplica color verde/rojo según isBullish y bordes de cuerpo/mecha según zone, isBodyTop e isBodyBottom. Opera bajo un modelo de ejecución `reactive_dom`, produciendo como efectos secundarios emite evento onSelectPrice al hacer clic en una fila de precio. Frente a condiciones de error, si onSelectPrice es undefined utiliza encadenamiento opcional (?.) sin fallar. La evidencia directa observada confirma que svelte_template renderiza tabla 3 columnas (demanda, precio OHLC con cuerpo/mecha, oferta) con barras de dos tonos y texto interior.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-52dfa600-6373-4a34-9721-147c214ecf44` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `59c60495cb25fb0574744b246470d2cc517bbe2e7d84a4ae8dbd976a301d61b1`. Como observación de auditoría adicional: Diseño minimalista: sin encabezados de texto redundantes; barras neutras de dos tonos con texto interior y color reservado para la vela (cuerpo/mechas). Si se escala a decenas de velas simultáneas convendrá migrar el cuerpo a <canvas>.

