import NetWorthTracker from '../../components/NetWorthTracker'

export default function NetWorthPage() {
  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Net Worth Tracker</h1>
        <p className="text-muted-foreground mt-1">
          Monitor your financial accounts and growth
        </p>
      </div>
      
      <NetWorthTracker />
    </div>
  )
}