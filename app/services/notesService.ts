import api from './api';
import type { Note, CreateNoteDto, UpdateNoteDto } from '../types/note.d';

const notesService = {
  getNotes: async (params?: { search?: string; page?: number; limit?: number }) => {
    const response = await api.get<{ notes: Note[]; total: number; page: number; totalPages: number }>('/notes', { params });
    return response.data;
  },

  createNote: async (noteData: CreateNoteDto) => {
    const response = await api.post<{ note: Note }>('/notes', noteData);
    return response.data.note;
  },

  updateNote: async (id: string, noteData: UpdateNoteDto) => {
    const response = await api.put<{ note: Note }>(`/notes/${id}`, noteData);
    return response.data.note;
  },

  deleteNote: async (id: string) => {
    const response = await api.delete(`/notes/${id}`);
    return response.data;
  },
};

export default notesService;
