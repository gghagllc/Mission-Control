"use client"

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toastUtils } from '@/components/ui/ToastProvider'
import { accountSchema, type AccountFormData, formHelpers } from '@/lib/validations'
import { formatCurrency, withRetry } from '@/lib/utils'
import { Loader2, DollarSign, AlertCircle, CheckCircle, Info } from 'lucide-react'
import type { Account } from './NetWorthTracker'

interface AddAccountFormProps {
  onAccountAdded?: () => void
}

/**
 * Enhanced Add Account Form with Phase D improvements:
 * - Comprehensive form validation using Zod
 * - Loading states and UX polish
 * - Toast notifications
 * - Error handling with retry logic
 * - Accessibility features
 * - Mobile responsive design
 * - Real-time validation feedback
 */
export default function AddAccountForm({ onAccountAdded }: AddAccountFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  
  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isDirty },
    watch,
    reset,
    setError,
    clearErrors
  } = useForm<AccountFormData>({
    resolver: zodResolver(accountSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      type: 'checking',
      balance: 0
    }
  })

  // Watch form values for preview
  const watchedValues = watch()

  const accountTypes: { value: Account['type'], label: string, icon: string, description: string }[] = [
    { value: 'checking', label: 'Checking Account', icon: '💳', description: 'Daily spending account' },
    { value: 'savings', label: 'Savings Account', icon: '💰', description: 'Emergency fund or savings' },
    { value: 'brokerage', label: 'Brokerage Account', icon: '📈', description: 'Investment portfolio' },
    { value: 'retirement', label: 'Retirement Account', icon: '🏦', description: '401(k), IRA, pension' },
    { value: 'crypto', label: 'Crypto Wallet', icon: '₿', description: 'Digital assets' },
    { value: 'other', label: 'Other', icon: '💼', description: 'Other financial accounts' }
  ]

  const onSubmit = async (data: AccountFormData) => {
    setIsSubmitting(true)
    setSubmitSuccess(false)
    clearErrors()

    const loadingToast = toastUtils.form.submitting()

    try {
      const response = await withRetry(
        async () => {
          const res = await fetch('/api/accounts', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
            signal: AbortSignal.timeout(10000)
          })

          if (!res.ok) {
            throw new Error(`HTTP ${res.status}: ${res.statusText}`)
          }

          return res.json()
        },
        2,
        1000
      )

      toastUtils.dismiss(loadingToast)

      if (response.success) {
        // Success state
        setSubmitSuccess(true)
        toastUtils.form.success('Account')
        
        // Reset form after brief delay to show success state
        setTimeout(() => {
          reset()
          setSubmitSuccess(false)
        }, 1500)
        
        // Notify parent component
        if (onAccountAdded) {
          onAccountAdded()
        }
      } else {
        throw new Error(response.error || 'Failed to add account')
      }
    } catch (error) {
      console.error('Error adding account:', error)
      toastUtils.dismiss(loadingToast)
      
      let errorMessage = 'Failed to add account. Please try again.'
      
      if (error instanceof Error) {
        if (error.message.includes('timeout')) {
          errorMessage = 'Request timed out. Please try again.'
        } else if (error.message.includes('fetch')) {
          errorMessage = 'Network error. Please check your connection.'
        } else if (error.message.includes('duplicate') || error.message.includes('exists')) {
          errorMessage = 'An account with this name already exists.'
          setError('name', { 
            type: 'manual', 
            message: 'Account name already exists' 
          })
        } else {
          errorMessage = error.message
        }
      }
      
      toastUtils.form.error('account', errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  const selectedAccountType = accountTypes.find(type => type.value === watchedValues.type)
  const hasValidPreview = watchedValues.name?.trim() && watchedValues.balance > 0

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <span>Add New Account</span>
          {submitSuccess && (
            <CheckCircle className="h-5 w-5 text-green-500" />
          )}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Track a new financial account to monitor your net worth
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Account Name Field */}
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium flex items-center gap-1">
              Account Name
              <span className="text-red-500" aria-label="required">*</span>
            </label>
            <Input
              id="name"
              placeholder="e.g., Chase Checking, Fidelity 401k"
              disabled={isSubmitting || submitSuccess}
              className={formHelpers.getErrorClass(errors, 'name')}
              aria-invalid={formHelpers.hasError(errors, 'name')}
              aria-describedby={errors.name ? 'name-error' : undefined}
              {...register('name')}
            />
            {errors.name && (
              <p 
                id="name-error" 
                role="alert" 
                className="text-sm text-red-600 flex items-center gap-1"
              >
                <AlertCircle className="h-3 w-3" />
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Account Type Field */}
          <div className="space-y-2">
            <label htmlFor="type" className="text-sm font-medium flex items-center gap-1">
              Account Type
              <span className="text-red-500" aria-label="required">*</span>
            </label>
            <select
              id="type"
              disabled={isSubmitting || submitSuccess}
              className={`flex h-10 w-full rounded-md border px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${formHelpers.getErrorClass(errors, 'type')}`}
              aria-invalid={formHelpers.hasError(errors, 'type')}
              {...register('type')}
            >
              {accountTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.icon} {type.label}
                </option>
              ))}
            </select>
            {selectedAccountType && (
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Info className="h-3 w-3" />
                {selectedAccountType.description}
              </p>
            )}
            {errors.type && (
              <p role="alert" className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.type.message}
              </p>
            )}
          </div>

          {/* Current Balance Field */}
          <div className="space-y-2">
            <label htmlFor="balance" className="text-sm font-medium flex items-center gap-1">
              Current Balance
              <span className="text-red-500" aria-label="required">*</span>
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                id="balance"
                type="number"
                step="0.01"
                min="0"
                max="999999999.99"
                placeholder="0.00"
                disabled={isSubmitting || submitSuccess}
                className={`pl-10 ${formHelpers.getErrorClass(errors, 'balance')}`}
                aria-invalid={formHelpers.hasError(errors, 'balance')}
                aria-describedby={errors.balance ? 'balance-error' : 'balance-help'}
                {...register('balance', { valueAsNumber: true })}
              />
            </div>
            <p id="balance-help" className="text-xs text-muted-foreground">
              Enter the current balance in USD
            </p>
            {errors.balance && (
              <p 
                id="balance-error" 
                role="alert" 
                className="text-sm text-red-600 flex items-center gap-1"
              >
                <AlertCircle className="h-3 w-3" />
                {errors.balance.message}
              </p>
            )}
          </div>

          {/* Live Preview */}
          {hasValidPreview && !errors.name && !errors.balance && (
            <div className="p-4 border-2 border-dashed border-gray-200 rounded-lg bg-gray-50/50 space-y-2">
              <h4 className="text-sm font-medium text-gray-700 flex items-center gap-1">
                <span>Preview:</span>
              </h4>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-xl" role="img" aria-label="account type">
                    {selectedAccountType?.icon}
                  </span>
                  <div>
                    <div className="font-medium text-gray-900">
                      {watchedValues.name}
                    </div>
                    <div className="text-sm text-gray-600">
                      {selectedAccountType?.label}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-gray-900">
                    {formatCurrency(watchedValues.balance || 0)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <Button 
            type="submit" 
            className="w-full h-11 text-base font-medium"
            disabled={isSubmitting || submitSuccess || !isValid || !isDirty}
            aria-describedby="submit-help"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Adding Account...
              </>
            ) : submitSuccess ? (
              <>
                <CheckCircle className="mr-2 h-4 w-4" />
                Account Added!
              </>
            ) : (
              <>
                <DollarSign className="mr-2 h-4 w-4" />
                Add Account
              </>
            )}
          </Button>
          
          {(!isValid || !isDirty) && (
            <p id="submit-help" className="text-xs text-center text-muted-foreground">
              Please fill in all required fields to continue
            </p>
          )}
        </form>

        {/* Help Section */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-lg">
          <h4 className="text-sm font-medium text-blue-900 mb-2 flex items-center gap-1">
            <Info className="h-4 w-4" />
            How it works
          </h4>
          <ul className="text-xs text-blue-800 space-y-1 pl-5 list-disc">
            <li>Add your financial accounts to track your total net worth</li>
            <li>Daily snapshots are automatically created for historical tracking</li>
            <li>All data is stored securely and never shared</li>
            <li>You can edit or delete accounts anytime from the account list</li>
          </ul>
        </div>

        {/* Success Message */}
        {submitSuccess && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <h4 className="text-sm font-medium text-green-900">
                  Account added successfully!
                </h4>
                <p className="text-xs text-green-700 mt-1">
                  Your new account is now being tracked. The form will reset automatically.
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}