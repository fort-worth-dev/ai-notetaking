export interface Note {
  id: string;
  title: string;
  content: string; // HTML from Tiptap
  plainText: string; // For search indexing
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
  aiSummary?: string; // Cached AI summary
  aiInsights?: string[]; // Cached AI insights
  wordCount: number;
  characterCount: number;
}

export interface NoteCreateInput {
  title: string;
  content?: string;
  tags?: string[];
}

export interface NoteUpdateInput {
  title?: string;
  content?: string;
  tags?: string[];
  aiSummary?: string;
  aiInsights?: string[];
}

// Repository interface for abstraction
export interface INotesRepository {
  getAll(): Promise<Note[]>;
  getById(id: string): Promise<Note | undefined>;
  create(data: NoteCreateInput): Promise<Note>;
  update(id: string, data: NoteUpdateInput): Promise<Note>;
  delete(id: string): Promise<void>;
  search(query: string): Promise<Note[]>;
}
