"use client";

import React, {
  useState,
  useEffect,
  useRef,
  DragEvent,
  FormEvent,
} from "react";
import {
  Card,
  ColumnType,
  Priority,
  fetchCards,
  createCard,
  updateCard,
  deleteCard,
} from "@/lib/supabase";

// ── Icons ──────────────────────────────────────────────────────────────────
const IconPlus = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);
const IconTrash = ({ size = 15 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
  </svg>
);
const IconX = ({ size = 15 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);
const IconEdit = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);
const IconCalendar = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);
const IconDelete = ({ size = 28 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
  </svg>
);

// ── Constants ──────────────────────────────────────────────────────────────
const PRIORITY_BAR: Record<Priority, string> = {
  high:   "bg-rose-500",
  medium: "bg-amber-400",
  low:    "bg-emerald-500",
};

const PRIORITY_LABEL: Record<Priority, { text: string; color: string }> = {
  high:   { text: "High",   color: "text-rose-400" },
  medium: { text: "Medium", color: "text-amber-400" },
  low:    { text: "Low",    color: "text-emerald-400" },
};

const COLUMN_META: Record<ColumnType, { title: string; accent: string }> = {
  backlog: { title: "Backlog",     accent: "bg-zinc-600" },
  todo:    { title: "To Do",       accent: "bg-amber-400" },
  doing:   { title: "In Progress", accent: "bg-blue-500" },
  done:    { title: "Done",        accent: "bg-emerald-500" },
};

function fmt(d: string | null) {
  if (!d) return null;
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function overdue(d: string | null) {
  if (!d) return false;
  return new Date(d) < new Date(new Date().toDateString());
}

// ── Input primitives ───────────────────────────────────────────────────────
const inputCls = "w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:border-zinc-600 focus:outline-none transition-colors";
const labelCls = "block text-[11px] font-medium uppercase tracking-wider text-zinc-500 mb-1.5";

// ── Card Modal ─────────────────────────────────────────────────────────────
type ModalMode = "view" | "edit" | "add";

type CardModalProps = {
  card: Card | null;
  mode: ModalMode;
  defaultColumn?: ColumnType;
  onClose: () => void;
  onSave: (card: Card) => void;
  onDelete: (id: string) => void;
};

function CardModal({ card, mode: init, defaultColumn = "todo", onClose, onSave, onDelete }: CardModalProps) {
  const [mode, setMode] = useState<ModalMode>(init);
  const [form, setForm] = useState({
    title:       card?.title       ?? "",
    description: card?.description ?? "",
    status:      card?.status      ?? defaultColumn,
    priority:    card?.priority    ?? ("medium" as Priority),
    due_date:    card?.due_date    ?? "",
    project:     card?.project     ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const ro = mode === "view";
  const pl = PRIORITY_LABEL[form.priority];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true); setErr(null);
    try {
      if (mode === "add" || !card) {
        const c = await createCard({ title: form.title.trim(), description: form.description || null, status: form.status as ColumnType, priority: form.priority, due_date: form.due_date || null, project: form.project || null, order_index: 9999 });
        onSave(c);
      } else {
        const c = await updateCard(card.id, { title: form.title.trim(), description: form.description || null, status: form.status as ColumnType, priority: form.priority, due_date: form.due_date || null, project: form.project || null });
        onSave(c);
      }
      onClose();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to save");
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!card || !confirm("Delete this card?")) return;
    try { await deleteCard(card.id); onDelete(card.id); onClose(); }
    catch (e: unknown) { setErr(e instanceof Error ? e.message : "Failed to delete"); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />
      <div
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-white/[0.06] bg-[#111113] shadow-[0_24px_64px_rgba(0,0,0,0.6)]"
        onClick={e => e.stopPropagation()}
      >
        {/* Top accent */}
        <div className={`h-[2px] w-full ${PRIORITY_BAR[form.priority]}`} />

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
            {mode === "add" ? "New task" : mode === "edit" ? "Edit task" : COLUMN_META[form.status as ColumnType].title}
          </span>
          <div className="flex items-center gap-1">
            {ro && card && (
              <>
                <button onClick={() => setMode("edit")} className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200 transition-colors" title="Edit">
                  <IconEdit />
                </button>
                <button onClick={handleDelete} className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-800 hover:text-rose-400 transition-colors" title="Delete">
                  <IconTrash />
                </button>
              </>
            )}
            <button onClick={onClose} className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200 transition-colors">
              <IconX />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-5">
          {/* Title */}
          <div>
            {ro ? (
              <h2 className="text-lg font-semibold text-zinc-100 leading-snug">{form.title}</h2>
            ) : (
              <input autoFocus type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required className={inputCls} placeholder="Task title" />
            )}
          </div>

          {/* Description */}
          <div>
            <label className={labelCls}>Description</label>
            {ro ? (
              <p className="text-sm text-zinc-400 whitespace-pre-wrap leading-relaxed">
                {form.description || <span className="italic text-zinc-600">No description</span>}
              </p>
            ) : (
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} className={inputCls + " resize-none"} placeholder="Add notes…" />
            )}
          </div>

          {/* Meta grid */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Project</label>
              {ro ? (
                <p className="text-sm text-zinc-300">{form.project || <span className="text-zinc-600">—</span>}</p>
              ) : (
                <input type="text" value={form.project} onChange={e => setForm({ ...form, project: e.target.value })} className={inputCls} placeholder="Project…" />
              )}
            </div>
            <div>
              <label className={labelCls}>Priority</label>
              {ro ? (
                <span className={`text-sm font-medium ${pl.color}`}>{pl.text}</span>
              ) : (
                <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value as Priority })} className={inputCls}>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              )}
            </div>
            <div>
              <label className={labelCls}>Status</label>
              {ro ? (
                <p className="text-sm text-zinc-300">{COLUMN_META[form.status as ColumnType].title}</p>
              ) : (
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as ColumnType })} className={inputCls}>
                  <option value="backlog">Backlog</option>
                  <option value="todo">To Do</option>
                  <option value="doing">In Progress</option>
                  <option value="done">Done</option>
                </select>
              )}
            </div>
            <div>
              <label className={labelCls}>Due Date</label>
              {ro ? (
                <p className={`text-sm ${overdue(form.due_date) ? "text-rose-400" : "text-zinc-300"}`}>
                  {fmt(form.due_date) || <span className="text-zinc-600">—</span>}
                </p>
              ) : (
                <input type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} className={inputCls} />
              )}
            </div>
          </div>

          {ro && card && (
            <p className="text-[11px] text-zinc-600">
              Created {new Date(card.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
            </p>
          )}

          {err && (
            <p className="rounded-lg border border-rose-800/50 bg-rose-950/40 px-3 py-2 text-xs text-rose-400">{err}</p>
          )}

          {!ro && (
            <div className="flex items-center justify-between pt-1">
              {mode === "edit" && card && (
                <button type="button" onClick={handleDelete} className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs text-zinc-500 hover:text-rose-400 transition-colors">
                  <IconTrash size={13} /> Delete
                </button>
              )}
              <div className="flex items-center gap-2 ml-auto">
                <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-xs text-zinc-500 hover:text-zinc-200 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 disabled:opacity-40 transition-colors">
                  {saving ? "Saving…" : mode === "add" ? "Add task" : "Save"}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

// ── Drop Indicator ─────────────────────────────────────────────────────────
function DropIndicator({ beforeId, column }: { beforeId: string | null; column: string }) {
  return (
    <div
      data-before={beforeId || "-1"}
      data-column={column}
      className="mx-1 my-0.5 h-[2px] rounded-full bg-violet-500 opacity-0 transition-opacity"
    />
  );
}

// ── Card Item ──────────────────────────────────────────────────────────────
function CardItem({ card, onDragStart, onClick }: {
  card: Card;
  onDragStart: (e: DragEvent<HTMLDivElement>, card: Card) => void;
  onClick: (card: Card) => void;
}) {
  const od = overdue(card.due_date);
  const bar = PRIORITY_BAR[card.priority];

  return (
    <>
      <DropIndicator beforeId={card.id} column={card.status} />
      <div
        draggable
        onDragStart={e => onDragStart(e, card)}
        onClick={() => onClick(card)}
        className="group relative cursor-grab overflow-hidden rounded-xl border border-white/[0.05] bg-zinc-900 p-4 shadow-[0_1px_4px_rgba(0,0,0,0.3)] transition-all hover:border-white/10 hover:shadow-[0_4px_16px_rgba(0,0,0,0.4)] active:cursor-grabbing active:opacity-80"
      >
        {/* Priority left bar */}
        <div className={`absolute left-0 top-3 bottom-3 w-[2px] rounded-r-full ${bar}`} />

        <div className="pl-3">
          <p className="text-[13px] font-medium text-zinc-200 leading-snug">{card.title}</p>

          {card.description && (
            <p className="mt-1.5 text-[11px] text-zinc-500 line-clamp-2 leading-relaxed">
              {card.description}
            </p>
          )}

          <div className="mt-3 flex items-center justify-between gap-2">
            {card.project ? (
              <span className="rounded-md bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500">
                {card.project}
              </span>
            ) : <span />}

            {card.due_date && (
              <span className={`flex items-center gap-1 text-[11px] font-medium ${od ? "text-rose-400" : "text-zinc-500"}`}>
                <IconCalendar />
                {fmt(card.due_date)}
              </span>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// ── Column ─────────────────────────────────────────────────────────────────
function Column({ column, cards, onDragStart, onDragEnd, onCardClick, onAddCard }: {
  column: ColumnType;
  cards: Card[];
  onDragStart: (e: DragEvent<HTMLDivElement>, card: Card) => void;
  onDragEnd: (e: DragEvent<HTMLDivElement>, column: ColumnType) => void;
  onCardClick: (card: Card) => void;
  onAddCard: (col: ColumnType) => void;
}) {
  const [active, setActive] = useState(false);
  const { title, accent } = COLUMN_META[column];
  const filtered = cards.filter(c => c.status === column);

  const getIndicators = () => Array.from(document.querySelectorAll<HTMLElement>(`[data-column="${column}"]`));
  const clearHighlights = (els?: HTMLElement[]) => (els || getIndicators()).forEach(i => (i.style.opacity = "0"));
  const nearest = (e: DragEvent<HTMLDivElement>, indicators: HTMLElement[]) =>
    indicators.reduce(
      (closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = e.clientY - (box.top + 50);
        return offset < 0 && offset > closest.offset ? { offset, element: child } : closest;
      },
      { offset: Number.NEGATIVE_INFINITY, element: indicators[indicators.length - 1] }
    );

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault(); setActive(true);
    const indicators = getIndicators(); clearHighlights(indicators);
    const { element } = nearest(e, indicators);
    if (element) element.style.opacity = "1";
  };

  return (
    <div className="w-[272px] shrink-0 flex flex-col">
      {/* Column header */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`h-1.5 w-1.5 rounded-full ${accent}`} />
          <span className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">{title}</span>
        </div>
        <span className="rounded-md bg-zinc-800/80 px-2 py-0.5 text-[11px] font-medium text-zinc-500">
          {filtered.length}
        </span>
      </div>

      {/* Drop zone */}
      <div
        onDrop={e => { clearHighlights(); setActive(false); onDragEnd(e, column); }}
        onDragOver={handleDragOver}
        onDragLeave={() => { clearHighlights(); setActive(false); }}
        className={`flex flex-1 flex-col gap-1.5 rounded-2xl p-2 transition-colors min-h-[80px] ${
          active ? "bg-zinc-800/40 ring-1 ring-zinc-700/60" : "bg-transparent"
        }`}
      >
        {filtered.map(c => (
          <CardItem key={c.id} card={c} onDragStart={onDragStart} onClick={onCardClick} />
        ))}
        <DropIndicator beforeId={null} column={column} />

        {/* Add button */}
        <button
          onClick={() => onAddCard(column)}
          className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] text-zinc-600 transition-colors hover:bg-zinc-800/60 hover:text-zinc-400"
        >
          <IconPlus size={12} />
          Add task
        </button>
      </div>
    </div>
  );
}

// ── Delete Zone ────────────────────────────────────────────────────────────
function DeleteZone({ visible, onDrop }: { visible: boolean; onDrop: (id: string) => void }) {
  const [hot, setHot] = useState(false);

  return (
    <div
      className={`fixed bottom-6 right-6 z-30 transition-all duration-300 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}
    >
      <div
        onDragOver={e => { e.preventDefault(); setHot(true); }}
        onDragLeave={() => setHot(false)}
        onDrop={e => {
          e.preventDefault();
          const id = e.dataTransfer.getData("cardId");
          if (id) onDrop(id);
          setHot(false);
        }}
        className={`flex h-14 w-14 items-center justify-center rounded-2xl border transition-all duration-200 ${
          hot
            ? "border-rose-500/60 bg-rose-950/80 text-rose-400 scale-110"
            : "border-zinc-700/60 bg-zinc-900/80 text-zinc-500"
        } backdrop-blur-sm shadow-xl`}
      >
        <IconDelete size={hot ? 22 : 18} />
      </div>
      <p className={`mt-1.5 text-center text-[10px] transition-colors ${hot ? "text-rose-500" : "text-zinc-600"}`}>
        Drop to delete
      </p>
    </div>
  );
}

// ── Stats ──────────────────────────────────────────────────────────────────
function Stats({ cards }: { cards: Card[] }) {
  const total   = cards.length;
  const done    = cards.filter(c => c.status === "done").length;
  const active  = cards.filter(c => c.status === "doing").length;
  const hi      = cards.filter(c => c.priority === "high" && c.status !== "done").length;
  const od      = cards.filter(c => overdue(c.due_date) && c.status !== "done").length;
  const pct     = total > 0 ? Math.round((done / total) * 100) : 0;

  const items = [
    { label: "Total",       value: total,  color: "text-zinc-200" },
    { label: "Done",        value: done,   color: "text-emerald-400" },
    { label: "In Progress", value: active, color: "text-blue-400" },
    { label: "High",        value: hi,     color: "text-rose-400" },
    { label: "Overdue",     value: od,     color: od > 0 ? "text-amber-400" : "text-zinc-600" },
  ];

  return (
    <div className="flex items-center gap-0 border-b border-zinc-900 px-8">
      {items.map((s, i) => (
        <React.Fragment key={s.label}>
          {i > 0 && <div className="mx-5 h-6 w-px bg-zinc-800" />}
          <div className="flex items-baseline gap-2 py-3.5">
            <span className={`text-2xl font-semibold tabular-nums ${s.color}`}>{s.value}</span>
            <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-600">{s.label}</span>
          </div>
        </React.Fragment>
      ))}
      <div className="ml-auto flex items-center gap-3">
        <span className="text-[11px] text-zinc-600">{pct}% complete</span>
        <div className="h-1 w-28 overflow-hidden rounded-full bg-zinc-800">
          <div className="h-full rounded-full bg-emerald-500 transition-all duration-700" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}

// ── Board ──────────────────────────────────────────────────────────────────
export default function KanbanBoard() {
  const [cards, setCards]   = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState<string | null>(null);
  const [modal, setModal]   = useState<{ mode: ModalMode; card: Card | null; defaultColumn?: ColumnType } | null>(null);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<Card | null>(null);

  const load = () => {
    setLoading(true);
    fetchCards().then(setCards).catch(e => setError(e.message)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDragStart = (e: DragEvent<HTMLDivElement>, card: Card) => {
    e.dataTransfer.setData("cardId", card.id);
    dragRef.current = card;
    setDragging(true);
  };

  // Listen for dragend globally to reset dragging state
  useEffect(() => {
    const up = () => setDragging(false);
    window.addEventListener("dragend", up);
    return () => window.removeEventListener("dragend", up);
  }, []);

  const handleDragEnd = async (e: DragEvent<HTMLDivElement>, col: ColumnType) => {
    setDragging(false);
    const cardId = e.dataTransfer.getData("cardId");
    if (!cardId) return;

    const indicators = Array.from(document.querySelectorAll<HTMLElement>(`[data-column="${col}"]`));
    indicators.forEach(i => (i.style.opacity = "0"));

    const near = indicators.reduce(
      (cl, ch) => {
        const box = ch.getBoundingClientRect();
        const off = e.clientY - (box.top + 50);
        return off < 0 && off > cl.offset ? { offset: off, element: ch } : cl;
      },
      { offset: Number.NEGATIVE_INFINITY, element: indicators[indicators.length - 1] }
    );

    const before = near.element?.dataset.before || "-1";
    if (before === cardId) return;

    setCards(prev => {
      let copy = [...prev];
      let card = copy.find(c => c.id === cardId);
      if (!card) return prev;
      card = { ...card, status: col };
      copy = copy.filter(c => c.id !== cardId);
      if (before === "-1") copy.push(card);
      else { const idx = copy.findIndex(c => c.id === before); copy.splice(idx === -1 ? copy.length : idx, 0, card); }
      return copy;
    });

    try { await updateCard(cardId, { status: col }); }
    catch { load(); }
  };

  const handleBurnDrop = async (id: string) => {
    setDragging(false);
    setCards(prev => prev.filter(c => c.id !== id));
    try { await deleteCard(id); } catch { load(); }
  };

  const onSave = (c: Card) =>
    setCards(prev => {
      const idx = prev.findIndex(x => x.id === c.id);
      if (idx === -1) return [...prev, c];
      const copy = [...prev]; copy[idx] = c; return copy;
    });

  const onDelete = (id: string) => setCards(prev => prev.filter(c => c.id !== id));

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-[#0c0c0d]">
      <div className="flex flex-col items-center gap-4">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-800 border-t-zinc-400" />
        <p className="text-xs tracking-widest text-zinc-600 uppercase">Loading</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="flex h-screen items-center justify-center bg-[#0c0c0d]">
      <div className="max-w-sm space-y-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-8 text-center">
        <p className="text-sm font-semibold text-zinc-300">Connection failed</p>
        <p className="text-xs text-zinc-600 font-mono break-all">{error}</p>
        <button onClick={load} className="mt-2 rounded-lg bg-zinc-800 px-4 py-2 text-xs text-zinc-300 hover:bg-zinc-700 transition-colors">
          Retry
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen flex-col bg-[#0c0c0d] text-zinc-100">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-5">
        <div>
          <h1 className="text-[15px] font-semibold text-zinc-200 tracking-tight">Tasks</h1>
          <p className="text-[11px] text-zinc-600 mt-0.5">June 2026</p>
        </div>
        <button
          onClick={() => setModal({ mode: "add", card: null })}
          className="flex items-center gap-2 rounded-xl bg-zinc-800 px-4 py-2 text-[12px] font-medium text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-zinc-100"
        >
          <IconPlus size={13} />
          New task
        </button>
      </div>

      <Stats cards={cards} />

      {/* Board */}
      <div className="flex flex-1 gap-3 overflow-x-auto px-8 py-6 items-start">
        {(["backlog", "todo", "doing", "done"] as ColumnType[]).map(col => (
          <Column
            key={col}
            column={col}
            cards={cards}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onCardClick={card => setModal({ mode: "view", card })}
            onAddCard={c => setModal({ mode: "add", card: null, defaultColumn: c })}
          />
        ))}
      </div>

      {/* Delete zone — floats bottom-right when dragging */}
      <DeleteZone visible={dragging} onDrop={handleBurnDrop} />

      {/* Modal */}
      {modal && (
        <CardModal
          card={modal.card}
          mode={modal.mode}
          defaultColumn={modal.defaultColumn}
          onClose={() => setModal(null)}
          onSave={onSave}
          onDelete={onDelete}
        />
      )}
    </div>
  );
}
