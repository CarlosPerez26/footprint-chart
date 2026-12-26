# Gemelo Auditable: `src/App.svelte`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/App.svelte` en la referencia Git `0a0e86d` (huella física SHA-256 `bf919e713cf8c6f7f2ca7d371330694d3a41d4f4a2f969840651c15969db7178`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `investigated`, `extraction_capability`: `with_unresolved_references`. Consolida 5 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

> **Limitaciones de extracción (`with_unresolved_references`):** El markup <template> de .svelte no se analiza estáticamente; las referencias provienen únicamente de <script>.

## Comprensión y Auditoría Vigente

### `svelte_template` (`L8-L51`)

Dentro de la dimensión `capabilities` (bloque `svelte_template` en las líneas 8-51), renderiza el punto de tiempo con una leyenda explicativa neutral sin atarla a un símbolo específico. En cuanto a su contrato de entrada y salida, espera constante computedPoint generada desde BTCUSDT_5M_SAMPLE y devuelve vista lista para captura de un punto de tiempo agnóstico al dominio.

Respecto a su lógica e invariantes, mantiene TimePointTable minimalista y presenta al lado la leyenda agnóstica de columnas (Flujo A/B), barras, ranking #1/% y límites Inicio/Fin/Máx/Mín. Opera bajo un modelo de ejecución `reactive_dom`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, datos inmutables calculados desde BTCUSDT_5M_SAMPLE mediante buildOhlcAnchoredPoint. La evidencia directa observada confirma que svelte_template de App.svelte renderiza TimePointTable y la leyenda neutral (Flujo A/B, Inicio/Máx/Mín/Fin).

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-71f52c41-0964-4b6b-8c8d-c59a21215638` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `7a252be194a421ab5819f24349ce9f0d24a76e8765fc6e529860bdadd8a64ece`. Como observación de auditoría adicional: Leyenda agnóstica al dominio (sin referencias a BTCUSDT ni símbolos financieros) para reutilizar la captura en distintos contextos.

## Historial de Entidades Invalidadas (`invalidated`)

- Afirmación `clm-2d5c33e2-5420-43c8-9d8c-b2b3bb9f7c0e` invalidada: updateManualExecuted fue eliminado de App.svelte al pasar a vista de leyenda fija..
- Afirmación `clm-7068bb6d-8697-4688-b5e8-7cd27251bb88` invalidada: resetSample fue eliminado de App.svelte al pasar a vista de leyenda fija..
- Afirmación `clm-cc20c891-1bd7-4503-a138-87bc9e979461` invalidada: toggleDirection fue eliminado de App.svelte al pasar a vista de leyenda fija..
- Afirmación `clm-eb5c3746-c6ee-413f-b9c5-e05d726885e5` invalidada: switchMode fue eliminado de App.svelte al pasar a vista de leyenda fija..

