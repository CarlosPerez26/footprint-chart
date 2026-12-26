# Gemelo Auditable: `src/lib/timelineSample.ts`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/timelineSample.ts` en la referencia Git `53f292a` (huella física SHA-256 `8992dd3f8d2eda3033378eccf0a674af216bd875a7bc97f9fc27eed6baa51c25`). Ejes de estado: `knowledge_validity`: `stale`, `investigation_coverage`: `partially_investigated`, `extraction_capability`: `supported`. Consolida 2 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

## Comprensión y Auditoría Vigente

### `buildTimelinePoints` (`L13-L19`)

Dentro de la dimensión `capabilities` (bloque `buildTimelinePoints` en las líneas 13-19), Construye la serie completa de 53 footprints reales para /timeline. En cuanto a su contrato de entrada y salida, espera src/lib/timelineData.json y devuelve timelineEntry[] (53 elementos).

Respecto a su lógica e invariantes, Mapea las 53 velas reales con aggTrades a TimelineEntry[]. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, cada vela pasa por buildOhlcAnchoredPoint garantizando filas válidas. La evidencia directa observada confirma que buildTimelinePoints construye 53 velas reales consecutivas desde timelineData.json.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-e0e6c99b-782b-45a4-a127-c50f2c47383b` con naturaleza epistémica `direct_evidence` y estado actual `verified`, anclada al bloque mediante el hash SHA-256 `b4f40ace9ab5773df3fb5cf707e75374312bce6b8dc4d8f5fcb8a56367cecc65`. Como observación de auditoría adicional: Cubierto por pruebas unitarias que validan las 53 velas (17:00-21:20 UTC).

## Conocimiento Obsoleto Pendiente de Reevaluación (`stale`)

- Afirmación `clm-2713ded5-156f-45ff-9bf3-713226e0fd0a` (`buildTimelinePoints`): buildTimelinePoints carga 4 intervalos reales consecutivos desde timelineData.json para /timeline..

