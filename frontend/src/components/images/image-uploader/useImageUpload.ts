import { useState } from "react";
import { useInvalidateBreedings } from "@/hooks/useInvalidateBreedings";
import { apiUpload, ApiError } from "@/lib/api";
import type { UseImageUploadResult } from "./image-uploader.types";

export function useImageUpload(uploadUrl: string): UseImageUploadResult {
  const invalidateBreedings = useInvalidateBreedings();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(files: File[]) {
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("images", file));
      await apiUpload(uploadUrl, formData);
      await invalidateBreedings();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Nie udało się przesłać zdjęć");
    } finally {
      setUploading(false);
    }
  }

  return { uploading, error, upload };
}
