"use client";

import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface NoteSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function NoteSearch({ value, onChange, placeholder = "Search notes..." }: NoteSearchProps) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="pl-10"
      />
    </div>
  );
}
