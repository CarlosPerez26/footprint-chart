# Gemelo Auditable: `src/lib/TimelineView.svelte`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/TimelineView.svelte` en la referencia Git `6cfe560` (huella física SHA-256 `3117149013ab99ec30c540042c4904611f564db79a16ebe57a42bc1bebfa9265`). Ejes de estado: `knowledge_validity`: `stale`, `investigation_coverage`: `partially_investigated`, `extraction_capability`: `with_unresolved_references`. Consolida 2 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

> **Limitaciones de extracción (`with_unresolved_references`):** El markup <template> de .svelte no se analiza estáticamente; las referencias provienen únicamente de <script>.

## Comprensión y Auditoría Vigente

### `svelte_template` (`L29-L71`)

Dentro de la dimensión `capabilities` (bloque `svelte_template` en las líneas 29-71), renderiza el gráfico de línea de tiempo con ejes X/Y compartidos y Δ individual visible por vela. En cuanto a su contrato de entrada y salida, espera entries, yTicks, plotHeightPx y topOffsetPx y devuelve gráfico footprint multi-intervalo con Δ individual visible en cada columna.

Respecto a su lógica e invariantes, renderiza grilla horizontal, columnas de 360px con showTime=false y Δ visible, eje Y derecho y eje X inferior. Opera bajo un modelo de ejecución `reactive_dom`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, scroll horizontal en chart-frame cuando hay múltiples intervalos. La evidencia directa observada confirma que svelte_template de TimelineView pasa showTime={false} a TimePointTable para conservar Δ visible.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-8348494a-e181-4c19-bbba-e721f4bd90df` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `4db6296dbd82dfca0eb255d9341f8f04902796b2bba31860ddae5dbef6efc571`. Como observación de auditoría adicional: Usa showTime=false en TimePointTable para tomar la hora del eje X y mostrar el Δ individual en cada columna.

## Conocimiento Obsoleto Pendiente de Reevaluación (`stale`)

- Afirmación `clm-85812b2c-380f-4e7e-991e-de64b384f56a` (`topOffsetPx`): topOffsetPx posiciona cada vela en la escala Y usando su máximo respecto al máximo global..

