"use client"

import React, { useState, useEffect } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import ActivityFeed from '../components/ActivityFeed'
import CalendarView from '../components/CalendarView'
import SearchBar from '../components/SearchBar'
import NetWorthTracker from '../components/NetWorthTracker'
import { 
  Activity, 
  Calendar, 
  Search, 
  DollarSign, 
  BarChart3,
  Clock,
  TrendingUp
} from 'lucide-react'

/**
 * Enhanced Dashboard Page with Phase D improvements:
 * - Better responsive design for all screen sizes
 * - Enhanced accessibility features
 * - Performance optimizations with error boundaries
 * - Improved navigation UX
 * - Loading states and progressive enhancement
 */
export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('activities')
  const [mounted, setMounted] = useState(false)

  // Handle hydration
  useEffect(() => {
    setMounted(true)
    
    // Check URL hash for initial tab
    if (typeof window !== 'undefined' && window.location.hash) {
      const hash = window.location.hash.slice(1)
      if (['activities', 'calendar', 'search', 'networth'].includes(hash)) {
        setActiveTab(hash)
      }
    }
  }, [])

  // Update URL when tab changes
  const handleTabChange = (value: string) => {
    setActiveTab(value)
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#${value}`)
    }
  }

  const tabs = [
    {
      value: 'activities',
      label: 'Activities',
      icon: Activity,
      mobileIcon: '📋',
      description: 'Track your daily activities and file interactions',
      color: 'text-blue-600'
    },
    {
      value: 'calendar',
      label: 'Calendar',
      icon: Calendar,
      mobileIcon: '📅',
      description: 'Weekly overview of tasks and deadlines',
      color: 'text-green-600'
    },
    {
      value: 'search',
      label: 'Search',
      icon: Search,
      mobileIcon: '🔍',
      description: 'Find memory files, documents, and notes',
      color: 'text-purple-600'
    },
    {
      value: 'networth',
      label: 'Net Worth',
      icon: DollarSign,
      mobileIcon: '💰',
      description: 'Monitor your financial accounts and growth',
      color: 'text-emerald-600'
    }
  ]

  const currentTab = tabs.find(tab => tab.value === activeTab)

  if (!mounted) {
    // Prevent hydration mismatch
    return (
      <div className="container mx-auto p-4 sm:p-6 max-w-7xl">
        <div className="mb-6">
          <div className="h-8 bg-gray-200 rounded w-48 mb-2 animate-pulse" />
          <div className="h-4 bg-gray-200 rounded w-96 animate-pulse" />
        </div>
        <div className="h-12 bg-gray-200 rounded mb-6 animate-pulse" />
        <div className="h-96 bg-gray-200 rounded animate-pulse" />
      </div>
    )
  }

  return (
    <div className="container mx-auto p-4 sm:p-6 max-w-7xl">
      {/* Enhanced Header */}
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2">
              <span className="text-2xl sm:text-3xl">🎯</span>
              <span>Mission Control</span>
              <Badge variant="secondary" className="hidden sm:inline-flex text-xs">
                Phase D
              </Badge>
            </h1>
            <p className="text-muted-foreground mt-2 text-sm sm:text-base">
              Your personal command center for activities, tasks, and finances.
            </p>
          </div>
          
          {/* Quick Stats */}
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span className="hidden sm:inline">Last updated: </span>
              <span>Just now</span>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Navigation */}
      <Tabs 
        value={activeTab} 
        onValueChange={handleTabChange}
        className="w-full"
      >
        {/* Desktop Tab List */}
        <TabsList className="hidden sm:grid w-full sm:w-auto sm:grid-cols-4 lg:w-[500px] h-12 mb-6">
          {tabs.map(tab => {
            const IconComponent = tab.icon
            return (
              <TabsTrigger 
                key={tab.value}
                value={tab.value} 
                className="text-sm font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm flex items-center gap-2 px-4 py-2"
                aria-label={`Switch to ${tab.label} view`}
              >
                <IconComponent className="h-4 w-4" />
                <span className="hidden lg:inline">{tab.label}</span>
                <span className="lg:hidden">{tab.mobileIcon}</span>
              </TabsTrigger>
            )
          })}
        </TabsList>

        {/* Mobile Tab List */}
        <TabsList className="sm:hidden flex w-full h-12 mb-6 p-1">
          {tabs.map(tab => (
            <TabsTrigger 
              key={tab.value}
              value={tab.value} 
              className="flex-1 text-xs font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm flex flex-col items-center justify-center gap-1 py-1"
              aria-label={`Switch to ${tab.label} view`}
            >
              <span className="text-sm">{tab.mobileIcon}</span>
              <span className="text-xs">{tab.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Current Tab Indicator */}
        {currentTab && (
          <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100 rounded-lg">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg bg-white border ${currentTab.color}`}>
                <currentTab.icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                  {currentTab.label}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  {currentTab.description}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab Contents with Error Boundaries */}
        <TabsContent value="activities" className="mt-0">
          <ErrorBoundary
            fallback={
              <div className="p-8 text-center">
                <p className="text-gray-600">Failed to load activities. Please refresh the page.</p>
              </div>
            }
          >
            <ActivityFeed />
          </ErrorBoundary>
        </TabsContent>

        <TabsContent value="calendar" className="mt-0">
          <ErrorBoundary
            fallback={
              <div className="p-8 text-center">
                <p className="text-gray-600">Failed to load calendar. Please refresh the page.</p>
              </div>
            }
          >
            <CalendarView />
          </ErrorBoundary>
        </TabsContent>

        <TabsContent value="search" className="mt-0">
          <ErrorBoundary
            fallback={
              <div className="p-8 text-center">
                <p className="text-gray-600">Failed to load search. Please refresh the page.</p>
              </div>
            }
          >
            <SearchBar />
          </ErrorBoundary>
        </TabsContent>

        <TabsContent value="networth" className="mt-0">
          <ErrorBoundary
            fallback={
              <div className="p-8 text-center">
                <p className="text-gray-600">Failed to load net worth tracker. Please refresh the page.</p>
              </div>
            }
          >
            <NetWorthTracker />
          </ErrorBoundary>
        </TabsContent>
      </Tabs>

      {/* Footer Info */}
      <div className="mt-12 pt-8 border-t border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-gray-500">
          <div className="flex items-center gap-4">
            <span>Phase D: Production Ready</span>
            <span>•</span>
            <span>Polished UI & UX</span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">Comprehensive Testing</span>
          </div>
          <div className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3" />
            <span>Ready for deployment</span>
          </div>
        </div>
      </div>
    </div>
  )
}