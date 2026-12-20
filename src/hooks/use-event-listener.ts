import { useEffect } from 'react';

export default function useEventListener<K extends keyof WindowEventMap>(
  eventName: K,
  handler: (event: WindowEventMap[K]) => void,
  element: Window | null = window
) {
  useEffect(
    () => {
      if (!element || !element.addEventListener) return;

      element.addEventListener(eventName, handler);

      return () => {
        element.removeEventListener(eventName, handler);
      };
    },
    [eventName, element, handler] // Re-run if eventName or element changes
  );
}
