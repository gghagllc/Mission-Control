"use client"

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import type { Account } from './NetWorthTracker'

interface AllocationBreakdownProps {
  accounts: Account[]
}

interface AllocationData {
  name: string
  value: number
  color: string
  percentage: number
}

export default function AllocationBreakdown({ accounts }: AllocationBreakdownProps) {
  const totalValue = accounts.reduce((sum, account) => sum + account.balance, 0)

  // Group accounts by category
  const allocation: AllocationData[] = [
    {
      name: 'Retirement',
      value: accounts.filter(a => a.type === 'retirement').reduce((sum, a) => sum + a.balance, 0),
      color: '#8884d8',
      percentage: 0
    },
    {
      name: 'Investments',
      value: accounts.filter(a => ['brokerage', 'crypto'].includes(a.type)).reduce((sum, a) => sum + a.balance, 0),
      color: '#82ca9d',
      percentage: 0
    },
    {
      name: 'Liquid',
      value: accounts.filter(a => ['savings', 'checking'].includes(a.type)).reduce((sum, a) => sum + a.balance, 0),
      color: '#ffc658',
      percentage: 0
    },
    {
      name: 'Other',
      value: accounts.filter(a => a.type === 'other').reduce((sum, a) => sum + a.balance, 0),
      color: '#ff7300',
      percentage: 0
    }
  ].map(item => ({
    ...item,
    percentage: totalValue > 0 ? (item.value / totalValue) * 100 : 0
  })).filter(item => item.value > 0) // Only show categories with values

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    if (percent < 0.05) return null // Don't show labels for very small slices
    
    const RADIAN = Math.PI / 180
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5
    const x = cx + radius * Math.cos(-midAngle * RADIAN)
    const y = cy + radius * Math.sin(-midAngle * RADIAN)

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize="12"
        fontWeight="bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    )
  }

  const formatTooltip = (value: number | undefined, name: string | undefined) => {
    if (value === undefined) return ['$0', name || 'Unknown']
    return [
      `$${value.toLocaleString('en-US')}`,
      name || 'Unknown'
    ]
  }

  if (totalValue === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Asset Allocation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            <div className="text-center">
              <p className="text-sm">No accounts to display</p>
              <p className="text-xs mt-1">Add accounts to see allocation breakdown</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Asset Allocation</CardTitle>
        <p className="text-sm text-muted-foreground">
          Distribution across account types
        </p>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={allocation}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomLabel}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {allocation.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={formatTooltip}
                contentStyle={{
                  backgroundColor: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px',
                  fontSize: '12px'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend and Details */}
        <div className="space-y-3 mt-4">
          {allocation.map((item) => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: item.color }}
                ></div>
                <span className="text-sm font-medium">{item.name}</span>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold">
                  ${item.value.toLocaleString('en-US')}
                </div>
                <div className="text-xs text-muted-foreground">
                  {item.percentage.toFixed(1)}%
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Allocation Summary */}
        <div className="mt-4 pt-4 border-t">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-xs text-muted-foreground">Retirement</div>
              <div className="text-sm font-semibold">
                {allocation.find(a => a.name === 'Retirement')?.percentage.toFixed(0) || 0}%
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Investments</div>
              <div className="text-sm font-semibold">
                {allocation.find(a => a.name === 'Investments')?.percentage.toFixed(0) || 0}%
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Liquid</div>
              <div className="text-sm font-semibold">
                {allocation.find(a => a.name === 'Liquid')?.percentage.toFixed(0) || 0}%
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Other</div>
              <div className="text-sm font-semibold">
                {allocation.find(a => a.name === 'Other')?.percentage.toFixed(0) || 0}%
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}