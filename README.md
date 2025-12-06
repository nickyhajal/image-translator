## Image Text Translator

A single-page Next.js 16 app that lets you batch-upload images with UploadThing, run OCR + translation via Google’s Nano Banana Pro model, and stream the results in real time with a shadcn/ui interface.

https://github.com/user-attachments/assets/placeholder

### Stack

- Next.js App Router (TypeScript)
- Tailwind CSS + shadcn/ui components
- UploadThing for drag-and-drop uploads
- `@google/generative-ai` Nano Banana Pro model

### Prerequisites

Create an `.env.local` file based on `.env.example`:

```
GOOGLE_API_KEY=your-google-key
GOOGLE_NANO_MODEL_ID=models/nano-banana-pro
UPLOADTHING_SECRET=ut-secret
UPLOADTHING_APP_ID=ut-app-id
```

You need:

- A Google AI Studio key with access to the Nano Banana Pro (multimodal) model
- An UploadThing project + secret (https://uploadthing.com)

### Local development

```bash
npm install
npm run dev
```

Then visit `http://localhost:3000`.

### How it works

1. Drag up to 8 images (16 MB each) into the UploadThing dropzone.
2. Pick a source and target language, tweak the optimized Nano Banana prompt, and add optional custom instructions.
3. Click **Run translation** — the UI fires one request per uploaded image to `/api/translate`.
4. Each request downloads the uploaded image, converts it to base64, and calls `@google/generative-ai` with the Nano Banana Pro model for OCR + translation.
5. As soon as each translation resolves it appears in the “Live results” feed alongside a preview of the source image.

### Production

Deploy like any other Next.js app (Vercel, Netlify, etc). Make sure to set the same env vars in your hosting provider and to configure UploadThing’s callback URL to point at `/api/uploadthing`.
