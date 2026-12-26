# Gemelo Auditable: `src/lib/footprint.ts`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/footprint.ts` en la referencia Git `6389f6f` (huella física SHA-256 `99a32045277d4267780050996f5fda96e79b73b88ed34f6ec25bc696d6e2e9cb`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `investigated`, `extraction_capability`: `supported`. Consolida 6 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

## Comprensión y Auditoría Vigente

### `clamp` (`L66-L68`)

Dentro de la dimensión `capabilities` (bloque `clamp` en las líneas 66-68), acota un número al intervalo cerrado entre min y max. En cuanto a su contrato de entrada y salida, espera un valor numérico y los límites mínimo y máximo y devuelve el número acotado dentro del rango indicado.

Respecto a su lógica e invariantes, garantiza que el resultado permanezca siempre dentro de [min, max]. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, no lanza excepciones; acota numéricamente cualquier entrada finita al rango [min, max]. La evidencia directa observada confirma que clamp usa Math.min y Math.max para restringir value a [min, max].

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-4bafc559-08f0-4edc-8aa0-27d4f12665b2` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `475bbcfd5e5fa7f5fe561cb41c6dbce6fa5be89e8c02aa342f413e49f25cb361`. Como observación de auditoría adicional: Función auxiliar pura y reutilizable sin dependencias externas.

### `roundTo` (`L70-L73`)

Dentro de la dimensión `capabilities` (bloque `roundTo` en las líneas 70-73), redondea números a una precisión decimal fija para evitar imprecisiones de punto flotante. En cuanto a su contrato de entrada y salida, espera un número y cantidad opcional de decimales (por defecto 4) y devuelve número redondeado.

Respecto a su lógica e invariantes, multiplica, redondea y divide por 10^decimals. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, usa Math.round con potencia de 10 sin mutaciones. La evidencia directa observada confirma que roundTo aplica Math.round(value * 10^decimals) / 10^decimals.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-46e0739d-1cff-42a7-b931-e32400f6f7ef` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `ffb36d1296572ace6e2f7f12f326fafdeaa44205dc8f4f6a5714cec2ef8701ce`. Como observación de auditoría adicional: Evita ruido de punto flotante en BTCUSDT (3 decimales de cantidad y 2 decimales de precio).

### `computeCellMetrics` (`L75-L86`)

Dentro de la dimensión `capabilities` (bloque `computeCellMetrics` en las líneas 75-86), calcula el porcentaje ejecutado respecto al volumen disponible de la propia celda. En cuanto a su contrato de entrada y salida, espera un objeto CellInput con volume disponible y executed ejecutado y devuelve un objeto CellMetrics con volume, executed, executedPct y rank inicial en null.

Respecto a su lógica e invariantes, executed se acota a [0, volume]; si volume es 0, executedPct es 0; redondeo a 1 decimal en porcentaje y 3 en volumen. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, ante valores no finitos o volumen <= 0 devuelve 0 sin producir NaN. La evidencia directa observada confirma que computeCellMetrics sanea entradas, calcula executedPct, redondea con roundTo e inicializa rank en null.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-06709247-fbc4-41fc-985b-5e77744d80c3` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `3c87229b1c769cbbe666532d654313560a1f0a9f2ac9a6be2dbc2b438b893502`. Como observación de auditoría adicional: Normaliza volume y executed a 3 decimales para lectura limpia en BTCUSDT.

### `assignColumnRanks` (`L88-L100`)

Dentro de la dimensión `capabilities` (bloque `assignColumnRanks` en las líneas 88-100), asigna el ranking por volumen ejecutado independiente dentro de una columna de la vela. En cuanto a su contrato de entrada y salida, espera arreglo de CellMetrics de una sola columna y devuelve ninguno (asigna rank en cada CellMetrics).

Respecto a su lógica e invariantes, ordena celdas con executed > 0 descendentemente y asigna puesto 1..N compartiendo puesto en empates. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios muta el campo rank de los objetos CellMetrics recibidos. Frente a condiciones de error, celdas con executed <= 0 quedan excluidas y conservan rank en null. La evidencia directa observada confirma que assignColumnRanks filtra executed > 0, ordena descendentemente y asigna rank con soporte de empates.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-a03c0293-31e4-4f02-b49c-9b833278560c` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `5c4168d528bb6ec15ae15bdcc7c51939a3a093697fd81704d9ef0ec31f6b9506`. Como observación de auditoría adicional: Helper dedicado para rankear independientemente demanda y oferta según su volumen ejecutado real.

### `buildOhlcAnchoredPoint` (`L103-L190`)

Dentro de la dimensión `capabilities` (bloque `buildOhlcAnchoredPoint` en las líneas 103-190), agrupa ticks crudos en escalones uniformes anclados exactamente a apertura y cierre OHLC. En cuanto a su contrato de entrada y salida, espera un AnchoredCandleInput con OHLC, targetStep y arreglo de ticks crudos y devuelve un ComputedTimePoint con step real calculado, rangos exactos y ranking por columna.

Respecto a su lógica e invariantes, ancla los escalones a min(open,close) y max(open,close); ubica cada tick estrictamente en cuerpo, mecha superior o mecha inferior sin mezcla; asigna ranking independiente por columna. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, si open == close (Doji) usa targetStep para las mechas; acota volumen ejecutado al disponible por tick. La evidencia directa observada confirma que buildOhlcAnchoredPoint calcula step = |open-close|/nBody, construye buckets anclados y clasifica cuerpo y mechas sin mezcla.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-96328f1e-a5dc-4613-94e2-330f16a464a8` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `05b924f7ba7879ee675777e0f4cd9620418ff7cb5e022d91906336201c472d15`. Como observación de auditoría adicional: Resuelve el problema de precios ocultos: ajusta Δ = |open - close| / N para que cuerpo y mechas nunca se mezclen en una misma fila.

### `computeTimePoint` (`L193-L231`)

Dentro de la dimensión `capabilities` (bloque `computeTimePoint` en las líneas 193-231), ordena niveles de precio pre-agrupados, clasifica cuerpo/mechas OHLC y asigna ranking independiente por columna. En cuanto a su contrato de entrada y salida, espera un TimePointInput con timeLabel, valores OHLC y filas pre-agrupadas y devuelve un ComputedTimePoint con filas ordenadas, zonas OHLC y ranking por columna.

Respecto a su lógica e invariantes, ordena precios descendentemente, clasifica cuerpo/mechas OHLC y asigna rank independiente por columna. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, celdas con executed == 0 conservan rank en null; no muta el arreglo de entrada. La evidencia directa observada confirma que computeTimePoint procesa filas pre-agrupadas y asigna ranking independiente por columna.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-21578d51-e607-4c1d-9f69-5d75d0b46d82` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `29ebe0e8384ca914a4fe63a16ddbb23456bbcae12ad1ae9af698162935df0b50`. Como observación de auditoría adicional: Usa assignColumnRanks de forma separada para left y right.

