'use client'

import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'

interface ImageUploaderProps {
  currentImageUrl: string | null
  onUploadSuccess: (url: string) => void
  onRemoveImage: () => void
}

export function ImageUploader({
  currentImageUrl,
  onUploadSuccess,
  onRemoveImage,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentImageUrl)

  // 1. Зургийг WebP хэлбэрт хөрвүүлэх болон хэмжээг жижигсгэх функц
  const compressAndConvertToWebP = (file: File): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = (event) => {
        const img = new Image()
        img.src = event.target?.result as string
        img.onload = () => {
          const canvas = document.createElement('canvas')
          const ctx = canvas.getContext('2d')

          // Хамгийн их өргөн 1200px (Төлөвлөгөөний дагуу)
          const MAX_WIDTH = 1200
          let width = img.width
          let height = img.height

          if (width > MAX_WIDTH) {
            height = (MAX_WIDTH / width) * height
            width = MAX_WIDTH
          }

          canvas.width = width
          canvas.height = height
          ctx?.drawImage(img, 0, 0, width, height)

          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve(blob)
              } else {
                reject(new Error('Зургийг шахахад алдаа гарлаа.'))
              }
            },
            'image/webp',
            0.8 // Чанар 80% (70-85% санал болгосон)
          )
        }
        img.onerror = (err) => reject(err)
      }
      reader.onerror = (err) => reject(err)
    })
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files || files.length === 0) return

    const file = files[0]
    setError(null)

    // Файлын төрөл шалгах
    if (!file.type.startsWith('image/')) {
      setError('Зөвхөн зурган файл оруулна уу.')
      return
    }

    // Файлын хэмжээ шалгах (5MB хязгаар)
    if (file.size > 5 * 1024 * 1024) {
      setError('Зургийн хэмжээ 5MB-аас бага байх ёстой.')
      return
    }

    setUploading(true)
    const supabase = createClient()

    try {
      // 1. Клиент талд зургийг шахах болон WebP рүү хөрвүүлэх
      const webpBlob = await compressAndConvertToWebP(file)

      // 2. Давтагдахгүй файлын нэр үүсгэх
      const fileExt = 'webp'
      const fileName = `${Math.random().toString(36).substring(2, 15)}-${Date.now()}.${fileExt}`
      const filePath = `products/${fileName}`

      // 3. Supabase Storage руу хуулах
      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, webpBlob, {
          contentType: 'image/webp',
          cacheControl: '3600',
          upsert: true,
        })

      if (uploadError) {
        throw uploadError
      }

      // 4. Зургийн Public URL авах
      const { data } = supabase.storage.from('product-images').getPublicUrl(filePath)
      
      setPreviewUrl(data.publicUrl)
      onUploadSuccess(data.publicUrl)
    } catch (err: any) {
      setError(err.message || 'Зургийг хуулахад алдаа гарлаа.')
    } finally {
      setUploading(false)
    }
  }

  function handleRemove() {
    setPreviewUrl(null)
    onRemoveImage()
  }

  return (
    <div className="flex flex-col gap-3">
      <label className="text-sm font-semibold text-neutral-800">Бүтээгдэхүүний зураг</label>

      {error && (
        <p className="text-xs font-semibold text-red-600 rounded-lg bg-red-50 px-3 py-2 border border-red-100">
          ⚠️ {error}
        </p>
      )}

      <div className="flex items-center gap-6">
        {/* Preview Area */}
        <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 flex items-center justify-center">
          {previewUrl ? (
            <>
              <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={handleRemove}
                className="absolute top-1.5 right-1.5 rounded-full bg-black/60 p-1 text-white hover:bg-black transition"
                title="Зургийг устгах"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </>
          ) : (
            <div className="text-center text-neutral-400">
              <span className="text-2xl">📸</span>
              <p className="text-[10px] font-semibold mt-1">Зураггүй</p>
            </div>
          )}
        </div>

        {/* Upload Button Area */}
        <div className="flex-1">
          <div className="relative">
            <input
              type="file"
              id="product-image-file"
              accept="image/*"
              disabled={uploading}
              onChange={handleFileChange}
              className="sr-only"
            />
            <label
              htmlFor="product-image-file"
              className={`inline-flex items-center gap-2 cursor-pointer rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-700 shadow-sm hover:bg-neutral-50 transition ${
                uploading ? 'opacity-50 pointer-events-none' : ''
              }`}
            >
              {uploading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-neutral-600" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Хуулж байна...
                </>
              ) : (
                <>
                  <svg className="h-4 w-4 text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                  </svg>
                  Зураг сонгох
                </>
              )}
            </label>
          </div>
          <p className="mt-2 text-xs text-neutral-500">
            JPG, PNG эсвэл WEBP форматтай зураг (макс 5MB). Зургийг автоматаар оновчтой хэмжээтэй WebP формат руу шахаж хуулах болно.
          </p>
        </div>
      </div>
    </div>
  )
}
