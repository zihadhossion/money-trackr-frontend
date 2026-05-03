import { useState, useCallback, useEffect, useRef } from 'react';
import notesService from '../services/notesService';
import type { Note, CreateNoteDto, UpdateNoteDto } from '../types/note.d';

export const useNotes = (search?: string, page: number = 1, limit: number = 10) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [totalNotes, setTotalNotes] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const initialFetchDone = useRef(false);

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await notesService.getNotes({ search, page, limit });
      setNotes(data.notes);
      setTotalNotes(data.total);
      setTotalPages(data.totalPages);
    } catch (err) {
      console.error('Error fetching notes:', err);
      setError('Failed to fetch notes');
    } finally {
      setLoading(false);
      initialFetchDone.current = true;
    }
  }, [search, page, limit]);

  const addNote = async (noteData: CreateNoteDto) => {
    try {
      const newNote = await notesService.createNote(noteData);
      // If we're on the first page and not searching, we can prepend the note
      if (page === 1 && !search) {
        setNotes((prev) => [newNote, ...prev].slice(0, limit));
        setTotalNotes((prev) => prev + 1);
      } else {
        // Otherwise, just refetch to get correct order and pagination
        fetchNotes();
      }
      return newNote;
    } catch (err) {
      console.error('Error adding note:', err);
      throw err;
    }
  };

  const updateNote = async (id: string, noteData: UpdateNoteDto) => {
    try {
      const updatedNote = await notesService.updateNote(id, noteData);
      setNotes((prev) => prev.map((n) => (n._id === id ? updatedNote : n)));
      return updatedNote;
    } catch (err) {
      console.error('Error updating note:', err);
      throw err;
    }
  };

  const deleteNote = async (id: string) => {
    try {
      await notesService.deleteNote(id);
      fetchNotes(); // Always refetch after delete to handle pagination correctly
    } catch (err) {
      console.error('Error deleting note:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  return {
    notes,
    totalNotes,
    totalPages,
    loading,
    error,
    fetchNotes,
    addNote,
    updateNote,
    deleteNote,
  };
};
