"use client";

import { UploadDropzone } from "@uploadthing/react";
import "@uploadthing/react/styles.css";
import type { ClientUploadedFileData } from "uploadthing/types";

import type { NanoFileRouter } from "@/app/api/uploadthing/core";
import { cn } from "@/lib/utils";

type UploadedFile = ClientUploadedFileData<"translationUploader">;

interface ImageDropzoneProps {
  className?: string;
  onUploadError?: (error: string) => void;
  onUploadComplete?: (files: UploadedFile[]) => void;
}

export function ImageDropzone({
  className,
  onUploadComplete,
  onUploadError,
}: ImageDropzoneProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-dashed border-muted-foreground/30 bg-muted/20 p-2",
        className,
      )}
    >
      <UploadDropzone<NanoFileRouter>
        endpoint="translationUploader"
        className="ut-label:text-muted-foreground ut-uploading:cursor-progress ut-button:bg-primary ut-button:text-primary-foreground ut-button:shadow-none ut-allowed-content:ut-uploading:hidden"
        onUploadError={(error) => {
          onUploadError?.(error.message);
        }}
        onClientUploadComplete={(files) => {
          onUploadComplete?.(files);
        }}
      />
    </div>
  );
}
