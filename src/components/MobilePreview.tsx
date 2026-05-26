"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PhoneFrame from "./PhoneFrame";
import { useEditorStore } from "@/store/editorStore";
import { DEFAULT_ASSETS } from "@/lib/defaults";
import type { Block } from "@/store/editorStore";

// Bundle card assets
const BUNDLE_BG =
  "https://www.figma.com/api/mcp/asset/aaef7b7a-5f3c-4aec-ae0d-82e96f3542e1";
const BUNDLE_PRICE_BTN =
  "https://www.figma.com/api/mcp/asset/1b86623c-ded4-4044-bc2b-e7667ce09423";
const BUNDLE_MAIN_PRODUCT =
  "https://www.figma.com/api/mcp/asset/4c135921-bed7-40fc-be5b-b413764af36d";
const BUNDLE_SUB_1 =
  "https://www.figma.com/api/mcp/asset/a26dff41-a524-45d6-b9f6-514378786f8b";
const BUNDLE_SUB_2 =
  "https://www.figma.com/api/mcp/asset/22b5cf32-4827-4c3e-b88a-f97bb50e8fc5";
const BUNDLE_SUB_3 =
  "https://www.figma.com/api/mcp/asset/2faf40d6-235a-4efd-b783-59c93c66da46";
const BUNDLE_SUB_4 =
  "https://www.figma.com/api/mcp/asset/02cd2025-26c5-477f-b7fc-168f24dc1ded";
const BUNDLE_SUB_5 =
  "https://www.figma.com/api/mcp/asset/b23b3cda-8201-4103-a454-6165db5b0da6";
const BADGE_EMBLEM =
  "https://www.figma.com/api/mcp/asset/4645b7dd-d3c7-4db1-b564-d75d59972ae1";
const BADGE_SALE =
  "https://www.figma.com/api/mcp/asset/77e081a6-9575-4700-9cec-4433f0e1bfc8";

const CUSTOM_FONT_FAMILY = "StoreOfferFont";

export default function MobilePreview() {
  const { activeTab, brandKit, headerBlock, footerBlock, items } = useEditorStore();
  const blocks: Block[] = [
    headerBlock,
    ...items.flatMap((item) =>
      item.kind === "offer" ? [item.block] : item.section.offers
    ),
    footerBlock,
  ];
  const [offerFont, setOfferFont] = useState<string>("'Lilita One', cursive");

  const resolvedAssets = {
    logo: brandKit.logo || DEFAULT_ASSETS.logo,
    background: brandKit.backgroundImage || DEFAULT_ASSETS.background,
    buttonImage: brandKit.buttonImage || DEFAULT_ASSETS.buttonImage,
    badge: brandKit.badge || DEFAULT_ASSETS.badge,
    emblem: brandKit.emblem || DEFAULT_ASSETS.emblem,
    leftRibbon: brandKit.leftRibbon || DEFAULT_ASSETS.leftRibbon,
    rightRibbon: brandKit.rightRibbon || DEFAULT_ASSETS.rightRibbon,
    font: brandKit.font,
  };

  useEffect(() => {
    if (!resolvedAssets.font) {
      setOfferFont("'Lilita One', cursive");
      return;
    }
    const fontFace = new FontFace(CUSTOM_FONT_FAMILY, `url(${resolvedAssets.font})`);
    fontFace.load().then((loaded) => {
      document.fonts.add(loaded);
      setOfferFont(`'${CUSTOM_FONT_FAMILY}', cursive`);
    }).catch(() => {
      setOfferFont("'Lilita One', cursive");
    });
  }, [resolvedAssets.font]);

  return (
    <PhoneFrame>
        <AnimatePresence mode="wait">
          {activeTab === "blocks" ? (
            <motion.div
              key="blocks"
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <BlocksScreen resolvedAssets={resolvedAssets} blocks={blocks} offerFont={offerFont} />
            </motion.div>
          ) : (
            <motion.div
              key="brand-kit"
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <BrandKitScreen />
            </motion.div>
          )}
        </AnimatePresence>
      </PhoneFrame>
  );
}

/* ─── Resolved assets type ─── */
interface ResolvedAssets {
  logo: string;
  background: string;
  buttonImage: string;
  badge: string;
  emblem: string;
  leftRibbon: string;
  rightRibbon: string;
  font: string | null;
}

/* ─── Blocks preview screen ─── */
function BlocksScreen({
  resolvedAssets,
  blocks,
  offerFont,
}: {
  resolvedAssets: ResolvedAssets;
  blocks: Block[];
  offerFont: string;
}) {
  const bgSrc = resolvedAssets.background;
  const priceButtonSrc = resolvedAssets.buttonImage;
  const leftRibbonSrc = resolvedAssets.leftRibbon;
  const rightRibbonSrc = resolvedAssets.rightRibbon;

  const headerBlock = blocks.find((b) => b.type === "header");
  const hasHeader = !!headerBlock;
  const hasFooter = blocks.some((b) => b.type === "footer");
  const headerConfig = headerBlock?.headerConfig;
  const bundleBlocks = blocks.filter(
    (b) => b.type === "bundle-1" || b.type === "bundle-2" || b.type === "bundle-3" || b.type === "bundle-4"
  );

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Background */}
      <AnimatePresence mode="sync">
        <motion.div
          key={bgSrc}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={bgSrc} alt="" className="h-full w-full object-cover" />
        </motion.div>
      </AnimatePresence>

      {/* Block stack */}
      <div className="absolute inset-0 z-10 flex flex-col overflow-hidden">
        {/* Header bar */}
        <AnimatePresence>
          {hasHeader && (
            <motion.div
              key="header"
              className="shrink-0 overflow-hidden"
              style={{ height: 100, backgroundColor: "rgba(0,0,0,0.4)" }}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
            >
              {/* Bottom-aligned content */}
              <div className="flex h-full flex-col justify-end px-[14px]">
                <div className="flex items-center justify-between">
                  {/* Left: avatar + name/balance */}
                  <div className="flex items-center gap-[8px]">
                    {/* Avatar circle with gold border */}
                    <div
                      className="shrink-0 rounded-full"
                      style={{
                        width: 48,
                        height: 48,
                        border: "1.143px solid #fcd04c",
                        background: "linear-gradient(90deg, #36253c 0%, #36253c 100%)",
                        overflow: "hidden",
                        position: "relative",
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={headerConfig?.avatarImage ?? "https://www.figma.com/api/mcp/asset/fcc952b9-cbac-415b-a5c6-4cda14c3ecaf"}
                        alt=""
                        style={{ position: "absolute", left: 0.23, top: 3.95, width: 45.253, height: 58.182, objectFit: "cover", pointerEvents: "none" }}
                      />
                    </div>

                    {/* Name + balance column */}
                    <div className="flex flex-col gap-[3px]">
                      <p
                        className="leading-none"
                        style={{
                          fontFamily: offerFont,
                          fontSize: 12,
                          color: "#fefbf8",
                          textShadow: "0 1px 3px rgba(0,0,0,0.6)",
                        }}
                      >
                        {headerConfig?.playerName ?? "Royal_Princess"}
                      </p>
                      <div className="flex items-center gap-[4px]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={headerConfig?.balanceImage ?? "https://www.figma.com/api/mcp/asset/034efb72-01ca-4e2f-9e79-c8b8c2bae130"}
                          alt=""
                          style={{ width: 18, height: 17, objectFit: "contain" }}
                        />
                        <span
                          className="leading-none"
                          style={{
                            fontFamily: offerFont,
                            fontSize: 13,
                            color: "#fefbf8",
                            textShadow: "0 1px 3px rgba(0,0,0,0.6)",
                          }}
                        >
                          {headerConfig?.balanceAmount ?? "500,000,000"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: game logo (hidden if showLogo is false) */}
                  {headerConfig?.showLogo !== false && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={resolvedAssets.logo}
                      alt="Logo"
                      style={{ width: 64, height: 64, objectFit: "contain" }}
                    />
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bundle cards */}
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-3 py-2">
          <AnimatePresence>
            {bundleBlocks.length === 0 && blocks.length === 0 && (
              <motion.div
                key="default-bundle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <ScaledBundle origWidth={343} origHeight={164}>
                  <BundleCard
                    priceButton={priceButtonSrc}
                    offerFont={offerFont}
                    badge={resolvedAssets.badge}
                    emblem={resolvedAssets.emblem}
                    leftRibbon={leftRibbonSrc}
                    rightRibbon={rightRibbonSrc}
                  />
                </ScaledBundle>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {bundleBlocks.map((b, i) => (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, delay: i * 0.04 }}
              >
                {b.type === "bundle-1" && (
                  <ScaledBundle origWidth={343} origHeight={b.config.buttonStyle === "floating" ? 210 : 164}>
                    <BundleCard
                      bgImage={b.config.bgImage}
                      layout={b.config.layout}
                      leftDecoration={b.config.leftDecoration}
                      rightDecoration={b.config.rightDecoration}
                      priceButton={priceButtonSrc}
                      buttonAmount={b.config.buttonAmount}
                      buttonStyle={b.config.buttonStyle}
                      offerFont={offerFont}
                      mainProduct={b.config.mainProduct}
                      subProducts={b.config.subProducts}
                      badge={resolvedAssets.badge}
                      emblem={resolvedAssets.emblem}
                      leftRibbon={leftRibbonSrc}
                      rightRibbon={rightRibbonSrc}
                    />
                  </ScaledBundle>
                )}
                {b.type === "bundle-2" && (
                  <ScaledBundle origWidth={343} origHeight={164}>
                    <BundleRow count={2} bgImage={b.config.bgImage} priceButton={priceButtonSrc} offerFont={offerFont} mainProduct={b.config.mainProduct} badge={resolvedAssets.badge} rightDecoration={b.config.rightDecoration} />
                  </ScaledBundle>
                )}
                {b.type === "bundle-3" && (
                  <ScaledBundle origWidth={338} origHeight={108}>
                    <BundleRow count={3} bgImage={b.config.bgImage} priceButton={priceButtonSrc} offerFont={offerFont} mainProduct={b.config.mainProduct} badge={resolvedAssets.badge} rightDecoration={b.config.rightDecoration} />
                  </ScaledBundle>
                )}
                {b.type === "bundle-4" && (
                  <ScaledBundle origWidth={338} origHeight={80}>
                    <BundleRow count={4} bgImage={b.config.bgImage} priceButton={priceButtonSrc} offerFont={offerFont} mainProduct={b.config.mainProduct} badge={resolvedAssets.badge} rightDecoration={b.config.rightDecoration} />
                  </ScaledBundle>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}

/* ─── Brand Kit asset-manager screen (no storefront rendering) ─── */
function BrandKitScreen() {
  const { brandKit } = useEditorStore();

  const slots: { key: keyof typeof brandKit; label: string }[] = [
    { key: "backgroundImage", label: "Background"   },
    { key: "logo",            label: "Logo"         },
    { key: "buttonImage",     label: "Button"       },
    { key: "badge",           label: "Badge"        },
    { key: "emblem",          label: "Emblem"       },
    { key: "leftRibbon",      label: "Left Ribbon"  },
    { key: "rightRibbon",     label: "Right Ribbon" },
  ];

  return (
    <div className="h-full w-full overflow-y-auto" style={{ background: "#16161e" }}>
      {/* Header bar */}
      <div className="flex items-center gap-2 px-4 pt-5 pb-3">
        <div className="h-[3px] w-3 rounded-full bg-white/20" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/30">
          Brand Kit
        </span>
      </div>

      {/* Asset slots */}
      <div className="flex flex-col gap-2 px-3 pb-5">
        {slots.map(({ key, label }) => {
          const src = brandKit[key] as string | null;
          return (
            <motion.div
              key={key}
              layout
              className="overflow-hidden rounded-xl"
              style={{ background: "#1e1e2a" }}
            >
              {src ? (
                /* Uploaded — show thumbnail */
                <div className="flex items-center gap-3 px-3 py-2.5">
                  <div
                    className="h-10 w-10 shrink-0 overflow-hidden rounded-lg"
                    style={{ background: "#2a2a38" }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={label}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-white/80">{label}</p>
                    <p className="text-[10px] text-white/30">Uploaded</p>
                  </div>
                  <div className="h-1.5 w-1.5 rounded-full bg-emerald-400/70" />
                </div>
              ) : (
                /* Empty — clean placeholder */
                <div className="flex items-center gap-3 px-3 py-2.5">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                    style={{ background: "#2a2a38" }}
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <rect x="1" y="1" width="12" height="12" rx="2" stroke="rgba(255,255,255,0.2)" strokeWidth="1.2" strokeDasharray="2.5 2" />
                      <path d="M5 7l1.5 1.5L9 5" stroke="rgba(255,255,255,0.15)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-white/40">{label}</p>
                    <p className="text-[10px] text-white/20">No media</p>
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Scale bundles to fit the phone's usable width (343px → ~284px) ─── */
const BUNDLE_SCALE = 284 / 343; // ≈ 0.828

function ScaledBundle({
  origWidth,
  origHeight,
  children,
}: {
  origWidth: number;
  origHeight: number;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      layout
      style={{ width: origWidth * BUNDLE_SCALE, height: origHeight * BUNDLE_SCALE, position: "relative" }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      <div style={{ position: "absolute", top: 0, left: 0, transform: `scale(${BUNDLE_SCALE})`, transformOrigin: "top left" }}>
        {children}
      </div>
    </motion.div>
  );
}

/* ─── Bundle card ─── */
interface BundleCardProps {
  bgImage?: string | null;
  layout?: "main-sub" | "all-main" | "all-sub";
  leftDecoration?: "emblem" | "leftRibbon" | null;
  rightDecoration?: "badge" | "rightRibbon" | null;
  priceButton?: string;
  buttonAmount?: string;
  buttonStyle?: "fixed" | "floating";
  offerFont?: string;
  mainProduct?: { image: string | null; amount: string; showSale?: boolean; saleAmount?: string };
  subProducts?: { image: string | null; amount: string; showSale?: boolean; saleAmount?: string }[];
  badge?: string;
  emblem?: string;
  leftRibbon?: string;
  rightRibbon?: string;
}

const BUNDLE_SUB_6 =
  "https://www.figma.com/api/mcp/asset/4c135921-bed7-40fc-be5b-b413764af36d";
const DEFAULT_SUB_SRCS = [BUNDLE_SUB_1, BUNDLE_SUB_2, BUNDLE_SUB_3, BUNDLE_SUB_4, BUNDLE_SUB_5, BUNDLE_SUB_6];

function BundleCard({
  bgImage,
  layout = "main-sub",
  leftDecoration = null,
  rightDecoration = null,
  priceButton,
  buttonAmount = "$99.90",
  buttonStyle = "fixed",
  offerFont = "'Lilita One', cursive",
  mainProduct,
  subProducts,
  badge,
  emblem,
  leftRibbon,
  rightRibbon,
}: BundleCardProps) {
  const bgSrc = bgImage ?? BUNDLE_BG;
  const priceBtnSrc = priceButton ?? BUNDLE_PRICE_BTN;
  const mainSrc = mainProduct?.image ?? BUNDLE_MAIN_PRODUCT;
  const mainAmount = mainProduct?.amount ?? "200,000";
  const subItems = DEFAULT_SUB_SRCS.map((fallback, i) => ({
    src: subProducts?.[i]?.image ?? fallback,
    amount: subProducts?.[i]?.amount ?? "200,000",
    showSale: subProducts?.[i]?.showSale ?? false,
    saleAmount: subProducts?.[i]?.saleAmount ?? "100,000",
  }));

  return (
    <motion.div
      className="relative"
      style={{ width: 343, height: 164 }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {/* Single background — full rounded rect, extends behind button */}
      <AnimatePresence mode="sync">
        <motion.div
          key={bgSrc}
          className="absolute inset-0 overflow-hidden rounded-[12px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={bgSrc} alt="" className="h-full w-full object-cover" />

          {/* Left ribbon — clips inside background corners */}
          <AnimatePresence>
            {leftDecoration === "leftRibbon" && leftRibbon && (
              <motion.img
                key="leftRibbon"
                src={leftRibbon}
                alt=""
                className="absolute left-0 top-0 object-contain"
                style={{ width: 56 }}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              />
            )}
          </AnimatePresence>

          {/* Right ribbon — clips inside background corners */}
          <AnimatePresence>
            {rightDecoration === "rightRibbon" && rightRibbon && (
              <motion.img
                key="rightRibbon"
                src={rightRibbon}
                alt=""
                className="absolute right-0 top-0 object-contain"
                style={{ width: 56 }}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              />
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>

      {/* Products — offer frame area (Figma: height 124px) */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-center px-3" style={{ height: 124 }}>

        {/* ── Main + Sub ── */}
        {layout === "main-sub" && (
          <>
            <div className="flex shrink-0 flex-col items-center gap-1" style={{ width: 80 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mainSrc} alt="" className="h-[68px] w-[68px] object-contain" />
              <p className="text-[16px] leading-none text-white" style={{ fontFamily: offerFont }}>{mainAmount}</p>
              {mainProduct?.showSale && (
                <p className="text-[12px] leading-none text-[#ff4747] line-through" style={{ fontFamily: offerFont }}>{mainProduct.saleAmount}</p>
              )}
            </div>
            <div className="flex flex-wrap content-center gap-x-2 gap-y-2" style={{ width: 204, marginLeft: 12 }}>
              {subItems.map((sub, i) => (
                <div key={i} className="flex flex-col items-start">
                  <div className="flex items-center gap-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={sub.src} alt="" className="h-[32px] w-[32px] object-contain" />
                    <span className="text-[14px] leading-none text-white" style={{ fontFamily: offerFont }}>{sub.amount}</span>
                  </div>
                  {sub.showSale && (
                    <span className="text-[11px] leading-none text-[#ff4747] line-through" style={{ fontFamily: offerFont, marginLeft: 34 }}>{sub.saleAmount}</span>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {/* ── All main: 4 main-sized items ── */}
        {layout === "all-main" && (
          <div className="flex items-center justify-center">
            {[
              { src: mainSrc, amount: mainAmount, showSale: mainProduct?.showSale ?? false, saleAmount: mainProduct?.saleAmount ?? "100,000" },
              ...subItems.slice(0, 3),
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center gap-1" style={{ width: 85 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.src} alt="" style={{ width: 76, height: 76 }} className="object-contain" />
                <p className="text-[16px] leading-none text-white" style={{ fontFamily: offerFont }}>{item.amount}</p>
                <p
                  className="text-[12px] leading-none line-through"
                  style={{ fontFamily: offerFont, color: item.showSale ? "#ff4747" : "rgba(255,71,71,0)" }}
                >
                  {item.saleAmount}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* ── All sub: full-width wrap of sub items at 40px ── */}
        {layout === "all-sub" && (
          <div className="flex flex-wrap content-center items-center justify-center gap-x-2 gap-y-1" style={{ width: 329 }}>
            {subItems.map((sub, i) => (
              <div key={i} className="flex items-center gap-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sub.src} alt="" className="h-[40px] w-[40px] object-contain" />
                <span className="text-[14px] leading-none text-white" style={{ fontFamily: offerFont }}>{sub.amount}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Price button */}
      <motion.div
        className="absolute overflow-hidden"
        animate={buttonStyle === "floating" ? {
          top: 150,
          left: 24,
          right: 24,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          borderBottomLeftRadius: 20,
          borderBottomRightRadius: 20,
          boxShadow: "0 10px 24px rgba(50,180,40,0.28), 0 4px 10px rgba(0,0,0,0.12)",
        } : {
          top: 124,
          left: 0,
          right: 0,
          borderTopLeftRadius: 0,
          borderTopRightRadius: 0,
          borderBottomLeftRadius: 12,
          borderBottomRightRadius: 12,
          boxShadow: "0 0px 0px rgba(0,0,0,0)",
        }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        style={{ height: 40 }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={priceBtnSrc} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="relative flex h-full items-center justify-center">
          <span className="text-[18px] text-white [text-shadow:0_0_2px_black]" style={{ fontFamily: offerFont }}>
            {buttonAmount}
          </span>
        </div>
      </motion.div>

      {/* Left slot: Emblem or nothing */}
      <AnimatePresence>
        {leftDecoration === "emblem" && emblem && (
          <motion.img
            key="emblem"
            src={emblem}
            alt=""
            className="absolute object-contain"
            style={{ width: 48, left: -11, top: -8 }}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>

      {/* Right slot: Badge or nothing */}
      <AnimatePresence>
        {rightDecoration === "badge" && badge && (
          <motion.img
            key="badge"
            src={badge}
            alt=""
            className="absolute object-contain"
            style={{ width: 48, right: -11, top: -8 }}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ─── Bundle row (2 or 3 compact cards) ─── */
function BundleRow({
  count,
  offerFont = "'Lilita One', cursive",
  mainProduct,
  badge,
  rightDecoration = null,
}: {
  count: 2 | 3 | 4;
  bgImage?: string | null;
  priceButton?: string;
  offerFont?: string;
  mainProduct?: { image: string | null; amount: string };
  badge?: string;
  rightDecoration?: "badge" | "rightRibbon" | null;
}) {
  const cards = Array.from({ length: count });
  const prices = ["$49.90", "$79.90", "$99.90", "$19.90"];
  const mainSrc = mainProduct?.image ?? BUNDLE_MAIN_PRODUCT;
  const mainAmount = mainProduct?.amount ?? "200,000";
  const cardSz = count === 4 ? 80 : count === 3 ? 108 : 164;
  const btnTop = count === 4 ? 60 : count === 3 ? 82  : 124;
  const btnH   = count === 4 ? 20 : count === 3 ? 26  : 40;
  const imgSz  = count === 4 ? 32 : count === 3 ? 44  : 68;
  const gap    = count === 4 ? 6  : count === 3 ? 14  : 15;

  return (
    <div className="flex" style={{ width: count === 4 ? 338 : count === 3 ? 338 : 343, gap }}>
      {cards.map((_, i) => (
        <div key={i} className="relative" style={{ width: cardSz, height: cardSz }}>
          {/* Gold card background */}
          <div className="absolute inset-0 rounded-[10px]" style={{ backgroundColor: "#e6d087" }} />

          {/* Product — centered horizontally, anchored near top */}
          <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center gap-1" style={{ top: 10 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mainSrc} alt="" className="object-contain" style={{ width: imgSz, height: imgSz }} />
            <p className="leading-none text-white" style={{ fontFamily: offerFont, fontSize: count === 4 ? 8 : count === 3 ? 10 : 16 }}>{mainAmount}</p>
            <p className="leading-none line-through" style={{ fontFamily: offerFont, fontSize: count === 4 ? 7 : count === 3 ? 9 : 12, color: "#ff4747" }}>100,000</p>
          </div>

          {/* Green gradient button — sits at exact Figma position */}
          <div
            className="absolute inset-x-0 overflow-hidden rounded-bl-[12px] rounded-br-[12px]"
            style={{ top: btnTop, height: btnH }}
          >
            <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, #6deb46, #44992a)" }} />
            <div className="absolute inset-0" style={{ boxShadow: "inset 0 0 6px rgba(255,255,255,0.8)" }} />
            <div className="relative flex h-full items-center justify-center">
              <span className="text-white [text-shadow:0_0_2px_black]" style={{ fontFamily: offerFont, fontSize: count === 4 ? 8 : count === 3 ? 10 : 14 }}>
                {prices[i] ?? "$99.90"}
              </span>
            </div>
          </div>

          {/* Badge — floats outside top-left corner of each card */}
          <AnimatePresence>
            {rightDecoration === "badge" && badge && (
              <motion.img
                key="badge"
                src={badge}
                alt=""
                className="absolute object-contain"
                style={{ width: count === 4 ? 26 : count === 3 ? 36 : 48, left: -11, top: -8 }}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              />
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
