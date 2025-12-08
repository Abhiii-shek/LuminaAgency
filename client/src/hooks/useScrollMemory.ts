import { useRef, useCallback } from "react";

export function useModalScrollLock() {
  const scrollPositionRef = useRef(0);

  const lockScroll = useCallback(() => {
    scrollPositionRef.current = window.scrollY;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.width = "100%";
    document.body.style.top = `-${scrollPositionRef.current}px`;
  }, []);

  const unlockScroll = useCallback(() => {
    const savedPosition = scrollPositionRef.current;
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    document.body.style.position = "";
    document.body.style.width = "";
    document.body.style.top = "";
    requestAnimationFrame(() => {
      window.scrollTo(0, savedPosition);
    });
  }, []);

  return { lockScroll, unlockScroll, scrollPosition: scrollPositionRef };
}
