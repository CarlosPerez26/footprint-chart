# Gemelo Auditable: `src/App.svelte`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/App.svelte` en la referencia Git `9a3a1d7` (huella física SHA-256 `fbd53bab093617513fe9a5ce54100188655ddae7668633edc922d8626662daa6`). Ejes de estado: `knowledge_validity`: `stale`, `investigation_coverage`: `partially_investigated`, `extraction_capability`: `with_unresolved_references`. Consolida 7 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

> **Limitaciones de extracción (`with_unresolved_references`):** El markup <template> de .svelte no se analiza estáticamente; las referencias provienen únicamente de <script>.

## Comprensión y Auditoría Vigente

### `svelte_template` (`L34-L81`)

Dentro de la dimensión `capabilities` (bloque `svelte_template` en las líneas 34-81), enruta entre la vista de 1 punto con leyenda completa (/) y la línea de tiempo multi-intervalo (/timeline). En cuanto a su contrato de entrada y salida, espera window.location.pathname y eventos de navegación y devuelve navegación superior entre / y /timeline más la vista activa.

Respecto a su lógica e invariantes, conserva la vista de 1 punto + leyenda (con regla [piso, techo)) en / y renderiza TimelineView en /timeline. Opera bajo un modelo de ejecución `reactive_dom`, produciendo como efectos secundarios actualiza window.history y escucha evento popstate. Frente a condiciones de error, cualquier ruta distinta de /timeline cae de forma segura en la vista de 1 punto. La evidencia directa observada confirma que svelte_template de App.svelte detalla en la leyenda el piso del escalón y la regla [piso, techo).

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-71f52c41-0964-4b6b-8c8d-c59a21215638` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `5161c2763a4bd9e6c469d621a9c2b03285b4efc158362c6fc6e3cf483b13c6e5`. Como observación de auditoría adicional: Incluye explícitamente en la leyenda que el centro muestra el piso del escalón y que cada rango [piso, techo) incluye el piso y excluye el techo.

## Conocimiento Obsoleto Pendiente de Reevaluación (`stale`)

- Afirmación `clm-bfbbae52-1505-47b8-96b1-a60bea920e9b` (`readRoute`): readRoute determina la vista activa según window.location.pathname..
- Afirmación `clm-ed442e2b-18cf-4d23-a00e-98cbef9b600a` (`navigate`): navigate gestiona la transición de ruta sin recargar la aplicación..

## Historial de Entidades Invalidadas (`invalidated`)

- Afirmación `clm-2d5c33e2-5420-43c8-9d8c-b2b3bb9f7c0e` invalidada: updateManualExecuted fue eliminado de App.svelte al pasar a vista de leyenda fija..
- Afirmación `clm-7068bb6d-8697-4688-b5e8-7cd27251bb88` invalidada: resetSample fue eliminado de App.svelte al pasar a vista de leyenda fija..
- Afirmación `clm-cc20c891-1bd7-4503-a138-87bc9e979461` invalidada: toggleDirection fue eliminado de App.svelte al pasar a vista de leyenda fija..
- Afirmación `clm-eb5c3746-c6ee-413f-b9c5-e05d726885e5` invalidada: switchMode fue eliminado de App.svelte al pasar a vista de leyenda fija..

