import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { toast } from "@/lib/toast"
import { uploadApi } from "./upload.api"
import type { UploadFileOptions } from "./upload.types"

export interface UploadMutationParams {
  file: File
  options?: UploadFileOptions
}

export function useUploadFile() {
  const [progress, setProgress] = useState(0)

  const mutation = useMutation({
    mutationFn: async ({ file, options = {} }: UploadMutationParams) => {
      setProgress(0)
      return uploadApi.uploadFile(file, {
        ...options,
        onProgress: (percent) => {
          setProgress(percent)
          options.onProgress?.(percent)
        },
      })
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to upload file")
    },
  })

  return {
    ...mutation,
    uploadFile: mutation.mutateAsync,
    progress,
  }
}

export default useUploadFile
