# Gemelo Auditable: `src/lib/footprint.ts`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/footprint.ts` en la referencia Git `742ce64` (huella física SHA-256 `b2eeea5c21ecb6205f995f3aa8b51bffef0bad73c612ed503290b1ed79e62cd1`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `investigated`, `extraction_capability`: `supported`. Consolida 3 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

## Comprensión y Auditoría Vigente

### `clamp` (`L51-L53`)

Dentro de la dimensión `capabilities` (bloque `clamp` en las líneas 51-53), acota un número al intervalo cerrado entre min y max. En cuanto a su contrato de entrada y salida, espera un valor numérico y los límites mínimo y máximo y devuelve el número acotado dentro del rango indicado.

Respecto a su lógica e invariantes, garantiza que el resultado permanezca siempre dentro de [min, max]. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, no lanza excepciones; acota numéricamente cualquier entrada finita al rango [min, max]. La evidencia directa observada confirma que clamp usa Math.min y Math.max para restringir value a [min, max].

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-4bafc559-08f0-4edc-8aa0-27d4f12665b2` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `475bbcfd5e5fa7f5fe561cb41c6dbce6fa5be89e8c02aa342f413e49f25cb361`. Como observación de auditoría adicional: Función auxiliar pura y reutilizable sin dependencias externas.

### `computeCellMetrics` (`L55-L65`)

Dentro de la dimensión `capabilities` (bloque `computeCellMetrics` en las líneas 55-65), calcula el porcentaje ejecutado respecto al volumen disponible de la propia celda. En cuanto a su contrato de entrada y salida, espera un objeto CellInput con volume disponible y executed ejecutado y devuelve un objeto CellMetrics con volume, executed y executedPct (0..100).

Respecto a su lógica e invariantes, executed se acota a [0, volume]; si volume es 0, executedPct es 0; redondeo a 1 decimal. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, ante valores no finitos o volumen <= 0 devuelve 0 sin producir NaN y acota executed a [0, safeVolume]. La evidencia directa observada confirma que computeCellMetrics sanea entradas con Number.isFinite, acota executed y calcula executedPct con 1 decimal.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-06709247-fbc4-41fc-985b-5e77744d80c3` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `9b77e246261fe2d394206ea53dfb7014454867e975a871c3a66b56752fd7e8d1`. Como observación de auditoría adicional: Cumple el invariante de que cada celda ocupa el 100% de su propio volumen disponible sin escalarse contra otras filas.

### `computeTimePoint` (`L68-L102`)

Dentro de la dimensión `capabilities` (bloque `computeTimePoint` en las líneas 68-102), ordena niveles de precio, clasifica cuerpo y mechas según OHLC y calcula métricas de ambas columnas. En cuanto a su contrato de entrada y salida, espera un TimePointInput con timeLabel, valores OHLC y filas de precio y devuelve un ComputedTimePoint listo para renderizar con zonas y métricas por celda.

Respecto a su lógica e invariantes, ordena precios descendentemente; close >= open define vela alcista; filas fuera de [min(open,close), max(open,close)] son mechas y las fronteras marcan isBodyTop/isBodyBottom. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, si no hay filas devuelve rows vacío; clasifica mechas y cuerpo mediante comparación directa contra open y close. La evidencia directa observada confirma que computeTimePoint ordena filas descendentemente, determina bodyHigh/bodyLow, isBullish, isBodyTop/isBodyBottom y llama a computeCellMetrics.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-21578d51-e607-4c1d-9f69-5d75d0b46d82` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `c1efeb7730828de3f72707f2367390cdf928eace0cf1a6d58395990db91afb80`. Como observación de auditoría adicional: No muta el arreglo original de entrada gracias a la copia [...input.rows].sort(...).

