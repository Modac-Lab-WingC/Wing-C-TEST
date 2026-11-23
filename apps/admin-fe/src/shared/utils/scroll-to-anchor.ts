const HIGHLIGHT_MS = 2000;
const HIGHLIGHT_ATTRIBUTE = 'data-highlight';

export const ANCHOR_CLASS =
  'scroll-mt-20 transition-shadow data-[highlight=true]:ring-2 data-[highlight=true]:ring-primary';

export const ROW_ANCHOR_CLASS = 'scroll-mt-20 transition-colors data-[highlight=true]:bg-primary/10';

const highlightTimers = new WeakMap<Element, number>();

export function scrollToAnchor(id: string): void {
  const element = document.getElementById(id);
  if (element === null) {
    return;
  }
  element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  element.setAttribute(HIGHLIGHT_ATTRIBUTE, 'true');
  window.clearTimeout(highlightTimers.get(element));
  highlightTimers.set(
    element,
    window.setTimeout(() => {
      element.removeAttribute(HIGHLIGHT_ATTRIBUTE);
    }, HIGHLIGHT_MS),
  );
}
