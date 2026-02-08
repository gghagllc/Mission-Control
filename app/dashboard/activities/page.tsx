import ActivityFeed from '../../components/ActivityFeed'

export default function ActivitiesPage() {
  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Activities</h1>
        <p className="text-muted-foreground mt-1">
          Track your daily activities and file interactions
        </p>
      </div>
      
      <ActivityFeed />
    </div>
  )
}