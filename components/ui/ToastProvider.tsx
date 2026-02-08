'use client'

/**
 * Toast provider and utility functions for consistent notifications
 * Provides success, error, and loading toast messages throughout the app
 */
import { Toaster, toast } from 'react-hot-toast'
import { CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react'

/**
 * Toast Provider component - should be added to root layout
 */
export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: '#fff',
          color: '#374151',
          border: '1px solid #e5e7eb',
          borderRadius: '8px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
          padding: '12px 16px',
        },
        success: {
          duration: 3000,
          iconTheme: {
            primary: '#10b981',
            secondary: '#fff',
          },
        },
        error: {
          duration: 5000,
          iconTheme: {
            primary: '#ef4444',
            secondary: '#fff',
          },
        },
      }}
    />
  )
}

/**
 * Custom toast utilities with consistent styling and messaging
 */
export const toastUtils = {
  /**
   * Show success toast with checkmark icon
   */
  success: (message: string) => {
    return toast.success(message, {
      icon: '✅',
    })
  },

  /**
   * Show error toast with X icon and longer duration
   */
  error: (message: string) => {
    return toast.error(message, {
      icon: '❌',
      duration: 5000,
    })
  },

  /**
   * Show info toast with info icon
   */
  info: (message: string) => {
    return toast(message, {
      icon: 'ℹ️',
      duration: 3000,
    })
  },

  /**
   * Show loading toast - returns toast ID for dismissal
   */
  loading: (message: string = 'Loading...') => {
    return toast.loading(message, {
      icon: '⏳',
    })
  },

  /**
   * Dismiss specific toast by ID
   */
  dismiss: (toastId?: string) => {
    toast.dismiss(toastId)
  },

  /**
   * Promise toast - automatically handles loading, success, and error states
   */
  promise: <T,>(
    promise: Promise<T>,
    {
      loading,
      success,
      error,
    }: {
      loading: string
      success: string | ((data: T) => string)
      error: string | ((err: any) => string)
    }
  ) => {
    return toast.promise(promise, {
      loading,
      success,
      error,
    })
  },

  /**
   * Form submission toasts - common patterns
   */
  form: {
    submitting: () => toastUtils.loading('Saving...'),
    success: (itemType: string) => toastUtils.success(`${itemType} saved successfully!`),
    error: (itemType: string, error?: string) => 
      toastUtils.error(error || `Failed to save ${itemType.toLowerCase()}. Please try again.`),
    deleting: () => toastUtils.loading('Deleting...'),
    deleted: (itemType: string) => toastUtils.success(`${itemType} deleted successfully!`),
    deleteError: (itemType: string) => 
      toastUtils.error(`Failed to delete ${itemType.toLowerCase()}. Please try again.`),
  },

  /**
   * API call toasts - common patterns
   */
  api: {
    fetching: () => toastUtils.loading('Loading data...'),
    fetchError: () => toastUtils.error('Failed to load data. Please refresh and try again.'),
    networkError: () => toastUtils.error('Network error. Please check your connection and try again.'),
    timeout: () => toastUtils.error('Request timed out. Please try again.'),
    serverError: () => toastUtils.error('Server error. Please try again later.'),
  }
}

/**
 * Utility to handle common API response patterns with toasts
 */
export function handleApiResponse<T>(
  response: { success: boolean; data?: T; error?: string },
  {
    successMessage,
    errorPrefix = 'Error',
  }: {
    successMessage?: string
    errorPrefix?: string
  } = {}
): T | null {
  if (response.success && response.data) {
    if (successMessage) {
      toastUtils.success(successMessage)
    }
    return response.data
  } else {
    toastUtils.error(response.error || `${errorPrefix}: Something went wrong`)
    return null
  }
}