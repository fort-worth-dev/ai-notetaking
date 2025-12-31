"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { TiptapEditor } from "@/components/editor/tiptap-editor";
import { AIPanel } from "@/components/ai/ai-panel";
import { useNote } from "@/lib/hooks/use-notes";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Save, Sparkles } from "lucide-react";
import { useToast } from "@/lib/hooks/use-toast";
import Link from "next/link";

interface NotePageProps {
  params: Promise<{ id: string }>;
}

export default function NotePage({ params }: NotePageProps) {
  const { id } = use(params);
  const router = useRouter();
  const { note, loading, updateNote } = useNote(id);
  const { toast } = useToast();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [showAIPanel, setShowAIPanel] = useState(true);

  // Auto-save with 2 second debounce
  const debouncedContent = useDebounce(content, 2000);
  const debouncedTitle = useDebounce(title, 2000);

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setWordCount(note.wordCount);
      setCharCount(note.characterCount);
    }
  }, [note]);

  useEffect(() => {
    if (note && (debouncedContent !== note.content || debouncedTitle !== note.title)) {
      saveNote();
    }
  }, [debouncedContent, debouncedTitle]);

  const saveNote = async () => {
    if (!note) return;

    try {
      setIsSaving(true);
      await updateNote({
        title,
        content,
      });
      toast({
        title: "Saved",
        description: "Your note has been saved",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save note",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleInsertText = (text: string) => {
    // Append the AI-generated text to the current content
    setContent((prev) => prev + "\n\n" + text);
  };

  const handleUpdateSummary = async (summary: string) => {
    // Save summary to note metadata
    try {
      await updateNote({ aiSummary: summary });
    } catch (error) {
      console.error("Failed to save summary:", error);
    }
  };

  const handleUpdateInsights = async (insights: string[]) => {
    // Save insights to note metadata
    try {
      await updateNote({ aiInsights: insights });
    } catch (error) {
      console.error("Failed to save insights:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!note) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Note not found</h2>
          <Link href="/notes">
            <Button>Go back to notes</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-10">
        <div className="container max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1">
              <Link href="/notes">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
              </Link>
              <Input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Note title..."
                className="text-lg font-semibold border-none shadow-none focus-visible:ring-0 px-2"
              />
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-muted-foreground hidden sm:block">
                {wordCount} words · {charCount} characters
              </div>
              <Button
                onClick={() => setShowAIPanel(!showAIPanel)}
                variant="outline"
                size="sm"
                className="hidden lg:flex"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                {showAIPanel ? "Hide" : "Show"} AI
              </Button>
              <Button
                onClick={saveNote}
                disabled={isSaving}
                variant="outline"
                size="sm"
              >
                <Save className="h-4 w-4 mr-2" />
                {isSaving ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <TiptapEditor
              content={content}
              onChange={setContent}
              onWordCountChange={setWordCount}
              onCharCountChange={setCharCount}
              placeholder="Start writing your note..."
            />
          </div>
          {showAIPanel && (
            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <AIPanel
                  noteContent={content}
                  onInsertText={handleInsertText}
                  onUpdateSummary={handleUpdateSummary}
                  onUpdateInsights={handleUpdateInsights}
                />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
