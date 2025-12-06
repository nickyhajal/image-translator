import { createRouteHandler } from "uploadthing/next";

import { nanoFileRouter } from "./core";

export const { GET, POST } = createRouteHandler({
  router: nanoFileRouter,
});
