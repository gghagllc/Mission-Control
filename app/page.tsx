import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function HomePage() {
  return (
    <div className="container mx-auto p-6 max-w-4xl">
      {/* Hero Section */}
      <div className="text-center py-12">
        <h1 className="text-4xl font-bold tracking-tight mb-4">
          🎯 Mission Control
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Your personal command center for activities, tasks, and finances. 
          Stay organized and track what matters most.
        </p>
        <Link href="/dashboard">
          <Button size="lg" className="text-lg px-8 py-3">
            Launch Dashboard
          </Button>
        </Link>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-16">
        <Card>
          <CardHeader className="text-center">
            <div className="text-3xl mb-2">📋</div>
            <CardTitle className="text-lg">Activities</CardTitle>
            <CardDescription>
              Track daily activities and file interactions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• File access logs</li>
              <li>• Task creation</li>
              <li>• Email tracking</li>
              <li>• Search & filter</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="text-center">
            <div className="text-3xl mb-2">📅</div>
            <CardTitle className="text-lg">Calendar</CardTitle>
            <CardDescription>
              Weekly view of tasks and deadlines
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Weekly grid layout</li>
              <li>• Task status tracking</li>
              <li>• Color-coded priorities</li>
              <li>• Navigation controls</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="text-center">
            <div className="text-3xl mb-2">🔍</div>
            <CardTitle className="text-lg">Search</CardTitle>
            <CardDescription>
              Find memory files and documents
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Live search results</li>
              <li>• File type filtering</li>
              <li>• Content snippets</li>
              <li>• Timestamp sorting</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="text-center">
            <div className="text-3xl mb-2">💰</div>
            <CardTitle className="text-lg">Net Worth</CardTitle>
            <CardDescription>
              Monitor financial accounts and growth
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Account management</li>
              <li>• Growth tracking</li>
              <li>• Allocation charts</li>
              <li>• Historical trends</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Phase Information */}
      <div className="mt-16 p-6 bg-muted/50 rounded-lg">
        <h2 className="text-lg font-semibold mb-3">🚧 Development Status</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <h3 className="font-medium text-green-700">✅ Phase A Complete</h3>
            <p className="text-sm text-muted-foreground">Backend API endpoints and database setup</p>
          </div>
          <div>
            <h3 className="font-medium text-blue-700">🔄 Phase B Current</h3>
            <p className="text-sm text-muted-foreground">Frontend UI components with mock data</p>
          </div>
          <div>
            <h3 className="font-medium text-gray-500">⏳ Phase C Next</h3>
            <p className="text-sm text-muted-foreground">Backend integration and live data</p>
          </div>
        </div>
      </div>
    </div>
  )
}