import api from './api';

export interface Note {
  _id: string;
  userId: string;
  title: string;
  content: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNoteDto {
  title: string;
  content: string;
  color?: string;
}

export interface UpdateNoteDto {
  title?: string;
  content?: string;
  color?: string;
}

const notesService = {
  getNotes: async () => {
    const response = await api.get<{ notes: Note[] }>('/notes');
    return response.data.notes;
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
