"use client";

import { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronDown } from "lucide-react";
import UploadCard from "./UploadCard";
import { useEditorStore, findBlockAnywhere } from "@/store/editorStore";
import type { BundleLayout, ButtonStyle, ProductItem, Block, HeaderConfig } from "@/store/editorStore";

const DEFAULT_AVATAR = "https://www.figma.com/api/mcp/asset/fcc952b9-cbac-415b-a5c6-4cda14c3ecaf";
const DEFAULT_COIN = "https://www.figma.com/api/mcp/asset/034efb72-01ca-4e2f-9e79-c8b8c2bae130";

const DRAWER_WIDTH = 350;

// Default product images (fallback display when no upload)
const DEFAULT_MAIN_IMG = "https://www.figma.com/api/mcp/asset/4c135921-bed7-40fc-be5b-b413764af36d";
const DEFAULT_SUB_IMGS = [
  "https://www.figma.com/api/mcp/asset/a26dff41-a524-45d6-b9f6-514378786f8b",
  "https://www.figma.com/api/mcp/asset/22b5cf32-4827-4c3e-b88a-f97bb50e8fc5",
  "https://www.figma.com/api/mcp/asset/2faf40d6-235a-4efd-b783-59c93c66da46",
  "https://www.figma.com/api/mcp/asset/02cd2025-26c5-477f-b7fc-168f24dc1ded",
  "https://www.figma.com/api/mcp/asset/b23b3cda-8201-4103-a454-6165db5b0da6",
  "https://www.figma.com/api/mcp/asset/4c135921-bed7-40fc-be5b-b413764af36d",
];

export default function ConfigDrawer() {
  const { headerBlock, footerBlock, items, activeBlock, activeTab, setActiveBlock, updateBlock, updateHeaderConfig } = useEditorStore();

  const block = activeTab === "blocks" ? findBlockAnywhere(headerBlock, footerBlock, items, activeBlock) : undefined;
  const isBundle = block?.type.startsWith("bundle");
  const isHeader = block?.type === "header";

  return (
    <AnimatePresence>
      {block && (
        <motion.div
          key="config-drawer"
          initial={{ x: DRAWER_WIDTH }}
          animate={{ x: 0 }}
          exit={{ x: DRAWER_WIDTH }}
          transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
          className="absolute right-0 top-0 z-20 h-full overflow-y-auto border-l border-[#E8E8E8] bg-white"
          style={{ width: DRAWER_WIDTH }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={block.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex flex-col"
            >
              {/* Header */}
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#f0f0f0] bg-white px-4 py-3">
                <div>
                  <p className="text-[13px] font-semibold text-[#1e1b4b]">{block.label}</p>
                  <p className="text-[11px] text-[#a3a3a3]">Block settings</p>
                </div>
                <button
                  onClick={() => setActiveBlock("")}
                  className="flex h-6 w-6 items-center justify-center rounded-md text-[#a3a3a3] hover:bg-[#f4f4f5] hover:text-[#1e1b4b]"
                  aria-label="Close"
                >
                  <X size={13} />
                </button>
              </div>

              {/* Body */}
              <div className="flex flex-col divide-y divide-[#f0f0f0]">
                {isHeader && block ? (
                  <HeaderSettings
                    block={block}
                    onChange={(cfg) => updateHeaderConfig(cfg)}
                  />
                ) : isBundle ? (
                  <>
                    {/* ── Layout ── */}
                    <section className="flex flex-col gap-3 px-4 py-4">
                      <SectionLabel>Layout</SectionLabel>
                      <div className="relative">
                        <select
                          value={block.config.layout}
                          onChange={(e) =>
                            updateBlock(block.id, { layout: e.target.value as BundleLayout })
                          }
                          className="w-full appearance-none rounded-lg border border-[#e4e4e7] bg-white px-3 py-2 pr-8 text-[13px] text-[#1e1b4b] outline-none focus:border-[#818cf8] focus:ring-1 focus:ring-[#818cf8]/30 cursor-pointer"
                        >
                          <option value="all-main">All main</option>
                          <option value="all-sub">All sub</option>
                          <option value="main-sub">Main + Sub</option>
                        </select>
                        <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#a3a3a3]">
                          <ChevronDown size={13} />
                        </div>
                      </div>
                    </section>

                    {/* ── Background ── */}
                    <section className="flex flex-col gap-3 px-4 py-4">
                      <SectionLabel>Background</SectionLabel>
                      <UploadCard
                        label="Background image"
                        value={block.config.bgImage}
                        onUpload={(f) => updateBlock(block.id, { bgImage: URL.createObjectURL(f) })}
                        onRemove={() => updateBlock(block.id, { bgImage: null })}
                      />
                    </section>

                    {/* ── Ribbons ── */}
                    <section className="flex flex-col gap-3 px-4 py-4">
                      <SectionLabel>Ribbons</SectionLabel>
                      <ToggleRow
                        label="Badge"
                        checked={block.config.rightDecoration === "badge"}
                        onChange={(v) => updateBlock(block.id, { rightDecoration: v ? "badge" : null })}
                      />
                      <ToggleRow
                        label="Right ribbon"
                        checked={block.config.rightDecoration === "rightRibbon"}
                        onChange={(v) => updateBlock(block.id, { rightDecoration: v ? "rightRibbon" : null })}
                      />
                      <ToggleRow
                        label="Emblem"
                        checked={block.config.leftDecoration === "emblem"}
                        onChange={(v) => updateBlock(block.id, { leftDecoration: v ? "emblem" : null })}
                      />
                      <ToggleRow
                        label="Left ribbon"
                        checked={block.config.leftDecoration === "leftRibbon"}
                        onChange={(v) => updateBlock(block.id, { leftDecoration: v ? "leftRibbon" : null })}
                      />
                    </section>

                    {/* ── Button ── */}
                    <section className="flex flex-col gap-3 px-4 py-4">
                      <SectionLabel>Button</SectionLabel>
                      <input
                        type="text"
                        value={block.config.buttonAmount}
                        onChange={(e) => updateBlock(block.id, { buttonAmount: e.target.value })}
                        className="h-9 w-full rounded-lg border border-[#e4e4e7] bg-white px-3 text-[13px] text-[#1e1b4b] outline-none transition-colors focus:border-[#818cf8] focus:ring-1 focus:ring-[#818cf8]/30"
                        placeholder="e.g. $99.90"
                      />
                      <div className="relative">
                        <select
                          value={block.config.buttonStyle ?? "fixed"}
                          onChange={(e) => updateBlock(block.id, { buttonStyle: e.target.value as ButtonStyle })}
                          className="w-full appearance-none rounded-lg border border-[#e4e4e7] bg-white px-3 py-2 pr-8 text-[13px] text-[#1e1b4b] outline-none focus:border-[#818cf8] focus:ring-1 focus:ring-[#818cf8]/30 cursor-pointer"
                        >
                          <option value="fixed">Fixed</option>
                          <option value="floating">Floating</option>
                        </select>
                        <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#a3a3a3]">
                          <ChevronDown size={13} />
                        </div>
                      </div>
                    </section>

                    {/* ── Products ── */}
                    <section className="flex flex-col gap-4 px-4 py-4">
                      <SectionLabel>Products</SectionLabel>

                      {/* Main + Sub: 1 main + 6 sub */}
                      {block.config.layout === "main-sub" && (
                        <>
                          <div className="flex flex-col gap-2">
                            <p className="text-[11px] font-medium text-[#7B7B7B]">Main product</p>
                            <ProductRow
                              product={block.config.mainProduct}
                              defaultImage={DEFAULT_MAIN_IMG}
                              onImageChange={(img) => updateBlock(block.id, { mainProduct: { ...block.config.mainProduct, image: img } })}
                              onAmountChange={(amt) => updateBlock(block.id, { mainProduct: { ...block.config.mainProduct, amount: amt } })}
                              onSaleChange={(show, sale) => updateBlock(block.id, { mainProduct: { ...block.config.mainProduct, showSale: show, saleAmount: sale } })}
                            />
                          </div>
                          <div className="flex flex-col gap-2">
                            <p className="text-[11px] font-medium text-[#7B7B7B]">Sub items</p>
                            {block.config.subProducts.map((sub, i) => (
                              <ProductRow
                                key={i}
                                product={sub}
                                defaultImage={DEFAULT_SUB_IMGS[i]}
                                hideSale
                                onImageChange={(img) => updateBlock(block.id, { subProducts: block.config.subProducts.map((s, idx) => idx === i ? { ...s, image: img } : s) })}
                                onAmountChange={(amt) => updateBlock(block.id, { subProducts: block.config.subProducts.map((s, idx) => idx === i ? { ...s, amount: amt } : s) })}
                                onSaleChange={(show, sale) => updateBlock(block.id, { subProducts: block.config.subProducts.map((s, idx) => idx === i ? { ...s, showSale: show, saleAmount: sale } : s) })}
                              />
                            ))}
                          </div>
                        </>
                      )}

                      {/* All main: 4 main-sized product slots */}
                      {block.config.layout === "all-main" && (
                        <div className="flex flex-col gap-2">
                          <p className="text-[11px] font-medium text-[#7B7B7B]">Product 1</p>
                          <ProductRow
                            product={block.config.mainProduct}
                            defaultImage={DEFAULT_MAIN_IMG}
                            onImageChange={(img) => updateBlock(block.id, { mainProduct: { ...block.config.mainProduct, image: img } })}
                            onAmountChange={(amt) => updateBlock(block.id, { mainProduct: { ...block.config.mainProduct, amount: amt } })}
                            onSaleChange={(show, sale) => updateBlock(block.id, { mainProduct: { ...block.config.mainProduct, showSale: show, saleAmount: sale } })}
                          />
                          {[0, 1, 2].map((i) => (
                            <div key={i} className="flex flex-col gap-1">
                              <p className="text-[11px] font-medium text-[#7B7B7B]">Product {i + 2}</p>
                              <ProductRow
                                product={block.config.subProducts[i]}
                                defaultImage={DEFAULT_SUB_IMGS[i]}
                                onImageChange={(img) => updateBlock(block.id, { subProducts: block.config.subProducts.map((s, idx) => idx === i ? { ...s, image: img } : s) })}
                                onAmountChange={(amt) => updateBlock(block.id, { subProducts: block.config.subProducts.map((s, idx) => idx === i ? { ...s, amount: amt } : s) })}
                                onSaleChange={(show, sale) => updateBlock(block.id, { subProducts: block.config.subProducts.map((s, idx) => idx === i ? { ...s, showSale: show, saleAmount: sale } : s) })}
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      {/* All sub: 6 sub product slots */}
                      {block.config.layout === "all-sub" && (
                        <div className="flex flex-col gap-2">
                          <p className="text-[11px] font-medium text-[#7B7B7B]">Sub items</p>
                          {block.config.subProducts.map((sub, i) => (
                            <ProductRow
                              key={i}
                              product={sub}
                              defaultImage={DEFAULT_SUB_IMGS[i]}
                              onImageChange={(img) => updateBlock(block.id, { subProducts: block.config.subProducts.map((s, idx) => idx === i ? { ...s, image: img } : s) })}
                              onAmountChange={(amt) => updateBlock(block.id, { subProducts: block.config.subProducts.map((s, idx) => idx === i ? { ...s, amount: amt } : s) })}
                              onSaleChange={(show, sale) => updateBlock(block.id, { subProducts: block.config.subProducts.map((s, idx) => idx === i ? { ...s, showSale: show, saleAmount: sale } : s) })}
                            />
                          ))}
                        </div>
                      )}
                    </section>
                  </>
                ) : (
                  <div className="px-4 py-4">
                    <p className="text-[12px] text-[#a3a3a3]">
                      No settings available for this block yet.
                    </p>
                  </div>
                )}

              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ─── Header settings ─── */
function HeaderSettings({ block, onChange }: { block: Block; onChange: (cfg: Partial<HeaderConfig>) => void }) {
  const cfg = block.headerConfig;
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const balanceInputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      {/* Avatar */}
      <section className="flex flex-col gap-3 px-4 py-4">
        <SectionLabel>Avatar</SectionLabel>
        <div className="flex items-center gap-3">
          <div
            className="group relative h-12 w-12 shrink-0 cursor-pointer overflow-hidden rounded-full border-2 border-[#fcd04c]"
            style={{ background: "linear-gradient(90deg, #36253c 0%, #36253c 100%)" }}
            onClick={() => avatarInputRef.current?.click()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cfg.avatarImage ?? DEFAULT_AVATAR}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/40">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="opacity-0 transition-opacity group-hover:opacity-100">
                <path d="M8.5 1.5a1.414 1.414 0 0 1 2 2L3.5 10.5l-3 .5.5-3 7.5-6.5Z" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onChange({ avatarImage: URL.createObjectURL(file) });
              e.target.value = "";
            }} />
          </div>
          <p className="text-[12px] text-[#7B7B7B]">Click to upload avatar image</p>
        </div>
      </section>

      {/* Player name */}
      <section className="flex flex-col gap-3 px-4 py-4">
        <SectionLabel>Player name</SectionLabel>
        <input
          type="text"
          value={cfg.playerName}
          onChange={(e) => onChange({ playerName: e.target.value })}
          className="h-9 w-full rounded-lg border border-[#e4e4e7] bg-white px-3 text-[13px] text-[#1e1b4b] outline-none transition-colors focus:border-[#818cf8] focus:ring-1 focus:ring-[#818cf8]/30"
          placeholder="Player name"
        />
      </section>

      {/* Logo */}
      <section className="flex flex-col gap-3 px-4 py-4">
        <SectionLabel>Logo</SectionLabel>
        <ToggleRow label="Show logo" checked={cfg.showLogo} onChange={(v) => onChange({ showLogo: v })} />
      </section>

      {/* Balance */}
      <section className="flex flex-col gap-3 px-4 py-4">
        <SectionLabel>Balance</SectionLabel>
        {/* Balance icon */}
        <div>
          <p className="mb-2 text-[11px] font-medium text-[#7B7B7B]">Icon</p>
          <div className="flex items-center gap-3">
            <div
              className="group relative h-9 w-9 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-[#e4e4e7] bg-[#f4f4f5]"
              onClick={() => balanceInputRef.current?.click()}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cfg.balanceImage ?? DEFAULT_COIN} alt="" className="h-full w-full object-contain p-0.5" />
              <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/30">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="opacity-0 transition-opacity group-hover:opacity-100">
                  <path d="M8.5 1.5a1.414 1.414 0 0 1 2 2L3.5 10.5l-3 .5.5-3 7.5-6.5Z" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <input ref={balanceInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onChange({ balanceImage: URL.createObjectURL(file) });
                e.target.value = "";
              }} />
            </div>
            <p className="text-[12px] text-[#7B7B7B]">Click to change icon</p>
          </div>
        </div>
        {/* Balance amount */}
        <div>
          <p className="mb-2 text-[11px] font-medium text-[#7B7B7B]">Amount</p>
          <input
            type="text"
            value={cfg.balanceAmount}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, "").slice(0, 12);
              const formatted = digits === "" ? "" : Number(digits).toLocaleString();
              onChange({ balanceAmount: formatted });
            }}
            className="h-9 w-full rounded-lg border border-[#e4e4e7] bg-white px-3 text-[13px] text-[#1e1b4b] outline-none transition-colors focus:border-[#818cf8] focus:ring-1 focus:ring-[#818cf8]/30"
            placeholder="e.g. 500,000,000"
            inputMode="numeric"
          />
        </div>
      </section>
    </>
  );
}

/* ─── Section label ─── */
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#a3a3a3]">
      {children}
    </p>
  );
}

/* ─── Product row ─── */
interface ProductRowProps {
  product: ProductItem;
  defaultImage: string;
  onImageChange: (url: string) => void;
  onAmountChange: (amount: string) => void;
  onSaleChange: (showSale: boolean, saleAmount: string) => void;
  hideSale?: boolean;
}

function ProductRow({ product, defaultImage, onImageChange, onAmountChange, onSaleChange, hideSale }: ProductRowProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const displayImage = product.image || defaultImage;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2.5">
        {/* Clickable image thumbnail */}
        <div
          className="group relative h-10 w-10 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-[#e4e4e7] bg-[#f4f4f5]"
          onClick={() => inputRef.current?.click()}
          title="Replace image"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={displayImage} alt="" className="h-full w-full object-contain p-0.5" />
          <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/30">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="opacity-0 transition-opacity group-hover:opacity-100">
              <path d="M8.5 1.5a1.414 1.414 0 0 1 2 2L3.5 10.5l-3 .5.5-3 7.5-6.5Z" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onImageChange(URL.createObjectURL(file));
            e.target.value = "";
          }} />
        </div>

        {/* Amount input */}
        <input
          type="text"
          value={product.amount}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 9);
            const formatted = digits === "" ? "" : Number(digits).toLocaleString();
            onAmountChange(formatted);
          }}
          className="h-9 flex-1 rounded-lg border border-[#e4e4e7] bg-white px-3 text-[13px] text-[#1e1b4b] outline-none transition-colors focus:border-[#818cf8] focus:ring-1 focus:ring-[#818cf8]/30"
          placeholder="Amount"
          inputMode="numeric"
        />
      </div>

      {/* Sale price row */}
      {!hideSale && (
        <div className="flex flex-col gap-1.5 pl-[2px]">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={product.showSale}
              onChange={(e) => onSaleChange(e.target.checked, product.saleAmount)}
              className="h-3.5 w-3.5 rounded border-[#e4e4e7] accent-[#818cf8]"
            />
            <span className="text-[12px] text-[#7B7B7B]">Sale price</span>
          </label>
          {product.showSale && (
            <input
              type="text"
              value={product.saleAmount}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 9);
                const formatted = digits === "" ? "" : Number(digits).toLocaleString();
                onSaleChange(true, formatted);
              }}
              className="h-9 w-full rounded-lg border border-[#e4e4e7] bg-white px-3 text-[13px] text-[#1e1b4b] outline-none transition-colors focus:border-[#818cf8] focus:ring-1 focus:ring-[#818cf8]/30"
              placeholder="Sale amount"
              inputMode="numeric"
            />
          )}
        </div>
      )}
    </div>
  );
}

/* ─── Toggle row ─── */
function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[13px] text-[#404040]">{label}</span>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200 focus:outline-none"
        style={{ backgroundColor: checked ? "#818cf8" : "#e4e4e7" }}
      >
        <motion.div
          className="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm"
          animate={{ x: checked ? 17 : 2 }}
          transition={{ type: "spring", stiffness: 500, damping: 35 }}
        />
      </button>
    </div>
  );
}
