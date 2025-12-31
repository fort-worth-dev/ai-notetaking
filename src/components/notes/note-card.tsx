"use client";

import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import type { Note } from "@/types/note";
import { format } from "date-fns";

interface NoteCardProps {
  note: Note;
  onDelete: (id: string) => void;
}

export function NoteCard({ note, onDelete }: NoteCardProps) {
  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this note?")) {
      onDelete(note.id);
    }
  };

  // Strip HTML and get preview text
  const getPreview = (html: string, maxLength = 150) => {
    const text = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
  };

  return (
    <Link href={`/notes/${note.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer group">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <CardTitle className="line-clamp-1">{note.title || "Untitled"}</CardTitle>
              <CardDescription>
                {format(new Date(note.updatedAt), "MMM d, yyyy 'at' h:mm a")}
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground line-clamp-3">
            {getPreview(note.content)}
          </p>
          <div className="mt-3 text-xs text-muted-foreground">
            {note.wordCount} words
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
