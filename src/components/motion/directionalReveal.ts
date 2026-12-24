/** One-shot downward entrances. Waiting and skipped elements are always readable. */
export function createDirectionalReveal(elements: readonly HTMLElement[]) {
 const pending = new Set(elements);
 let lastY = window.scrollY;
 function scan(allowEntrance: boolean) {
  const edge = window.innerHeight;
  const actions: Array<{element: HTMLElement; enter: boolean}> = [];
  for (const element of pending) {
   const rect = element.getBoundingClientRect();
   if (rect.top >= edge) continue;
   actions.push({element, enter: allowEntrance && rect.bottom > 0});
  }
  // Batch geometry reads above and DOM writes below.
  for (const {element, enter} of actions) {
   pending.delete(element);
   element.dataset.beRevealState = enter ? "entered" : "settled";
   if (enter) element.dataset.beShown = "true";
  }
 }
 return {
  start(animateInitial: boolean) {
   lastY = window.scrollY;
   scan(animateInitial && lastY <= 2 && !window.location.hash);
  },
  update(animate: boolean) {
   const y = window.scrollY;
   const forward = y > lastY;
   lastY = y;
   scan(animate && forward);
  },
  settle() {
   lastY = window.scrollY;
   scan(false);
  },
  dispose() {
   for (const element of elements) {
    element.removeAttribute("data-be-shown");
    element.removeAttribute("data-be-pending");
    element.removeAttribute("data-be-reveal-state");
   }
   pending.clear();
  }
 };
}
