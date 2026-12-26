# Gemelo Auditable: `src/lib/timelineSample.ts`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/timelineSample.ts` en la referencia Git `d4dfd82` (huella física SHA-256 `5041a14764cac9e6b7dca707712b8eb23c94c701f4e0639de7696363a9aa2301`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `investigated`, `extraction_capability`: `supported`. Consolida 1 afirmación, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

## Comprensión y Auditoría Vigente

### `buildTimelinePoints` (`L12-L18`)

Dentro de la dimensión `capabilities` (bloque `buildTimelinePoints` en las líneas 12-18), construye los 4 puntos reales consecutivos de la línea de tiempo a partir de timelineData.json. En cuanto a su contrato de entrada y salida, espera ninguno (importa timelineData.json) y devuelve arreglo TimelineEntry[] con los 4 intervalos reales procesados.

Respecto a su lógica e invariantes, mapea los 4 intervalos reales mediante buildOhlcAnchoredPoint manteniendo su orden cronológico. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, lectura estática desde bundle JSON sin llamadas de red en runtime. La evidencia directa observada confirma que buildTimelinePoints mapea rawCandles de timelineData.json usando buildOhlcAnchoredPoint.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-2713ded5-156f-45ff-9bf3-713226e0fd0a` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `4b6cdd639efe4103d27b00cbd83145922ed5acdeaed0830633f8dcbd71f18a5d`. Como observación de auditoría adicional: Usa datos históricos reales (18:40, 18:45, 18:50, 18:55 UTC) almacenados en timelineData.json.

