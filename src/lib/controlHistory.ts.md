# Gemelo Auditable: `src/lib/controlHistory.ts`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/controlHistory.ts` en la referencia Git `53f292a` (huella física SHA-256 `bd975086aa6a9e1b0a5103d631654c0223e5967cc8499a58a50ecf0ac63c643c`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `investigated`, `extraction_capability`: `supported`. Consolida 1 afirmación, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

## Comprensión y Auditoría Vigente

### `module_bootstrap` (`L1-L7`)

Dentro de la dimensión `capabilities` (bloque `module_bootstrap` en las líneas 1-7), Exporta la serie histórica real de 53 velas para la gráfica de control. En cuanto a su contrato de entrada y salida, espera src/lib/controlHistory.json y devuelve CONTROL_HISTORY_SERIES.

Respecto a su lógica e invariantes, Expone el arreglo tipado CONTROL_HISTORY_SERIES como ControlHistoryPoint[]. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, carga estática de controlHistory.json en build/runtime. La evidencia directa observada confirma que controlHistory.ts exporta las 53 velas reales desde controlHistory.json.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-861e03b3-c76d-4add-a5ed-6fabb1a1b6d2` con naturaleza epistémica `direct_evidence` y estado actual `verified`, anclada al bloque mediante el hash SHA-256 `3a0615c7074674d882013f4b90e7d097343ab4b2db95d0f5d1b34498266bfc60`. Como observación de auditoría adicional: Provee las 53 velas reales 5m BTCUSDT (17:00-21:20 UTC) al modal de control.

