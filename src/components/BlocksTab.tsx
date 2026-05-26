"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripHorizontal, X, Pencil, Copy, ChevronRight, PanelTop, Trash2 } from "lucide-react";
import { useEditorStore } from "@/store/editorStore";
import type { Block, RootItem, Section } from "@/store/editorStore";

/* ─── BlocksTab root ─── */
export default function BlocksTab() {
  const {
    headerBlock,
    footerBlock,
    items,
    activeBlock,
    setActiveBlock,
    removeOffer,
    duplicateOffer,
    renameOffer,
    reorderItems,
    groupOffers,
    renameSection,
    removeSection,
    toggleSectionCollapse,
    reorderOffersInSection,
  } = useEditorStore();

  /* ─── Live items (snapshot during drag) ─── */
  const [liveItems, setLiveItems] = useState<RootItem[] | null>(null);
  const displayItems = liveItems ?? items;


  /* ─── Group intent state ─── */
  const [groupTarget, setGroupTarget] = useState<string | null>(null);


  /* ─── Active drag info ─── */
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const activeContainerRef = useRef<string | null>(null); // null = root, string = sectionId

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  function onDragStart(event: DragStartEvent) {
    const id = event.active.id as string;
    setDraggingId(id);
    setLiveItems(items); // snapshot

    // Track initial container
    const sourceItem = items.find(
      (item) => item.kind === "offer" && item.block.id === id
    );
    if (sourceItem) {
      activeContainerRef.current = null; // loose offer at root
    } else {
      for (const item of items) {
        if (item.kind === "section" && item.section.offers.some((b) => b.id === id)) {
          activeContainerRef.current = item.section.id;
          break;
        }
      }
    }
  }

  function onDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over || !draggingId) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    const currentItems = liveItems ?? items;

    // Determine what we're dragging
    const isDraggingLooseOffer = currentItems.some(
      (item) => item.kind === "offer" && item.block.id === activeId
    );

    // Determine what we're hovering over
    const overIsLooseOffer = currentItems.some(
      (item) => item.kind === "offer" && item.block.id === overId
    );
    const overIsSection = currentItems.some(
      (item) => item.kind === "section" && item.section.id === overId
    );
    const overIsOfferInSection = currentItems.some(
      (item) =>
        item.kind === "section" &&
        item.section.offers.some((b) => b.id === overId)
    );

    /* ── Case 1: dragging loose offer over loose offer ── */
    if (isDraggingLooseOffer && overIsLooseOffer) {
      const overRect = over.rect;
      const activeTranslated = active.rect.current.translated;

      if (overRect && activeTranslated) {
        // Use center of dragged element vs over element bounds
        const activeCenterY = activeTranslated.top + activeTranslated.height / 2;
        const inCenter =
          activeCenterY > overRect.top + overRect.height * 0.2 &&
          activeCenterY < overRect.top + overRect.height * 0.8;
        if (inCenter) {
          setGroupTarget(overId);
          return;
        }
      }
      setGroupTarget(null);

      // Normal reorder — move offer optimistically
      setLiveItems((prev) => {
        const src = prev ?? items;
        const activeIdx = src.findIndex(
          (item) => item.kind === "offer" && item.block.id === activeId
        );
        const overIdx = src.findIndex(
          (item) => item.kind === "offer" && item.block.id === overId
        );
        if (activeIdx === -1 || overIdx === -1) return src;
        const next = [...src];
        const [removed] = next.splice(activeIdx, 1);
        next.splice(overIdx, 0, removed);
        return next;
      });
      return;
    }

    /* ── Case 2: dragging loose offer over section header ── */
    if (isDraggingLooseOffer && overIsSection) {
      setGroupTarget(null);
      // Move offer into the section
      setLiveItems((prev) => {
        const src = prev ?? items;
        let movedBlock: Block | null = null;
        const without = src.filter((item) => {
          if (item.kind === "offer" && item.block.id === activeId) {
            movedBlock = item.block;
            return false;
          }
          return true;
        });
        if (!movedBlock) return src;
        const block = movedBlock;
        const result = without.map((item): RootItem => {
          if (item.kind === "section" && item.section.id === overId) {
            return {
              kind: "section",
              section: { ...item.section, offers: [...item.section.offers, block] },
            };
          }
          return item;
        });
        activeContainerRef.current = overId;
        return result;
      });
      return;
    }

    /* ── Case 3: dragging loose offer over an offer inside a section ── */
    if (isDraggingLooseOffer && overIsOfferInSection) {
      setGroupTarget(null);
      setLiveItems((prev) => {
        const src = prev ?? items;
        // Find target section
        let targetSectionId: string | null = null;
        for (const item of src) {
          if (item.kind === "section" && item.section.offers.some((b) => b.id === overId)) {
            targetSectionId = item.section.id;
            break;
          }
        }
        if (!targetSectionId) return src;

        let movedBlock: Block | null = null;
        const without = src.filter((item) => {
          if (item.kind === "offer" && item.block.id === activeId) {
            movedBlock = item.block;
            return false;
          }
          return true;
        });
        if (!movedBlock) return src;
        const block = movedBlock;

        const result = without.map((item): RootItem => {
          if (item.kind === "section" && item.section.id === targetSectionId) {
            const overIdx = item.section.offers.findIndex((b) => b.id === overId);
            const newOffers = [...item.section.offers];
            newOffers.splice(overIdx, 0, block);
            return { kind: "section", section: { ...item.section, offers: newOffers } };
          }
          return item;
        });
        activeContainerRef.current = targetSectionId;
        return result;
      });
      return;
    }

    /* ── Case 4: dragging section offer (reorder within section or across) ── */
    const draggingOfferInSection = currentItems.some(
      (item) =>
        item.kind === "section" &&
        item.section.offers.some((b) => b.id === activeId)
    );

    if (draggingOfferInSection) {
      setGroupTarget(null);

      // Reorder within same section
      if (overIsOfferInSection) {
        setLiveItems((prev) => {
          const src = prev ?? items;
          // Find which sections contain active and over
          let activeSectionIdx = -1;
          let overSectionIdx = -1;
          for (let i = 0; i < src.length; i++) {
            const item = src[i];
            if (item.kind === "section") {
              if (item.section.offers.some((b) => b.id === activeId)) activeSectionIdx = i;
              if (item.section.offers.some((b) => b.id === overId)) overSectionIdx = i;
            }
          }
          if (activeSectionIdx === -1 || overSectionIdx === -1) return src;
          if (activeSectionIdx === overSectionIdx) {
            // Same section — reorder
            const section = (src[activeSectionIdx] as { kind: "section"; section: Section }).section;
            const oldIdx = section.offers.findIndex((b) => b.id === activeId);
            const newIdx = section.offers.findIndex((b) => b.id === overId);
            if (oldIdx === -1 || newIdx === -1) return src;
            const newOffers = [...section.offers];
            const [removed] = newOffers.splice(oldIdx, 1);
            newOffers.splice(newIdx, 0, removed);
            return src.map((item, i): RootItem =>
              i === activeSectionIdx
                ? { kind: "section", section: { ...section, offers: newOffers } }
                : item
            );
          }
          return src;
        });
      }

      // Dragging section offer over a loose offer (move out of section)
      if (overIsLooseOffer) {
        setLiveItems((prev) => {
          const src = prev ?? items;
          let movedBlock: Block | null = null;
          let fromSectionIdx = -1;
          const without = src.map((item, i): RootItem => {
            if (item.kind === "section") {
              const idx = item.section.offers.findIndex((b) => b.id === activeId);
              if (idx !== -1) {
                movedBlock = item.section.offers[idx];
                fromSectionIdx = i;
                return {
                  kind: "section",
                  section: { ...item.section, offers: item.section.offers.filter((b) => b.id !== activeId) },
                };
              }
            }
            return item;
          });
          if (!movedBlock || fromSectionIdx === -1) return src;
          const block = movedBlock;

          // Remove empty sections
          const cleaned = without.filter(
            (item) => !(item.kind === "section" && item.section.offers.length === 0)
          );

          const overIdx = cleaned.findIndex(
            (item) => item.kind === "offer" && item.block.id === overId
          );
          if (overIdx === -1) return cleaned;
          const result = [...cleaned];
          result.splice(overIdx, 0, { kind: "offer", block });
          activeContainerRef.current = null;
          return result;
        });
      }

      return;
    }

    /* ── Case 5: dragging section card (reorder sections/root items) ── */
    const isDraggingSection = currentItems.some(
      (item) => item.kind === "section" && item.section.id === activeId
    );

    if (isDraggingSection) {
      setGroupTarget(null);
      setLiveItems((prev) => {
        const src = prev ?? items;
        const activeIdx = src.findIndex(
          (item) => item.kind === "section" && item.section.id === activeId
        );
        const overIdx = src.findIndex(
          (item) =>
            (item.kind === "section" && item.section.id === overId) ||
            (item.kind === "offer" && item.block.id === overId)
        );
        if (activeIdx === -1 || overIdx === -1) return src;
        const next = [...src];
        const [removed] = next.splice(activeIdx, 1);
        next.splice(overIdx, 0, removed);
        return next;
      });
    }
  }

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    const activeId = active.id as string;

    if (groupTarget !== null) {
      // Both must be loose offers at root — group them
      const bothLoose =
        items.some((item) => item.kind === "offer" && item.block.id === activeId) &&
        items.some((item) => item.kind === "offer" && item.block.id === groupTarget);

      if (bothLoose) {
        groupOffers(activeId, groupTarget);
      } else {
        reorderItems(liveItems ?? items);
      }
    } else if (over && activeId !== over.id) {
      reorderItems(liveItems ?? items);
    } else {
      reorderItems(liveItems ?? items);
    }

    setGroupTarget(null);
    setDraggingId(null);
    setLiveItems(null);
    activeContainerRef.current = null;
  }

  /* ─── Find drag overlay block ─── */
  let dragOverlayBlock: Block | null = null;
  let dragOverlaySection: Section | null = null;
  if (draggingId) {
    for (const item of displayItems) {
      if (item.kind === "offer" && item.block.id === draggingId) {
        dragOverlayBlock = item.block;
        break;
      }
      if (item.kind === "section") {
        if (item.section.id === draggingId) {
          dragOverlaySection = item.section;
          break;
        }
        const b = item.section.offers.find((o) => o.id === draggingId);
        if (b) { dragOverlayBlock = b; break; }
      }
    }
  }

  /* ─── Root-level sortable IDs ─── */
  const rootIds = displayItems.map((item) =>
    item.kind === "offer" ? item.block.id : item.section.id
  );

  return (
    <div className="rounded-b-[20px] border border-t-0 border-[#E8E8E8] bg-white shadow-sm">
      <div className="flex flex-col px-3 py-4 gap-0.5">

        {/* ── Fixed Header row ── */}
        <StaticHeaderRow
          block={headerBlock}
          active={activeBlock === headerBlock.id}
          onClick={() => setActiveBlock(activeBlock === headerBlock.id ? "" : headerBlock.id)}
        />

        {/* ── Divider ── */}
        {displayItems.length > 0 && (
          <div className="mx-2 my-1 h-px bg-[#f0f0f0]" />
        )}

        {/* ── DnD context for middle items ── */}
        {displayItems.length > 0 && (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={onDragStart}
            onDragOver={onDragOver}
            onDragEnd={onDragEnd}
          >
            <SortableContext items={rootIds} strategy={verticalListSortingStrategy}>
              <div className="flex flex-col gap-0.5">
                {displayItems.map((item) => {
                  if (item.kind === "offer") {
                    return (
                      <SortableOfferRow
                        key={item.block.id}
                        block={item.block}
                        active={activeBlock === item.block.id}
                        groupTarget={groupTarget}
                        isDragging={draggingId === item.block.id}
                        onClick={() => setActiveBlock(activeBlock === item.block.id ? "" : item.block.id)}
                        onRemove={() => { removeOffer(item.block.id); if (activeBlock === item.block.id) setActiveBlock(""); }}
                        onDuplicate={() => duplicateOffer(item.block.id)}
                        onRename={(label) => renameOffer(item.block.id, label)}
                        indented={false}
                      />
                    );
                  }
                  return (
                    <SortableSectionCard
                      key={item.section.id}
                      section={item.section}
                      activeBlock={activeBlock}
                      groupTarget={groupTarget}
                      isDragging={draggingId === item.section.id}
                      onBlockClick={(id) => setActiveBlock(activeBlock === id ? "" : id)}
                      onBlockRemove={(id) => { removeOffer(id); if (activeBlock === id) setActiveBlock(""); }}
                      onBlockDuplicate={duplicateOffer}
                      onBlockRename={renameOffer}
                      onRenameSection={(title) => renameSection(item.section.id, title)}
                      onRemoveSection={() => removeSection(item.section.id)}
                      onToggleCollapse={() => toggleSectionCollapse(item.section.id)}
                      onReorderOffers={(offers) => reorderOffersInSection(item.section.id, offers)}
                    />
                  );
                })}
              </div>
            </SortableContext>

            <DragOverlay>
              {dragOverlayBlock && (
                <OfferRowOverlay block={dragOverlayBlock} active={activeBlock === dragOverlayBlock.id} />
              )}
              {dragOverlaySection && (
                <SectionOverlay section={dragOverlaySection} />
              )}
            </DragOverlay>
          </DndContext>
        )}

        {/* ── Empty state ── */}
        {displayItems.length === 0 && (
          <div className="flex items-center justify-center py-6">
            <span className="text-[12px] text-[#c4c4c4]">No offers yet — click Add to get started</span>
          </div>
        )}

        {/* ── Divider ── */}
        {displayItems.length > 0 && (
          <div className="mx-2 my-1 h-px bg-[#f0f0f0]" />
        )}

        {/* ── Fixed Footer row ── */}
        <StaticHeaderRow
          block={footerBlock}
          active={activeBlock === footerBlock.id}
          onClick={() => setActiveBlock(activeBlock === footerBlock.id ? "" : footerBlock.id)}
        />
      </div>
    </div>
  );
}

/* ─── Static Header/Footer Row ─── */
function StaticHeaderRow({
  block,
  active,
  onClick,
}: {
  block: Block;
  active: boolean;
  onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      animate={{ backgroundColor: active ? "#eef0ff" : hovered ? "#f9f9fa" : "rgba(0,0,0,0)" }}
      transition={{ duration: 0.14 }}
      className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-[6px] px-2"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex h-4 w-4 shrink-0 items-center justify-center">
        <PanelTop size={13} style={{ color: active ? "#818cf8" : "#a3a3a3" }} />
      </div>
      <span
        className="flex-1 truncate text-[13px] leading-5 select-none"
        style={{ color: active ? "#4338ca" : "#404040", fontWeight: active ? 500 : 400 }}
      >
        {block.label}
      </span>
      {active && !hovered && (
        <div className="h-1.5 w-1.5 rounded-full bg-[#818cf8] shrink-0" />
      )}
    </motion.div>
  );
}

/* ─── Sortable Offer Row ─── */
interface SortableOfferRowProps {
  block: Block;
  active: boolean;
  groupTarget: string | null;
  isDragging: boolean;
  onClick: () => void;
  onRemove: () => void;
  onDuplicate: () => void;
  onRename: (label: string) => void;
  indented: boolean;
}

function SortableOfferRow({
  block,
  active,
  groupTarget,
  isDragging,
  onClick,
  onRemove,
  onDuplicate,
  onRename,
  indented,
}: SortableOfferRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: block.id,
    data: { kind: "offer", blockId: block.id },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
  };

  const [hovered, setHovered] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const isGroupTarget = groupTarget === block.id;

  function startEdit() {
    setEditValue(block.label);
    setEditing(true);
    setTimeout(() => inputRef.current?.select(), 0);
  }

  function commitEdit() {
    const trimmed = editValue.trim();
    if (trimmed && trimmed !== block.label) onRename(trimmed);
    setEditing(false);
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-dnd-id={block.id}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <motion.div
        animate={{
          backgroundColor: isGroupTarget
            ? "rgba(129,140,248,0.07)"
            : active
            ? "#eef0ff"
            : hovered
            ? "#f9f9fa"
            : "rgba(0,0,0,0)",
        }}
        transition={{ duration: 0.14 }}
        className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-[6px] pr-2"
        style={{
          paddingLeft: indented ? 20 : 8,
          outline: isGroupTarget ? "2px solid #818cf8" : "none",
          boxShadow: isGroupTarget ? "0 0 0 3px rgba(129,140,248,0.18)" : "none",
        }}
        onClick={editing ? undefined : onClick}
      >
        {/* Grip / icon toggle */}
        <AnimatePresence initial={false}>
          {hovered && !editing ? (
            <motion.div
              key="grip"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
              className="flex h-4 w-4 shrink-0 cursor-grab touch-none items-center justify-center text-[#c4c4c4] hover:text-[#818cf8] active:cursor-grabbing"
              {...attributes}
              {...listeners}
              onClick={(e) => e.stopPropagation()}
            >
              <GripHorizontal size={12} />
            </motion.div>
          ) : (
            <motion.div
              key="icon"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
              className="flex h-4 w-4 shrink-0 items-center justify-center"
            >
              <PanelTop size={13} style={{ color: active ? "#818cf8" : "#a3a3a3" }} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Label / edit input */}
        {editing ? (
          <input
            ref={inputRef}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitEdit();
              if (e.key === "Escape") setEditing(false);
            }}
            onClick={(e) => e.stopPropagation()}
            className="flex-1 rounded border border-[#818cf8] bg-white px-1.5 py-0 text-[13px] text-[#1e1b4b] outline-none"
            style={{ height: 22 }}
            autoFocus
          />
        ) : (
          <span
            className="flex-1 truncate text-[13px] leading-5 select-none"
            style={{ color: active ? "#4338ca" : "#404040", fontWeight: active ? 500 : 400 }}
          >
            {block.label}
          </span>
        )}

        {/* Hover actions */}
        {!editing && (
          <div className="flex shrink-0 items-center gap-0.5">
            <AnimatePresence initial={false}>
              {hovered && (
                <>
                  <motion.button
                    key="pencil"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.1 }}
                    onClick={(e) => { e.stopPropagation(); startEdit(); }}
                    className="flex h-4 w-4 items-center justify-center rounded text-[#a3a3a3] hover:text-[#818cf8]"
                    aria-label="Rename"
                  >
                    <Pencil size={11} />
                  </motion.button>
                  <motion.button
                    key="copy"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.1 }}
                    onClick={(e) => { e.stopPropagation(); onDuplicate(); }}
                    className="flex h-4 w-4 items-center justify-center rounded text-[#a3a3a3] hover:text-[#818cf8]"
                    aria-label="Duplicate"
                  >
                    <Copy size={11} />
                  </motion.button>
                  <motion.button
                    key="delete"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.1 }}
                    onClick={(e) => { e.stopPropagation(); onRemove(); }}
                    className="flex h-4 w-4 items-center justify-center rounded text-[#a3a3a3] hover:text-[#ef4444]"
                    aria-label="Remove"
                  >
                    <X size={12} />
                  </motion.button>
                </>
              )}
            </AnimatePresence>
            {!hovered && active && (
              <div className="h-1.5 w-1.5 rounded-full bg-[#818cf8]" />
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}

/* ─── Sortable Section Card ─── */
interface SortableSectionCardProps {
  section: Section;
  activeBlock: string;
  groupTarget: string | null;
  isDragging: boolean;
  onBlockClick: (id: string) => void;
  onBlockRemove: (id: string) => void;
  onBlockDuplicate: (id: string) => void;
  onBlockRename: (id: string, label: string) => void;
  onRenameSection: (title: string) => void;
  onRemoveSection: () => void;
  onToggleCollapse: () => void;
  onReorderOffers: (offers: Block[]) => void;
}

function SortableSectionCard({
  section,
  activeBlock,
  groupTarget,
  isDragging,
  onBlockClick,
  onBlockRemove,
  onBlockDuplicate,
  onBlockRename,
  onRenameSection,
  onRemoveSection,
  onToggleCollapse,
}: SortableSectionCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: section.id,
    data: { kind: "section", sectionId: section.id },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const [hovered, setHovered] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState(section.title);
  const titleInputRef = useRef<HTMLInputElement>(null);

  function startTitleEdit() {
    setTitleValue(section.title);
    setEditingTitle(true);
    setTimeout(() => titleInputRef.current?.select(), 0);
  }

  function commitTitleEdit() {
    const trimmed = titleValue.trim();
    if (trimmed && trimmed !== section.title) onRenameSection(trimmed);
    setEditingTitle(false);
  }

  const offerIds = section.offers.map((b) => b.id);

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: isDragging ? 0.4 : 1, scale: 1 }}
      transition={{ duration: 0.24 }}
    >
      <motion.div
        animate={{ backgroundColor: section.collapsed ? "#f7f7fb" : "#ffffff" }}
        transition={{ duration: 0.14 }}
        className="rounded-[10px] border border-[#E8E8E8] overflow-hidden"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Section header */}
        <div className="flex h-10 items-center gap-1.5 px-2">
          {/* Grip */}
          <div
            className="flex h-5 w-5 shrink-0 cursor-grab touch-none items-center justify-center rounded text-[#c4c4c4] hover:text-[#818cf8] active:cursor-grabbing"
            {...attributes}
            {...listeners}
          >
            <GripHorizontal size={14} />
          </div>

          {/* Chevron */}
          <button
            onClick={onToggleCollapse}
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-[#a3a3a3] hover:text-[#404040] transition-colors"
            aria-label={section.collapsed ? "Expand section" : "Collapse section"}
          >
            <motion.div
              animate={{ rotate: section.collapsed ? 0 : -90 }}
              transition={{ duration: 0.18 }}
            >
              <ChevronRight size={14} />
            </motion.div>
          </button>

          {/* Title */}
          {editingTitle ? (
            <input
              ref={titleInputRef}
              value={titleValue}
              onChange={(e) => setTitleValue(e.target.value)}
              onBlur={commitTitleEdit}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitTitleEdit();
                if (e.key === "Escape") setEditingTitle(false);
              }}
              onClick={(e) => e.stopPropagation()}
              className="flex-1 rounded border border-[#818cf8] bg-white px-1.5 py-0 text-[13px] text-[#1e1b4b] outline-none"
              style={{ height: 24 }}
              autoFocus
            />
          ) : (
            <span
              className="flex-1 select-none text-[13px] font-medium text-[#404040] cursor-default"
              onDoubleClick={startTitleEdit}
            >
              {section.title}
            </span>
          )}

          {/* Right actions */}
          <div className="flex shrink-0 items-center gap-0.5 ml-auto">
            <AnimatePresence initial={false}>
              {hovered && !editingTitle && (
                <>
                  <motion.button
                    key="rename-section"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.1 }}
                    onClick={(e) => { e.stopPropagation(); startTitleEdit(); }}
                    className="flex h-5 w-5 items-center justify-center rounded text-[#a3a3a3] hover:text-[#818cf8]"
                    aria-label="Rename section"
                  >
                    <Pencil size={11} />
                  </motion.button>
                  <motion.button
                    key="remove-section"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.1 }}
                    onClick={(e) => { e.stopPropagation(); onRemoveSection(); }}
                    className="flex h-5 w-5 items-center justify-center rounded text-[#a3a3a3] hover:text-[#ef4444]"
                    aria-label="Dissolve section"
                  >
                    <Trash2 size={11} />
                  </motion.button>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Children */}
        <AnimatePresence initial={false}>
          {!section.collapsed && (
            <motion.div
              key="children"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              style={{ overflow: "hidden" }}
            >
              <div className="pb-2 pl-2 pr-2">
                <SortableContext items={offerIds} strategy={verticalListSortingStrategy}>
                  {section.offers.map((block) => (
                    <SortableOfferRow
                      key={block.id}
                      block={block}
                      active={activeBlock === block.id}
                      groupTarget={groupTarget}
                      isDragging={false}
                      onClick={() => onBlockClick(block.id)}
                      onRemove={() => onBlockRemove(block.id)}
                      onDuplicate={() => onBlockDuplicate(block.id)}
                      onRename={(label) => onBlockRename(block.id, label)}
                      indented={true}
                    />
                  ))}
                  {section.offers.length === 0 && (
                    <div className="flex h-8 items-center pl-8 pr-3">
                      <span className="text-[12px] text-[#c4c4c4]">
                        Empty section — add offers by dragging
                      </span>
                    </div>
                  )}
                </SortableContext>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

/* ─── DragOverlay: Offer row ─── */
function OfferRowOverlay({ block, active }: { block: Block; active: boolean }) {
  return (
    <div
      className="flex h-9 items-center gap-2 rounded-[6px] px-2 shadow-md"
      style={{
        backgroundColor: active ? "#eef0ff" : "#f9f9fa",
        opacity: 0.92,
        border: "1px solid #e8e8e8",
      }}
    >
      <div className="flex h-4 w-4 shrink-0 items-center justify-center text-[#c4c4c4]">
        <GripHorizontal size={12} />
      </div>
      <span
        className="flex-1 truncate text-[13px] leading-5"
        style={{ color: active ? "#4338ca" : "#404040", fontWeight: active ? 500 : 400 }}
      >
        {block.label}
      </span>
    </div>
  );
}

/* ─── DragOverlay: Section header ─── */
function SectionOverlay({ section }: { section: Section }) {
  return (
    <div
      className="rounded-[10px] border border-[#E8E8E8] shadow-lg"
      style={{ backgroundColor: "#f7f7fb", opacity: 0.9, minWidth: 200 }}
    >
      <div className="flex h-10 items-center gap-1.5 px-2">
        <div className="flex h-5 w-5 shrink-0 items-center justify-center text-[#c4c4c4]">
          <GripHorizontal size={14} />
        </div>
        <div className="flex h-5 w-5 shrink-0 items-center justify-center text-[#a3a3a3]">
          <ChevronRight size={14} />
        </div>
        <span className="flex-1 select-none text-[13px] font-medium text-[#404040]">
          {section.title}
        </span>
      </div>
    </div>
  );
}
