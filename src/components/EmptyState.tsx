"use client";

import { motion } from "framer-motion";
import { CirclePlus } from "lucide-react";

interface EmptyStateProps {
  onAdd: () => void;
}

export default function EmptyState({ onAdd }: EmptyStateProps) {
  return (
    <motion.div
      className="flex flex-col items-center justify-center gap-3 py-10"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <p className="text-[12px] text-[#a3a3a3]">Add your first offer to the store</p>
      <button
        onClick={onAdd}
        className="flex h-8 items-center gap-1.5 rounded-lg bg-[#818cf8] px-3 text-[13px] font-medium text-white"
      >
        Add
        <CirclePlus size={12} />
      </button>
    </motion.div>
  );
}
