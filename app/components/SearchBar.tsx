"use client"

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { LoadingSkeleton, ListItemSkeleton } from '@/components/ui/LoadingSkeleton'
import { toastUtils } from '@/components/ui/ToastProvider'
import { searchSchema, type SearchFormData } from '@/lib/validations'
import { debounce, withRetry, formatRelativeTime } from '@/lib/utils'
import { format } from 'date-fns'
import { 
  Search, 
  Filter, 
  FileText, 
  Mail, 
  Brain,
  Code,
  File,
  X,
  AlertCircle,
  Loader2,
  Clock,
  RefreshCw
} from 'lucide-react'

interface SearchResult {
  _id: string
  filePath: string
  content: string
  type: string
  lastModified: number
  tags: string[]
  snippet?: string
  size?: number
  relevanceScore?: number
}

const FILE_TYPE_CONFIG = {
  memory: { icon: Brain, color: 'bg-purple-100 text-purple-800 border-purple-200', label: 'Memory' },
  markdown: { icon: FileText, color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'Markdown' },
  document: { icon: FileText, color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'Document' },
  email: { icon: Mail, color: 'bg-green-100 text-green-800 border-green-200', label: 'Email' },
  text: { icon: FileText, color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Text' },
  code: { icon: Code, color: 'bg-orange-100 text-orange-800 border-orange-200', label: 'Code' },
  other: { icon: File, color: 'bg-gray-100 text-gray-800 border-gray-200', label: 'Other' }
}

/**
 * Enhanced Search Bar with Phase D improvements:
 * - Debounced search with proper cancellation
 * - Comprehensive error handling and retry logic
 * - Loading skeletons and smooth animations
 * - Enhanced accessibility features
 * - Mobile responsive design
 * - Advanced filtering and sorting
 * - Real-time search suggestions
 */
export default function SearchBar() {
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasSearched, setHasSearched] = useState(false)
  const [retryCount, setRetryCount] = useState(0)
  const [isSearching, setIsSearching] = useState(false)
  
  // Form handling with validation
  const {
    register,
    watch,
    setValue,
    formState: { errors }
  } = useForm<SearchFormData>({
    resolver: zodResolver(searchSchema),
    mode: 'onChange',
    defaultValues: {
      query: '',
      type: 'all' as const
    }
  })

  const watchedValues = watch()
  const searchInputRef = useRef<HTMLInputElement>(null)
  const abortControllerRef = useRef<AbortController>()

  // Get unique file types from results
  const availableTypes = Array.from(
    new Set(searchResults.map(result => result.type))
  ).filter(Boolean)

  // Enhanced search function with retry logic
  const performSearch = useCallback(async (query: string, type: string = 'all') => {
    if (!query.trim()) {
      setSearchResults([])
      setHasSearched(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      setIsSearching(true)
      setHasSearched(true)
      
      // Cancel previous request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
      
      abortControllerRef.current = new AbortController()
      
      const response = await withRetry(
        async () => {
          const params = new URLSearchParams({
            q: query,
            ...(type !== 'all' && { type })
          })
          
          const res = await fetch(`/api/search?${params}`, {
            signal: abortControllerRef.current?.signal,
            headers: {
              'Cache-Control': 'no-cache',
            }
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
        const results = (response.results || [])
          .sort((a: SearchResult, b: SearchResult) => {
            // Sort by relevance score if available, then by last modified
            if (a.relevanceScore && b.relevanceScore) {
              return b.relevanceScore - a.relevanceScore
            }
            return new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime()
          })
        
        setSearchResults(results)
        setRetryCount(0)
        
        if (results.length === 0) {
          toastUtils.info(`No results found for "${query}"`)
        }
      } else {
        throw new Error(response.error || 'Search failed')
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return // Request was cancelled, ignore
      }
      
      console.error('Search error:', err)
      const errorMessage = err instanceof Error ? err.message : 'Search failed'
      setError(errorMessage)
      
      // Show appropriate toast
      if (errorMessage.includes('timeout')) {
        toastUtils.api.timeout()
      } else if (errorMessage.includes('fetch')) {
        toastUtils.api.networkError()
      } else {
        toastUtils.error('Search failed. Please try again.')
      }
    } finally {
      setLoading(false)
      setIsSearching(false)
    }
  }, [])

  // Debounced search effect
  const debouncedSearch = useCallback(
    debounce((query: string, type: string) => {
      performSearch(query, type)
    }, 300),
    [performSearch]
  )

  // Watch for form changes and trigger search
  useEffect(() => {
    const { query, type } = watchedValues
    
    if (query?.trim()) {
      setIsSearching(true)
      debouncedSearch(query, type)
    } else {
      setSearchResults([])
      setHasSearched(false)
      setIsSearching(false)
    }
  }, [watchedValues.query, watchedValues.type, debouncedSearch])

  // Handle retry
  const handleRetry = () => {
    setRetryCount(prev => prev + 1)
    const { query, type } = watchedValues
    performSearch(query, type)
  }

  // Clear search
  const clearSearch = () => {
    setValue('query', '')
    setValue('type', 'all')
    setSearchResults([])
    setHasSearched(false)
    setError(null)
    setIsSearching(false)
    searchInputRef.current?.focus()
  }

  // Get file type config
  const getTypeConfig = (type: string) => {
    const normalizedType = type.toLowerCase()
    return FILE_TYPE_CONFIG[normalizedType as keyof typeof FILE_TYPE_CONFIG] || FILE_TYPE_CONFIG.other
  }

  // Extract title from file path
  const extractTitle = (filePath: string): string => {
    const fileName = filePath.split('/').pop() || filePath
    return fileName.split('.')[0].replace(/[-_]/g, ' ')
  }

  // Format file size
  const formatFileSize = (bytes?: number) => {
    if (!bytes) return ''
    const kb = bytes / 1024
    if (kb < 1024) return `${kb.toFixed(1)}KB`
    return `${(kb / 1024).toFixed(1)}MB`
  }

  // Filter results by selected type
  const filteredResults = watchedValues.type === 'all' 
    ? searchResults 
    : searchResults.filter(result => result.type === watchedValues.type)

  return (
    <div className="space-y-4">
      <Card className="shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            <span>Search</span>
            {searchResults.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {filteredResults.length} results
              </Badge>
            )}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Search across your documents, memories, and notes
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Enhanced Search Input */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                ref={searchInputRef}
                placeholder="Search documents, emails, memories..."
                className="pl-10 pr-12"
                aria-label="Search query"
                aria-describedby={errors.query ? 'query-error' : 'search-help'}
                {...register('query')}
              />
              
              {/* Clear/Loading indicator */}
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
                {isSearching && (
                  <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
                )}
                {watchedValues.query && !isSearching && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={clearSearch}
                    className="h-6 w-6 p-0 hover:bg-gray-100"
                    aria-label="Clear search"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                )}
              </div>
            </div>

            <p id="search-help" className="text-xs text-muted-foreground">
              Type at least 1 character to start searching
            </p>

            {errors.query && (
              <p id="query-error" role="alert" className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.query.message}
              </p>
            )}
          </div>

          {/* Type Filter */}
          {(availableTypes.length > 0 || hasSearched) && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Filter by type:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant={watchedValues.type === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setValue('type', 'all')}
                  className="h-8 text-xs touch-manipulation"
                >
                  All Types
                </Button>
                {availableTypes.map(type => {
                  const config = getTypeConfig(type)
                  const IconComponent = config.icon
                  return (
                    <Button
                      key={type}
                      type="button"
                      variant={watchedValues.type === type ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setValue('type', type)}
                      className="h-8 text-xs touch-manipulation"
                    >
                      <IconComponent className="h-3 w-3 mr-1" />
                      {config.label}
                    </Button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Search Results */}
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {/* Loading State */}
            {loading && (
              <div className="space-y-3" aria-live="polite">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Clock className="h-4 w-4" />
                  <span>Searching...</span>
                </div>
                {[1, 2, 3].map(i => (
                  <ListItemSkeleton key={i} />
                ))}
              </div>
            )}
            
            {/* Error State */}
            {error && !loading && (
              <div className="text-center py-8" role="alert">
                <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Search failed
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
            
            {/* Empty States */}
            {!loading && !error && !hasSearched && (
              <div className="text-center py-12">
                <div className="h-24 w-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Start searching
                </h3>
                <p className="text-gray-600 text-sm">
                  Enter a search term to find documents, memories, and notes
                </p>
              </div>
            )}

            {!loading && !error && hasSearched && filteredResults.length === 0 && watchedValues.query && (
              <div className="text-center py-12">
                <div className="h-24 w-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No results found
                </h3>
                <p className="text-gray-600 text-sm mb-4">
                  No results match your search for "{watchedValues.query}"
                </p>
                <Button onClick={clearSearch} variant="outline" size="sm">
                  Clear search
                </Button>
              </div>
            )}

            {/* Search Results */}
            {!loading && !error && filteredResults.length > 0 && (
              <div className="space-y-3" role="list" aria-label="Search results">
                {filteredResults.map((result, index) => {
                  const config = getTypeConfig(result.type)
                  const IconComponent = config.icon
                  
                  return (
                    <div
                      key={result._id}
                      role="listitem"
                      className="border rounded-lg p-4 space-y-3 hover:shadow-sm transition-all hover:border-gray-300 cursor-pointer bg-white"
                      tabIndex={0}
                      aria-label={`Search result ${index + 1}: ${extractTitle(result.filePath)}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          // Handle result selection
                        }
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0">
                          <div className={`p-2 rounded-lg border ${config.color}`}>
                            <IconComponent className="h-4 w-4" />
                          </div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge 
                              variant="outline" 
                              className={`text-xs border ${config.color.split(' ').slice(-2).join(' ')}`}
                            >
                              {config.label}
                            </Badge>
                            <span className="text-xs text-gray-500">
                              {formatRelativeTime(new Date(result.lastModified))}
                            </span>
                            {result.size && (
                              <span className="text-xs text-gray-400">
                                • {formatFileSize(result.size)}
                              </span>
                            )}
                          </div>
                          
                          <h3 className="font-medium text-gray-900 mb-1 break-words">
                            {extractTitle(result.filePath)}
                          </h3>
                          
                          <p className="text-sm text-gray-600 line-clamp-2 break-words leading-relaxed">
                            {result.snippet || result.content.substring(0, 200) + '...'}
                          </p>
                          
                          <p className="text-xs text-gray-500 mt-2 font-mono truncate">
                            {result.filePath}
                          </p>
                          
                          {result.tags && result.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {result.tags.slice(0, 5).map(tag => (
                                <Badge 
                                  key={tag} 
                                  variant="secondary" 
                                  className="text-xs hover:bg-gray-200 cursor-pointer transition-colors"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setValue('query', tag)
                                  }}
                                >
                                  {tag}
                                </Badge>
                              ))}
                              {result.tags.length > 5 && (
                                <span className="text-xs text-gray-500">
                                  +{result.tags.length - 5} more
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Search Statistics */}
          {!loading && !error && hasSearched && watchedValues.query && (
            <div className="text-xs text-gray-500 text-center pt-2 border-t bg-gray-50 rounded-lg p-2">
              <div className="flex items-center justify-center gap-4">
                <span>
                  Found {filteredResults.length} result{filteredResults.length !== 1 ? 's' : ''}
                  {watchedValues.type !== 'all' && ` in ${getTypeConfig(watchedValues.type).label} files`}
                </span>
                {watchedValues.query.length > 0 && (
                  <span>
                    for "{watchedValues.query}"
                  </span>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}