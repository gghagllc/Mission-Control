/**
 * Form validation schemas using Zod
 * Provides consistent validation rules and error messages across all forms
 */
import { z } from 'zod'

/**
 * Activity form validation
 */
export const activitySchema = z.object({
  action: z.string()
    .min(1, 'Action is required')
    .max(100, 'Action must be less than 100 characters'),
  description: z.string()
    .min(1, 'Description is required')
    .max(500, 'Description must be less than 500 characters'),
  tags: z.string()
    .optional()
    .transform((val) => val ? val.split(',').map(t => t.trim()).filter(Boolean) : []),
  metadata: z.record(z.any()).optional()
})

export type ActivityFormData = z.infer<typeof activitySchema>

/**
 * Task form validation
 */
export const taskSchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .max(200, 'Title must be less than 200 characters'),
  description: z.string()
    .max(1000, 'Description must be less than 1000 characters')
    .optional(),
  dueDate: z.string()
    .min(1, 'Due date is required')
    .refine((date) => {
      const d = new Date(date)
      return !isNaN(d.getTime()) && d >= new Date(new Date().setHours(0, 0, 0, 0))
    }, 'Due date must be today or in the future'),
  priority: z.enum(['low', 'medium', 'high'], {
    errorMap: () => ({ message: 'Priority must be low, medium, or high' })
  }),
  status: z.enum(['todo', 'in_progress', 'done', 'cancelled']).default('todo')
})

export type TaskFormData = z.infer<typeof taskSchema>

/**
 * Account form validation
 */
export const accountSchema = z.object({
  name: z.string()
    .min(1, 'Account name is required')
    .max(100, 'Account name must be less than 100 characters')
    .regex(/^[a-zA-Z0-9\s\-_.]+$/, 'Account name contains invalid characters'),
  type: z.enum(['retirement', 'crypto', 'brokerage', 'savings', 'checking', 'other'], {
    errorMap: () => ({ message: 'Please select a valid account type' })
  }),
  balance: z.number()
    .min(0, 'Balance cannot be negative')
    .max(999999999.99, 'Balance is too large')
    .transform((val) => Math.round(val * 100) / 100) // Round to 2 decimal places
})

export type AccountFormData = z.infer<typeof accountSchema>

/**
 * Search form validation
 */
export const searchSchema = z.object({
  query: z.string()
    .min(1, 'Search query is required')
    .max(100, 'Search query must be less than 100 characters'),
  type: z.enum(['all', 'pdf', 'doc', 'txt', 'image']).default('all')
})

export type SearchFormData = {
  query: string
  type: 'all' | 'pdf' | 'doc' | 'txt' | 'image'
}

/**
 * Common validation helpers
 */
export const validationHelpers = {
  /**
   * Validate email format
   */
  email: z.string().email('Please enter a valid email address'),
  
  /**
   * Validate URL format
   */
  url: z.string().url('Please enter a valid URL'),
  
  /**
   * Validate phone number (basic)
   */
  phone: z.string().regex(
    /^[\+]?[1-9][\d]{0,15}$/,
    'Please enter a valid phone number'
  ),
  
  /**
   * Validate date string in YYYY-MM-DD format
   */
  dateString: z.string().regex(
    /^\d{4}-\d{2}-\d{2}$/,
    'Date must be in YYYY-MM-DD format'
  ),
  
  /**
   * Validate currency amount (up to 2 decimal places)
   */
  currency: z.number()
    .min(0, 'Amount cannot be negative')
    .max(999999999.99, 'Amount is too large')
    .transform((val) => Math.round(val * 100) / 100),
  
  /**
   * Validate percentage (0-100)
   */
  percentage: z.number()
    .min(0, 'Percentage cannot be negative')
    .max(100, 'Percentage cannot exceed 100'),
  
  /**
   * Validate tag list (comma-separated)
   */
  tagList: z.string()
    .transform((val) => val.split(',').map(t => t.trim()).filter(Boolean))
    .refine((tags) => tags.length <= 10, 'Maximum 10 tags allowed')
    .refine(
      (tags) => tags.every(tag => tag.length <= 30),
      'Each tag must be less than 30 characters'
    )
}

/**
 * Error message formatters
 */
export const errorMessages = {
  required: (field: string) => `${field} is required`,
  minLength: (field: string, min: number) => `${field} must be at least ${min} characters`,
  maxLength: (field: string, max: number) => `${field} must be less than ${max} characters`,
  email: 'Please enter a valid email address',
  url: 'Please enter a valid URL',
  number: 'Please enter a valid number',
  positive: 'Value must be positive',
  future: 'Date must be in the future',
  past: 'Date must be in the past'
}

/**
 * Form state helpers for common patterns
 */
export const formHelpers = {
  /**
   * Get field error message
   */
  getError: (errors: any, field: string): string | undefined => {
    return errors[field]?.message
  },
  
  /**
   * Check if field has error
   */
  hasError: (errors: any, field: string): boolean => {
    return !!errors[field]
  },
  
  /**
   * Get field error class names
   */
  getErrorClass: (errors: any, field: string): string => {
    return errors[field] ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
  }
}