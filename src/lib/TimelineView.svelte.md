# Gemelo Auditable: `src/lib/TimelineView.svelte`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/TimelineView.svelte` en la referencia Git `774dc31` (huella física SHA-256 `f12a1ce44a00b7727fb282362491d4280256695fc79f1b46b02ebb52efe3f6d8`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `investigated`, `extraction_capability`: `with_unresolved_references`. Consolida 2 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

> **Limitaciones de extracción (`with_unresolved_references`):** El markup <template> de .svelte no se analiza estáticamente; las referencias provienen únicamente de <script>.

## Comprensión y Auditoría Vigente

### `topOffsetPx` (`L9-L12`)

Dentro de la dimensión `capabilities` (bloque `topOffsetPx` en las líneas 9-12), calcula el desplazamiento vertical en píxeles para alinear cada vela al eje común de nivel. En cuanto a su contrato de entrada y salida, espera pointHigh del intervalo y step opcional (por defecto 5.3) y devuelve desplazamiento superior en píxeles.

Respecto a su lógica e invariantes, calcula pasos por debajo de globalHigh y multiplica por ROW_HEIGHT_PX (26). Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, usa Math.max(0, ...) para evitar desplazamientos negativos. La evidencia directa observada confirma que topOffsetPx calcula stepsBelow * ROW_HEIGHT_PX respecto a globalHigh.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-85812b2c-380f-4e7e-991e-de64b384f56a` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `6599d481fd6b2705a1d4216710ec76373f302c22abb35c78753f25f3ce854e00`. Como observación de auditoría adicional: Alineación vertical basada en múltiplos de paso Δ y altura fija de fila (26px).

### `svelte_template` (`L13-L24`)

Dentro de la dimensión `capabilities` (bloque `svelte_template` en las líneas 13-24), renderiza múltiples puntos footprint lado a lado alineados verticalmente por nivel de precio. En cuanto a su contrato de entrada y salida, espera entries generados por buildTimelinePoints y topOffsetPx y devuelve tira horizontal de intervalos footprint alineados en el tiempo.

Respecto a su lógica e invariantes, renderiza cada intervalo en fila horizontal aplicando margin-top calculado para mantener escala vertical común. Opera bajo un modelo de ejecución `reactive_dom`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, flex container con overflow-x: auto evita desbordamientos en pantallas estrechas. La evidencia directa observada confirma que svelte_template de TimelineView itera entries en un flex horizontal con margin-top dinámico y TimePointTable compact=true.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-8348494a-e181-4c19-bbba-e721f4bd90df` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `288d4da6a41e0f15d9792667ff335623e927edccc67668408840cae354540e9b`. Como observación de auditoría adicional: Reutiliza TimePointTable en modo compact=true para mostrar 4 intervalos lado a lado con scroll horizontal.

