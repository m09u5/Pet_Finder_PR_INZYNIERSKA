const ONE_PIXEL_PNG =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWMt9wAAAABJRU5ErkJggg==";

export const PNG_BYTES = Buffer.from(ONE_PIXEL_PNG, "base64");

export function pngUpload(name = "photo.png") {
  return { name, mimeType: "image/png", buffer: PNG_BYTES };
}
