# Gemelo Auditable: `src/lib/TimelineView.svelte`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/TimelineView.svelte` en la referencia Git `e70230d` (huella física SHA-256 `70a6654b938f0ccbc622c06fffec2f16f3ab3a7a0e77abc2da2f2ad80e307760`). Ejes de estado: `knowledge_validity`: `stale`, `investigation_coverage`: `partially_investigated`, `extraction_capability`: `with_unresolved_references`. Consolida 3 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

> **Limitaciones de extracción (`with_unresolved_references`):** El markup <template> de .svelte no se analiza estáticamente; las referencias provienen únicamente de <script>.

## Comprensión y Auditoría Vigente

### `svelte_template` (`L1-L140`)

Dentro de la dimensión `capabilities` (bloque `svelte_template` en las líneas 1-140), Despliega la línea de tiempo de 53 footprints reales con arrastre 2D y enfoque inicial en la última vela. En cuanto a su contrato de entrada y salida, espera mode, onInspectRow, 53 velas de buildTimelinePoints() y devuelve lienzo scrollable 2D con 53 footprints alineados en tiempo y precio.

Respecto a su lógica e invariantes, Posiciona cada vela al techo exacto de su primera fila respecto a globalHigh; eje X sticky abajo con marcas alineadas al centro de cada vela. Opera bajo un modelo de ejecución `sync (Svelte 5 runes + onMount)`, produciendo como efectos secundarios ajusta scrollLeft y scrollTop iniciales en onMount sobre frameEl. Frente a condiciones de error, si frameEl no está montado aún, omite el posicionamiento inicial sin errores. La evidencia directa observada confirma que timelineView.svelte alinea 53 velas en 2D sin eje Y redundante, con dragScroll y enfoque inicial en la última vela.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-2d539558-b56f-46b3-a505-a69fcce9391f` con naturaleza epistémica `direct_evidence` y estado actual `verified`, anclada al bloque mediante el hash SHA-256 `d1bc24e917e2f52f4ab0b4a7f96c05a6308309f6b91a6bb0fb2e3f798c21ee8a`. Como observación de auditoría adicional: PX_PER_UNIT se ajusta al minStep (>= 20px/fila) para evitar desfases verticales por altura mínima.

## Conocimiento Obsoleto Pendiente de Reevaluación (`stale`)

- Afirmación `clm-85812b2c-380f-4e7e-991e-de64b384f56a` (`topOffsetPx`): topOffsetPx posiciona cada vela en la escala Y usando su máximo respecto al máximo global..
- Afirmación `clm-8348494a-e181-4c19-bbba-e721f4bd90df` (`svelte_template`): svelte_template de TimelineView oculta la hora repetida mediante showTime={false} conservando visible el Δ individual..

