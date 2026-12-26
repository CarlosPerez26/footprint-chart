# Gemelo Auditable: `src/lib/ControlChartModal.svelte`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/lib/ControlChartModal.svelte` en la referencia Git `e70230d` (huella física SHA-256 `e86c12bbf8e813e4f3c03e3808138f7a78b1119804dbd22a64aa81c48a44cd0d`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `investigated`, `extraction_capability`: `with_unresolved_references`. Consolida 1 afirmación, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

> **Limitaciones de extracción (`with_unresolved_references`):** El markup <template> de .svelte no se analiza estáticamente; las referencias provienen únicamente de <script>.

## Comprensión y Auditoría Vigente

### `svelte_template` (`L1-L258`)

Dentro de la dimensión `capabilities` (bloque `svelte_template` en las líneas 1-258), Visualiza el historial de velas OHLC frente a los 6 límites horizontales de control del escalón seleccionado. En cuanto a su contrato de entrada y salida, espera spec: ControlChartSpec, history: ControlHistoryPoint[], onClose y devuelve modal minimalista con velas OHLC convencionales y 6 líneas horizontales de control.

Respecto a su lógica e invariantes, yDomain se ancla a los límites extremos de la vela clickeada; zoom (0.25x-6x) escala pointStepX manteniendo centrado el cursor. Opera bajo un modelo de ejecución `sync (Svelte 5 runes + onMount)`, produciendo como efectos secundarios centra scrollLeft en la vela de referencia al montar y registra listener global Escape. Frente a condiciones de error, recorta con clipPath las velas fuera de [candleLow, candleHigh] sin invadir el eje X; cierra con Escape o clic fuera. La evidencia directa observada confirma que controlChartModal.svelte renderiza velas OHLC, 6 líneas de control, arrastre horizontal y zoom temporal con rueda.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-3cc5cce9-3f0e-4dc7-b218-b26fd91981ee` con naturaleza epistémica `direct_evidence` y estado actual `verified`, anclada al bloque mediante el hash SHA-256 `5d1d4548ad7bc3762540ffd7c6f0524570e834e560cfaf7b60f21563de86f5f2`. Como observación de auditoría adicional: Las 6 líneas horizontales permanecen fijas en altura mientras el zoom con rueda escala solo el eje X.

