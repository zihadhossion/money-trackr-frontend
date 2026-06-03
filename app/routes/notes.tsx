import React, { useState, lazy, Suspense, useEffect } from "react";
import {
  FiPlus,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiFileText,
  FiClock,
  FiGrid,
  FiList,
} from "react-icons/fi";
import { useNotes } from "../hooks/useNotes";
import { Modal } from "../components/Modal";
import { Pagination } from "../components/Pagination";
const ConfirmModal = lazy(() =>
  import("../components/ConfirmModal").then((m) => ({
    default: m.ConfirmModal,
  })),
);
import type { Note } from "../types/note.d";

export default function NotesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(12);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const {
    notes,
    loading,
    totalNotes,
    totalPages,
    addNote,
    updateNote,
    deleteNote,
  } = useNotes(debouncedSearch, page, limit);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentNote, setCurrentNote] = useState<Partial<Note>>({
    title: "",
    content: "",
  });
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1); // Reset to first page on search
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    try {
      if (currentNote._id) {
        await updateNote(currentNote._id, {
          title: currentNote.title,
          content: currentNote.content,
        });
      } else {
        await addNote({
          title: currentNote.title || "Untitled Note",
          content: currentNote.content || "",
        });
      }
      setIsModalOpen(false);
      setCurrentNote({ title: "", content: "" });
    } catch (error) {
      console.error("Error saving note:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditClick = (note: Note) => {
    setCurrentNote(note);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setNoteToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (noteToDelete) {
      if (isDeleting) return;
      setIsDeleting(true);
      try {
        await deleteNote(noteToDelete);
        setIsDeleteModalOpen(false);
        setNoteToDelete(null);
      } catch (error) {
        console.error("Error deleting note:", error);
      } finally {
        setIsDeleting(false);
      }
    }
  };

  return (
    <div className="space-y-8 flex flex-col min-h-full">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[var(--bg-primary)] p-6 rounded-[2rem] border border-[var(--border-color)] shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 shadow-inner">
            <FiFileText className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">
              My Notes
            </h1>
            <p className="text-sm text-[var(--text-muted)] font-medium">
              Capture your thoughts and ideas
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative group md:min-w-[300px]">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] group-focus-within:text-indigo-500 transition-colors w-4 h-4" />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm font-medium"
            />
          </div>

          <div className="flex items-center bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-xl transition-all ${viewMode === "grid" ? "bg-indigo-500 text-white shadow-md" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"}`}
              title="Grid View"
            >
              <FiGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-xl transition-all ${viewMode === "list" ? "bg-indigo-500 text-white shadow-md" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"}`}
              title="List View"
            >
              <FiList className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => {
              setCurrentNote({ title: "", content: "" });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <FiPlus className="w-5 h-5" />
            <span>New Note</span>
          </button>
        </div>
      </div>

      {/* Content Section */}
      <div className="flex-1">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-[var(--text-muted)] font-medium">
              Loading your notes...
            </p>
          </div>
        ) : notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 px-6 bg-[var(--bg-primary)] rounded-[2.5rem] border border-[var(--border-color)] border-dashed">
            <div className="w-20 h-20 rounded-3xl bg-[var(--bg-secondary)] flex items-center justify-center text-[var(--text-muted)] mb-6">
              <FiFileText className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">
              {debouncedSearch ? "No matching notes found" : "No notes yet"}
            </h3>
            <p className="text-[var(--text-muted)] text-center max-w-md mb-8 leading-relaxed">
              {debouncedSearch
                ? `We couldn't find any notes matching "${debouncedSearch}". Try a different search term.`
                : "Start by creating your first note. It could be a reminder, a thought, or a quick list."}
            </p>
            {!debouncedSearch && (
              <button
                onClick={() => {
                  setCurrentNote({ title: "", content: "" });
                  setIsModalOpen(true);
                }}
                className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-500/20 hover:scale-105 active:scale-95 transition-all"
              >
                <FiPlus className="w-5 h-5" />
                <span>Create First Note</span>
              </button>
            )}
          </div>
        ) : (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6"
                : "flex flex-col gap-4"
            }
          >
            {notes.map((note) => (
              <div
                key={note._id}
                className={`group relative bg-[var(--bg-primary)] border border-[var(--border-color)] hover:border-indigo-500/50 rounded-[2rem] transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/5 ${viewMode === "list" ? "flex items-center p-4" : "p-6 flex flex-col min-h-[220px]"}`}
              >
                <div
                  className={viewMode === "list" ? "flex-1 min-w-0" : "flex-1"}
                >
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="font-bold text-[var(--text-primary)] group-hover:text-indigo-500 transition-colors truncate pr-8">
                      {note.title}
                    </h3>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity absolute top-4 right-4 sm:static">
                      <button
                        onClick={() => handleEditClick(note)}
                        className="p-2 rounded-xl bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:text-indigo-500 hover:bg-indigo-500/10 transition-all"
                      >
                        <FiEdit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(note._id)}
                        className="p-2 rounded-xl bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:text-rose-500 hover:bg-rose-500/10 transition-all"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p
                    className={`text-sm text-[var(--text-secondary)] leading-relaxed mb-6 ${viewMode === "grid" ? "line-clamp-4" : "line-clamp-1"}`}
                  >
                    {note.content}
                  </p>
                </div>

                <div
                  className={`flex items-center gap-2 mt-auto pt-4 border-t border-[var(--border-color)]/50 ${viewMode === "list" ? "hidden" : ""}`}
                >
                  <FiClock className="w-3 h-3 text-[var(--text-muted)]" />
                  <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                    {new Date(note.updatedAt || Date.now()).toLocaleDateString(
                      "en-US",
                      {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      },
                    )}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="mt-auto pt-4">
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          totalCount={totalNotes}
          itemsPerPage={limit}
          onPageChange={setPage}
        />
      </div>

      {/* Note Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={currentNote._id ? "Edit Note" : "New Note"}
        subtitle="Organize your thoughts"
        disableClose={isSaving}
      >
        <form onSubmit={handleSaveNote} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] ml-1">
              Title
            </label>
            <input
              type="text"
              required
              value={currentNote.title}
              onChange={(e) =>
                setCurrentNote({ ...currentNote, title: e.target.value })
              }
              disabled={isSaving}
              className="w-full px-6 py-4 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-bold text-lg disabled:opacity-60 disabled:cursor-not-allowed"
              placeholder="Give your note a title..."
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] ml-1">
              Content
            </label>
            <textarea
              required
              rows={8}
              value={currentNote.content}
              onChange={(e) =>
                setCurrentNote({ ...currentNote, content: e.target.value })
              }
              disabled={isSaving}
              className="w-full px-6 py-4 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all leading-relaxed disabled:opacity-60 disabled:cursor-not-allowed"
              placeholder="Start writing..."
            />
          </div>
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              disabled={isSaving}
              className="flex-1 px-8 py-4 rounded-2xl bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold hover:bg-[var(--bg-tertiary)] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 px-8 py-4 rounded-2xl bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSaving
                ? "Saving..."
                : currentNote._id
                  ? "Update Note"
                  : "Save Note"}
            </button>
          </div>
        </form>
      </Modal>

      <Suspense fallback={null}>
        <ConfirmModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          title="Delete Note"
          message="Are you sure you want to permanently delete this note? This action cannot be undone."
          confirmLabel="Delete Permanently"
          variant="danger"
          isSubmitting={isDeleting}
        />
      </Suspense>
    </div>
  );
}
