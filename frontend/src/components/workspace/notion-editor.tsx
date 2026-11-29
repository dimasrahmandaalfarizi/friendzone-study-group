"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { NoteBlock, TaskNote } from "@/types";
import {
  CheckSquare,
  Square,
  Heading,
  AlignLeft,
  Code,
  Save,
  Check,
  ArrowUp,
  ArrowDown,
  Trash2,
} from "lucide-react";
import { APIClient } from "@/lib/api-client";

interface NotionEditorProps {
  initialNote: TaskNote;
}

const DEFAULT_BLOCKS: NoteBlock[] = [
  { id: "1", type: "heading", content: "Target Belajar Pekan Ini" },
  {
    id: "2",
    type: "checklist",
    content: "Pahami Konsep Dasar Bab 1 - 3",
    checked: true,
  },
  {
    id: "3",
    type: "checklist",
    content: "Latihan 5 Kasus Struktur Data",
    checked: false,
  },
  {
    id: "4",
    type: "paragraph",
    content: "Diskusi via Google Meet hari Sabtu jam 19.30 WIB.",
  },
];

export function NotionEditor({ initialNote }: NotionEditorProps) {
  const [title, setTitle] = useState(
    initialNote.title || "Catatan Belajar Bersama"
  );
  const [blocks, setBlocks] = useState<NoteBlock[]>(
    Array.isArray(initialNote.content) && initialNote.content.length > 0
      ? initialNote.content
      : DEFAULT_BLOCKS
  );

  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [pendingFocusId, setPendingFocusId] = useState<string | null>(null);

  const blockRefs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | null>>({});
  const isFirstRender = useRef(true);

  useEffect(() => {
    setTitle(initialNote.title || "Catatan Belajar Bersama");
    if (Array.isArray(initialNote.content) && initialNote.content.length > 0) {
      setBlocks(initialNote.content);
    }
    setHasUnsavedChanges(false);
    isFirstRender.current = true;
  }, [initialNote]);

  // Focus newly inserted or navigated block
  useEffect(() => {
    if (!pendingFocusId) return;
    const el = blockRefs.current[pendingFocusId];
    if (el) {
      el.focus();
      const len = el.value.length;
      el.setSelectionRange?.(len, len);
      setPendingFocusId(null);
    }
  }, [pendingFocusId, blocks]);

  const saveNote = useCallback(async () => {
    setIsSaving(true);
    try {
      if (!APIClient.getToken()) {
        await APIClient.loginDemoAccount();
      }
      await APIClient.put(`/workspace/notes/${initialNote.id}`, {
        title,
        content: blocks,
      });
      setHasUnsavedChanges(false);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2000);
    } catch (e) {
      console.error("Failed to save task notes", e);
    } finally {
      setIsSaving(false);
    }
  }, [initialNote.id, title, blocks]);

  // Debounced auto-save after 1.5s of inactivity
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setHasUnsavedChanges(true);
    const timer = setTimeout(() => {
      saveNote();
    }, 1500);
    return () => clearTimeout(timer);
  }, [title, blocks, saveNote]);

  // Ctrl+S / Cmd+S shortcut
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveNote();
      }
    };
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [saveNote]);

  const updateBlockContent = (id: string, text: string) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, content: text } : b))
    );
  };

  const toggleChecklist = (id: string) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, checked: !b.checked } : b))
    );
  };

  const addBlock = (type: NoteBlock["type"], afterId?: string) => {
    const newId = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newBlock: NoteBlock = {
      id: newId,
      type,
      content: "",
      checked: false,
    };
    setBlocks((prev) => {
      if (!afterId) return [...prev, newBlock];
      const idx = prev.findIndex((b) => b.id === afterId);
      if (idx === -1) return [...prev, newBlock];
      const next = [...prev];
      next.splice(idx + 1, 0, newBlock);
      return next;
    });
    setPendingFocusId(newId);
  };

  const removeBlock = (id: string) => {
    if (blocks.length <= 1) return;
    const idx = blocks.findIndex((b) => b.id === id);
    const prevBlock = idx > 0 ? blocks[idx - 1] : blocks[1];
    setBlocks((prev) => prev.filter((b) => b.id !== id));
    if (prevBlock) setPendingFocusId(prevBlock.id);
  };

  const moveBlock = (id: string, direction: "up" | "down") => {
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === "up" ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      return next;
    });
  };

  const handleBlockKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
    block: NoteBlock
  ) => {
    if (e.key === "Enter" && !e.shiftKey) {
      if (block.type === "code") {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          addBlock("paragraph", block.id);
        }
        return;
      }
      e.preventDefault();
      // Empty checklist item + Enter -> convert to paragraph (Notion behavior)
      if (block.type === "checklist" && block.content.trim() === "") {
        setBlocks((prev) =>
          prev.map((b) =>
            b.id === block.id ? { ...b, type: "paragraph", checked: false } : b
          )
        );
        return;
      }
      addBlock(block.type === "checklist" ? "checklist" : "paragraph", block.id);
    } else if (
      e.key === "Backspace" &&
      block.content === "" &&
      blocks.length > 1
    ) {
      e.preventDefault();
      removeBlock(block.id);
    }
  };

  const checklistBlocks = blocks.filter((b) => b.type === "checklist");
  const completedCount = checklistBlocks.filter((b) => b.checked).length;

  return (
    <div className="rounded-3xl border-[2.5px] border-[#111111] bg-white p-6 md:p-7 shadow-brutal">
      {/* Editor Header Toolbar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#111111] pb-4">
        <div className="flex flex-wrap items-center gap-1 bg-[#FAF6EC] p-1.5 rounded-2xl border-2 border-[#111111]">
          <button
            type="button"
            onClick={() => addBlock("paragraph")}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black text-[#111111] hover:bg-white border border-transparent hover:border-[#111111] transition"
            title="Tambah paragraf teks"
          >
            <AlignLeft className="h-3.5 w-3.5 text-[#FF5D00]" />
            Teks
          </button>
          <button
            type="button"
            onClick={() => addBlock("heading")}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black text-[#111111] hover:bg-white border border-transparent hover:border-[#111111] transition"
            title="Tambah sub-judul"
          >
            <Heading className="h-3.5 w-3.5 text-[#111111]" />
            Judul
          </button>
          <button
            type="button"
            onClick={() => addBlock("checklist")}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black text-[#111111] hover:bg-white border border-transparent hover:border-[#111111] transition"
            title="Tambah daftar tugas (To-Do)"
          >
            <CheckSquare className="h-3.5 w-3.5 text-[#FF5D00]" />
            To-Do
          </button>
          <button
            type="button"
            onClick={() => addBlock("code")}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black text-[#111111] hover:bg-white border border-transparent hover:border-[#111111] transition"
            title="Tambah blok kode"
          >
            <Code className="h-3.5 w-3.5 text-[#111111]" />
            Koding
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden sm:inline-block font-mono text-[10px] font-bold text-[#666666]">
            {isSaving
              ? "Menyimpan..."
              : hasUnsavedChanges
              ? "Belum tersimpan"
              : savedSuccess
              ? "Tersimpan"
              : "Auto-save aktif"}
          </span>

          <button
            type="button"
            onClick={saveNote}
            disabled={isSaving}
            className={`btn-brutal inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black text-white disabled:opacity-50 ${
              savedSuccess
                ? "bg-[#15803D] hover:bg-[#166534]"
                : "bg-[#FF5D00] hover:bg-[#E55300]"
            }`}
          >
            {savedSuccess ? (
              <>
                <Check className="h-4 w-4 stroke-[3]" />
                Tersimpan!
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                {isSaving ? "Menyimpan..." : "Simpan Catatan"}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Note Title & Checklist Progress */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Judul Catatan Belajar..."
          className="flex-1 min-w-[200px] bg-transparent text-2xl font-black tracking-tight text-[#111111] outline-none placeholder:text-[#999999]"
        />
        {checklistBlocks.length > 0 && (
          <span className="shrink-0 rounded-xl border-2 border-[#111111] bg-[#FFF0E5] px-2.5 py-1 font-mono text-[11px] font-black text-[#FF5D00]">
            {completedCount}/{checklistBlocks.length} To-Do Selesai
          </span>
        )}
      </div>

      {/* Blocks List */}
      <div className="mt-5 space-y-2.5">
        {blocks.map((block, index) => (
          <div
            key={block.id}
            className="group relative flex items-start gap-2.5 rounded-xl px-2 py-1 -mx-2 hover:bg-[#FAF6EC]/70 transition"
          >
            {block.type === "checklist" && (
              <button
                type="button"
                onClick={() => toggleChecklist(block.id)}
                className="mt-0.5 shrink-0 transition hover:scale-110"
                title={block.checked ? "Tandai belum selesai" : "Tandai selesai"}
              >
                {block.checked ? (
                  <CheckSquare className="h-5 w-5 fill-[#FF5D00] text-white" />
                ) : (
                  <Square className="h-5 w-5 text-[#111111]" />
                )}
              </button>
            )}

            {block.type === "heading" ? (
              <input
                ref={(el) => {
                  blockRefs.current[block.id] = el;
                }}
                type="text"
                value={block.content}
                onChange={(e) => updateBlockContent(block.id, e.target.value)}
                onKeyDown={(e) => handleBlockKeyDown(e, block)}
                placeholder="Sub-Judul... (Enter untuk baris baru)"
                className="w-full bg-transparent text-lg font-black text-[#111111] outline-none placeholder:text-[#999999]"
              />
            ) : block.type === "code" ? (
              <textarea
                ref={(el) => {
                  blockRefs.current[block.id] = el;
                }}
                value={block.content}
                onChange={(e) => updateBlockContent(block.id, e.target.value)}
                onKeyDown={(e) => handleBlockKeyDown(e, block)}
                placeholder="// Tulis snippet kode di sini... (Ctrl+Enter untuk blok baru)"
                rows={Math.max(2, block.content.split("\n").length)}
                className="w-full rounded-2xl bg-[#111111] p-3.5 font-mono text-xs text-[#FFF0E5] outline-none border-2 border-[#111111] shadow-brutal-xs resize-y"
              />
            ) : block.type === "checklist" ? (
              <input
                ref={(el) => {
                  blockRefs.current[block.id] = el;
                }}
                type="text"
                value={block.content}
                onChange={(e) => updateBlockContent(block.id, e.target.value)}
                onKeyDown={(e) => handleBlockKeyDown(e, block)}
                placeholder="Tulis tugas To-Do... (Enter untuk tambah)"
                className={`w-full bg-transparent text-sm font-medium text-[#111111] outline-none placeholder:text-[#999999] ${
                  block.checked ? "line-through text-[#888888] font-normal" : ""
                }`}
              />
            ) : (
              <textarea
                ref={(el) => {
                  blockRefs.current[block.id] = el;
                }}
                value={block.content}
                onChange={(e) => updateBlockContent(block.id, e.target.value)}
                onKeyDown={(e) => handleBlockKeyDown(e, block)}
                placeholder="Tulis catatan... (Enter untuk baris baru, Shift+Enter untuk paragraf)"
                rows={Math.max(1, Math.ceil((block.content.length || 1) / 68))}
                className="w-full resize-none bg-transparent text-sm font-medium leading-relaxed text-[#111111] outline-none placeholder:text-[#999999]"
              />
            )}

            {/* Quick Reorder & Delete */}
            <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 flex items-center gap-0.5 shrink-0 transition">
              <button
                type="button"
                onClick={() => moveBlock(block.id, "up")}
                disabled={index === 0}
                className="rounded-lg p-1 text-[#666666] hover:bg-white hover:text-[#111111] disabled:opacity-30"
                title="Naikkan"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveBlock(block.id, "down")}
                disabled={index === blocks.length - 1}
                className="rounded-lg p-1 text-[#666666] hover:bg-white hover:text-[#111111] disabled:opacity-30"
                title="Turunkan"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => removeBlock(block.id)}
                disabled={blocks.length <= 1}
                className="rounded-lg p-1 text-[#666666] hover:bg-[#FEE2E2] hover:text-[#DC2626] disabled:opacity-30"
                title="Hapus baris"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Quick-Add Bar & Keyboard Hints */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-[#111111]/20 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => addBlock("paragraph")}
            className="rounded-xl border-2 border-[#111111] bg-[#FAF6EC] hover:bg-[#FFF0E5] px-3 py-1 text-[11px] font-black text-[#111111] transition"
          >
            + Baris Teks
          </button>
          <button
            type="button"
            onClick={() => addBlock("checklist")}
            className="rounded-xl border-2 border-[#111111] bg-[#FAF6EC] hover:bg-[#FFF0E5] px-3 py-1 text-[11px] font-black text-[#111111] transition"
          >
            + To-Do Baru
          </button>
        </div>
        <span className="font-mono text-[10px] font-bold text-[#777777]">
          Enter: baris baru • Backspace kosong: hapus • Ctrl+S: simpan
        </span>
      </div>
    </div>
  );
}
