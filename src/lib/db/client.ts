import Dexie, { type Table } from "dexie";
import type { Note } from "@/types/note";

export class NotesDatabase extends Dexie {
  notes!: Table<Note, string>;

  constructor() {
    super("AINotesDB");

    this.version(1).stores({
      notes: "id, title, plainText, createdAt, updatedAt, *tags",
    });
  }
}

// Singleton instance
export const db = new NotesDatabase();
