import { Blob, File } from "node:buffer";

export async function installBrowserPolyfills() {
  const parsed = await new Response("", {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  }).formData();

  Object.assign(globalThis, { FormData: parsed.constructor, Blob, File });

  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };

  let previewCount = 0;
  URL.createObjectURL = () => `blob:preview-${++previewCount}`;
  URL.revokeObjectURL = () => undefined;
}
