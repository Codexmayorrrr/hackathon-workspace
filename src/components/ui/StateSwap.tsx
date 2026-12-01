import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

interface StateSwapProps {
  stateKey: string;
  children: React.ReactNode;
  className?: string;
}

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

/**
 * Masks abrupt button/badge state swaps (e.g., Copy -> Copied, Save -> Saved)
 * using subtle blur + scale(0.95) on enter/exit via Emil Kowalski's blur transition rule.
 */
export const StateSwap: React.FC<StateSwapProps> = ({
  stateKey,
  children,
  className = 'inline-flex items-center gap-1.5',
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={stateKey}
        initial={
          shouldReduceMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.94, filter: 'blur(2px)' }
        }
        animate={
          shouldReduceMotion
            ? { opacity: 1 }
            : { opacity: 1, scale: 1, filter: 'blur(0px)' }
        }
        exit={
          shouldReduceMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.94, filter: 'blur(2px)' }
        }
        transition={{
          duration: shouldReduceMotion ? 0.12 : 0.16,
          ease: EASE_OUT,
        }}
        className={className}
      >
        {children}
      </motion.span>
    </AnimatePresence>
  );
};
