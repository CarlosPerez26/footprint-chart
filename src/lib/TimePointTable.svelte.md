# Gemelo Auditable: `src/lib/TimePointTable.svelte`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/TimePointTable.svelte` en la referencia Git `53f292a` (huella física SHA-256 `d3655cff429b528cef50431767a155d6d9bf798661db927372fb5013d8190afe`). Ejes de estado: `knowledge_validity`: `stale`, `investigation_coverage`: `partially_investigated`, `extraction_capability`: `with_unresolved_references`. Consolida 4 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

> **Limitaciones de extracción (`with_unresolved_references`):** El markup <template> de .svelte no se analiza estáticamente; las referencias provienen únicamente de <script>.

## Comprensión y Auditoría Vigente

### `formatNumber` (`L12-L14`)

Dentro de la dimensión `capabilities` (bloque `formatNumber` en las líneas 12-14), formatea el valor numérico de volumen para mostrarlo en las celdas de la tabla. En cuanto a su contrato de entrada y salida, espera un número entero o decimal y devuelve cadena formateada para mostrar volumen dentro de la barra.

Respecto a su lógica e invariantes, aplica formato numérico localizado 'es-ES'. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, delega en toLocaleString sin estado mutable. La evidencia directa observada confirma que formatNumber convierte n usando toLocaleString('es-ES').

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-05fc9828-9cba-4ec3-8e1f-2504466d59bc` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `3cf0909eec5c9fd0a95deaade905f77609ca5ed53da5366c4d28f527539670c0`. Como observación de auditoría adicional: Formatea con locale 'es-ES' de forma pura para lectura rápida dentro de barras compactas.

## Conocimiento Obsoleto Pendiente de Reevaluación (`stale`)

- Afirmación `clm-9c8c2b90-f1b0-4dcb-9fab-d3496ebbd843` (`svelte_template`): TimePointTable.svelte renderiza un footprint en modo executed/book con totales en pie, ancho border-box y botón de inspección..
- Afirmación `clm-1ba8e538-e498-47ee-b7a0-becd2763f726` (`formatRankPct`): formatRankPct formatea con guarda de tipo el puesto por columna junto al porcentaje ejecutado..
- Afirmación `clm-52dfa600-6373-4a34-9721-147c214ecf44` (`svelte_template`): svelte_template de TimePointTable mantiene visible el Δ individual de cada vela independientemente de showTime..

