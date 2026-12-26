# Gemelo Auditable: `src/lib/footprint.ts`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/footprint.ts` en la referencia Git `b5779d9` (huella física SHA-256 `d9c9a426fe19f71ec2507020c4a4aaf0c35bb392fa51662ab46378c218e7088b`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `investigated`, `extraction_capability`: `supported`. Consolida 4 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

## Comprensión y Auditoría Vigente

### `clamp` (`L53-L55`)

Dentro de la dimensión `capabilities` (bloque `clamp` en las líneas 53-55), acota un número al intervalo cerrado entre min y max. En cuanto a su contrato de entrada y salida, espera un valor numérico y los límites mínimo y máximo y devuelve el número acotado dentro del rango indicado.

Respecto a su lógica e invariantes, garantiza que el resultado permanezca siempre dentro de [min, max]. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, no lanza excepciones; acota numéricamente cualquier entrada finita al rango [min, max]. La evidencia directa observada confirma que clamp usa Math.min y Math.max para restringir value a [min, max].

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-4bafc559-08f0-4edc-8aa0-27d4f12665b2` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `475bbcfd5e5fa7f5fe561cb41c6dbce6fa5be89e8c02aa342f413e49f25cb361`. Como observación de auditoría adicional: Función auxiliar pura y reutilizable sin dependencias externas.

### `computeCellMetrics` (`L57-L68`)

Dentro de la dimensión `capabilities` (bloque `computeCellMetrics` en las líneas 57-68), calcula el porcentaje ejecutado respecto al volumen disponible de la propia celda. En cuanto a su contrato de entrada y salida, espera un objeto CellInput con volume disponible y executed ejecutado y devuelve un objeto CellMetrics con volume, executed, executedPct (0..100) y rank inicial en null.

Respecto a su lógica e invariantes, executed se acota a [0, volume]; si volume es 0, executedPct es 0; redondeo a 1 decimal. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, ante valores no finitos o volumen <= 0 devuelve 0 sin producir NaN y acota executed a [0, safeVolume]. La evidencia directa observada confirma que computeCellMetrics sanea entradas, calcula executedPct e inicializa rank en null.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-06709247-fbc4-41fc-985b-5e77744d80c3` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `c04c386465a50356f557c6946196c38237502b03e7e1dc12414f7e5af1514805`. Como observación de auditoría adicional: Inicializa rank en null para ser asignado por computeTimePoint en contexto de toda la vela.

### `assignColumnRanks` (`L70-L82`)

Dentro de la dimensión `capabilities` (bloque `assignColumnRanks` en las líneas 70-82), asigna el ranking por volumen ejecutado independiente dentro de una columna de la vela. En cuanto a su contrato de entrada y salida, espera arreglo de CellMetrics de una sola columna (izquierda o derecha) y devuelve ninguno (asigna el campo rank en cada CellMetrics).

Respecto a su lógica e invariantes, ordena celdas con executed > 0 descendentemente y asigna puesto 1..N compartiendo puesto en empates. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios muta el campo rank de los objetos CellMetrics recibidos. Frente a condiciones de error, celdas con executed <= 0 quedan excluidas y conservan rank en null. La evidencia directa observada confirma que assignColumnRanks filtra executed > 0, ordena descendentemente y asigna rank con soporte de empates.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-a03c0293-31e4-4f02-b49c-9b833278560c` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `5c4168d528bb6ec15ae15bdcc7c51939a3a093697fd81704d9ef0ec31f6b9506`. Como observación de auditoría adicional: Helper dedicado para rankear independientemente demanda y oferta según su volumen ejecutado real.

### `computeTimePoint` (`L85-L124`)

Dentro de la dimensión `capabilities` (bloque `computeTimePoint` en las líneas 85-124), ordena niveles de precio, clasifica cuerpo/mechas OHLC y asigna el ranking independiente por volumen ejecutado en demanda y oferta. En cuanto a su contrato de entrada y salida, espera un TimePointInput con timeLabel, valores OHLC y filas de precio y devuelve un ComputedTimePoint con filas ordenadas, zonas OHLC, métricas y ranking independiente por columna.

Respecto a su lógica e invariantes, ordena precios descendentemente, clasifica cuerpo/mechas OHLC y asigna rank independiente por columna (left y right) según executed. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, celdas con executed == 0 conservan rank en null; no muta el arreglo de entrada. La evidencia directa observada confirma que computeTimePoint llama a assignColumnRanks por separado para left y right tras calcular métricas OHLC.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-21578d51-e607-4c1d-9f69-5d75d0b46d82` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `5f8b94c416fdfe98ddfb25f395351689c0f4104a93e92f899b340c8bf33744d2`. Como observación de auditoría adicional: Usa assignColumnRanks de forma separada para left y right, garantizando que demanda y oferta tengan rankings independientes.

