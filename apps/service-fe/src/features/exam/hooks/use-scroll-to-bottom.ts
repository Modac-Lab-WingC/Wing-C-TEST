import { useEffect, useRef } from 'react';

function scrollToEnd(element: HTMLElement, behavior: ScrollBehavior) {
  element.scrollTo({ top: element.scrollHeight, behavior });
}

export function useScrollToBottom<T extends HTMLElement>(contentKey: string) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    if (element !== null) {
      scrollToEnd(element, 'smooth');
    }
  }, [contentKey]);

  useEffect(() => {
    const element = ref.current;
    if (element === null) {
      return;
    }
    const observer = new ResizeObserver(() => {
      scrollToEnd(element, 'instant');
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, []);

  return ref;
}
