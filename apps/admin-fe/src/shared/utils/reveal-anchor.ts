import { scrollToAnchor } from '@/shared/utils/scroll-to-anchor';

const INACTIVE_PANEL = '[role=tabpanel][data-state=inactive]';

function activateTabOf(panel: Element): void {
  const triggerId = panel.getAttribute('aria-labelledby');
  const trigger = triggerId === null ? null : document.getElementById(triggerId);
  trigger?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 }));
}

function afterNextPaint(callback: () => void): void {
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(callback);
  });
}

export function revealAnchor(id: string): void {
  const element = document.getElementById(id);
  if (element === null) {
    return;
  }
  let panel = element.closest(INACTIVE_PANEL);
  if (panel === null) {
    scrollToAnchor(id);
    return;
  }
  while (panel !== null) {
    activateTabOf(panel);
    panel = panel.parentElement?.closest(INACTIVE_PANEL) ?? null;
  }
  afterNextPaint(() => {
    scrollToAnchor(id);
  });
}
