import CalendarView from '../../components/CalendarView'

export default function CalendarPage() {
  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Calendar</h1>
        <p className="text-muted-foreground mt-1">
          Weekly overview of tasks and deadlines
        </p>
      </div>
      
      <CalendarView />
    </div>
  )
}