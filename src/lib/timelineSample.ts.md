# Gemelo Auditable: `src/lib/timelineSample.ts`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/timelineSample.ts` en la referencia Git `774dc31` (huella física SHA-256 `d5988f414072b3b69a139263857834ee1dbc66d31ee4a76c64f8aa0f764b0fb2`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `investigated`, `extraction_capability`: `supported`. Consolida 1 afirmación, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

## Comprensión y Auditoría Vigente

### `buildTimelinePoints` (`L13-L67`)

Dentro de la dimensión `capabilities` (bloque `buildTimelinePoints` en las líneas 13-67), construye la serie de 4 puntos consecutivos para la vista horizontal de línea de tiempo. En cuanto a su contrato de entrada y salida, espera ninguno (usa constantes locales y BTCUSDT_5M_SAMPLE) y devuelve arreglo TimelineEntry[] con los 4 puntos calculados.

Respecto a su lógica e invariantes, genera 4 intervalos consecutivos (18:35, 18:40, 18:45, 18:50) con targetStep=5.3 para alinear niveles en /timeline. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, construye arreglos deterministas en memoria sin I/O. La evidencia directa observada confirma que buildTimelinePoints construye 4 TimelineEntry consecutivos usando buildOhlcAnchoredPoint.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-2713ded5-156f-45ff-9bf3-713226e0fd0a` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `14b026a450ff75d28f4e0fc4acba03cf11182e728143822317ef35cb0f987537`. Como observación de auditoría adicional: Reutiliza BTCUSDT_5M_SAMPLE en 18:45 UTC manteniendo el paso uniforme Δ 5.30 en los 4 intervalos.

