"use client";

import { LayoutGrid, SwatchBook } from "lucide-react";
import { motion } from "framer-motion";
import Tooltip from "./Tooltip";

type Tab = "blocks" | "brand-kit";

interface NavTabsProps {
  activeTab: Tab;
  onChange: (tab: Tab) => void;
}

interface TabButtonProps {
  tab: Tab;
  label: string;
  icon: React.ReactNode;
  activeTab: Tab;
  onChange: (tab: Tab) => void;
}

function TabButton({ tab, label, icon, activeTab, onChange }: TabButtonProps) {
  const isActive = activeTab === tab;

  return (
    <Tooltip content={label}>
      <motion.button
        onClick={() => onChange(tab)}
        className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors duration-150 ${
          isActive
            ? "bg-[#f4f4f5] text-[#1e1b4b]"
            : "text-[#7B7B7B] hover:bg-[#f4f4f5] hover:text-[#1E1E1E]"
        }`}
        aria-label={label}
        aria-pressed={isActive}
      >
        {icon}
      </motion.button>
    </Tooltip>
  );
}

export default function NavTabs({ activeTab, onChange }: NavTabsProps) {
  return (
    <div className="flex flex-col gap-1 p-2">
      <TabButton
        tab="blocks"
        label="Blocks"
        icon={<LayoutGrid size={16} />}
        activeTab={activeTab}
        onChange={onChange}
      />
      <TabButton
        tab="brand-kit"
        label="Brand Kit"
        icon={<SwatchBook size={16} />}
        activeTab={activeTab}
        onChange={onChange}
      />
    </div>
  );
}
