import { useState, useEffect, useCallback } from "react";
import { notesRepository } from "../db/repositories/notes-repository";
import type { Note, NoteCreateInput, NoteUpdateInput } from "@/types/note";

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const loadNotes = useCallback(async () => {
    try {
      setLoading(true);
      const allNotes = await notesRepository.getAll();
      setNotes(allNotes);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  const createNote = useCallback(
    async (data: NoteCreateInput) => {
      try {
        const newNote = await notesRepository.create(data);
        setNotes((prev) => [newNote, ...prev]);
        return newNote;
      } catch (err) {
        setError(err as Error);
        throw err;
      }
    },
    []
  );

  const updateNote = useCallback(
    async (id: string, data: NoteUpdateInput) => {
      try {
        const updated = await notesRepository.update(id, data);
        setNotes((prev) =>
          prev.map((note) => (note.id === id ? updated : note))
        );
        return updated;
      } catch (err) {
        setError(err as Error);
        throw err;
      }
    },
    []
  );

  const deleteNote = useCallback(async (id: string) => {
    try {
      await notesRepository.delete(id);
      setNotes((prev) => prev.filter((note) => note.id !== id));
    } catch (err) {
      setError(err as Error);
      throw err;
    }
  }, []);

  const searchNotes = useCallback(async (query: string) => {
    try {
      setLoading(true);
      const results = await notesRepository.search(query);
      setNotes(results);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshNotes = useCallback(() => {
    loadNotes();
  }, [loadNotes]);

  return {
    notes,
    loading,
    error,
    createNote,
    updateNote,
    deleteNote,
    searchNotes,
    refreshNotes,
  };
}

export function useNote(id: string) {
  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const loadNote = useCallback(async () => {
    try {
      setLoading(true);
      const foundNote = await notesRepository.getById(id);
      setNote(foundNote || null);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadNote();
  }, [loadNote]);

  const updateNote = useCallback(
    async (data: NoteUpdateInput) => {
      try {
        const updated = await notesRepository.update(id, data);
        setNote(updated);
        return updated;
      } catch (err) {
        setError(err as Error);
        throw err;
      }
    },
    [id]
  );

  const refreshNote = useCallback(() => {
    loadNote();
  }, [loadNote]);

  return {
    note,
    loading,
    error,
    updateNote,
    refreshNote,
  };
}
