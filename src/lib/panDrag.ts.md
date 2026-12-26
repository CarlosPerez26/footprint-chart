# Gemelo Auditable: `src/lib/panDrag.ts`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/panDrag.ts` en la referencia Git `2fcdf9b` (huella física SHA-256 `dd282499c13c91a2b82d0a885591d9afdb1167c6137e8f00182c8870f5a30822`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `investigated`, `extraction_capability`: `supported`. Consolida 1 afirmación, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

## Comprensión y Auditoría Vigente

### `dragScroll` (`L2-L48`)

Dentro de la dimensión `capabilities` (bloque `dragScroll` en las líneas 2-48), Habilita desplazamiento horizontal y vertical por arrastre con clic presionado. En cuanto a su contrato de entrada y salida, espera node: HTMLElement y devuelve objeto destroy() de acción Svelte.

Respecto a su lógica e invariantes, Actualiza scrollLeft y scrollTop proporcionalmente al delta del puntero mientras el botón primario está presionado. Opera bajo un modelo de ejecución `sync (event-driven DOM)`, produciendo como efectos secundarios modifica scrollLeft, scrollTop y clases drag-scrollable/is-grabbing en el nodo DOM. Frente a condiciones de error, ignora botones/enlaces/inputs mediante isInteractiveTarget y libera pointerCapture en destroy/pointercancel. La evidencia directa observada confirma que dragScroll implementa arrastre 2D con pointerdown/pointermove/pointerup ignorando elementos interactivos.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-1061d148-8971-4889-9ad5-897165ac4311` con naturaleza epistémica `direct_evidence` y estado actual `verified`, anclada al bloque mediante el hash SHA-256 `11087a6b8820af8e5ec2f9c07a20c4f3979c2d6605f23386ba99e50ea6e7594a`. Como observación de auditoría adicional: Acción compartida entre TimelineView y ControlChartModal sin duplicar lógica de arrastre.

