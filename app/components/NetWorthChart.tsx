"use client"

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface NetWorthDataPoint {
  date: string
  netWorth: number
  retirement: number
  investments: number
  liquid: number
}

// Mock historical net worth data
const mockNetWorthData: NetWorthDataPoint[] = [
  {
    date: '2024-01-01',
    netWorth: 250000,
    retirement: 150000,
    investments: 75000,
    liquid: 25000
  },
  {
    date: '2024-01-15',
    netWorth: 255000,
    retirement: 152000,
    investments: 78000,
    liquid: 25000
  },
  {
    date: '2024-02-01',
    netWorth: 262000,
    retirement: 158000,
    investments: 82000,
    liquid: 22000
  },
  {
    date: '2024-02-15',
    netWorth: 268000,
    retirement: 162000,
    investments: 85000,
    liquid: 21000
  },
  {
    date: '2024-03-01',
    netWorth: 275000,
    retirement: 165000,
    investments: 88000,
    liquid: 22000
  },
  {
    date: '2024-03-15',
    netWorth: 272000,
    retirement: 166000,
    investments: 85000,
    liquid: 21000
  },
  {
    date: '2024-04-01',
    netWorth: 278000,
    retirement: 168000,
    investments: 89000,
    liquid: 21000
  },
  {
    date: '2024-04-15',
    netWorth: 282000,
    retirement: 169000,
    investments: 92000,
    liquid: 21000
  },
  {
    date: '2024-05-01',
    netWorth: 285000,
    retirement: 170000,
    investments: 95000,
    liquid: 20000
  },
  {
    date: '2024-05-15',
    netWorth: 284000,
    retirement: 170000,
    investments: 95500,
    liquid: 18500
  }
]

export default function NetWorthChart() {
  // Calculate growth
  const firstValue = mockNetWorthData[0]?.netWorth || 0
  const lastValue = mockNetWorthData[mockNetWorthData.length - 1]?.netWorth || 0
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>Net Worth Trend</CardTitle>
        <div className="flex items-center gap-4">
          <div className="text-sm text-muted-foreground">
            Current: <span className="font-semibold">${lastValue.toLocaleString('en-US')}</span>
          </div>
          <div className={`text-sm ${growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {growth >= 0 ? '+' : ''}${growth.toLocaleString('en-US')} ({growthPercentage > 0 ? '+' : ''}{growthPercentage.toFixed(1)}%)
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockNetWorthData}>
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