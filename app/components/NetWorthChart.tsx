"use client"

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ChartSkeleton } from '@/components/ui/LoadingSkeleton'
import { toastUtils } from '@/components/ui/ToastProvider'
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts'
import { 
  TrendingUp, 
  TrendingDown, 
  RefreshCw, 
  AlertCircle, 
  BarChart3,
  Calendar,
  Info,
  Minus
} from 'lucide-react'
import { formatCurrency, withRetry, formatRelativeTime } from '@/lib/utils'

interface NetWorthDataPoint {
  date: string
  dateFormatted: string
  timestamp: number
  netWorth: number
  retirement: number
  investments: number
  liquid: number
  other: number
  change?: number
  changePercent?: number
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

type TimeRange = '7d' | '30d' | '90d' | '1y' | 'all'

const TIME_RANGES = [
  { value: '7d' as TimeRange, label: '7 days', limit: 7 },
  { value: '30d' as TimeRange, label: '30 days', limit: 30 },
  { value: '90d' as TimeRange, label: '90 days', limit: 90 },
  { value: '1y' as TimeRange, label: '1 year', limit: 365 },
  { value: 'all' as TimeRange, label: 'All time', limit: undefined }
]

/**
 * Enhanced Net Worth Chart with Phase D improvements:
 * - Smooth loading skeletons and animations
 * - Comprehensive error handling with retry logic
 * - Responsive design for all screen sizes
 * - Enhanced accessibility features
 * - Performance optimizations
 * - Multiple time range options
 * - Better data visualization
 */
export default function NetWorthChart() {
  const [chartData, setChartData] = useState<NetWorthDataPoint[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedRange, setSelectedRange] = useState<TimeRange>('30d')
  const [retryCount, setRetryCount] = useState(0)
  const [refreshing, setRefreshing] = useState(false)

  // Fetch net worth history with enhanced error handling
  const fetchNetWorthHistory = useCallback(async (range: TimeRange = selectedRange) => {
    try {
      setLoading(true)
      setError(null)
      
      const selectedTimeRange = TIME_RANGES.find(r => r.value === range)
      const limit = selectedTimeRange?.limit
      
      const response = await withRetry(
        async () => {
          const params = new URLSearchParams({
            action: 'history',
            ...(limit && { limit: limit.toString() })
          })
          
          const res = await fetch(`/api/networth?${params}`, {
            signal: AbortSignal.timeout(15000)
          })
          
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}: ${res.statusText}`)
          }
          
          return res.json()
        },
        3,
        1000
      )
      
      if (response.success && response.history.length > 0) {
        const processedData = response.history
          .reverse() // Show oldest to newest
          .map((snapshot: NetWorthSnapshot, index: number, array: NetWorthSnapshot[]) => {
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
                  default:
                    acc.other += account.balance
                    break
                }
                return acc
              },
              { retirement: 0, investments: 0, liquid: 0, other: 0 }
            )

            // Calculate change from previous day
            const prevSnapshot = array[index - 1]
            const change = prevSnapshot ? snapshot.totalNetWorth - prevSnapshot.totalNetWorth : 0
            const changePercent = prevSnapshot && prevSnapshot.totalNetWorth > 0 
              ? (change / prevSnapshot.totalNetWorth) * 100 
              : 0

            const date = new Date(snapshot.timestamp)
            return {
              date: date.toISOString().split('T')[0],
              dateFormatted: date.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric',
                year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
              }),
              timestamp: snapshot.timestamp,
              netWorth: snapshot.totalNetWorth,
              change,
              changePercent,
              ...breakdown
            }
          })
        
        setChartData(processedData)
        setRetryCount(0)
      } else if (response.success && response.history.length === 0) {
        setChartData([])
      } else {
        throw new Error(response.error || 'Failed to fetch net worth history')
      }
    } catch (err) {
      console.error('Error fetching net worth history:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch net worth history'
      setError(errorMessage)
      
      // Show appropriate toast
      if (errorMessage.includes('timeout')) {
        toastUtils.api.timeout()
      } else if (errorMessage.includes('fetch')) {
        toastUtils.api.networkError()
      } else {
        toastUtils.api.fetchError()
      }
    } finally {
      setLoading(false)
    }
  }, [selectedRange])

  // Initial fetch and range changes
  useEffect(() => {
    fetchNetWorthHistory(selectedRange)
  }, [selectedRange, fetchNetWorthHistory])

  // Manual refresh
  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchNetWorthHistory()
    setRefreshing(false)
    toastUtils.success('Chart refreshed')
  }

  // Handle retry
  const handleRetry = () => {
    setRetryCount(prev => prev + 1)
    fetchNetWorthHistory()
  }

  // Calculate growth metrics
  const growthMetrics = useMemo(() => {
    if (chartData.length === 0) return null
    
    const firstValue = chartData[0].netWorth
    const lastValue = chartData[chartData.length - 1].netWorth
    const growth = lastValue - firstValue
    const growthPercentage = firstValue > 0 ? (growth / firstValue) * 100 : 0
    
    // Calculate average daily change
    const totalDays = chartData.length - 1
    const avgDailyChange = totalDays > 0 ? growth / totalDays : 0
    
    return {
      firstValue,
      lastValue,
      growth,
      growthPercentage,
      avgDailyChange,
      totalDays
    }
  }, [chartData])

  // Custom tooltip component
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-sm">
          <p className="text-sm font-medium text-gray-900 mb-2">
            {new Date(data.timestamp).toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
          </p>
          <div className="space-y-1 text-xs">
            <div className="flex items-center justify-between gap-4">
              <span className="text-gray-600">Net Worth:</span>
              <span className="font-semibold text-gray-900">
                {formatCurrency(data.netWorth)}
              </span>
            </div>
            {data.change !== 0 && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-gray-600">Change:</span>
                <span className={`font-medium ${data.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {data.change >= 0 ? '+' : ''}{formatCurrency(data.change)}
                </span>
              </div>
            )}
            {data.retirement > 0 && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-gray-600">Retirement:</span>
                <span className="text-purple-600">{formatCurrency(data.retirement)}</span>
              </div>
            )}
            {data.investments > 0 && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-gray-600">Investments:</span>
                <span className="text-green-600">{formatCurrency(data.investments)}</span>
              </div>
            )}
            {data.liquid > 0 && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-gray-600">Liquid:</span>
                <span className="text-blue-600">{formatCurrency(data.liquid)}</span>
              </div>
            )}
            {data.other > 0 && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-gray-600">Other:</span>
                <span className="text-gray-600">{formatCurrency(data.other)}</span>
              </div>
            )}
          </div>
        </div>
      )
    }
    return null
  }

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="space-y-2">
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              <span>Net Worth Trend</span>
              {chartData.length > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {chartData.length} days
                </Badge>
              )}
            </CardTitle>
            
            {/* Growth Metrics */}
            {growthMetrics && (
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <div>
                  Current: <span className="font-semibold">{formatCurrency(growthMetrics.lastValue)}</span>
                </div>
                {chartData.length > 1 && (
                  <div className={`flex items-center gap-1 ${
                    growthMetrics.growth >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {growthMetrics.growth >= 0 ? (
                      <TrendingUp className="h-4 w-4" />
                    ) : (
                      <TrendingDown className="h-4 w-4" />
                    )}
                    <span>
                      {growthMetrics.growth >= 0 ? '+' : ''}{formatCurrency(growthMetrics.growth)}
                      <span className="ml-1">
                        ({growthMetrics.growthPercentage >= 0 ? '+' : ''}{growthMetrics.growthPercentage.toFixed(1)}%)
                      </span>
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
          
          {/* Controls */}
          <div className="flex items-center gap-2">
            <Button
              onClick={handleRefresh}
              variant="outline"
              size="sm"
              disabled={refreshing || loading}
              className="touch-manipulation"
              aria-label="Refresh chart data"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline ml-2">Refresh</span>
            </Button>
          </div>
        </div>
        
        {/* Time Range Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <Calendar className="h-4 w-4 text-gray-500" />
          {TIME_RANGES.map(range => (
            <Button
              key={range.value}
              onClick={() => setSelectedRange(range.value)}
              variant={selectedRange === range.value ? 'default' : 'outline'}
              size="sm"
              className="h-8 text-xs touch-manipulation"
              disabled={loading}
            >
              {range.label}
            </Button>
          ))}
        </div>
      </CardHeader>
      
      <CardContent>
        {/* Loading State */}
        {loading && (
          <div aria-live="polite">
            <ChartSkeleton className="h-80" />
          </div>
        )}
        
        {/* Error State */}
        {error && !loading && (
          <div className="h-80 flex items-center justify-center" role="alert">
            <div className="text-center max-w-md">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Failed to load chart
              </h3>
              <p className="text-gray-600 mb-4">
                {error}
              </p>
              <Button onClick={handleRetry} size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Try Again{retryCount > 0 && ` (${retryCount})`}
              </Button>
            </div>
          </div>
        )}
        
        {/* Empty State */}
        {!loading && !error && chartData.length === 0 && (
          <div className="h-80 flex items-center justify-center">
            <div className="text-center max-w-md">
              <div className="h-24 w-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No historical data yet
              </h3>
              <p className="text-gray-600 text-sm">
                Add some accounts and wait for daily snapshots to see your net worth trend.
              </p>
            </div>
          </div>
        )}
        
        {/* Chart */}
        {!loading && !error && chartData.length > 0 && (
          <div className="space-y-4">
            <div className="h-80" role="img" aria-label="Net worth trend chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart 
                  data={chartData} 
                  margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                >
                  <CartesianGrid 
                    strokeDasharray="3 3" 
                    className="opacity-30" 
                    stroke="hsl(var(--muted-foreground))"
                  />
                  <XAxis 
                    dataKey="dateFormatted"
                    className="text-xs"
                    stroke="hsl(var(--muted-foreground))"
                    tick={{ fontSize: 12 }}
                    interval="preserveStartEnd"
                  />
                  <YAxis 
                    tickFormatter={(value) => formatCurrency(value)}
                    className="text-xs"
                    stroke="hsl(var(--muted-foreground))"
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip 
                    content={<CustomTooltip />}
                    cursor={{ strokeDasharray: "3 3" }}
                  />
                  
                  {/* Main net worth line */}
                  <Line 
                    type="monotone" 
                    dataKey="netWorth" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3}
                    dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                    activeDot={{ 
                      r: 6, 
                      stroke: 'hsl(var(--primary))', 
                      strokeWidth: 2,
                      fill: 'hsl(var(--background))'
                    }}
                    name="Net Worth"
                  />
                  
                  {/* Category breakdown lines */}
                  {chartData.some(d => d.retirement > 0) && (
                    <Line 
                      type="monotone" 
                      dataKey="retirement" 
                      stroke="#8b5cf6" 
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={false}
                      name="Retirement"
                    />
                  )}
                  {chartData.some(d => d.investments > 0) && (
                    <Line 
                      type="monotone" 
                      dataKey="investments" 
                      stroke="#10b981" 
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={false}
                      name="Investments"
                    />
                  )}
                  {chartData.some(d => d.liquid > 0) && (
                    <Line 
                      type="monotone" 
                      dataKey="liquid" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={false}
                      name="Liquid"
                    />
                  )}
                  {chartData.some(d => d.other > 0) && (
                    <Line 
                      type="monotone" 
                      dataKey="other" 
                      stroke="#6b7280" 
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={false}
                      name="Other"
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Enhanced Legend */}
            <div className="flex flex-wrap items-center justify-center gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="text-xs font-medium text-gray-700 mb-2 w-full text-center">
                Account Types:
              </div>
              <div className="flex items-center gap-1">
                <div className="w-4 h-0.5 bg-primary rounded"></div>
                <span className="text-xs text-gray-700 font-medium">Net Worth</span>
              </div>
              {chartData.some(d => d.retirement > 0) && (
                <div className="flex items-center gap-1">
                  <div className="w-4 h-0.5 bg-purple-500 rounded opacity-70" 
                       style={{ backgroundImage: 'repeating-linear-gradient(to right, #8b5cf6 0, #8b5cf6 2px, transparent 2px, transparent 4px)' }}>
                  </div>
                  <span className="text-xs text-gray-600">Retirement</span>
                </div>
              )}
              {chartData.some(d => d.investments > 0) && (
                <div className="flex items-center gap-1">
                  <div className="w-4 h-0.5 bg-green-500 rounded opacity-70"
                       style={{ backgroundImage: 'repeating-linear-gradient(to right, #10b981 0, #10b981 2px, transparent 2px, transparent 4px)' }}>
                  </div>
                  <span className="text-xs text-gray-600">Investments</span>
                </div>
              )}
              {chartData.some(d => d.liquid > 0) && (
                <div className="flex items-center gap-1">
                  <div className="w-4 h-0.5 bg-blue-500 rounded opacity-70"
                       style={{ backgroundImage: 'repeating-linear-gradient(to right, #3b82f6 0, #3b82f6 2px, transparent 2px, transparent 4px)' }}>
                  </div>
                  <span className="text-xs text-gray-600">Liquid</span>
                </div>
              )}
              {chartData.some(d => d.other > 0) && (
                <div className="flex items-center gap-1">
                  <div className="w-4 h-0.5 bg-gray-500 rounded opacity-70"
                       style={{ backgroundImage: 'repeating-linear-gradient(to right, #6b7280 0, #6b7280 2px, transparent 2px, transparent 4px)' }}>
                  </div>
                  <span className="text-xs text-gray-600">Other</span>
                </div>
              )}
            </div>

            {/* Data Summary */}
            {growthMetrics && growthMetrics.totalDays > 0 && (
              <div className="text-xs text-gray-500 text-center p-2 bg-blue-50 rounded-lg">
                <div className="flex items-center justify-center gap-4">
                  <span>
                    {growthMetrics.totalDays + 1} data points over {selectedRange}
                  </span>
                  {Math.abs(growthMetrics.avgDailyChange) > 0.01 && (
                    <span>
                      Avg daily: {growthMetrics.avgDailyChange >= 0 ? '+' : ''}{formatCurrency(growthMetrics.avgDailyChange)}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}