/** Habilita desplazamiento horizontal y vertical al mantener presionado el clic sobre un contenedor scrollable. */
export function dragScroll(node: HTMLElement) {
  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let startScrollLeft = 0;
  let startScrollTop = 0;

  const isInteractiveTarget = (target: EventTarget | null): boolean => {
    if (!(target instanceof Element)) return false;
    return Boolean(target.closest('button, a, input, label, select, textarea'));
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0 || isInteractiveTarget(event.target)) return;
    isDragging = true;
    startX = event.clientX;
    startY = event.clientY;
    startScrollLeft = node.scrollLeft;
    startScrollTop = node.scrollTop;
    node.classList.add('is-grabbing');
    node.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!isDragging) return;
    node.scrollLeft = startScrollLeft - (event.clientX - startX);
    node.scrollTop = startScrollTop - (event.clientY - startY);
  };

  const stopDrag = (event: PointerEvent) => {
    if (!isDragging) return;
    isDragging = false;
    node.classList.remove('is-grabbing');
    if (node.hasPointerCapture(event.pointerId)) {
      node.releasePointerCapture(event.pointerId);
    }
  };

  node.classList.add('drag-scrollable');
  node.addEventListener('pointerdown', onPointerDown);
  node.addEventListener('pointermove', onPointerMove);
  node.addEventListener('pointerup', stopDrag);
  node.addEventListener('pointercancel', stopDrag);

  return {
    destroy() {
      node.classList.remove('drag-scrollable', 'is-grabbing');
      node.removeEventListener('pointerdown', onPointerDown);
      node.removeEventListener('pointermove', onPointerMove);
      node.removeEventListener('pointerup', stopDrag);
      node.removeEventListener('pointercancel', stopDrag);
    }
  };
}
