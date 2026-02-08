"use client"

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import type { Account } from './NetWorthTracker'

interface AccountListProps {
  accounts: Account[]
}

export default function AccountList({ accounts }: AccountListProps) {
  const getAccountTypeColor = (type: Account['type']) => {
    switch (type) {
      case 'retirement': return 'bg-blue-100 text-blue-800'
      case 'crypto': return 'bg-purple-100 text-purple-800'
      case 'brokerage': return 'bg-green-100 text-green-800'
      case 'savings': return 'bg-yellow-100 text-yellow-800'
      case 'checking': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getAccountTypeIcon = (type: Account['type']) => {
    switch (type) {
      case 'retirement': return '🏦'
      case 'crypto': return '₿'
      case 'brokerage': return '📈'
      case 'savings': return '💰'
      case 'checking': return '💳'
      default: return '💼'
    }
  }

  const handleEditAccount = (accountId: string) => {
    // Mock edit handler - would open edit form in real implementation
    console.log('Edit account:', accountId)
    alert(`Edit account ${accountId} - This would open an edit form in Phase C`)
  }

  const handleDeleteAccount = (accountId: string, accountName: string) => {
    // Mock delete handler
    console.log('Delete account:', accountId)
    if (confirm(`Are you sure you want to delete "${accountName}"?`)) {
      alert(`Delete account ${accountId} - This would remove the account in Phase C`)
    }
  }

  // Sort accounts by balance (highest first)
  const sortedAccounts = [...accounts].sort((a, b) => b.balance - a.balance)

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Accounts</CardTitle>
        <p className="text-sm text-muted-foreground">
          {accounts.length} accounts • Total: ${accounts.reduce((sum, acc) => sum + acc.balance, 0).toLocaleString('en-US')}
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {sortedAccounts.map((account) => (
            <div 
              key={account.id}
              className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{getAccountTypeIcon(account.type)}</span>
                  <h3 className="font-medium text-sm">{account.name}</h3>
                  <Badge className={`text-xs ${getAccountTypeColor(account.type)}`}>
                    {account.type}
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="text-lg font-semibold text-primary">
                    ${account.balance.toLocaleString('en-US')}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Updated {format(account.lastUpdated, 'MMM d, h:mm a')}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 ml-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEditAccount(account.id)}
                >
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteAccount(account.id, account.name)}
                  className="text-destructive hover:text-destructive"
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}

          {accounts.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-2">No accounts added yet</p>
              <p className="text-xs text-muted-foreground">
                Add your first account using the form on the right
              </p>
            </div>
          )}
        </div>

        {/* Summary Stats */}
        {accounts.length > 0 && (
          <div className="mt-6 pt-4 border-t">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-sm text-muted-foreground">Retirement</div>
                <div className="text-lg font-semibold">
                  ${accounts
                    .filter(a => a.type === 'retirement')
                    .reduce((sum, a) => sum + a.balance, 0)
                    .toLocaleString('en-US')}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Investments</div>
                <div className="text-lg font-semibold">
                  ${accounts
                    .filter(a => ['brokerage', 'crypto'].includes(a.type))
                    .reduce((sum, a) => sum + a.balance, 0)
                    .toLocaleString('en-US')}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Liquid</div>
                <div className="text-lg font-semibold">
                  ${accounts
                    .filter(a => ['savings', 'checking'].includes(a.type))
                    .reduce((sum, a) => sum + a.balance, 0)
                    .toLocaleString('en-US')}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Accounts</div>
                <div className="text-lg font-semibold">
                  {accounts.length}
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}