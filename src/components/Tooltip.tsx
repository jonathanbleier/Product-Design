"use client";

import { useState, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface TooltipProps {
  content: string;
  children: React.ReactNode;
  side?: "right" | "bottom";
}

export default function Tooltip({
  content,
  children,
  side = "right",
}: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function show() {
    timerRef.current = setTimeout(() => setVisible(true), 300);
  }
  function hide() {
    if (timerRef.current) clearTimeout(timerRef.current);
    setVisible(false);
  }

  const positionClasses =
    side === "right"
      ? "left-[calc(100%+10px)] top-1/2 -translate-y-1/2"
      : "top-[calc(100%+8px)] left-1/2 -translate-x-1/2";

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={show}
      onMouseLeave={hide}
    >
      {children}
      <AnimatePresence>
        {visible && (
          <motion.div
            className={`pointer-events-none absolute z-50 whitespace-nowrap rounded-md bg-[#1E1E1E] px-2.5 py-1.5 text-xs font-medium text-white shadow-lg ${positionClasses}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
