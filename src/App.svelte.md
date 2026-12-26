# Gemelo Auditable: `src/App.svelte`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/App.svelte` en la referencia Git `742ce64` (huella física SHA-256 `f06d0d28956745c80aeb0d8df22c4f9ff9e9a754390be1ae5ad33b9062fbb366`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `investigated`, `extraction_capability`: `with_unresolved_references`. Consolida 4 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

> **Limitaciones de extracción (`with_unresolved_references`):** El markup <template> de .svelte no se analiza estáticamente; las referencias provienen únicamente de <script>.

## Comprensión y Auditoría Vigente

### `toggleDirection` (`L13-L17`)

Dentro de la dimensión `capabilities` (bloque `toggleDirection` en las líneas 13-17), invierte apertura y cierre para alternar entre vela alcista (verde) y bajista (roja). En cuanto a su contrato de entrada y salida, espera ninguno (opera sobre rawPoint.open y rawPoint.close) y devuelve ninguno (actualiza rawPoint reactivamente).

Respecto a su lógica e invariantes, intercambia los valores de apertura y cierre manteniendo intactos high, low y las filas de volumen. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios muta rawPoint.open y rawPoint.close en el estado de Svelte. Frente a condiciones de error, intercambio directo en estado reactivo $state sin I/O. La evidencia directa observada confirma que toggleDirection intercambia rawPoint.open y rawPoint.close.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-cc20c891-1bd7-4503-a138-87bc9e979461` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `f903365fe69baa5567d48a21eac450929f5aaf8aebcbe1aacd75945ae537c4e3`. Como observación de auditoría adicional: Permite verificar visualmente el cambio de dirección (verde alcista vs rojo bajista) sin editar datos manuales.

### `resetSample` (`L19-L22`)

Dentro de la dimensión `capabilities` (bloque `resetSample` en las líneas 19-22), restablece los datos de ejemplo del punto de tiempo al estado inicial. En cuanto a su contrato de entrada y salida, espera ninguno y devuelve ninguno.

Respecto a su lógica e invariantes, restaura rawPoint desde structuredClone(SAMPLE_TIME_POINT) y fija selectedPrice en 102.0. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios reemplaza rawPoint y selectedPrice en el estado reactivo. Frente a condiciones de error, restaura una copia limpia y selecciona el nivel 102.0. La evidencia directa observada confirma que resetSample clona SAMPLE_TIME_POINT y reinicia selectedPrice.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-7068bb6d-8697-4688-b5e8-7cd27251bb88` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `2fe363acd199a87ac8f3f8655c5cd5feb239f22ca3b682fbb007af77dfd5a5a7`. Como observación de auditoría adicional: Usa structuredClone para evitar mutar la constante SAMPLE_TIME_POINT.

### `updateSelectedExecuted` (`L24-L29`)

Dentro de la dimensión `capabilities` (bloque `updateSelectedExecuted` en las líneas 24-29), actualiza el volumen ejecutado del lado seleccionado para el nivel de precio activo. En cuanto a su contrato de entrada y salida, espera lado ('left' o 'right') y el nuevo valor numérico ejecutado y devuelve ninguno.

Respecto a su lógica e invariantes, actualiza solo la fila correspondiente al selectedRow actual cuando idx >= 0. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios muta rawPoint.rows[idx][side].executed en el estado reactivo. Frente a condiciones de error, si no existe la fila (findIndex < 0) no realiza ninguna mutación. La evidencia directa observada confirma que updateSelectedExecuted busca el índice del precio seleccionado y actualiza executed en left o right.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-2d5c33e2-5420-43c8-9d8c-b2b3bb9f7c0e` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `fd0e2ab2b79a51341a8942372ac8967362892b144d89f5202cce3597ab7b400a`. Como observación de auditoría adicional: Los controles deslizantes acotan value entre 0 y volume antes de llegar aquí, y computeCellMetrics vuelve a acotar por seguridad.

### `svelte_template` (`L30-L72`)

Dentro de la dimensión `capabilities` (bloque `svelte_template` en las líneas 30-72), monta el componente TimePointTable junto con controles interactivos de dirección y volumen ejecutado. En cuanto a su contrato de entrada y salida, espera estado reactivo rawPoint, computedPoint y selectedRow y devuelve interfaz raíz de prueba para el boceto de un punto de tiempo.

Respecto a su lógica e invariantes, sincroniza el componente TimePointTable con los controles de dirección y sliders de ejecución del nivel elegido. Opera bajo un modelo de ejecución `reactive_dom`, produciendo como efectos secundarios despacha mutaciones al estado local al mover sliders o pulsar botones. Frente a condiciones de error, usa guarda {#if selectedRow} para evitar errores si no hay filas disponibles. La evidencia directa observada confirma que svelte_template de App.svelte renderiza TimePointTable y el panel lateral de controles OHLC/sliders.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-71f52c41-0964-4b6b-8c8d-c59a21215638` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `9d9903341c29ca4525e5197639c61f04850819cdfaec7bcc1681fcb4e1903e97`. Como observación de auditoría adicional: Separa la vista principal (TimePointTable) de un panel de prueba lateral acotado para experimentar sin recargar el componente del gráfico.

