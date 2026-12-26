# Gemelo Auditable: `src/lib/TimelineView.svelte`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/TimelineView.svelte` en la referencia Git `98963a9` (huella física SHA-256 `ad6b8453b320b0b7d8a0303ac5788e0f5a089169e990bbba0ce87693a0653ecc`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `investigated`, `extraction_capability`: `with_unresolved_references`. Consolida 2 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

> **Limitaciones de extracción (`with_unresolved_references`):** El markup <template> de .svelte no se analiza estáticamente; las referencias provienen únicamente de <script>.

## Comprensión y Auditoría Vigente

### `topOffsetPx` (`L25-L28`)

Dentro de la dimensión `capabilities` (bloque `topOffsetPx` en las líneas 25-28), calcula el desplazamiento vertical en píxeles para posicionar cada vela en la escala Y compartida. En cuanto a su contrato de entrada y salida, espera pointHigh del intervalo y devuelve desplazamiento superior en píxeles.

Respecto a su lógica e invariantes, calcula desplazamiento lineal respecto a globalHigh usando PX_PER_UNIT (5 px por unidad). Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, usa Math.max(0, ...) para evitar desplazamientos negativos. La evidencia directa observada confirma que topOffsetPx calcula (globalHigh - pointHigh) * PX_PER_UNIT.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-85812b2c-380f-4e7e-991e-de64b384f56a` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `41762e299ad5db6357647574d120c899dd0359993dc0ab143fe69cd4520faf8a`. Como observación de auditoría adicional: Cada vela conserva su propio delta calculado desde open y close mientras se posiciona verticalmente según PX_PER_UNIT.

### `svelte_template` (`L29-L71`)

Dentro de la dimensión `capabilities` (bloque `svelte_template` en las líneas 29-71), renderiza el gráfico de línea de tiempo con ejes X/Y compartidos y columnas anchas legibles. En cuanto a su contrato de entrada y salida, espera entries, yTicks, plotHeightPx y topOffsetPx y devuelve gráfico footprint multi-intervalo con filas de una sola línea legible.

Respecto a su lógica e invariantes, renderiza grilla horizontal cada yTickStep, columnas de 360px con delta propio por vela, eje Y derecho y eje X inferior. Opera bajo un modelo de ejecución `reactive_dom`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, scroll horizontal en chart-frame cuando hay múltiples intervalos. La evidencia directa observada confirma que svelte_template de TimelineView usa topOffsetPx(entry.point.high) y columnas de 360px con ejes X/Y.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-8348494a-e181-4c19-bbba-e721f4bd90df` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `9bf273ef8e7fbed305ee596cb9049443a0ac426f955391c67cd0ba37acc91e82`. Como observación de auditoría adicional: Usa columnas de 360px con white-space: nowrap para que puesto, porcentaje, volumen y precio nunca se corten en dos líneas.

