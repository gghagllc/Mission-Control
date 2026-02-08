"use client"

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import AccountList from './AccountList'
import NetWorthChart from './NetWorthChart'
import AllocationBreakdown from './AllocationBreakdown'
import AddAccountForm from './AddAccountForm'

export interface Account {
  id: string
  name: string
  type: 'retirement' | 'crypto' | 'brokerage' | 'savings' | 'checking'
  balance: number
  lastUpdated: Date
}

// Mock data
export const mockAccounts: Account[] = [
  {
    id: '1',
    name: '401k - Fidelity',
    type: 'retirement',
    balance: 125000,
    lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 24) // Yesterday
  },
  {
    id: '2',
    name: 'Roth IRA - Vanguard',
    type: 'retirement',
    balance: 45000,
    lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 24) // Yesterday
  },
  {
    id: '3',
    name: 'Crypto Portfolio',
    type: 'crypto',
    balance: 28000,
    lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 2) // 2 hours ago
  },
  {
    id: '4',
    name: 'E*Trade Brokerage',
    type: 'brokerage',
    balance: 67500,
    lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 24) // Yesterday
  },
  {
    id: '5',
    name: 'High Yield Savings',
    type: 'savings',
    balance: 15000,
    lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3) // 3 days ago
  },
  {
    id: '6',
    name: 'Checking Account',
    type: 'checking',
    balance: 3500,
    lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 12) // 12 hours ago
  }
]

export default function NetWorthTracker() {
  const totalNetWorth = mockAccounts.reduce((sum, account) => sum + account.balance, 0)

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
            Total across {mockAccounts.length} accounts
          </p>
        </CardContent>
      </Card>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <NetWorthChart />
        <AllocationBreakdown accounts={mockAccounts} />
      </div>

      {/* Accounts and Add Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AccountList accounts={mockAccounts} />
        </div>
        <div>
          <AddAccountForm />
        </div>
      </div>
    </div>
  )
}