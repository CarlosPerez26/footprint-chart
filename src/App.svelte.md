# Gemelo Auditable: `src/App.svelte`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/App.svelte` en la referencia Git `c3e0559` (huella física SHA-256 `6fa4f9e0c7d7f5b9901bd8cfe04bf5ed24fc3492ad0ec61fc8cfbdcbb6365876`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `investigated`, `extraction_capability`: `with_unresolved_references`. Consolida 5 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

> **Limitaciones de extracción (`with_unresolved_references`):** El markup <template> de .svelte no se analiza estáticamente; las referencias provienen únicamente de <script>.

## Comprensión y Auditoría Vigente

### `svelte_template` (`L8-L51`)

Dentro de la dimensión `capabilities` (bloque `svelte_template` en las líneas 8-51), renderiza la vela real BTCUSDT 5m junto con una leyenda visual para lectores no familiarizados. En cuanto a su contrato de entrada y salida, espera constante computedPoint generada desde BTCUSDT_5M_SAMPLE y devuelve vista lista para captura de un punto de tiempo BTCUSDT 5m con leyenda explicativa.

Respecto a su lógica e invariantes, mantiene TimePointTable minimalista y coloca al lado la leyenda de columnas, barras de dos tonos, ranking #1/% y límites OHLC (rojo bajista, verde alcista, mechas). Opera bajo un modelo de ejecución `reactive_dom`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, datos inmutables calculados directamente desde BTCUSDT_5M_SAMPLE mediante buildOhlcAnchoredPoint. La evidencia directa observada confirma que svelte_template de App.svelte renderiza TimePointTable con BTCUSDT 5m y el panel aside.legend con estructura, barras y límites OHLC.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-71f52c41-0964-4b6b-8c8d-c59a21215638` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `8a14b33837757a5e7503b53faba7d674262f98006f105ab789f120328b75b6ea`. Como observación de auditoría adicional: Sustituye los controles de edición por una leyenda explicativa pensada para compartir capturas con personas ajenas al gráfico footprint.

## Historial de Entidades Invalidadas (`invalidated`)

- Afirmación `clm-2d5c33e2-5420-43c8-9d8c-b2b3bb9f7c0e` invalidada: updateManualExecuted fue eliminado de App.svelte al pasar a vista de leyenda fija..
- Afirmación `clm-7068bb6d-8697-4688-b5e8-7cd27251bb88` invalidada: resetSample fue eliminado de App.svelte al pasar a vista de leyenda fija..
- Afirmación `clm-cc20c891-1bd7-4503-a138-87bc9e979461` invalidada: toggleDirection fue eliminado de App.svelte al pasar a vista de leyenda fija..
- Afirmación `clm-eb5c3746-c6ee-413f-b9c5-e05d726885e5` invalidada: switchMode fue eliminado de App.svelte al pasar a vista de leyenda fija..

