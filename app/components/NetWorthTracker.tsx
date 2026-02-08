"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import AccountList from './AccountList'
import NetWorthChart from './NetWorthChart'
import AllocationBreakdown from './AllocationBreakdown'
import AddAccountForm from './AddAccountForm'

export interface Account {
  _id: string
  name: string
  type: 'retirement' | 'crypto' | 'brokerage' | 'savings' | 'checking' | 'other'
  balance: number
  lastUpdated: number
  createdAt: number
}

export default function NetWorthTracker() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch accounts from API
  useEffect(() => {
    fetchAccounts()
  }, [])

  const fetchAccounts = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/accounts')
      const data = await response.json()
      
      if (data.success) {
        setAccounts(data.accounts || [])
      } else {
        setError(data.error || 'Failed to fetch accounts')
      }
    } catch (err) {
      console.error('Error fetching accounts:', err)
      setError('Failed to fetch accounts')
    } finally {
      setLoading(false)
    }
  }

  const totalNetWorth = accounts.reduce((sum, account) => sum + account.balance, 0)

  // Callback for when a new account is added
  const handleAccountAdded = () => {
    fetchAccounts() // Refresh the accounts list
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-muted-foreground py-8">
              Loading net worth data...
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-red-500 py-8">
              Error: {error}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Net Worth Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Net Worth Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-primary mb-2">
            ${totalNetWorth.toLocaleString('en-US')}
          </div>
          <p className="text-sm text-muted-foreground">
            Total across {accounts.length} accounts
          </p>
        </CardContent>
      </Card>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <NetWorthChart />
        <AllocationBreakdown accounts={accounts} />
      </div>

      {/* Accounts and Add Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AccountList accounts={accounts} />
        </div>
        <div>
          <AddAccountForm onAccountAdded={handleAccountAdded} />
        </div>
      </div>
    </div>
  )
}