"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'

interface SearchResult {
  _id: string
  filePath: string
  content: string
  type: string
  lastModified: number
  tags: string[]
  snippet?: string
}

export default function SearchBar() {
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedType, setSelectedType] = useState<string | null>(null)

  // Get unique file types from results
  const allTypes = Array.from(new Set(searchResults.map(result => result.type)))

  // Debounced search function
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchTerm.trim()) {
        performSearch()
      } else {
        setSearchResults([])
      }
    }, 500)

    return () => clearTimeout(timeoutId)
  }, [searchTerm, selectedType])

  const performSearch = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchTerm)}${selectedType ? `&type=${selectedType}` : ''}`)
      const data = await response.json()
      
      if (data.success) {
        setSearchResults(data.results || [])
      } else {
        setError(data.error || 'Search failed')
      }
    } catch (err) {
      console.error('Search error:', err)
      setError('Search failed')
    } finally {
      setLoading(false)
    }
  }

  // Filter results by type if selected
  const filteredResults = selectedType 
    ? searchResults.filter(result => result.type === selectedType)
    : searchResults

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'memory':
      case 'md':
      case 'markdown': return 'bg-purple-100 text-purple-800'
      case 'document':
      case 'pdf':
      case 'doc':
      case 'docx': return 'bg-blue-100 text-blue-800'
      case 'email':
      case 'eml': return 'bg-green-100 text-green-800'
      case 'note':
      case 'txt': return 'bg-yellow-100 text-yellow-800'
      case 'code':
      case 'js':
      case 'ts':
      case 'py':
      case 'json': return 'bg-orange-100 text-orange-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'memory':
      case 'md':
      case 'markdown': return '🧠'
      case 'document':
      case 'pdf':
      case 'doc':
      case 'docx': return '📄'
      case 'email':
      case 'eml': return '📧'
      case 'note':
      case 'txt': return '📝'
      case 'code':
      case 'js':
      case 'ts':
      case 'py':
      case 'json': return '💻'
      default: return '📄'
    }
  }

  const extractTitle = (filePath: string): string => {
    const fileName = filePath.split('/').pop() || filePath
    return fileName.split('.')[0].replace(/[-_]/g, ' ')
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
            {loading && (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Searching...</p>
              </div>
            )}
            
            {error && (
              <div className="text-center py-8">
                <p className="text-red-500 mb-2">Search Error</p>
                <p className="text-xs text-muted-foreground">{error}</p>
              </div>
            )}
            
            {!loading && !error && searchTerm.trim() === '' ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-2">Start typing to search...</p>
                <p className="text-xs text-muted-foreground">
                  Search across memory files, documents, and notes
                </p>
              </div>
            ) : !loading && !error && filteredResults.length === 0 && searchTerm.trim() !== '' ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-2">No results found</p>
                <p className="text-xs text-muted-foreground">
                  Try adjusting your search terms or add some documents to search
                </p>
              </div>
            ) : !loading && !error && filteredResults.length > 0 ? (
              filteredResults.map(result => (
                <div key={result._id} className="border rounded-lg p-3 space-y-2 hover:bg-accent/50 cursor-pointer transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getTypeColor(result.type)}`}>
                          {getTypeIcon(result.type)} {result.type}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(result.lastModified), 'MMM d, h:mm a')}
                        </span>
                      </div>
                      <h3 className="font-medium text-sm mb-1 capitalize">{extractTitle(result.filePath)}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {result.snippet || result.content.substring(0, 150) + '...'}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 font-mono">
                        {result.filePath}
                      </p>
                      {result.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {result.tags.map(tag => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : null}
          </div>

          {/* Search Stats */}
          {!loading && !error && searchTerm.trim() !== '' && (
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