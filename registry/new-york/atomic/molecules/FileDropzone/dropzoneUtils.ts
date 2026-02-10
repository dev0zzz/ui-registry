import type { Accept } from 'react-dropzone'

export type DropzoneDocumentType = 'images' | 'documents' | 'all' | 'imagesAndPdf' | 'excel'

const imageProfile = {
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/jpg': ['.jpg', '.jpeg'],
}

const excelProfile = {
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'application/vnd.ms-excel': ['.xls'],
  'application/vnd.ms-excel.sheet.binary.macroEnabled.12': ['.xlsb'],
}

const documentProfile = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'application/vnd.ms-excel': ['.xls'],
  'application/vnd.ms-excel.sheet.binary.macroEnabled.12': ['.xlsb'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/msword': ['.doc'],
}

export function getAcceptProfile(type: DropzoneDocumentType): Accept {
  switch (type) {
    case 'images':
      return { ...imageProfile }
    case 'excel':
      return { ...excelProfile }
    case 'documents':
      return { ...documentProfile }
    case 'all':
      return { ...imageProfile, ...excelProfile, ...documentProfile }
    case 'imagesAndPdf':
      return { ...imageProfile, 'application/pdf': ['.pdf'] }
    default:
      return {}
  }
}

export function renderAllowedFileTypes(type: DropzoneDocumentType): string {
  switch (type) {
    case 'images':
      return 'PNG, JPG'
    case 'documents':
      return 'PDF, EXCEL, WORD'
    case 'all':
      return 'PDF, EXCEL, WORD, PNG, JPG'
    case 'imagesAndPdf':
      return 'PDF, PNG, JPG'
    case 'excel':
      return 'EXCEL'
    default:
      return ''
  }
}
