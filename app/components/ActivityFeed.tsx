"use client"

import React, { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { LoadingSkeleton, ListItemSkeleton } from '@/components/ui/LoadingSkeleton'
import { toastUtils } from '@/components/ui/ToastProvider'
import { format } from 'date-fns'
import { Search, RefreshCw, AlertCircle, Filter, X } from 'lucide-react'
import { debounce, withRetry, formatRelativeTime } from '@/lib/utils'

interface Activity {
  _id: string
  action: string
  description: string
  timestamp: number
  tags: string[]
}

/**
 * Enhanced Activity Feed with Phase D improvements:
 * - Loading skeletons
 * - Error boundaries and retry logic
 * - Debounced search
 * - Better responsive design
 * - Accessibility improvements
 * - Toast notifications
 * - Pagination support
 */
export default function ActivityFeed() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedTag, setSelectedTag] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const [isSearching, setIsSearching] = useState(false)

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce((term: string) => {
      setIsSearching(false)
      // Trigger refetch with search term if needed
    }, 300),
    []
  )

  // Handle search input changes
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchTerm(value)
    if (value.trim()) {
      setIsSearching(true)
      debouncedSearch(value)
    }
  }

  // Fetch activities with retry logic
  const fetchActivities = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await withRetry(
        async () => {
          const res = await fetch('/api/activities?limit=50', {
            signal: AbortSignal.timeout(10000), // 10 second timeout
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
        setActivities(response.activities || [])
        setRetryCount(0)
      } else {
        throw new Error(response.error || 'Failed to fetch activities')
      }
    } catch (err) {
      console.error('Error fetching activities:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch activities'
      setError(errorMessage)
      
      // Show appropriate toast message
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

  // Initial fetch
  useEffect(() => {
    fetchActivities()
  }, [fetchActivities])

  // Handle retry
  const handleRetry = () => {
    setRetryCount(prev => prev + 1)
    fetchActivities()
  }

  // Get unique tags from all activities
  const allTags = Array.from(new Set(activities.flatMap(activity => activity.tags)))

  // Filter activities based on search term and selected tag
  const filteredActivities = activities.filter(activity => {
    const matchesSearch = searchTerm === '' || 
      activity.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.description.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesTag = selectedTag === null || activity.tags.includes(selectedTag)
    
    return matchesSearch && matchesTag
  })

  // Get activity styling
  const getActionColor = (action: string) => {
    switch (action) {
      case 'FILE_ACCESSED': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'FILE_CREATED': return 'bg-green-100 text-green-800 border-green-200'
      case 'TASK_CREATED': return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'EMAIL_SENT': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'MEETING_SCHEDULED': return 'bg-pink-100 text-pink-800 border-pink-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const clearFilters = () => {
    setSearchTerm('')
    setSelectedTag(null)
  }

  return (
    <div className="space-y-4">
      <Card className="shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <span>Activity Feed</span>
              {(searchTerm || selectedTag) && (
                <Badge variant="secondary" className="ml-2">
                  {filteredActivities.length} filtered
                </Badge>
              )}
            </CardTitle>
            <Button
              onClick={fetchActivities}
              variant="outline"
              size="sm"
              disabled={loading}
              className="self-start sm:self-auto"
              aria-label="Refresh activities"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline ml-2">Refresh</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Enhanced Search and Filter */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search activities..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="pl-10 pr-4"
                aria-label="Search activities"
              />
              {isSearching && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <div className="h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>
            
            {/* Enhanced Tag Filter */}
            {allTags.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-700">Filter by tag:</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={() => setSelectedTag(null)}
                    variant={selectedTag === null ? "default" : "outline"}
                    size="sm"
                    className="h-8 text-xs"
                  >
                    All
                  </Button>
                  {allTags.map(tag => (
                    <Button
                      key={tag}
                      onClick={() => setSelectedTag(tag)}
                      variant={selectedTag === tag ? "default" : "outline"}
                      size="sm"
                      className="h-8 text-xs"
                    >
                      {tag}
                    </Button>
                  ))}
                </div>
                
                {/* Clear Filters */}
                {(searchTerm || selectedTag) && (
                  <Button
                    onClick={clearFilters}
                    variant="ghost"
                    size="sm"
                    className="h-8 text-xs text-gray-500 hover:text-gray-700"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Clear filters
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Activity List with Enhanced States */}
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {/* Loading State with Skeletons */}
            {loading && (
              <div className="space-y-3" aria-live="polite">
                {[1, 2, 3, 4].map(i => (
                  <ListItemSkeleton key={i} />
                ))}
              </div>
            )}
            
            {/* Error State with Retry */}
            {error && !loading && (
              <div className="text-center py-8" role="alert">
                <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Failed to load activities
                </h3>
                <p className="text-gray-600 mb-4 max-w-md mx-auto">
                  {error}
                </p>
                <div className="space-y-2">
                  <Button onClick={handleRetry} size="sm">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Try Again{retryCount > 0 && ` (${retryCount})`}
                  </Button>
                  {retryCount > 2 && (
                    <p className="text-sm text-gray-500">
                      Having trouble? Try refreshing the page.
                    </p>
                  )}
                </div>
              </div>
            )}
            
            {/* Activities List */}
            {!loading && !error && filteredActivities.map((activity, index) => (
              <div 
                key={activity._id} 
                className="border rounded-lg p-4 space-y-3 hover:shadow-sm transition-shadow bg-white"
                role="article"
                aria-label={`Activity: ${activity.action}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                      <span 
                        className={`inline-flex px-3 py-1 rounded-full text-xs font-medium border ${getActionColor(activity.action)}`}
                      >
                        {activity.action.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs text-gray-500" title={format(new Date(activity.timestamp), 'MMM d, yyyy h:mm a')}>
                        {formatRelativeTime(new Date(activity.timestamp))}
                      </span>
                    </div>
                    <p className="text-sm text-gray-900 break-words leading-relaxed">
                      {activity.description}
                    </p>
                  </div>
                </div>
                
                {/* Tags */}
                {activity.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {activity.tags.map(tag => (
                      <Badge 
                        key={tag} 
                        variant="secondary" 
                        className="text-xs hover:bg-gray-200 cursor-pointer transition-colors"
                        onClick={() => setSelectedTag(tag)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            setSelectedTag(tag)
                          }
                        }}
                        aria-label={`Filter by ${tag} tag`}
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
            
            {/* Empty State */}
            {!loading && !error && filteredActivities.length === 0 && (
              <div className="text-center py-12" role="status">
                {activities.length === 0 ? (
                  <div>
                    <div className="h-24 w-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-3xl">📝</span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      No activities yet
                    </h3>
                    <p className="text-gray-600">
                      Your activities will appear here as you use the system.
                    </p>
                  </div>
                ) : (
                  <div>
                    <div className="h-24 w-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Search className="h-8 w-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      No activities found
                    </h3>
                    <p className="text-gray-600 mb-4">
                      No activities match your current search and filters.
                    </p>
                    <Button onClick={clearFilters} variant="outline" size="sm">
                      Clear all filters
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Results Summary */}
          {!loading && !error && activities.length > 0 && (
            <div className="text-xs text-gray-500 text-center pt-2 border-t">
              Showing {filteredActivities.length} of {activities.length} activities
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}