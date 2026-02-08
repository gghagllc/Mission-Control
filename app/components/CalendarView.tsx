"use client"

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { format, addDays, startOfWeek, isSameDay } from 'date-fns'

interface Task {
  id: string
  title: string
  dueDate: Date
  status: 'pending' | 'completed' | 'blocked'
  description?: string
}

// Mock data for testing
const mockTasks: Task[] = [
  {
    id: '1',
    title: 'Review quarterly reports',
    dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24), // Tomorrow
    status: 'pending',
    description: 'Q4 financial review'
  },
  {
    id: '2',
    title: 'Team standup meeting',
    dueDate: new Date(), // Today
    status: 'completed',
    description: 'Daily team sync'
  },
  {
    id: '3',
    title: 'Update project documentation',
    dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2), // Day after tomorrow
    status: 'pending',
    description: 'Update API docs'
  },
  {
    id: '4',
    title: 'Client presentation prep',
    dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3), // 3 days from now
    status: 'blocked',
    description: 'Waiting for design assets'
  },
  {
    id: '5',
    title: 'Code review',
    dueDate: new Date(Date.now() - 1000 * 60 * 60 * 24), // Yesterday
    status: 'completed',
    description: 'Review PR #234'
  }
]

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function CalendarView() {
  const [tasks] = useState<Task[]>(mockTasks)
  const [currentWeek, setCurrentWeek] = useState(new Date())

  const weekStart = startOfWeek(currentWeek)
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const getTasksForDay = (date: Date) => {
    return tasks.filter(task => isSameDay(task.dueDate, date))
  }

  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'pending': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'completed': return 'bg-green-100 text-green-800 border-green-200'
      case 'blocked': return 'bg-red-100 text-red-800 border-red-200'
    }
  }

  const getStatusBadgeVariant = (status: Task['status']) => {
    switch (status) {
      case 'pending': return 'default'
      case 'completed': return 'secondary'
      case 'blocked': return 'destructive'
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
                      key={task.id}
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
                          {task.status}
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
          
          {/* Legend */}
          <div className="flex items-center justify-center gap-4 mt-6 pt-4 border-t">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-blue-100 border border-blue-200"></div>
              <span className="text-xs">Pending</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-green-100 border border-green-200"></div>
              <span className="text-xs">Completed</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-red-100 border border-red-200"></div>
              <span className="text-xs">Blocked</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}