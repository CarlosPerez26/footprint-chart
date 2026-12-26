# Gemelo Auditable: `src/App.svelte`

Este documento es una vista proyectada en lenguaje natural a partir del conocimiento canónico registrado para `src/App.svelte` en la referencia Git `774dc31` (huella física SHA-256 `e5f62beb82100b04d7409876b413880bac2c9a69432335a2900087ab898cade8`). Ejes de estado: `knowledge_validity`: `fresh`, `investigation_coverage`: `partially_investigated`, `extraction_capability`: `with_unresolved_references`. Consolida 7 afirmaciones, 0 `logic_specs`, 0 `failure_modes`, 0 `state_machines` y 0 `discrepancies`, por lo que no debe editarse como una fuente de verdad independiente.

> **Limitaciones de extracción (`with_unresolved_references`):** El markup <template> de .svelte no se analiza estáticamente; las referencias provienen únicamente de <script>.

## Comprensión y Auditoría Vigente

### `readRoute` (`L8-L10`)

Dentro de la dimensión `capabilities` (bloque `readRoute` en las líneas 8-10), lee la ruta inicial desde window.location.pathname. En cuanto a su contrato de entrada y salida, espera window.location.pathname y devuelve 'single' | 'timeline'.

Respecto a su lógica e invariantes, retorna 'timeline' solo cuando pathname === '/timeline'. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios lee window.location.pathname. Frente a condiciones de error, siempre devuelve 'single' o 'timeline'. La evidencia directa observada confirma que readRoute inspecciona window.location.pathname.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-bfbbae52-1505-47b8-96b1-a60bea920e9b` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `802cfc175abf1216c323850c5d72d0b3af8df170b959991528ec42205077d11a`. Como observación de auditoría adicional: Normaliza cualquier pathname distinto de /timeline a la vista principal.

### `navigate` (`L14-L21`)

Dentro de la dimensión `capabilities` (bloque `navigate` en las líneas 14-21), cambia de ruta sin recargar la página mediante history.pushState. En cuanto a su contrato de entrada y salida, espera ruta destino ('single' o 'timeline') y evento MouseEvent y devuelve ninguno.

Respecto a su lógica e invariantes, previene navegación nativa del enlace, actualiza history si cambia el path y fija route. Opera bajo un modelo de ejecución `sync`, produciendo como efectos secundarios invoca event.preventDefault(), window.history.pushState y muta route. Frente a condiciones de error, actualiza route aunque pushState no sea necesario. La evidencia directa observada confirma que navigate actualiza window.history.pushState y el estado route.

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-ed442e2b-18cf-4d23-a00e-98cbef9b600a` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `2782266a69dc91868e416f37072c468ce9e567c584d2f1d04e879c931acbb1a8`. Como observación de auditoría adicional: Evita recarga completa del navegador usando pushState.

### `svelte_template` (`L34-L81`)

Dentro de la dimensión `capabilities` (bloque `svelte_template` en las líneas 34-81), enruta entre la vista de 1 punto con leyenda (/) y la línea de tiempo multi-intervalo (/timeline). En cuanto a su contrato de entrada y salida, espera window.location.pathname y eventos de navegación y devuelve navegación superior entre / y /timeline más la vista activa.

Respecto a su lógica e invariantes, conserva intacta la vista de 1 punto + leyenda en / y renderiza TimelineView en /timeline. Opera bajo un modelo de ejecución `reactive_dom`, produciendo como efectos secundarios actualiza window.history y escucha evento popstate. Frente a condiciones de error, cualquier ruta distinta de /timeline cae de forma segura en la vista de 1 punto. La evidencia directa observada confirma que svelte_template de App.svelte renderiza nav superior y alterna entre TimelineView (/timeline) y TimePointTable + leyenda (/).

En el plano de auditoría, esta unidad corresponde a la afirmación canónica `clm-71f52c41-0964-4b6b-8c8d-c59a21215638` con naturaleza epistémica `direct_evidence` y estado actual `analyzed`, anclada al bloque mediante el hash SHA-256 `aac895308a5426ba92be5714fd9f34c8da8992018af596f5b0cd74ba9c637e74`. Como observación de auditoría adicional: Navegación ligera sin librerías externas basada en history.pushState y popstate.

## Historial de Entidades Invalidadas (`invalidated`)

- Afirmación `clm-2d5c33e2-5420-43c8-9d8c-b2b3bb9f7c0e` invalidada: updateManualExecuted fue eliminado de App.svelte al pasar a vista de leyenda fija..
- Afirmación `clm-7068bb6d-8697-4688-b5e8-7cd27251bb88` invalidada: resetSample fue eliminado de App.svelte al pasar a vista de leyenda fija..
- Afirmación `clm-cc20c891-1bd7-4503-a138-87bc9e979461` invalidada: toggleDirection fue eliminado de App.svelte al pasar a vista de leyenda fija..
- Afirmación `clm-eb5c3746-c6ee-413f-b9c5-e05d726885e5` invalidada: switchMode fue eliminado de App.svelte al pasar a vista de leyenda fija..

