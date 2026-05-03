import React, { memo } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import type { Note } from '../types/note.d';

interface NotesSidebarProps {
  notes: Note[];
  onAddClick: () => void;
  onEditClick: (note: Note) => void;
  onDeleteClick: (id: string) => void;
  isMobile?: boolean;
}

const NotesSidebar = memo(({ notes, onAddClick, onEditClick, onDeleteClick, isMobile }: NotesSidebarProps) => {
  const containerClasses = isMobile 
    ? "flex-1 overflow-y-auto px-1 sm:px-2 mb-4 custom-scrollbar"
    : "px-2";
    
  const headerClasses = isMobile
    ? "flex items-center justify-between px-3 mb-4 sticky top-0 bg-[var(--bg-primary)] py-1 z-10"
    : "flex items-center justify-between px-3 mb-4";

  const emptyClasses = isMobile
    ? "px-3 py-4 text-center rounded-2xl border border-dashed border-[var(--border-color)]"
    : "px-3 py-4 text-center rounded-2xl border border-dashed border-[var(--border-color)]";

  const itemClasses = isMobile
    ? "p-2.5 sm:p-3 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)]"
    : "group p-3 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] hover:border-indigo-500/30 transition-all duration-300";

  return (
    <div className={containerClasses}>
      <div className={headerClasses}>
        <p className={`text-[${isMobile ? '9px' : '10px'}] uppercase tracking-wider font-bold text-[var(--text-muted)]`}>My Notes</p>
        <button
          onClick={onAddClick}
          className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-500 hover:bg-indigo-500 hover:text-white transition-all duration-300"
          title="Add Note"
        >
          <FiPlus className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-2 pb-4">
        {notes.length === 0 ? (
          <div className={emptyClasses}>
            <p className={`text-[${isMobile ? '9px' : '10px'}] font-medium text-[var(--text-muted)]`}>No notes yet</p>
          </div>
        ) : (
          notes.map((note) => (
            <div key={note._id} className={itemClasses}>
              <div className="flex items-start justify-between mb-1">
                <h4 className={`font-bold text-[${isMobile ? '11px' : 'xs'}] text-[var(--text-primary)] truncate flex-1`}>{note.title}</h4>
                <div className={`flex items-center gap-${isMobile ? '2' : '1'} ${isMobile ? '' : 'opacity-0 group-hover:opacity-100 transition-opacity'}`}>
                  <button
                    onClick={() => onEditClick(note)}
                    className="p-1 text-[var(--text-muted)] hover:text-indigo-500 transition-colors"
                  >
                    <FiEdit2 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => onDeleteClick(note._id)}
                    className="p-1 text-[var(--text-muted)] hover:text-rose-500 transition-colors"
                  >
                    <FiTrash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <p className={`text-[${isMobile ? '9px' : '10px'}] text-[var(--text-secondary)] line-clamp-2 ${isMobile ? '' : 'leading-relaxed'}`}>
                {note.content}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
});

NotesSidebar.displayName = 'NotesSidebar';

export default NotesSidebar;
