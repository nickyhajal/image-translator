"use server";

import { createUploadthing, type FileRouter } from "uploadthing/server";

const f = createUploadthing();

export const nanoFileRouter = {
  translationUploader: f({
    image: { maxFileSize: "16MB", maxFileCount: 8 },
  })
    .middleware(async () => {
      return { createdAt: Date.now() };
    })
    .onUploadComplete(async ({ file }) => {
      return { url: file.url };
    }),
} satisfies FileRouter;

export type NanoFileRouter = typeof nanoFileRouter;
