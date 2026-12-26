# Gemelo Auditable: `src/lib/controlChart.ts`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/controlChart.ts` en la referencia Git `3ac40ab` (huella física SHA-256 `b4248609d1789c7cdcceb1e33217161f065cb383dde091c228006350259cf4d8`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `investigated`, `extraction_capability`: `supported`. Consolida 2 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

## Comprensión y Auditoría Vigente

### `buildControlSpec` (`L29-L44`)

Dentro de la dimensión `capabilities` (bloque `buildControlSpec` en las líneas 29-44), Construye la especificación de líneas horizontales para el modal de gráfica de control. En cuanto a su contrato de entrada y salida, espera row: ComputedPriceRow, point: ComputedTimePoint y devuelve controlChartSpec.

Respecto a su lógica e invariantes, Define las 6 referencias horizontales: candleHigh, upperLimit, centerHigh, centerLow, lowerLimit, candleLow. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, si open == close (doji), usa high/low como límites exteriores; si falta step usa 1. La evidencia directa observada confirma que buildControlSpec deriva los 6 niveles horizontales de control a partir de la fila y vela seleccionadas.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-5227681d-89e5-4a89-be26-c25368ef5646` con naturaleza epistémica `direct_evidence` y estado actual `verified`, anclada al bloque mediante el hash SHA-256 `caa5d977cbd28f47c166cd5000439f379a6ea1604ab9f4b0ff55542b9e473c4c`. Como observación de auditoría adicional: Reutilizado por la vista de 1 punto y por /timeline al pulsar el ícono de ojo.

### `analyzeControlHistory` (`L46-L76`)

Dentro de la dimensión `capabilities` (bloque `analyzeControlHistory` en las líneas 46-76), Analiza cuántas velas del historial permanecieron dentro de límites y tocaron el escalón central. En cuanto a su contrato de entrada y salida, espera history: ControlHistoryPoint[], spec: ControlChartSpec y devuelve controlChartAnalysis con conteos y puntos anotados.

Respecto a su lógica e invariantes, Evalúa close dentro de [lowerLimit, upperLimit] y rango [low, high] intersectando [centerLow, centerHigh). Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, si el historial está vacío devuelve conteos en 0 y lista vacía. La evidencia directa observada confirma que analyzeControlHistory calcula withinLimitsCount, touchedCenterCount e inRangeAndTouchedCount.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-6b3bdf20-f5d9-4b41-b9a4-a19ecd1cb701` con naturaleza epistémica `direct_evidence` y estado actual `verified`, anclada al bloque mediante el hash SHA-256 `b006f7ec643550534d7c6c3a4d0362429854899efcdb3bd339caad6b935403f8`. Como observación de auditoría adicional: Cubierto por pruebas unitarias en tests/footprint.test.ts.

