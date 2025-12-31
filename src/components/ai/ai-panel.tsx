"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useAIStreaming, useAICompletion } from "@/lib/hooks/use-ai-streaming";
import { useToast } from "@/lib/hooks/use-toast";
import {
  Sparkles,
  FileText,
  Lightbulb,
  Copy,
  Check,
  Loader2,
} from "lucide-react";

interface AIPanelProps {
  noteContent: string;
  onInsertText: (text: string) => void;
  onUpdateSummary: (summary: string) => void;
  onUpdateInsights: (insights: string[]) => void;
}

export function AIPanel({
  noteContent,
  onInsertText,
  onUpdateSummary,
  onUpdateInsights,
}: AIPanelProps) {
  const { toast } = useToast();
  const {
    content: streamedContent,
    isLoading: isStreaming,
    stream,
    reset,
  } = useAIStreaming();
  const { complete, isLoading: isCompleting } = useAICompletion();

  const [copied, setCopied] = useState(false);
  const [currentFeature, setCurrentFeature] = useState<
    "continue" | "summary" | "insights" | null
  >(null);
  const [summary, setSummary] = useState<string>("");
  const [insights, setInsights] = useState<string[]>([]);

  const handleContinueWriting = async () => {
    if (!noteContent.trim()) {
      toast({
        title: "Empty note",
        description: "Write something first to continue",
        variant: "destructive",
      });
      return;
    }

    try {
      setCurrentFeature("continue");
      reset();
      await stream("/api/ai/continue", { content: noteContent });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate continuation",
        variant: "destructive",
      });
    }
  };

  const handleSummarize = async () => {
    if (!noteContent.trim()) {
      toast({
        title: "Empty note",
        description: "Write something first to summarize",
        variant: "destructive",
      });
      return;
    }

    try {
      setCurrentFeature("summary");
      const result = await complete("/api/ai/summarize", {
        content: noteContent,
      });
      setSummary(result.summary);
      onUpdateSummary(result.summary);
      toast({
        title: "Summary generated",
        description: "Your note has been summarized",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate summary",
        variant: "destructive",
      });
    }
  };

  const handleInsights = async () => {
    if (!noteContent.trim()) {
      toast({
        title: "Empty note",
        description: "Write something first to get insights",
        variant: "destructive",
      });
      return;
    }

    try {
      setCurrentFeature("insights");
      const result = await complete("/api/ai/insights", {
        content: noteContent,
      });
      setInsights(result.insights);
      onUpdateInsights(result.insights);
      toast({
        title: "Insights generated",
        description: "Key takeaways extracted from your note",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate insights",
        variant: "destructive",
      });
    }
  };

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({
      title: "Copied",
      description: "Text copied to clipboard",
    });
  };

  const handleInsert = (text: string) => {
    onInsertText(text);
    toast({
      title: "Inserted",
      description: "Text added to your note",
    });
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5" />
          AI Assistant
        </CardTitle>
        <CardDescription>
          Enhance your writing with AI-powered features
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Button
            onClick={handleContinueWriting}
            disabled={isStreaming || isCompleting}
            className="w-full"
            variant="outline"
          >
            {isStreaming && currentFeature === "continue" ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                Continue Writing
              </>
            )}
          </Button>

          <Button
            onClick={handleSummarize}
            disabled={isStreaming || isCompleting}
            className="w-full"
            variant="outline"
          >
            {isCompleting && currentFeature === "summary" ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Summarizing...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                Summarize
              </>
            )}
          </Button>

          <Button
            onClick={handleInsights}
            disabled={isStreaming || isCompleting}
            className="w-full"
            variant="outline"
          >
            {isCompleting && currentFeature === "insights" ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Lightbulb className="h-4 w-4 mr-2" />
                Get Insights
              </>
            )}
          </Button>
        </div>

        {streamedContent && currentFeature === "continue" && (
          <>
            <Separator />
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold">Generated Text</h4>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleCopy(streamedContent)}
                  >
                    {copied ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Button>
                </div>
              </div>
              <div className="text-sm bg-muted p-3 rounded-md whitespace-pre-wrap">
                {streamedContent}
              </div>
              <Button
                size="sm"
                onClick={() => handleInsert(streamedContent)}
                className="w-full"
              >
                Insert into Note
              </Button>
            </div>
          </>
        )}

        {summary && currentFeature === "summary" && (
          <>
            <Separator />
            <div className="space-y-2">
              <h4 className="text-sm font-semibold">Summary</h4>
              <div className="text-sm bg-muted p-3 rounded-md">{summary}</div>
            </div>
          </>
        )}

        {insights.length > 0 && currentFeature === "insights" && (
          <>
            <Separator />
            <div className="space-y-2">
              <h4 className="text-sm font-semibold">Key Insights</h4>
              <ul className="text-sm space-y-2 bg-muted p-3 rounded-md">
                {insights.map((insight, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-primary">•</span>
                    <span>{insight}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
