import { useEffect, useRef } from "react";
import { useLocation } from "wouter";

const SCROLL_STORAGE_KEY = "scroll_positions";

interface ScrollPositions {
  [key: string]: number;
}

function getScrollPositions(): ScrollPositions {
  try {
    const stored = sessionStorage.getItem(SCROLL_STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

function setScrollPosition(key: string, position: number) {
  try {
    const positions = getScrollPositions();
    positions[key] = position;
    sessionStorage.setItem(SCROLL_STORAGE_KEY, JSON.stringify(positions));
  } catch {
  }
}

function getScrollPosition(key: string): number {
  const positions = getScrollPositions();
  return positions[key] || 0;
}

export function ScrollRestoration() {
  const [location] = useLocation();
  const lastLocation = useRef<string | null>(null);
  const isPopState = useRef(false);
  const hasRestored = useRef(false);
  const isRestoringRef = useRef(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      isPopState.current = true;
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (!hasRestored.current || isRestoringRef.current) return;
      setScrollPosition(location, window.scrollY);
    };

    const throttledScroll = throttle(handleScroll, 100);
    window.addEventListener("scroll", throttledScroll, { passive: true });
    return () => window.removeEventListener("scroll", throttledScroll);
  }, [location]);

  useEffect(() => {
    hasRestored.current = false;
    isRestoringRef.current = true;

    if (lastLocation.current !== null && lastLocation.current !== location) {
      const currentScroll = window.scrollY;
      if (currentScroll > 0) {
        setScrollPosition(lastLocation.current, currentScroll);
      }
    }

    if (isPopState.current) {
      const savedPosition = getScrollPosition(location);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo(0, savedPosition);
          setTimeout(() => {
            isRestoringRef.current = false;
            hasRestored.current = true;
          }, 50);
        });
      });
      isPopState.current = false;
    } else {
      requestAnimationFrame(() => {
        window.scrollTo(0, 0);
        setTimeout(() => {
          isRestoringRef.current = false;
          hasRestored.current = true;
        }, 50);
      });
    }

    lastLocation.current = location;
  }, [location]);

  return null;
}

function throttle<T extends (...args: unknown[]) => void>(fn: T, wait: number): T {
  let lastTime = 0;
  return ((...args: unknown[]) => {
    const now = Date.now();
    if (now - lastTime >= wait) {
      lastTime = now;
      fn(...args);
    }
  }) as T;
}
