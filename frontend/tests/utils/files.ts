export function imageFile(name = "photo.jpg", type = "image/jpeg") {
  return new File(["image-bytes"], name, { type });
}
