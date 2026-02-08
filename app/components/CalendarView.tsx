"use client"

import React, { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { LoadingSkeleton, CardSkeleton } from '@/components/ui/LoadingSkeleton'
import { toastUtils } from '@/components/ui/ToastProvider'
import { format, addDays, startOfWeek, isSameDay, isToday, isYesterday, isTomorrow } from 'date-fns'
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  RefreshCw, 
  AlertCircle, 
  Clock,
  CheckCircle,
  XCircle,
  Play,
  Plus
} from 'lucide-react'
import { withRetry, formatRelativeTime } from '@/lib/utils'

interface Task {
  _id: string
  title: string
  dueDate?: number
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  description: string
  priority?: 'low' | 'medium' | 'high'
}

const DAYS_OF_WEEK = [
  { short: 'Sun', full: 'Sunday' },
  { short: 'Mon', full: 'Monday' },
  { short: 'Tue', full: 'Tuesday' },
  { short: 'Wed', full: 'Wednesday' },
  { short: 'Thu', full: 'Thursday' },
  { short: 'Fri', full: 'Friday' },
  { short: 'Sat', full: 'Saturday' }
]

/**
 * Enhanced Calendar View with Phase D improvements:
 * - Loading skeletons and smooth animations
 * - Comprehensive error handling with retry logic
 * - Responsive design for all screen sizes
 * - Enhanced accessibility features
 * - Better task visualization
 * - Touch-friendly navigation
 */
export default function CalendarView() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentWeek, setCurrentWeek] = useState(new Date())
  const [retryCount, setRetryCount] = useState(0)
  const [refreshing, setRefreshing] = useState(false)

  // Fetch tasks with enhanced error handling
  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await withRetry(
        async () => {
          const res = await fetch('/api/tasks', {
            signal: AbortSignal.timeout(10000)
          })
          
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}: ${res.statusText}`)
          }
          
          return res.json()
        },
        3,
        1000
      )
      
      if (response.success) {
        setTasks(response.tasks || [])
        setRetryCount(0)
      } else {
        throw new Error(response.error || 'Failed to fetch tasks')
      }
    } catch (err) {
      console.error('Error fetching tasks:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch tasks'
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
  }, [])

  // Manual refresh
  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchTasks()
    setRefreshing(false)
    toastUtils.success('Calendar refreshed')
  }

  // Initial fetch
  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  // Calculate week dates
  const weekStart = startOfWeek(currentWeek)
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  // Get tasks for specific day
  const getTasksForDay = (date: Date) => {
    return tasks.filter(task => task.dueDate && isSameDay(new Date(task.dueDate), date))
      .sort((a, b) => {
        // Sort by priority first, then by title
        const priorityOrder = { high: 3, medium: 2, low: 1 }
        const aPriority = priorityOrder[a.priority || 'medium']
        const bPriority = priorityOrder[b.priority || 'medium']
        
        if (aPriority !== bPriority) {
          return bPriority - aPriority
        }
        
        return a.title.localeCompare(b.title)
      })
  }

  // Task styling helpers
  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'pending': return <Clock className="h-3 w-3" />
      case 'in_progress': return <Play className="h-3 w-3" />
      case 'completed': return <CheckCircle className="h-3 w-3" />
      case 'cancelled': return <XCircle className="h-3 w-3" />
    }
  }

  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'pending': return 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
      case 'in_progress': return 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100'
      case 'completed': return 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
      case 'cancelled': return 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
    }
  }

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'high': return 'border-l-red-500'
      case 'medium': return 'border-l-yellow-500'
      case 'low': return 'border-l-green-500'
      default: return 'border-l-gray-300'
    }
  }

  // Navigation helpers
  const goToPreviousWeek = () => {
    setCurrentWeek(prev => addDays(prev, -7))
  }

  const goToNextWeek = () => {
    setCurrentWeek(prev => addDays(prev, 7))
  }

  const goToCurrentWeek = () => {
    setCurrentWeek(new Date())
  }

  // Handle retry
  const handleRetry = () => {
    setRetryCount(prev => prev + 1)
    fetchTasks()
  }

  // Get day description for accessibility
  const getDayDescription = (date: Date) => {
    if (isToday(date)) return 'Today'
    if (isYesterday(date)) return 'Yesterday'
    if (isTomorrow(date)) return 'Tomorrow'
    return format(date, 'EEEE, MMMM d')
  }

  return (
    <div className="space-y-4">
      <Card className="shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                <span>Calendar View</span>
                {tasks.length > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {tasks.length} tasks
                  </Badge>
                )}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Week of {format(weekStart, 'MMMM d, yyyy')}
              </p>
            </div>
            
            {/* Navigation Controls */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={goToPreviousWeek}
                className="touch-manipulation"
                aria-label="Previous week"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="hidden sm:inline ml-1">Prev</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={goToCurrentWeek}
                className="touch-manipulation"
              >
                Today
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={goToNextWeek}
                className="touch-manipulation"
                aria-label="Next week"
              >
                <span className="hidden sm:inline mr-1">Next</span>
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={refreshing}
                className="touch-manipulation"
                aria-label="Refresh calendar"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Loading State */}
          {loading && (
            <div className="space-y-4" aria-live="polite">
              <LoadingSkeleton rows={2} className="mb-6" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4">
                {[1, 2, 3, 4, 5, 6, 7].map(i => (
                  <CardSkeleton key={i} className="h-32" />
                ))}
              </div>
            </div>
          )}
          
          {/* Error State */}
          {error && !loading && (
            <div className="text-center py-12" role="alert">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Failed to load calendar
              </h3>
              <p className="text-gray-600 mb-4 max-w-md mx-auto">
                {error}
              </p>
              <Button onClick={handleRetry} size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Try Again{retryCount > 0 && ` (${retryCount})`}
              </Button>
            </div>
          )}
          
          {/* Calendar Grid */}
          {!loading && !error && (
            <div className="space-y-4">
              {/* Mobile Week Navigation */}
              <div className="sm:hidden flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={goToPreviousWeek}
                  className="touch-manipulation"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="font-medium">
                  {format(weekStart, 'MMM d')} - {format(addDays(weekStart, 6), 'MMM d')}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={goToNextWeek}
                  className="touch-manipulation"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              {/* Desktop Calendar Grid */}
              <div className="hidden lg:grid grid-cols-7 gap-2">
                {/* Day Headers */}
                {DAYS_OF_WEEK.map((day, index) => (
                  <div key={day.short} className="text-center p-2 border-b">
                    <div className="font-medium text-sm text-gray-700">
                      {day.short}
                    </div>
                    <div className={`text-lg font-semibold mt-1 ${
                      isToday(weekDays[index]) ? 'text-blue-600' : 'text-gray-900'
                    }`}>
                      {format(weekDays[index], 'd')}
                    </div>
                  </div>
                ))}

                {/* Calendar Cells */}
                {weekDays.map((day, dayIndex) => {
                  const dayTasks = getTasksForDay(day)
                  const dayIsToday = isToday(day)
                  
                  return (
                    <div
                      key={dayIndex}
                      className={`min-h-32 border rounded-lg p-2 space-y-1 transition-colors ${
                        dayIsToday 
                          ? 'bg-blue-50 border-blue-200' 
                          : 'bg-white hover:bg-gray-50'
                      }`}
                      role="gridcell"
                      aria-label={`${getDayDescription(day)}, ${dayTasks.length} tasks`}
                    >
                      {dayTasks.map(task => (
                        <div
                          key={task._id}
                          className={`p-2 rounded border-l-4 text-xs transition-all hover:shadow-sm cursor-pointer ${
                            getStatusColor(task.status)
                          } ${getPriorityColor(task.priority)}`}
                          role="button"
                          tabIndex={0}
                          aria-label={`Task: ${task.title}, Status: ${task.status}`}
                          title={`${task.title}${task.description ? ` - ${task.description}` : ''}`}
                        >
                          <div className="font-medium truncate flex items-center gap-1">
                            {getStatusIcon(task.status)}
                            <span>{task.title}</span>
                          </div>
                          {task.description && (
                            <div className="text-xs opacity-75 mt-1 truncate">
                              {task.description}
                            </div>
                          )}
                        </div>
                      ))}
                      
                      {dayTasks.length === 0 && (
                        <div className="text-center py-8 text-xs text-gray-400">
                          <div className="opacity-60">No tasks</div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Mobile List View */}
              <div className="lg:hidden space-y-4">
                {weekDays.map((day, dayIndex) => {
                  const dayTasks = getTasksForDay(day)
                  const dayIsToday = isToday(day)
                  
                  return (
                    <div
                      key={dayIndex}
                      className={`border rounded-lg overflow-hidden ${
                        dayIsToday ? 'border-blue-200' : 'border-gray-200'
                      }`}
                    >
                      <div className={`p-3 font-medium flex items-center justify-between ${
                        dayIsToday ? 'bg-blue-50 text-blue-900' : 'bg-gray-50 text-gray-900'
                      }`}>
                        <span>{getDayDescription(day)}</span>
                        <Badge variant="secondary" className="text-xs">
                          {dayTasks.length}
                        </Badge>
                      </div>
                      
                      <div className="p-2 space-y-2">
                        {dayTasks.map(task => (
                          <div
                            key={task._id}
                            className={`p-3 rounded border-l-4 text-sm ${
                              getStatusColor(task.status)
                            } ${getPriorityColor(task.priority)}`}
                          >
                            <div className="font-medium flex items-center gap-2">
                              {getStatusIcon(task.status)}
                              <span>{task.title}</span>
                            </div>
                            {task.description && (
                              <p className="text-xs opacity-75 mt-1">
                                {task.description}
                              </p>
                            )}
                          </div>
                        ))}
                        
                        {dayTasks.length === 0 && (
                          <div className="text-center py-4 text-xs text-gray-400">
                            No tasks scheduled
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Status Legend */}
              <div className="flex flex-wrap items-center justify-center gap-4 pt-4 border-t bg-gray-50 rounded-lg p-4">
                <div className="text-xs font-medium text-gray-700 mb-2 w-full text-center">
                  Task Status Legend:
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3 text-blue-600" />
                  <span className="text-xs">Pending</span>
                </div>
                <div className="flex items-center gap-1">
                  <Play className="h-3 w-3 text-yellow-600" />
                  <span className="text-xs">In Progress</span>
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle className="h-3 w-3 text-green-600" />
                  <span className="text-xs">Completed</span>
                </div>
                <div className="flex items-center gap-1">
                  <XCircle className="h-3 w-3 text-gray-600" />
                  <span className="text-xs">Cancelled</span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}