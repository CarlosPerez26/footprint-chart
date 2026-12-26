# Gemelo Auditable: `src/lib/TimelineView.svelte`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/TimelineView.svelte` en la referencia Git `81fb416` (huella física SHA-256 `f0865c8f08803f25426be1d00b65bc1b76efe4a1f3a63dcec02af783b053c0fd`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `investigated`, `extraction_capability`: `with_unresolved_references`. Consolida 2 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

> **Limitaciones de extracción (`with_unresolved_references`):** El markup <template> de .svelte no se analiza estáticamente; las referencias provienen únicamente de <script>.

## Comprensión y Auditoría Vigente

### `topOffsetPx` (`L21-L24`)

Dentro de la dimensión `capabilities` (bloque `topOffsetPx` en las líneas 21-24), calcula el desplazamiento vertical en píxeles para alinear cada vela al eje Y compartido. En cuanto a su contrato de entrada y salida, espera pointHigh del intervalo y step opcional (por defecto GRID_STEP) y devuelve desplazamiento superior en píxeles.

Respecto a su lógica e invariantes, calcula pasos por debajo de globalHigh y multiplica por ROW_HEIGHT_PX (26). Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, usa Math.max(0, ...) para evitar desplazamientos negativos. La evidencia directa observada confirma que topOffsetPx calcula stepsBelow * ROW_HEIGHT_PX respecto a globalHigh.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-85812b2c-380f-4e7e-991e-de64b384f56a` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `737c5dca04dc8a486bfe5684ce93245c576f518bbede905cdbd2295ee90b7054`. Como observación de auditoría adicional: Alineación vertical basada en múltiplos de paso GRID_STEP y altura fija de fila (26px).

### `svelte_template` (`L25-L67`)

Dentro de la dimensión `capabilities` (bloque `svelte_template` en las líneas 25-67), renderiza el gráfico de línea de tiempo completo con ejes X (tiempo), Y (nivel) y grilla horizontal. En cuanto a su contrato de entrada y salida, espera entries, yTicks, plotHeightPx y topOffsetPx y devuelve marco de gráfico 2D completo con ejes X/Y y columnas footprint reales.

Respecto a su lógica e invariantes, renderiza líneas de grilla alineadas a yTicks, columnas compactas con showFooter=false, eje Y derecho y eje X inferior alineado a cada columna. Opera bajo un modelo de ejecución `reactive_dom`, produciendo como efectos secundarios ninguno. Frente a condiciones de error, contenedor chart-frame con overflow-x: auto evita desbordamientos en pantallas estrechas. La evidencia directa observada confirma que svelte_template de TimelineView renderiza grilla horizontal, TimePointTable con showFooter=false, eje Y y eje X compartido.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-8348494a-e181-4c19-bbba-e721f4bd90df` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `327084a356957a1033db03c41f81b32e9ce50292880e5dcb22f1aa1e12ac709c`. Como observación de auditoría adicional: Elimina la repetición de la hora dentro de cada tarjeta al moverla al eje X inferior y agrega eje Y lateral con grilla.

