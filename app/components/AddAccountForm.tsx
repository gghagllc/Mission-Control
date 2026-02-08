"use client"

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Account } from './NetWorthTracker'

interface AddAccountFormProps {
  onAccountAdded?: () => void
}

export default function AddAccountForm({ onAccountAdded }: AddAccountFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    type: 'checking' as Account['type'],
    balance: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const accountTypes: { value: Account['type'], label: string, icon: string }[] = [
    { value: 'checking', label: 'Checking Account', icon: '💳' },
    { value: 'savings', label: 'Savings Account', icon: '💰' },
    { value: 'brokerage', label: 'Brokerage Account', icon: '📈' },
    { value: 'retirement', label: 'Retirement Account', icon: '🏦' },
    { value: 'crypto', label: 'Crypto Wallet', icon: '₿' },
    { value: 'other', label: 'Other', icon: '💼' }
  ]

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, type: e.target.value as Account['type'] }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate form
    if (!formData.name.trim() || !formData.balance.trim()) {
      setError('Please fill in all fields')
      return
    }

    const balance = parseFloat(formData.balance)
    if (isNaN(balance) || balance < 0) {
      setError('Please enter a valid balance')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      const response = await fetch('/api/accounts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          type: formData.type,
          balance: balance
        })
      })

      const data = await response.json()

      if (data.success) {
        // Reset form
        setFormData({
          name: '',
          type: 'checking',
          balance: ''
        })
        
        // Notify parent component to refresh data
        if (onAccountAdded) {
          onAccountAdded()
        }
      } else {
        setError(data.error || 'Failed to add account')
      }
    } catch (error) {
      console.error('Error adding account:', error)
      setError('Network error. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const selectedAccountType = accountTypes.find(type => type.value === formData.type)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New Account</CardTitle>
        <p className="text-sm text-muted-foreground">
          Track a new financial account
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Error Display */}
          {error && (
            <div className="p-3 border border-red-200 rounded-lg bg-red-50 text-red-800 text-sm">
              {error}
            </div>
          )}
          
          {/* Account Name */}
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium">
              Account Name
            </label>
            <Input
              id="name"
              name="name"
              placeholder="e.g., Chase Checking, 401k Fidelity"
              value={formData.name}
              onChange={handleInputChange}
              disabled={isSubmitting}
            />
          </div>

          {/* Account Type */}
          <div className="space-y-2">
            <label htmlFor="type" className="text-sm font-medium">
              Account Type
            </label>
            <select
              id="type"
              name="type"
              value={formData.type}
              onChange={handleTypeChange}
              disabled={isSubmitting}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {accountTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.icon} {type.label}
                </option>
              ))}
            </select>
          </div>

          {/* Current Balance */}
          <div className="space-y-2">
            <label htmlFor="balance" className="text-sm font-medium">
              Current Balance
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                $
              </span>
              <Input
                id="balance"
                name="balance"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={formData.balance}
                onChange={handleInputChange}
                disabled={isSubmitting}
                className="pl-7"
              />
            </div>
          </div>

          {/* Preview */}
          {formData.name && formData.balance && (
            <div className="p-3 border rounded-lg bg-accent/10">
              <h4 className="text-sm font-medium mb-1">Preview:</h4>
              <div className="flex items-center gap-2">
                <span className="text-lg">{selectedAccountType?.icon}</span>
                <span className="text-sm">{formData.name}</span>
              </div>
              <div className="text-sm text-muted-foreground mt-1">
                {selectedAccountType?.label} • ${parseFloat(formData.balance || '0').toLocaleString('en-US')}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <Button 
            type="submit" 
            className="w-full" 
            disabled={isSubmitting || !formData.name.trim() || !formData.balance.trim()}
          >
            {isSubmitting ? 'Adding Account...' : 'Add Account'}
          </Button>
        </form>

        {/* Help Text */}
        <div className="mt-4 p-3 bg-muted/50 rounded-lg">
          <h4 className="text-sm font-medium mb-1">💡 Tip</h4>
          <p className="text-xs text-muted-foreground">
            Add your financial accounts to track your total net worth. The system will automatically create daily snapshots for historical tracking.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}