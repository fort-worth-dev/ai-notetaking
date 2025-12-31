import { db } from "../client";
import type {
  Note,
  NoteCreateInput,
  NoteUpdateInput,
  INotesRepository,
} from "@/types/note";
import { v4 as uuidv4 } from "uuid";

export class NotesRepository implements INotesRepository {
  async getAll(): Promise<Note[]> {
    return await db.notes.orderBy("updatedAt").reverse().toArray();
  }

  async getById(id: string): Promise<Note | undefined> {
    return await db.notes.get(id);
  }

  async create(data: NoteCreateInput): Promise<Note> {
    const now = new Date();
    const plainText = this.stripHtml(data.content || "");

    const note: Note = {
      id: uuidv4(),
      title: data.title,
      content: data.content || "",
      plainText,
      createdAt: now,
      updatedAt: now,
      tags: data.tags || [],
      wordCount: this.countWords(plainText),
      characterCount: plainText.length,
    };

    await db.notes.add(note);
    return note;
  }

  async update(id: string, data: NoteUpdateInput): Promise<Note> {
    const existing = await this.getById(id);
    if (!existing) {
      throw new Error(`Note with id ${id} not found`);
    }

    const plainText = data.content
      ? this.stripHtml(data.content)
      : existing.plainText;

    const updated: Note = {
      ...existing,
      ...data,
      plainText,
      updatedAt: new Date(),
      wordCount: this.countWords(plainText),
      characterCount: plainText.length,
    };

    await db.notes.update(id, updated);
    return updated;
  }

  async delete(id: string): Promise<void> {
    await db.notes.delete(id);
  }

  async search(query: string): Promise<Note[]> {
    if (!query.trim()) {
      return this.getAll();
    }

    const lowerQuery = query.toLowerCase();

    return await db.notes
      .filter((note) => {
        return (
          note.title.toLowerCase().includes(lowerQuery) ||
          note.plainText.toLowerCase().includes(lowerQuery) ||
          note.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))
        );
      })
      .toArray();
  }

  // Helper methods
  private stripHtml(html: string): string {
    // Basic HTML stripping for plain text indexing
    return html
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  private countWords(text: string): number {
    return text.trim().split(/\s+/).filter((word) => word.length > 0).length;
  }
}

// Singleton instance
export const notesRepository = new NotesRepository();
