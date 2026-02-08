"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { format, addDays, startOfWeek, isSameDay } from 'date-fns'

interface Task {
  _id: string
  title: string
  dueDate?: number
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  description: string
}

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function CalendarView() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentWeek, setCurrentWeek] = useState(new Date())

  // Fetch tasks from API
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/tasks')
        const data = await response.json()
        
        if (data.success) {
          setTasks(data.tasks || [])
        } else {
          setError(data.error || 'Failed to fetch tasks')
        }
      } catch (err) {
        console.error('Error fetching tasks:', err)
        setError('Failed to fetch tasks')
      } finally {
        setLoading(false)
      }
    }

    fetchTasks()
  }, [])

  const weekStart = startOfWeek(currentWeek)
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const getTasksForDay = (date: Date) => {
    return tasks.filter(task => task.dueDate && isSameDay(new Date(task.dueDate), date))
  }

  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'pending': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'in_progress': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'completed': return 'bg-green-100 text-green-800 border-green-200'
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200'
    }
  }

  const getStatusBadgeVariant = (status: Task['status']) => {
    switch (status) {
      case 'pending': return 'default'
      case 'in_progress': return 'outline'
      case 'completed': return 'secondary'
      case 'cancelled': return 'destructive'
    }
  }

  const goToPreviousWeek = () => {
    setCurrentWeek(prev => addDays(prev, -7))
  }

  const goToNextWeek = () => {
    setCurrentWeek(prev => addDays(prev, 7))
  }

  const goToCurrentWeek = () => {
    setCurrentWeek(new Date())
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Calendar View</CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={goToPreviousWeek}>
                ← Prev
              </Button>
              <Button variant="outline" size="sm" onClick={goToCurrentWeek}>
                Today
              </Button>
              <Button variant="outline" size="sm" onClick={goToNextWeek}>
                Next →
              </Button>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Week of {format(weekStart, 'MMM d, yyyy')}
          </p>
        </CardHeader>
        <CardContent>
          {loading && (
            <div className="text-center text-muted-foreground py-8">
              Loading tasks...
            </div>
          )}
          
          {error && (
            <div className="text-center text-red-500 py-8">
              Error: {error}
            </div>
          )}
          
          {!loading && !error && (
            <div className="grid grid-cols-7 gap-2">
              {/* Day Headers */}
              {DAYS_OF_WEEK.map((day, index) => (
                <div key={day} className="font-medium text-center p-2 text-sm">
                  <div>{day}</div>
                  <div className="text-lg font-semibold">
                    {format(weekDays[index], 'd')}
                  </div>
                </div>
              ))}

              {/* Calendar Grid */}
              {weekDays.map((day, dayIndex) => {
                const dayTasks = getTasksForDay(day)
                const isToday = isSameDay(day, new Date())
                
                return (
                  <div
                    key={dayIndex}
                    className={`min-h-32 border rounded-lg p-2 space-y-1 ${
                      isToday ? 'bg-blue-50 border-blue-200' : 'bg-background'
                    }`}
                  >
                    {dayTasks.map(task => (
                      <div
                        key={task._id}
                        className={`p-2 rounded text-xs border ${getStatusColor(task.status)}`}
                      >
                        <div className="font-medium truncate" title={task.title}>
                          {task.title}
                        </div>
                        <div className="flex items-center justify-between mt-1">
                          <Badge 
                            variant={getStatusBadgeVariant(task.status)}
                            className="text-xs"
                          >
                            {task.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        {task.description && (
                          <div className="text-xs opacity-75 mt-1 truncate" title={task.description}>
                            {task.description}
                          </div>
                        )}
                      </div>
                    ))}
                    
                    {dayTasks.length === 0 && (
                      <div className="text-xs text-muted-foreground italic text-center py-4">
                        No tasks
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
          
          {/* Legend */}
          {!loading && !error && (
            <div className="flex items-center justify-center gap-4 mt-6 pt-4 border-t">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded bg-blue-100 border border-blue-200"></div>
                <span className="text-xs">Pending</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded bg-yellow-100 border border-yellow-200"></div>
                <span className="text-xs">In Progress</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded bg-green-100 border border-green-200"></div>
                <span className="text-xs">Completed</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded bg-red-100 border border-red-200"></div>
                <span className="text-xs">Cancelled</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}