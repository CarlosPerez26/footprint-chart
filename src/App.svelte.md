# Gemelo Auditable: `src/App.svelte`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/App.svelte` en la referencia Git `6389f6f` (huella física SHA-256 `b778092a695398b0702e3709ae6ad41eabaaeda72ffbd1fd8b5ac3ad88ecae7d`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `investigated`, `extraction_capability`: `with_unresolved_references`. Consolida 5 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

> **Limitaciones de extracción (`with_unresolved_references`):** El markup <template> de .svelte no se analiza estáticamente; las referencias provienen únicamente de <script>.

## Comprensión y Auditoría Vigente

### `switchMode` (`L24-L27`)

Dentro de la dimensión `capabilities` (bloque `switchMode` en las líneas 24-27), alterna entre el escenario real BTCUSDT 5m y el ejemplo manual de 0.25. En cuanto a su contrato de entrada y salida, espera modo destino ('btcusdt' o 'manual') y devuelve ninguno.

Respecto a su lógica e invariantes, asigna mode y selecciona el nivel inicial correspondiente (49619.9 o 102.0). Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios muta mode y selectedPrice en el estado reactivo de App.svelte. Frente a condiciones de error, actualiza mode y selectedPrice determinísticamente. La evidencia directa observada confirma que switchMode cambia mode y ajusta selectedPrice.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-eb5c3746-c6ee-413f-b9c5-e05d726885e5` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `626247e2baf3c67d8a9397a94fc41acf4a5873cfa000abe01c25b3abd26d84bc`. Como observación de auditoría adicional: Reinicia selectedPrice al nivel representativo del modo elegido.

### `toggleDirection` (`L29-L39`)

Dentro de la dimensión `capabilities` (bloque `toggleDirection` en las líneas 29-39), invierte apertura y cierre de la vela activa para alternar entre alcista y bajista. En cuanto a su contrato de entrada y salida, espera ninguno y devuelve ninguno.

Respecto a su lógica e invariantes, intercambia open y close del objeto activo (btcCandle o manualPoint). Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios muta open y close en btcCandle o manualPoint. Frente a condiciones de error, intercambio directo en memoria sin I/O. La evidencia directa observada confirma que toggleDirection intercambia open y close según el modo activo.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-cc20c891-1bd7-4503-a138-87bc9e979461` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `79fd1109d8d79056fceadff891cf1338fb6674f5a394bf2c59748a301b1c9499`. Como observación de auditoría adicional: Opera sobre el modo activo (btcusdt o manual).

### `resetSample` (`L41-L49`)

Dentro de la dimensión `capabilities` (bloque `resetSample` en las líneas 41-49), restablece los datos del modo activo a su estado inicial. En cuanto a su contrato de entrada y salida, espera ninguno y devuelve ninguno.

Respecto a su lógica e invariantes, restaura btcCandle o manualPoint según mode. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios reemplaza el estado reactivo activo y selectedPrice. Frente a condiciones de error, restaura estado limpio y selección inicial. La evidencia directa observada confirma que resetSample restaura BTCUSDT_5M_SAMPLE o SAMPLE_TIME_POINT según mode.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-7068bb6d-8697-4688-b5e8-7cd27251bb88` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `7a72ef6978e07dfd0042bdba0441867526d6d8d5a6658db320c80899edf72f27`. Como observación de auditoría adicional: Clona la muestra correspondiente mediante structuredClone.

### `updateManualExecuted` (`L51-L56`)

Dentro de la dimensión `capabilities` (bloque `updateManualExecuted` en las líneas 51-56), actualiza el volumen ejecutado del lado seleccionado en el ejemplo manual. En cuanto a su contrato de entrada y salida, espera lado ('left' o 'right') y nuevo valor ejecutado y devuelve ninguno.

Respecto a su lógica e invariantes, modifica manualPoint.rows[idx][side].executed cuando idx >= 0. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios muta manualPoint en estado reactivo. Frente a condiciones de error, ignora la actualización si findIndex < 0. La evidencia directa observada confirma que updateManualExecuted actualiza manualPoint.rows[idx][side].executed.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-2d5c33e2-5420-43c8-9d8c-b2b3bb9f7c0e` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `abd61925bd0cbf5098190f926ee14b8a41fa2175c4871bf818c8ddaab46d26fc`. Como observación de auditoría adicional: Actualiza ejecutado en el modo manual de 0.25.

### `svelte_template` (`L57-L127`)

Dentro de la dimensión `capabilities` (bloque `svelte_template` en las líneas 57-127), coordina TimePointTable con los controles de BTCUSDT 5m (paso anclado a OHLC) y el ejemplo manual. En cuanto a su contrato de entrada y salida, espera mode, btcCandle, manualPoint, computedPoint y selectedRow y devuelve interfaz interactiva del boceto footprint.

Respecto a su lógica e invariantes, muestra selector de modo, dirección OHLC y control de paso objetivo en BTCUSDT o sliders de ejecución en modo manual. Opera bajo un modelo de ejecución `reactive_dom`, produciendo como efectos secundarios despacha cambios reactivos en el estado local. Frente a condiciones de error, guarda condicional por modo activo. La evidencia directa observada confirma que svelte_template renderiza TimePointTable, selector BTCUSDT/manual, slider de paso objetivo y resumen OHLC.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-71f52c41-0964-4b6b-8c8d-c59a21215638` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `462a9ab3e4247248eb806be64a0ff6c8d42424a2890654259618fb2c36f8f287`. Como observación de auditoría adicional: Permite probar dinámicamente cómo el paso objetivo ajusta Δ sin perder los bordes exactos de open y close en BTCUSDT 5m.

