"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface NetWorthDataPoint {
  date: string
  netWorth: number
  retirement: number
  investments: number
  liquid: number
}

interface NetWorthSnapshot {
  _id: string
  totalNetWorth: number
  timestamp: number
  accountBreakdown: Array<{
    accountId: string
    name: string
    type: string
    balance: number
  }>
}

export default function NetWorthChart() {
  const [chartData, setChartData] = useState<NetWorthDataPoint[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch net worth history from API
  useEffect(() => {
    const fetchNetWorthHistory = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/networth?action=history&limit=30')
        const data = await response.json()
        
        if (data.success && data.history.length > 0) {
          const processedData = data.history
            .reverse() // Show oldest to newest
            .map((snapshot: NetWorthSnapshot) => {
              // Calculate breakdown by account type
              const breakdown = snapshot.accountBreakdown.reduce(
                (acc, account) => {
                  switch (account.type) {
                    case 'retirement':
                      acc.retirement += account.balance
                      break
                    case 'crypto':
                    case 'brokerage':
                      acc.investments += account.balance
                      break
                    case 'savings':
                    case 'checking':
                      acc.liquid += account.balance
                      break
                  }
                  return acc
                },
                { retirement: 0, investments: 0, liquid: 0 }
              )

              return {
                date: new Date(snapshot.timestamp).toISOString().split('T')[0],
                netWorth: snapshot.totalNetWorth,
                ...breakdown
              }
            })
          setChartData(processedData)
        } else if (data.success && data.history.length === 0) {
          // No history yet, show empty state
          setChartData([])
        } else {
          setError(data.error || 'Failed to fetch net worth history')
        }
      } catch (err) {
        console.error('Error fetching net worth history:', err)
        setError('Failed to fetch net worth history')
      } finally {
        setLoading(false)
      }
    }

    fetchNetWorthHistory()
  }, [])

  // Calculate growth
  const firstValue = chartData[0]?.netWorth || 0
  const lastValue = chartData[chartData.length - 1]?.netWorth || 0
  const growth = lastValue - firstValue
  const growthPercentage = firstValue > 0 ? (growth / firstValue) * 100 : 0

  const formatCurrency = (value: number) => {
    return `$${(value / 1000).toFixed(0)}k`
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    })
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="h-64 flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              Loading chart data...
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="h-64 flex items-center justify-center">
            <div className="text-center text-red-500">
              Error: {error}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Net Worth Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <p className="mb-2">No historical data yet</p>
              <p className="text-sm">Add some accounts and wait for daily snapshots to see your trend</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Net Worth Trend</CardTitle>
        <div className="flex items-center gap-4">
          <div className="text-sm text-muted-foreground">
            Current: <span className="font-semibold">${lastValue.toLocaleString('en-US')}</span>
          </div>
          {chartData.length > 1 && (
            <div className={`text-sm ${growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {growth >= 0 ? '+' : ''}${growth.toLocaleString('en-US')} ({growthPercentage > 0 ? '+' : ''}{growthPercentage.toFixed(1)}%)
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="date" 
                tickFormatter={formatDate}
                className="text-xs"
              />
              <YAxis 
                tickFormatter={formatCurrency}
                className="text-xs"
              />
              <Tooltip
                formatter={(value: number | undefined, name: string | undefined) => [
                  `$${(value || 0).toLocaleString('en-US')}`,
                  name === 'netWorth' ? 'Net Worth' :
                  name === 'retirement' ? 'Retirement' :
                  name === 'investments' ? 'Investments' : 'Liquid'
                ]}
                labelFormatter={(label) => formatDate(label)}
                contentStyle={{
                  backgroundColor: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px',
                  fontSize: '12px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="netWorth" 
                stroke="hsl(var(--primary))" 
                strokeWidth={3}
                dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: 'hsl(var(--primary))', strokeWidth: 2 }}
              />
              <Line 
                type="monotone" 
                dataKey="retirement" 
                stroke="#8884d8" 
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
              <Line 
                type="monotone" 
                dataKey="investments" 
                stroke="#82ca9d" 
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
              <Line 
                type="monotone" 
                dataKey="liquid" 
                stroke="#ffc658" 
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-4 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-0.5 bg-primary"></div>
            <span>Net Worth</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-0.5 bg-[#8884d8] opacity-70" style={{ background: 'repeating-linear-gradient(to right, #8884d8 0, #8884d8 2px, transparent 2px, transparent 4px)' }}></div>
            <span>Retirement</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-0.5 bg-[#82ca9d] opacity-70" style={{ background: 'repeating-linear-gradient(to right, #82ca9d 0, #82ca9d 2px, transparent 2px, transparent 4px)' }}></div>
            <span>Investments</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-0.5 bg-[#ffc658] opacity-70" style={{ background: 'repeating-linear-gradient(to right, #ffc658 0, #ffc658 2px, transparent 2px, transparent 4px)' }}></div>
            <span>Liquid</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}