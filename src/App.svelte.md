# Gemelo Auditable: `src/App.svelte`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/App.svelte` en la referencia Git `3ac40ab` (huella física SHA-256 `70ded4e17ddd273ebed6d69b4b2b75cfb34be55859059fd4196f111063a987e8`). Ejes de estado: `knowledge_validity`: `stale`, `investigation_coverage`: `partially_investigated`, `extraction_capability`: `with_unresolved_references`. Consolida 8 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

> **Limitaciones de extracción (`with_unresolved_references`):** El markup <template> de .svelte no se analiza estáticamente; las referencias provienen únicamente de <script>.

## Comprensión y Auditoría Vigente

### `svelte_template` (`L1-L115`)

Dentro de la dimensión `capabilities` (bloque `svelte_template` en las líneas 1-115), Orquesta rutas, modo de visualización y apertura del modal de control. En cuanto a su contrato de entrada y salida, espera BTCUSDT_5M_SAMPLE, CONTROL_HISTORY_SERIES, eventos de navegación y toggle y devuelve renderizado de Vista 1 punto o Línea de tiempo + ControlChartModal opcional.

Respecto a su lógica e invariantes, Inicia por defecto en modo 'executed'; el checkbox activa modo 'book' y actualiza la leyenda. Opera bajo un modelo de ejecución `sync (Svelte 5 runes)`, produciendo como efectos secundarios actualiza window.history.pushState al navegar entre / y /timeline. Frente a condiciones de error, si activeControlSpec es null no monta el modal; rutas desconocidas caen en vista single. La evidencia directa observada confirma que app.svelte coordina navegación, checkbox de modo (executed por defecto) y apertura de ControlChartModal.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-2679f207-7563-4ff2-a2de-24805b096661` con naturaleza epistémica `direct_evidence` y estado actual `verified`, anclada al bloque mediante el hash SHA-256 `d1560af56b91b008a2ee84d400d51b2219a512c54d3cd7b31ef5f95449f6ba8c`. Como observación de auditoría adicional: Sincroniza el modo de visualización (executed/book) y el modal de gráfica de control en ambas rutas.

## Conocimiento Obsoleto Pendiente de Reevaluación (`stale`)

- Afirmación `clm-bfbbae52-1505-47b8-96b1-a60bea920e9b` (`readRoute`): readRoute determina la vista activa según window.location.pathname..
- Afirmación `clm-ed442e2b-18cf-4d23-a00e-98cbef9b600a` (`navigate`): navigate gestiona la transición de ruta sin recargar la aplicación..
- Afirmación `clm-71f52c41-0964-4b6b-8c8d-c59a21215638` (`svelte_template`): svelte_template de App.svelte explica en la leyenda el piso del escalón y la regla [piso, techo)..

## Historial de Entidades Invalidadas (`invalidated`)

- Afirmación `clm-2d5c33e2-5420-43c8-9d8c-b2b3bb9f7c0e` invalidada: updateManualExecuted fue eliminado de App.svelte al pasar a vista de leyenda fija..
- Afirmación `clm-7068bb6d-8697-4688-b5e8-7cd27251bb88` invalidada: resetSample fue eliminado de App.svelte al pasar a vista de leyenda fija..
- Afirmación `clm-cc20c891-1bd7-4503-a138-87bc9e979461` invalidada: toggleDirection fue eliminado de App.svelte al pasar a vista de leyenda fija..
- Afirmación `clm-eb5c3746-c6ee-413f-b9c5-e05d726885e5` invalidada: switchMode fue eliminado de App.svelte al pasar a vista de leyenda fija..

