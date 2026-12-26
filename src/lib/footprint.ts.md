# Gemelo Auditable: `src/lib/footprint.ts`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/footprint.ts` en la referencia Git `e70230d` (huella física SHA-256 `627ea95644115293c9e039ee600c8684a42e62ca66e2a5d53bf6d7cd396c3531`). Ejes de estado: `knowledge_validity`: `stale`, `investigation_coverage`: `partially_investigated`, `extraction_capability`: `supported`. Consolida 11 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

## Comprensión y Auditoría Vigente

### `clamp` (`L66-L68`)

Dentro de la dimensión `capabilities` (bloque `clamp` en las líneas 66-68), acota un número al intervalo cerrado entre min y max. En cuanto a su contrato de entrada y salida, espera un valor numérico y los límites mínimo y máximo y devuelve el número acotado dentro del rango indicado.

Respecto a su lógica e invariantes, garantiza que el resultado permanezca siempre dentro de [min, max]. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, no lanza excepciones; acota numéricamente cualquier entrada finita al rango [min, max]. La evidencia directa observada confirma que clamp usa Math.min y Math.max para restringir value a [min, max].

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-4bafc559-08f0-4edc-8aa0-27d4f12665b2` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `475bbcfd5e5fa7f5fe561cb41c6dbce6fa5be89e8c02aa342f413e49f25cb361`. Como observación de auditoría adicional: Función auxiliar pura y reutilizable sin dependencias externas.

### `roundTo` (`L70-L73`)

Dentro de la dimensión `capabilities` (bloque `roundTo` en las líneas 70-73), redondea números a una precisión decimal fija para evitar imprecisiones de punto flotante. En cuanto a su contrato de entrada y salida, espera un número y cantidad opcional de decimales (por defecto 4) y devuelve número redondeado.

Respecto a su lógica e invariantes, multiplica, redondea y divide por 10^decimals. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, usa Math.round con potencia de 10 sin mutaciones. La evidencia directa observada confirma que roundTo aplica Math.round(value * 10^decimals) / 10^decimals.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-46e0739d-1cff-42a7-b931-e32400f6f7ef` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `ffb36d1296572ace6e2f7f12f326fafdeaa44205dc8f4f6a5714cec2ef8701ce`. Como observación de auditoría adicional: Evita ruido de punto flotante en BTCUSDT (3 decimales de cantidad y 2 decimales de precio).

### `computeCellMetrics` (`L77-L97`)

Dentro de la dimensión `capabilities` (bloque `computeCellMetrics` en las líneas 77-97), Calcula métricas base por celda del footprint. En cuanto a su contrato de entrada y salida, espera cellInput { volume, executed } y devuelve cellMetrics con volumen, ejecutado y porcentaje inicializados.

Respecto a su lógica e invariantes, Garantiza executedPct en [0, 100] sin división por cero. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, convierte valores no finitos o negativos a 0 y acota executed al volumen disponible. La evidencia directa observada confirma que computeCellMetrics calcula executedPct acotando executed a [0, volume] y evitando NaN.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-907728a9-ebdc-40d6-8537-0612827c832a` con naturaleza epistémica `direct_evidence` y estado actual `verified`, anclada al bloque mediante el hash SHA-256 `cdf0b0251d18884923e622150c8eed1b019fda71b794d6082963e18a96c01512`. Como observación de auditoría adicional: Mantiene backward-compatibility con executedPct y rank mientras expone métricas para ambos modos.

### `assignColumnRanks` (`L88-L100`)

Dentro de la dimensión `capabilities` (bloque `assignColumnRanks` en las líneas 88-100), asigna el ranking por volumen ejecutado independiente dentro de una columna de la vela. En cuanto a su contrato de entrada y salida, espera arreglo de CellMetrics de una sola columna y devuelve ninguno (asigna rank en cada CellMetrics).

Respecto a su lógica e invariantes, ordena celdas con executed > 0 descendentemente y asigna puesto 1..N compartiendo puesto en empates. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios muta el campo rank de los objetos CellMetrics recibidos. Frente a condiciones de error, celdas con executed <= 0 quedan excluidas y conservan rank en null. La evidencia directa observada confirma que assignColumnRanks filtra executed > 0, ordena descendentemente y asigna rank con soporte de empates.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-a03c0293-31e4-4f02-b49c-9b833278560c` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `5c4168d528bb6ec15ae15bdcc7c51939a3a093697fd81704d9ef0ec31f6b9506`. Como observación de auditoría adicional: Helper dedicado para rankear independientemente demanda y oferta según su volumen ejecutado real.

### `assignColumnStats` (`L99-L112`)

Dentro de la dimensión `capabilities` (bloque `assignColumnStats` en las líneas 99-112), Calcula participación por columna y proporción respecto al máximo de la vela. En cuanto a su contrato de entrada y salida, espera leftCells: CellMetrics[], rightCells: CellMetrics[] y devuelve mutación controlada de executedSharePct y executedMaxPct en cada celda.

Respecto a su lógica e invariantes, executedSharePct se calcula por columna independiente; executedMaxPct se normaliza contra el máximo de toda la vela entre ambas columnas. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios actualiza propiedades estadísticas en los arreglos de celdas recibidos. Frente a condiciones de error, si el total o máximo es 0, asigna 0% sin NaN. La evidencia directa observada confirma que assignColumnStats calcula executedSharePct por columna y executedMaxPct contra el máximo global de ambas columnas.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-918b2df3-6083-48ea-838d-a1bc93869399` con naturaleza epistémica `direct_evidence` y estado actual `verified`, anclada al bloque mediante el hash SHA-256 `ce4b484e8db986567c83a137830d7f8cf5db55b6f719a88b9525219c8d5df4da`. Como observación de auditoría adicional: Permite comparar barras entre izquierda y derecha a la misma escala visual en modo ejecutado.

### `computeColumnTotals` (`L114-L132`)

Dentro de la dimensión `capabilities` (bloque `computeColumnTotals` en las líneas 114-132), Resume los acumulados totales por columna para el pie del footprint. En cuanto a su contrato de entrada y salida, espera rows: ComputedPriceRow[] y devuelve objeto totals { leftVolume, rightVolume, leftExecuted, rightExecuted }.

Respecto a su lógica e invariantes, Acumula volumen disponible y ejecutado separado por columna izquierda y derecha con redondeo a 2 decimales. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, devuelve ceros redondeados si la lista de filas está vacía. La evidencia directa observada confirma que computeColumnTotals suma volume y executed por columna izquierda y derecha.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-66c578e2-ce60-45ea-953e-9cb536c5c411` con naturaleza epistémica `direct_evidence` y estado actual `verified`, anclada al bloque mediante el hash SHA-256 `4e903740c42149a1b6f6c7be9fcbacd9f0ecb50964658d4c34b2126d2afe1e19`. Como observación de auditoría adicional: Evita recalcular sumatorias en los componentes Svelte.

### `buildOhlcAnchoredPoint` (`L147-L231`)

Dentro de la dimensión `capabilities` (bloque `buildOhlcAnchoredPoint` en las líneas 147-231), Construye un footprint anclado exactamente a OHLC desde ticks crudos. En cuanto a su contrato de entrada y salida, espera anchoredCandleInput { timeLabel, open, high, low, close, targetStep, ticks } y devuelve computedTimePoint listo para renderizar.

Respecto a su lógica e invariantes, Ancla los escalones al cuerpo [bodyLow, bodyHigh] con partición semiabierta [piso, techo) y calcula stats y totales por columna. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, doji sin rango emite 1 escalón [Open, Open + targetStep); casi-doji (<60% targetStep) usa targetStep para evitar decenas de filas vacías. La evidencia directa observada confirma que buildOhlcAnchoredPoint maneja cuerpo OHLC, mechas, doji sin rango y casi-doji con partición [piso, techo).

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-7c322851-e4fa-45d3-8704-5181e77863f9` con naturaleza epistémica `direct_evidence` y estado actual `verified`, anclada al bloque mediante el hash SHA-256 `d3c0b7b94c1f295875f74b49bac1834b299d602da9e20ec412965c40c9924d8b`. Como observación de auditoría adicional: Cubre velas normales, doji con rango, doji sin rango y casi-doji sin fragmentación sub-tick.

### `computeTimePoint` (`L234-L276`)

Dentro de la dimensión `capabilities` (bloque `computeTimePoint` en las líneas 234-276), Transforma un TimePointInput pre-agrupado en filas ordenadas con estadísticas y totales. En cuanto a su contrato de entrada y salida, espera timePointInput y devuelve computedTimePoint.

Respecto a su lógica e invariantes, Ordena niveles de mayor a menor, clasifica cuerpo/mechas y calcula stats y totales. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, devuelve rows vacías y totales en cero si no hay filas de entrada. La evidencia directa observada confirma que computeTimePoint ordena precios, clasifica zonas OHLC y calcula stats y totals.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-b46dd140-9193-40b3-a81a-18d9c105e415` con naturaleza epistémica `direct_evidence` y estado actual `verified`, anclada al bloque mediante el hash SHA-256 `100bc10190e9a12bca5b62c8ad26871f5b4f868335ead602b418cd406f22781c`. Como observación de auditoría adicional: Mantiene la misma salida ComputedTimePoint con totals y stats para entradas pre-agrupadas.

## Conocimiento Obsoleto Pendiente de Reevaluación (`stale`)

- Afirmación `clm-06709247-fbc4-41fc-985b-5e77744d80c3` (`computeCellMetrics`): computeCellMetrics deriva el porcentaje ejecutado de una celda sobre su propio volumen disponible..
- Afirmación `clm-96328f1e-a5dc-4613-94e2-330f16a464a8` (`buildOhlcAnchoredPoint`): buildOhlcAnchoredPoint construye un footprint anclado a OHLC con regla semiabierta [piso, techo)..
- Afirmación `clm-21578d51-e607-4c1d-9f69-5d75d0b46d82` (`computeTimePoint`): computeTimePoint transforma un TimePointInput pre-agrupado en filas ordenadas con ranking independiente por columna..

