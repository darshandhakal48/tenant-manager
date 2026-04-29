"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect } from "react";

type AnimatedCounterProps = {
  value: number;
  formatter?: (value: number) => string;
};

export function AnimatedCounter({ value, formatter = (raw) => raw.toFixed(2) }: AnimatedCounterProps) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => formatter(latest));

  useEffect(() => {
    const controls = animate(count, value, { duration: 0.6 });
    return controls.stop;
  }, [count, value]);

  return <motion.span>{rounded}</motion.span>;
}
