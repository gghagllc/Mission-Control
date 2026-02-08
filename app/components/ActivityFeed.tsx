"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'

interface Activity {
  _id: string
  action: string
  description: string
  timestamp: number
  tags: string[]
}

export default function ActivityFeed() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedTag, setSelectedTag] = useState<string | null>(null)

  // Fetch activities from API
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/activities?limit=50')
        const data = await response.json()
        
        if (data.success) {
          setActivities(data.activities || [])
        } else {
          setError(data.error || 'Failed to fetch activities')
        }
      } catch (err) {
        console.error('Error fetching activities:', err)
        setError('Failed to fetch activities')
      } finally {
        setLoading(false)
      }
    }

    fetchActivities()
  }, [])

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

  const getActionColor = (action: string) => {
    switch (action) {
      case 'FILE_ACCESSED': return 'bg-blue-100 text-blue-800'
      case 'FILE_CREATED': return 'bg-green-100 text-green-800'
      case 'TASK_CREATED': return 'bg-purple-100 text-purple-800'
      case 'EMAIL_SENT': return 'bg-yellow-100 text-yellow-800'
      case 'MEETING_SCHEDULED': return 'bg-pink-100 text-pink-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Activity Feed</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Filter */}
          <div className="space-y-3">
            <Input
              placeholder="Search activities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
            />
            
            {/* Tag Filter */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedTag(null)}
                className={`px-2 py-1 text-xs rounded-full border ${
                  selectedTag === null 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-background hover:bg-accent'
                }`}
              >
                All
              </button>
              {allTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`px-2 py-1 text-xs rounded-full border ${
                    selectedTag === tag 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-background hover:bg-accent'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Activity List */}
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {loading && (
              <p className="text-center text-muted-foreground py-4">
                Loading activities...
              </p>
            )}
            
            {error && (
              <p className="text-center text-red-500 py-4">
                Error: {error}
              </p>
            )}
            
            {!loading && !error && filteredActivities.map(activity => (
              <div key={activity._id} className="border rounded-lg p-3 space-y-2">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getActionColor(activity.action)}`}>
                        {activity.action.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(activity.timestamp), 'MMM d, h:mm a')}
                      </span>
                    </div>
                    <p className="text-sm text-foreground">{activity.description}</p>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-1">
                  {activity.tags.map(tag => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
            
            {!loading && !error && filteredActivities.length === 0 && (
              <p className="text-center text-muted-foreground py-4">
                {activities.length === 0 ? 'No activities yet. Create some activities to see them here!' : 'No activities found matching your search.'}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}