// Where Tab / Shift+Tab should go inside a modal.
// Returns the element to focus, or null when the browser should move normally.
// A focus on the dialog container itself (or anywhere outside it) is not
// "inside", so the first Shift+Tab cannot escape the modal.
export function tabTrapTarget(active, items, shiftKey, container) {
  if (!items || items.length === 0) return null;
  const first = items[0];
  const last = items[items.length - 1];
  const inside = Boolean(container && active && container.contains(active) && active !== container);
  if (!inside) return shiftKey ? last : first;
  if (shiftKey && active === first) return last;
  if (!shiftKey && active === last) return first;
  return null;
}
