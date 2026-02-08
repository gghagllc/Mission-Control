"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'

interface SearchResult {
  id: string
  title: string
  type: 'memory' | 'document' | 'email' | 'note'
  snippet: string
  timestamp: Date
  filePath?: string
}

// Mock search data
const mockSearchResults: SearchResult[] = [
  {
    id: '1',
    title: 'Project Planning Notes',
    type: 'memory',
    snippet: 'Meeting notes from project kickoff. Discussed timeline, budget constraints, and team assignments...',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
    filePath: 'memory/2024-02-06.md'
  },
  {
    id: '2',
    title: 'Q4 Financial Report',
    type: 'document',
    snippet: 'Executive summary: Revenue increased 15% YoY, expenses managed within budget. Key metrics show...',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7), // 1 week ago
    filePath: 'documents/q4-report.pdf'
  },
  {
    id: '3',
    title: 'Client Feedback Email',
    type: 'email',
    snippet: 'Thank you for the presentation. We were impressed with the proposed solution and would like to...',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6), // 6 hours ago
  },
  {
    id: '4',
    title: 'API Documentation Draft',
    type: 'document',
    snippet: 'REST API endpoints for user management, authentication, and data operations. Includes examples...',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), // 3 days ago
    filePath: 'docs/api-v2.md'
  },
  {
    id: '5',
    title: 'Daily Reflection',
    type: 'note',
    snippet: 'Today was productive. Completed the user interface mockups and received positive feedback from...',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // Yesterday
    filePath: 'notes/daily-reflection.md'
  },
  {
    id: '6',
    title: 'Team Meeting Minutes',
    type: 'memory',
    snippet: 'Agenda items covered: Sprint review, upcoming deadlines, resource allocation for next quarter...',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48), // 2 days ago
    filePath: 'memory/2024-02-06.md'
  }
]

export default function SearchBar() {
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredResults, setFilteredResults] = useState<SearchResult[]>([])
  const [selectedType, setSelectedType] = useState<string | null>(null)

  // Get unique file types
  const allTypes = Array.from(new Set(mockSearchResults.map(result => result.type)))

  useEffect(() => {
    let results = mockSearchResults

    // Filter by search term
    if (searchTerm.trim() !== '') {
      results = results.filter(result =>
        result.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        result.snippet.toLowerCase().includes(searchTerm.toLowerCase()) ||
        result.filePath?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filter by type
    if (selectedType) {
      results = results.filter(result => result.type === selectedType)
    }

    // Sort by timestamp (most recent first)
    results.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())

    setFilteredResults(results)
  }, [searchTerm, selectedType])

  const getTypeColor = (type: SearchResult['type']) => {
    switch (type) {
      case 'memory': return 'bg-purple-100 text-purple-800'
      case 'document': return 'bg-blue-100 text-blue-800'
      case 'email': return 'bg-green-100 text-green-800'
      case 'note': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeIcon = (type: SearchResult['type']) => {
    switch (type) {
      case 'memory': return '🧠'
      case 'document': return '📄'
      case 'email': return '📧'
      case 'note': return '📝'
      default: return '📄'
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Search</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search Input */}
          <div className="space-y-3">
            <Input
              placeholder="Search memory files, documents, emails..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
            />
            
            {/* Type Filter */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedType(null)}
                className={`px-2 py-1 text-xs rounded-full border ${
                  selectedType === null 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-background hover:bg-accent'
                }`}
              >
                All Types
              </button>
              {allTypes.map(type => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`px-2 py-1 text-xs rounded-full border capitalize ${
                    selectedType === type 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-background hover:bg-accent'
                  }`}
                >
                  {getTypeIcon(type)} {type}
                </button>
              ))}
            </div>
          </div>

          {/* Search Results */}
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {searchTerm.trim() === '' && filteredResults.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-2">Start typing to search...</p>
                <p className="text-xs text-muted-foreground">
                  Search across memory files, documents, emails, and notes
                </p>
              </div>
            ) : filteredResults.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-2">No results found</p>
                <p className="text-xs text-muted-foreground">
                  Try adjusting your search terms or filters
                </p>
              </div>
            ) : (
              filteredResults.map(result => (
                <div key={result.id} className="border rounded-lg p-3 space-y-2 hover:bg-accent/50 cursor-pointer transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getTypeColor(result.type)}`}>
                          {getTypeIcon(result.type)} {result.type}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {format(result.timestamp, 'MMM d, h:mm a')}
                        </span>
                      </div>
                      <h3 className="font-medium text-sm mb-1">{result.title}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {result.snippet}
                      </p>
                      {result.filePath && (
                        <p className="text-xs text-muted-foreground mt-1 font-mono">
                          {result.filePath}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Search Stats */}
          {searchTerm.trim() !== '' && (
            <div className="text-xs text-muted-foreground text-center pt-2 border-t">
              Found {filteredResults.length} results
              {selectedType && ` in ${selectedType} files`}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}