/**
 * Reusable loading skeleton component for consistent loading states
 * Provides smooth shimmer animation while content loads
 */
import { cn } from '@/lib/utils'

interface LoadingSkeletonProps {
  className?: string
  rows?: number
  height?: 'sm' | 'md' | 'lg'
}

const heightClasses = {
  sm: 'h-4',
  md: 'h-6', 
  lg: 'h-8'
}

export function LoadingSkeleton({ 
  className, 
  rows = 1, 
  height = 'md' 
}: LoadingSkeletonProps) {
  return (
    <div className={cn('space-y-3', className)}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className={cn(
            'bg-gray-200 rounded-md',
            heightClasses[height],
            i === rows - 1 && rows > 1 ? 'w-3/4' : 'w-full'
          )} />
        </div>
      ))}
    </div>
  )
}

/**
 * Card-specific loading skeleton
 * Mimics the structure of content cards
 */
export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('p-6 border rounded-lg space-y-4', className)}>
      <div className="animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-3/4 mb-3" />
        <div className="h-4 bg-gray-200 rounded w-full mb-2" />
        <div className="h-4 bg-gray-200 rounded w-5/6" />
      </div>
    </div>
  )
}

/**
 * List item loading skeleton
 * For activities, tasks, accounts lists
 */
export function ListItemSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center space-x-3 p-3', className)}>
      <div className="animate-pulse flex-1 space-y-2">
        <div className="h-5 bg-gray-200 rounded w-2/3" />
        <div className="h-3 bg-gray-200 rounded w-1/2" />
      </div>
      <div className="animate-pulse">
        <div className="h-8 w-16 bg-gray-200 rounded" />
      </div>
    </div>
  )
}

/**
 * Chart loading skeleton
 * For dashboard charts and graphs
 */
export function ChartSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('p-6 border rounded-lg', className)}>
      <div className="animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-1/3 mb-6" />
        <div className="h-64 bg-gray-200 rounded-lg" />
      </div>
    </div>
  )
}