"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { ClientUploadedFileData } from "uploadthing/types";
import {
  Languages,
  Loader2,
  Sparkles,
  UploadCloud,
  WandSparkles,
} from "lucide-react";

import { ImageDropzone } from "@/components/image-dropzone";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_TRANSLATION_PROMPT } from "@/lib/prompts";

type UploadedFile = ClientUploadedFileData<"translationUploader">;

type TranslationJob = {
  key: string;
  name: string;
  url: string;
  status: "idle" | "processing" | "done" | "error";
  text?: string;
  error?: string;
};

const LANGUAGE_OPTIONS = [
  { value: "auto", label: "Auto detect" },
  { value: "en", label: "English" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "it", label: "Italian" },
  { value: "pt", label: "Portuguese" },
  { value: "ja", label: "Japanese" },
  { value: "ko", label: "Korean" },
  { value: "zh", label: "Chinese (Simplified)" },
  { value: "zh-TW", label: "Chinese (Traditional)" },
  { value: "ar", label: "Arabic" },
  { value: "hi", label: "Hindi" },
];

export default function HomePage() {
  const [sourceLanguage, setSourceLanguage] = useState("auto");
  const [targetLanguage, setTargetLanguage] = useState("en");
  const [systemPrompt, setSystemPrompt] = useState(DEFAULT_TRANSLATION_PROMPT);
  const [customInstructions, setCustomInstructions] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [jobs, setJobs] = useState<TranslationJob[]>([]);
  const [isTranslating, setIsTranslating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const readyToTranslate = uploadedFiles.length > 0 && !isTranslating;

  const completedCount = useMemo(
    () => jobs.filter((job) => job.status === "done").length,
    [jobs],
  );

  const handleUploadComplete = (files: UploadedFile[]) => {
    setUploadedFiles(files);
    setJobs(
      files.map((file) => ({
        key: file.key,
        name: file.name ?? file.key,
        url: file.url,
        status: "idle",
      })),
    );
    setErrorMessage(null);
  };

  const handleTranslate = async () => {
    if (!uploadedFiles.length) {
      return;
    }

    setIsTranslating(true);
    setErrorMessage(null);

    const basePayload = {
      sourceLanguage,
      targetLanguage,
      systemPrompt,
      customInstructions,
    };

    await Promise.all(
      uploadedFiles.map(async (file) => {
        setJobs((prev) =>
          prev.map((job) =>
            job.key === file.key ? { ...job, status: "processing" } : job,
          ),
        );

        try {
          const response = await fetch("/api/translate", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              ...basePayload,
              file: {
                url: file.url,
                key: file.key,
                name: file.name,
              },
            }),
          });

          const result = await response.json();
          if (!response.ok) {
            throw new Error(result.error || "Unexpected translation error");
          }

          setJobs((prev) =>
            prev.map((job) =>
              job.key === file.key
                ? { ...job, status: "done", text: result.text }
                : job,
            ),
          );
        } catch (error) {
          setJobs((prev) =>
            prev.map((job) =>
              job.key === file.key
                ? {
                    ...job,
                    status: "error",
                    error:
                      error instanceof Error
                        ? error.message
                        : "Failed to translate image",
                  }
                : job,
            ),
          );
          setErrorMessage(
            error instanceof Error ? error.message : "Unable to translate image",
          );
        }
      }),
    );

    setIsTranslating(false);
  };

  const handleClear = () => {
    setUploadedFiles([]);
    setJobs([]);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted">
      <div className="container space-y-8 py-10">
        <header className="space-y-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-1 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            Powered by Google Nano Banana Pro + UploadThing
          </div>
          <div className="space-y-4">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Visual Text Translator
            </h1>
            <p className="mx-auto max-w-2xl text-base text-muted-foreground sm:text-lg">
              Drag in screenshots, menus, documents, or signage. We will extract
              the text with Google&apos;s Nano Banana Pro vision model and
              translate it into any language in seconds.
            </p>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Languages className="h-5 w-5 text-primary" />
                Translation recipe
              </CardTitle>
              <CardDescription>
                Choose languages, tweak the optimized prompt, and add extra
                context before running a batch.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="sourceLanguage">Source language</Label>
                  <Select
                    value={sourceLanguage}
                    onValueChange={(value) => setSourceLanguage(value)}
                  >
                    <SelectTrigger id="sourceLanguage">
                      <SelectValue placeholder="Select a language" />
                    </SelectTrigger>
                    <SelectContent>
                      {LANGUAGE_OPTIONS.map((language) => (
                        <SelectItem key={language.value} value={language.value}>
                          {language.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="targetLanguage">Target language</Label>
                  <Select
                    value={targetLanguage}
                    onValueChange={(value) => setTargetLanguage(value)}
                  >
                    <SelectTrigger id="targetLanguage">
                      <SelectValue placeholder="Select a language" />
                    </SelectTrigger>
                    <SelectContent>
                      {LANGUAGE_OPTIONS.filter(
                        (option) => option.value !== "auto",
                      ).map((language) => (
                        <SelectItem key={language.value} value={language.value}>
                          {language.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="systemPrompt">
                    Optimized Nano Banana prompt
                  </Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSystemPrompt(DEFAULT_TRANSLATION_PROMPT)}
                  >
                    Reset
                  </Button>
                </div>
                <Textarea
                  id="systemPrompt"
                  rows={6}
                  value={systemPrompt}
                  onChange={(event) => setSystemPrompt(event.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customInstructions">
                  Additional custom instructions
                </Label>
                <Textarea
                  id="customInstructions"
                  placeholder="Example: Translate formal business tone, call out handwriting uncertainty, return JSON, etc."
                  value={customInstructions}
                  onChange={(event) => setCustomInstructions(event.target.value)}
                />
              </div>

              <div className="space-y-3">
                {errorMessage && (
                  <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {errorMessage}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    size="lg"
                    onClick={handleTranslate}
                    disabled={!readyToTranslate}
                    className="gap-2"
                  >
                    {isTranslating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Translating…
                      </>
                    ) : (
                      <>
                        <WandSparkles className="h-4 w-4" />
                        Run translation
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    disabled={uploadedFiles.length === 0 || isTranslating}
                    onClick={handleClear}
                  >
                    Clear batch
                  </Button>

                  <div className="text-sm text-muted-foreground">
                    {completedCount}/{jobs.length || 0} completed
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <UploadCloud className="h-5 w-5 text-primary" />
                Upload images
              </CardTitle>
              <CardDescription>
                Drag & drop up to 8 images (16 MB each) via UploadThing.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ImageDropzone
                onUploadComplete={handleUploadComplete}
                onUploadError={(message) => setErrorMessage(message)}
              />
              {uploadedFiles.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Accepted formats: PNG, JPG, HEIC, and WebP. Each upload kicks
                  off automatically once you drop files into the zone.
                </p>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    {uploadedFiles.length} file
                    {uploadedFiles.length > 1 ? "s" : ""} ready to translate
                  </p>
                  <ul className="divide-y rounded-lg border">
                    {uploadedFiles.map((file) => (
                      <li
                        key={file.key}
                        className="flex items-center justify-between px-3 py-2 text-sm"
                      >
                        <span className="truncate pr-2">{file.name}</span>
                        <span className="text-muted-foreground">
                          {formatFileSize(file.size)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Live results
            </h2>
            <p className="text-sm text-muted-foreground">
              As each translation returns from Google Nano Banana Pro it appears
              below. No need to wait for the whole batch.
            </p>
          </div>

          {jobs.length === 0 ? (
            <Card className="border-dashed text-center">
              <CardHeader>
                <CardTitle>No translations yet</CardTitle>
                <CardDescription>
                  Upload images to see translations stream into this feed.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <div className="grid gap-6">
              {jobs.map((job) => (
                <Card key={job.key} className="overflow-hidden">
                  <CardHeader className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <CardTitle className="text-lg">{job.name}</CardTitle>
                      <CardDescription>
                        {job.status === "processing"
                          ? "Translating…"
                          : job.status === "done"
                            ? "Translation complete"
                            : job.status === "error"
                              ? "Translation failed"
                              : "Ready"}
                      </CardDescription>
                    </div>
                    <StatusBadge status={job.status} />
                  </CardHeader>
                  <CardContent className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
                    <div className="overflow-hidden rounded-lg border bg-muted">
                      <Image
                        src={job.url}
                        alt={job.name}
                        width={1280}
                        height={960}
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="space-y-3">
                      {job.status === "processing" && (
                        <div className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                          <Loader2 className="h-4 w-4 animate-spin text-primary" />
                          Running Nano Banana Pro…
                        </div>
                      )}
                      {job.status === "error" && (
                        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
                          {job.error}
                        </p>
                      )}
                      {job.text && (
                        <pre className="max-h-[420px] overflow-auto rounded-lg border bg-card/50 p-4 text-sm leading-relaxed">
                          {job.text}
                        </pre>
                      )}
                      {!job.text &&
                        job.status === "done" &&
                        !job.error && (
                          <p className="text-sm text-muted-foreground">
                            Translation finished but no content was returned.
                            Try adjusting the prompt for more explicit output.
                          </p>
                        )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function formatFileSize(bytes?: number) {
  if (!bytes) return "—";
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }
  return `${size.toFixed(1)} ${units[unitIndex]}`;
}

function StatusBadge({ status }: { status: TranslationJob["status"] }) {
  const styles: Record<TranslationJob["status"], string> = {
    idle: "bg-muted text-muted-foreground",
    processing: "bg-amber-100 text-amber-900 dark:bg-amber-500/20",
    done: "bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20",
    error: "bg-destructive/15 text-destructive",
  };

  const label: Record<TranslationJob["status"], string> = {
    idle: "Ready",
    processing: "Processing",
    done: "Completed",
    error: "Error",
  };

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}>
      {label[status]}
    </span>
  );
}
