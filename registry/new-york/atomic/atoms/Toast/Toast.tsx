'use client'

import * as React from 'react'

import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'
import { toast as sonnerToast, type ExternalToast } from 'sonner'

import { Toaster as BaseToaster } from '@/components/ui/sonner'

export { BaseToaster as Toaster }

export interface ToastOptions extends ExternalToast {
  title?: string
  description?: string
}

type ToastMessage = string | React.ReactNode

function showToast(message: ToastMessage, options?: ToastOptions): string | number {
  return sonnerToast(message, options)
}

function showSuccess(message: ToastMessage, options?: ToastOptions): string | number {
  return sonnerToast(message, {
    icon: <CheckCircle2 className="h-5 w-5 text-success" />,
    ...options,
  })
}

function showError(message: ToastMessage, options?: ToastOptions): string | number {
  return sonnerToast(message, {
    icon: <XCircle className="h-5 w-5 text-destructive" />,
    ...options,
  })
}

function showWarning(message: ToastMessage, options?: ToastOptions): string | number {
  return sonnerToast(message, {
    icon: <AlertTriangle className="h-5 w-5 text-warning" />,
    ...options,
  })
}

function showInfo(message: ToastMessage, options?: ToastOptions): string | number {
  return sonnerToast(message, {
    icon: <Info className="h-5 w-5 text-primary" />,
    ...options,
  })
}

function showLoading(message: ToastMessage, options?: ToastOptions): string | number {
  return sonnerToast.loading(message, options)
}

function showPromise<T>(
  promise: Promise<T>,
  messages: {
    loading: ToastMessage
    success: ToastMessage | ((data: T) => ToastMessage)
    error: ToastMessage | ((error: unknown) => ToastMessage)
  }
) {
  return sonnerToast.promise(promise, messages)
}

function dismissToast(toastId?: string | number): string | number | undefined {
  return sonnerToast.dismiss(toastId)
}

export const toast = {
  show: showToast,
  success: showSuccess,
  error: showError,
  warning: showWarning,
  info: showInfo,
  loading: showLoading,
  promise: showPromise,
  dismiss: dismissToast,
  raw: sonnerToast,
}

export { showToast, showSuccess, showError, showWarning, showInfo, showLoading, showPromise, dismissToast }
