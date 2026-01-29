import { NavLink, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { FiHome, FiTrendingUp, FiTrendingDown, FiGrid, FiSettings, FiLogOut, FiSun, FiMoon, FiMenu, FiX, FiFileText, FiPlus, FiEdit2, FiTrash2, FiRepeat } from 'react-icons/fi';
import { useState, useEffect, useCallback } from 'react';
import notesService from '../services/notesService';
import type { Note } from '../types/note.d';
import { Modal } from './Modal';
import { ConfirmModal } from './ConfirmModal';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentNote, setCurrentNote] = useState<Partial<Note>>({ title: '', content: '' });
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null);

  const fetchNotes = useCallback(async () => {
    try {
      if (user) {
        const data = await notesService.getNotes();
        setNotes(data);
      }
    } catch (error) {
      console.error('Error fetching notes:', error);
    }
  }, [user]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (currentNote._id) {
        await notesService.updateNote(currentNote._id, {
          title: currentNote.title,
          content: currentNote.content,
        });
      } else {
        await notesService.createNote({
          title: currentNote.title || '',
          content: currentNote.content || '',
        });
      }
      setIsNoteModalOpen(false);
      setCurrentNote({ title: '', content: '' });
      fetchNotes();
    } catch (error) {
      console.error('Error saving note:', error);
    }
  };

  const handleEditNote = (note: Note) => {
    setCurrentNote(note);
    setIsNoteModalOpen(true);
  };

  const handleDeleteNote = async () => {
    if (noteToDelete) {
      try {
        await notesService.deleteNote(noteToDelete);
        setIsDeleteModalOpen(false);
        setNoteToDelete(null);
        fetchNotes();
      } catch (error) {
        console.error('Error deleting note:', error);
      }
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const navLinks = [
    { to: '/', icon: FiHome, label: 'Dashboard' },
    { to: '/income', icon: FiTrendingUp, label: 'Income' },
    { to: '/expenses', icon: FiTrendingDown, label: 'Expenses' },
    { to: '/lending', icon: FiRepeat, label: 'Lending' },
    { to: '/categories', icon: FiGrid, label: 'Categories' },
    { to: '/settings', icon: FiSettings, label: 'Settings' },
  ];

  return (
    <>
      {/* Desktop Sidebar - Removed 'fixed' to work with Flex layout in ProtectedLayout */}
      <aside className="hidden lg:flex flex-col w-72 h-screen bg-[var(--bg-primary)] border-r border-[var(--border-color)] flex-shrink-0 z-30">
        {/* Logo */}
        <div className="p-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-violet-500 flex items-center justify-center text-xl shadow-lg shadow-indigo-500/20">
              💰
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">Money Trackr</h1>
              <p className="text-xs font-medium text-[var(--text-muted)]">Finance Manager</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-2 overflow-y-auto custom-scrollbar">
          <div className="space-y-1.5 mb-8">
            <p className="px-5 text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)] mb-2">Menu</p>
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-5 py-3.5 rounded-2xl transition-all duration-300 group ${
                    isActive
                      ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/20 active:scale-95'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]'
                  }`
                }
              >
                <link.icon className="w-5 h-5 flex-shrink-0" />
                <span className="font-semibold text-sm">{link.label}</span>
              </NavLink>
            ))}
          </div>

          <div className="px-2">
            <div className="flex items-center justify-between px-3 mb-4">
              <p className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)]">My Notes</p>
              <button
                onClick={() => {
                  setCurrentNote({ title: '', content: '' });
                  setIsNoteModalOpen(true);
                }}
                className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-500 hover:bg-indigo-500 hover:text-white transition-all duration-300"
                title="Add Note"
              >
                <FiPlus className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {notes.length === 0 ? (
                <div className="px-3 py-4 text-center rounded-2xl border border-dashed border-[var(--border-color)]">
                  <p className="text-[10px] font-medium text-[var(--text-muted)]">No notes yet</p>
                </div>
              ) : (
                notes.map((note) => (
                  <div
                    key={note._id}
                    className="group p-3 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] hover:border-indigo-500/30 transition-all duration-300"
                  >
                    <div className="flex items-start justify-between mb-1">
                      <h4 className="font-bold text-xs text-[var(--text-primary)] truncate flex-1">{note.title}</h4>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEditNote(note)}
                          className="p-1 text-[var(--text-muted)] hover:text-indigo-500 transition-colors"
                        >
                          <FiEdit2 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => {
                            setNoteToDelete(note._id);
                            setIsDeleteModalOpen(true);
                          }}
                          className="p-1 text-[var(--text-muted)] hover:text-rose-500 transition-colors"
                        >
                          <FiTrash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <p className="text-[10px] text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                      {note.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </nav>

        {/* User section */}
        <div className="p-4 mt-auto">
          <div className="p-4 rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border-color)] group hover:shadow-card transition-all duration-300">
            <div className="flex items-center gap-3 mb-5">
              <div className="relative">
                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName}
                    className="w-11 h-11 rounded-2xl object-cover ring-2 ring-white dark:ring-surface-800 shadow-sm"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-surface-200 to-surface-300 dark:from-surface-700 dark:to-surface-800 flex items-center justify-center text-[var(--text-primary)] font-bold shadow-sm">
                    {user?.displayName?.charAt(0) || 'U'}
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-[var(--bg-secondary)] rounded-full"></div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold truncate text-[var(--text-primary)] text-sm">{user?.displayName}</p>
                <p className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)] truncate">Free Account</p>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={toggleTheme}
                className="flex-1 flex items-center justify-center h-10 rounded-xl bg-[var(--bg-primary)] text-[var(--text-primary)] border border-[var(--border-color)] hover:border-indigo-500/50 hover:text-indigo-500 transition-all duration-300"
                title="Toggle Theme"
              >
                {theme === 'light' ? <FiMoon className="w-4 h-4" /> : <FiSun className="w-4 h-4" />}
              </button>
              <button
                onClick={handleSignOut}
                className="flex-1 flex items-center justify-center h-10 rounded-xl bg-[var(--bg-primary)] text-rose-500 border border-[var(--border-color)] hover:border-rose-500/50 hover:bg-rose-50 transition-all duration-300"
                title="Sign Out"
              >
                <FiLogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header - Fixed position */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-[var(--bg-primary)]/80 backdrop-blur-lg border-b border-[var(--border-color)]">
        <div className="flex items-center justify-between px-3 py-3 sm:px-4 sm:py-4">
          <div className="flex items-center gap-2 sm:gap-2.5">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-base sm:text-lg shadow-md">
              💰
            </div>
            <h1 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">Money Trackr</h1>
          </div>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 sm:p-2.5 rounded-xl bg-[var(--bg-secondary)] text-[var(--text-primary)] transition-transform active:scale-90"
          >
            {mobileMenuOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 pt-14 sm:pt-16">
          <div className="absolute inset-0 bg-surface-900/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setMobileMenuOpen(false)} />
          <nav className="relative bg-[var(--bg-primary)] h-full w-[260px] sm:w-[280px] p-3 sm:p-4 flex flex-col shadow-2xl animate-in slide-in-from-left duration-300">
            <div className="space-y-1 sm:space-y-1.5 mb-6">
              <p className="px-4 text-[9px] sm:text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)] mb-2">Menu</p>
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 sm:px-5 sm:py-3.5 rounded-2xl transition-all duration-200 ${
                      isActive
                        ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'
                    }`
                  }
                >
                  <link.icon className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                  <span className="font-semibold text-sm">{link.label}</span>
                </NavLink>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto px-1 sm:px-2 mb-4 custom-scrollbar">
              <div className="flex items-center justify-between px-3 mb-4 sticky top-0 bg-[var(--bg-primary)] py-1 z-10">
                <p className="text-[9px] sm:text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)]">My Notes</p>
                <button
                  onClick={() => {
                    setCurrentNote({ title: '', content: '' });
                    setIsNoteModalOpen(true);
                  }}
                  className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-500"
                >
                  <FiPlus className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2 pb-4">
                {notes.length === 0 ? (
                  <div className="px-3 py-4 text-center rounded-2xl border border-dashed border-[var(--border-color)]">
                    <p className="text-[9px] sm:text-[10px] font-medium text-[var(--text-muted)]">No notes yet</p>
                  </div>
                ) : (
                  notes.map((note) => (
                    <div
                      key={note._id}
                      className="p-2.5 sm:p-3 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)]"
                    >
                      <div className="flex items-start justify-between mb-1">
                        <h4 className="font-bold text-[11px] sm:text-xs text-[var(--text-primary)] truncate flex-1">{note.title}</h4>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEditNote(note)}
                            className="p-1 text-[var(--text-muted)] hover:text-indigo-500"
                          >
                            <FiEdit2 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => {
                              setNoteToDelete(note._id);
                              setIsDeleteModalOpen(true);
                            }}
                            className="p-1 text-[var(--text-muted)] hover:text-rose-500"
                          >
                            <FiTrash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <p className="text-[9px] sm:text-[10px] text-[var(--text-secondary)] line-clamp-2">
                        {note.content}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
            
            <div className="pt-4 border-t border-[var(--border-color)] mt-4">
              <div className="flex items-center gap-2.5 sm:gap-3 mb-4 px-2">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName} className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl ring-2 ring-[var(--border-color)]" />
                ) : (
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-500 flex items-center justify-center font-bold text-sm">
                    {user?.displayName?.charAt(0) || 'U'}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-bold truncate text-xs sm:text-sm">{user?.displayName}</p>
                  <p className="text-[9px] sm:text-[10px] uppercase font-bold text-[var(--text-muted)] truncate">{user?.email}</p>
                </div>
              </div>
              
              <div className="flex gap-2">
                <button 
                  onClick={toggleTheme} 
                  className="flex-1 flex items-center justify-center h-10 sm:h-12 rounded-xl bg-[var(--bg-secondary)] text-[var(--text-primary)]"
                >
                  {theme === 'light' ? <FiMoon className="w-4 h-4 sm:w-5 sm:h-5" /> : <FiSun className="w-4 h-4 sm:w-5 sm:h-5" />}
                </button>
                <button 
                  onClick={handleSignOut} 
                  className="flex-1 flex items-center justify-center h-10 sm:h-12 rounded-xl bg-rose-500 text-white shadow-lg shadow-rose-500/20"
                >
                  <FiLogOut className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
            </div>
          </nav>
        </div>
      )}
      {/* Modals */}
      <Modal
        isOpen={isNoteModalOpen}
        onClose={() => setIsNoteModalOpen(false)}
        title={currentNote._id ? 'Edit Note' : 'Add Note'}
        subtitle="Quick Thoughts"
      >
        <form onSubmit={handleSaveNote} className="space-y-5">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] ml-1">Title</label>
            <input
              type="text"
              required
              value={currentNote.title}
              onChange={(e) => setCurrentNote({ ...currentNote, title: e.target.value })}
              className="w-full px-5 py-4 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-semibold"
              placeholder="Enter note title..."
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] ml-1">Content</label>
            <textarea
              required
              rows={4}
              value={currentNote.content}
              onChange={(e) => setCurrentNote({ ...currentNote, content: e.target.value })}
              className="w-full px-5 py-4 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all leading-relaxed"
              placeholder="What's on your mind?"
            />
          </div>
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => setIsNoteModalOpen(false)}
              className="flex-1 px-6 py-4 rounded-2xl bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold hover:bg-[var(--bg-tertiary)] transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-4 rounded-2xl bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              {currentNote._id ? 'Update' : 'Save'} Note
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteNote}
        title="Delete Note"
        message="Are you sure you want to delete this note? This action cannot be undone."
        confirmLabel="Delete Note"
        variant="danger"
      />
    </>
  );
}
