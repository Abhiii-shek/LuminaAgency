import { useScroll, useTransform, MotionValue } from "framer-motion";
import { useRef } from "react";

interface ParallaxOptions {
  offset?: number;
  inputRange?: [number, number];
  outputRange?: [number, number];
}

export function useParallax(options: ParallaxOptions = {}) {
  const ref = useRef<HTMLDivElement>(null);
  const { offset = 50, inputRange = [0, 1], outputRange = [offset, -offset] } = options;
  
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  const y = useTransform(scrollYProgress, inputRange, outputRange);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.6, 1, 1, 0.6]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.95, 1, 0.95]);

  return { ref, y, opacity, scale, scrollYProgress };
}

export function useParallaxBackground(speed: number = 0.5) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, 1000 * speed]);
  return { y, scrollY };
}

export function useParallaxElement(options: {
  yStart?: number;
  yEnd?: number;
  rotateStart?: number;
  rotateEnd?: number;
  scaleStart?: number;
  scaleEnd?: number;
} = {}) {
  const ref = useRef<HTMLDivElement>(null);
  const {
    yStart = 100,
    yEnd = -100,
    rotateStart = 0,
    rotateEnd = 0,
    scaleStart = 1,
    scaleEnd = 1
  } = options;

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], [yStart, yEnd]);
  const rotate = useTransform(scrollYProgress, [0, 1], [rotateStart, rotateEnd]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [scaleStart, scaleEnd, scaleStart]);

  return { ref, y, rotate, scale, scrollYProgress };
}
