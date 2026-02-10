'use client'

import * as React from 'react'
import { useCallback, useRef } from 'react'
import { useDropzone } from 'react-dropzone'
import { FieldValues, Path, useFormContext, useWatch } from 'react-hook-form'
import { toast } from 'react-toastify'
import { FilePlus, Download } from 'lucide-react'

import { Button } from '@/components/atomic/atoms/Button'
import { type DropzoneDocumentType, getAcceptProfile, renderAllowedFileTypes } from './dropzoneUtils'

// ============================================
// Types
// ============================================

export interface FileDropzoneProps<T extends FieldValues> {
  /** Form field name for the files array */
  name: Path<T>
  /** Whether the field is required */
  required?: boolean
  /** Type of documents allowed */
  allowedDocumentTypes: DropzoneDocumentType
  /** Maximum file size in bytes (default: 20MB) */
  maxSize?: number
}

// ============================================
// Component
// ============================================

/**
 * File dropzone component for form file uploads.
 *
 * Features:
 * - Drag and drop file upload
 * - Click to browse files
 * - File type validation
 * - File size validation
 * - Integration with React Hook Form
 *
 * @example
 * ```tsx
 * <FormProvider {...form}>
 *   <FileDropzone
 *     name="files"
 *     allowedDocumentTypes="documents"
 *   />
 * </FormProvider>
 * ```
 */
function FileDropzone<T extends FieldValues>({
  name,
  allowedDocumentTypes,
  maxSize = 20 * 1024 * 1024, // 20MB default
}: FileDropzoneProps<T>): React.JSX.Element {
  const { register, control, setValue } = useFormContext()
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const files = useWatch({ name, control }) as File[] | undefined
  const fileList = files ?? []
  const accept = getAcceptProfile(allowedDocumentTypes)

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 1) {
        toast.error('Bitte nur eine Datei hochladen')
        return
      }
      setValue(name, acceptedFiles as never)
    },
    [setValue, name]
  )

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const selectedFiles = e.target.files
    if (!selectedFiles || selectedFiles.length === 0) return
    if (selectedFiles.length > 1) {
      toast.error('Bitte nur eine Datei hochladen')
      return
    }
    const newFile = selectedFiles[0]
    // Validate file size
    if (newFile.size > maxSize) {
      toast.error(`Die Datei ${newFile.name} ist zu groß. Maximal ${Math.round(maxSize / 1024 / 1024)}MB erlaubt.`)
      return
    }
    // Validate file extension/type
    const allowedTypes = Object.values(accept).flat()
    const isValidType = allowedTypes.some(
      (type) =>
        newFile.type === type ||
        newFile.name.toLowerCase().endsWith(type.replace('application/', '.').replace('image/', '.'))
    )
    if (!isValidType) {
      toast.error(
        `Die Datei ${newFile.name} - Ungültiger Dateityp. Nur ${renderAllowedFileTypes(allowedDocumentTypes)} erlaubt.`
      )
      return
    }
    // Add the new file to the files array
    setValue(name, [...fileList, newFile] as never)
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxFiles: 1,
    maxSize,
    onDropRejected: (fileRejections) => {
      fileRejections.forEach(({ file, errors }) => {
        errors.forEach(({ code }) => {
          if (code === 'file-too-large') {
            toast.error(`Die Datei ${file.name} ist zu groß. Maximal ${Math.round(maxSize / 1024 / 1024)}MB erlaubt.`)
          } else if (code === 'file-invalid-type') {
            toast.error(
              `Die Datei ${file.name} - Ungültiger Dateityp. Nur ${renderAllowedFileTypes(allowedDocumentTypes)} erlaubt.`
            )
          } else if (code === 'too-many-files') {
            toast.error('Bitte nur eine Datei hochladen.')
          }
        })
      })
    },
    onDropAccepted: (acceptedFiles) => {
      toast.success(`Die Datei ${acceptedFiles[0].name} wurde erfolgreich hinzugefügt.`)
    },
  })

  const removeFile = (file: File): void => {
    const updatedFiles = fileList.filter((f: File) => f.name !== file.name)
    setValue(name, updatedFiles as never)
  }

  return (
    <section className="flex flex-col gap-4">
      {fileList.length === 0 && (
        <div
          {...getRootProps()}
          className="flex flex-col items-center justify-center h-28 gap-1 bg-background rounded border-2 border-input border-dashed cursor-pointer hover:bg-accent/50 transition-colors"
        >
          <input {...getInputProps()} {...register(name)} ref={fileInputRef} onChange={handleFileInputChange} />
          {isDragActive ? (
            <div className="flex flex-col gap-1 items-center">
              <Download className="size-8 text-muted-foreground" />
              <p className="text-primary">Datei hier ablegen</p>
            </div>
          ) : (
            <Button
              variant="ghost"
              className="flex flex-col items-center w-full h-full py-4"
              onClick={() => fileInputRef.current?.click()}
            >
              <FilePlus className="size-8 text-muted-foreground" />
              <p>
                <span className="text-primary underline">Durchsuchen</span> oder Datei hier platzieren
              </p>
              <p className="text-sm text-muted-foreground">
                {renderAllowedFileTypes(allowedDocumentTypes)} bis {Math.round(maxSize / 1024 / 1024)}MB
              </p>
            </Button>
          )}
        </div>
      )}

      {fileList.length > 0 && (
        <div className="min-h-28 gap-1 bg-background rounded border-2 border-input border-dashed">
          <table className="w-full h-full table-auto text-base">
            <thead className="h-10">
              <tr>
                <th className="text-left font-semibold align-middle px-2">Dateiname</th>
                <th className="text-right font-semibold align-middle px-2">Größe</th>
                <th className="w-24 align-middle"></th>
              </tr>
            </thead>
            <tbody>
              {fileList.map((file: File) => (
                <tr key={file.name} className="h-12">
                  <td className="align-middle px-2">
                    {file.name.substring(0, 25) + (file.name.length > 25 ? '...' : '')}
                  </td>
                  <td className="text-right align-middle px-2">{(file.size / 1024).toFixed(0)} KB</td>
                  <td className="text-center align-middle px-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => removeFile(file)}
                    >
                      entfernen
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

FileDropzone.displayName = 'FileDropzone'

export { FileDropzone }
