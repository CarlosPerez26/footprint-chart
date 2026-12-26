# Gemelo Auditable: `src/lib/TimePointTable.svelte`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/TimePointTable.svelte` en la referencia Git `3ac40ab` (huella física SHA-256 `0dd95fea6464a2df0188bf17da0b49b86740e47f865cc4cf504637274c4e7b05`). Ejes de estado: `knowledge_validity`: `stale`, `investigation_coverage`: `partially_investigated`, `extraction_capability`: `with_unresolved_references`. Consolida 4 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

> **Limitaciones de extracción (`with_unresolved_references`):** El markup <template> de .svelte no se analiza estáticamente; las referencias provienen únicamente de <script>.

## Comprensión y Auditoría Vigente

### `svelte_template` (`L1-L139`)

Dentro de la dimensión `capabilities` (bloque `svelte_template` en las líneas 1-139), Renderiza un footprint individual con barras duales, totales en pie y disparador de gráfica de control. En cuanto a su contrato de entrada y salida, espera point: ComputedTimePoint, mode, compact, showTime, rowHeightPx, onInspectRow y devuelve tabla footprint interactiva con botón de ojo por fila.

Respecto a su lógica e invariantes, En modo executed muestra solo ejecutado absoluto con barra al máximo de la vela; en modo book muestra % y disponible; el pie muestra totales por columna y Δ. Opera bajo un modelo de ejecución `sync (Svelte 5 runes)`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, si rowHeightPx se omite usa 22px de barra por defecto; si onInspectRow no se pasa el clic no falla. La evidencia directa observada confirma que timePointTable.svelte renderiza modos executed/book, totales de columna, ancho border-box exacto y botón de inspección.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-9c8c2b90-f1b0-4dcb-9fab-d3496ebbd843` con naturaleza epistémica `direct_evidence` y estado actual `verified`, anclada al bloque mediante el hash SHA-256 `f06409db5663ddcdbaaf1015a2cffaf48856c513501868d3f839cb227a8aa411`. Como observación de auditoría adicional: Usa box-sizing: border-box para alinear exactamente su ancho con los ticks de TimelineView.svelte.

### `formatNumber` (`L12-L14`)

Dentro de la dimensión `capabilities` (bloque `formatNumber` en las líneas 12-14), formatea el valor numérico de volumen para mostrarlo en las celdas de la tabla. En cuanto a su contrato de entrada y salida, espera un número entero o decimal y devuelve cadena formateada para mostrar volumen dentro de la barra.

Respecto a su lógica e invariantes, aplica formato numérico localizado 'es-ES'. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, delega en toLocaleString sin estado mutable. La evidencia directa observada confirma que formatNumber convierte n usando toLocaleString('es-ES').

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-05fc9828-9cba-4ec3-8e1f-2504466d59bc` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `3cf0909eec5c9fd0a95deaade905f77609ca5ed53da5366c4d28f527539670c0`. Como observación de auditoría adicional: Formatea con locale 'es-ES' de forma pura para lectura rápida dentro de barras compactas.

## Conocimiento Obsoleto Pendiente de Reevaluación (`stale`)

- Afirmación `clm-1ba8e538-e498-47ee-b7a0-becd2763f726` (`formatRankPct`): formatRankPct formatea con guarda de tipo el puesto por columna junto al porcentaje ejecutado..
- Afirmación `clm-52dfa600-6373-4a34-9721-147c214ecf44` (`svelte_template`): svelte_template de TimePointTable mantiene visible el Δ individual de cada vela independientemente de showTime..

