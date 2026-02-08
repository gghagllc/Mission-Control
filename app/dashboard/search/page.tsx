import SearchBar from '../../components/SearchBar'

export default function SearchPage() {
  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Search</h1>
        <p className="text-muted-foreground mt-1">
          Find memory files, documents, and notes
        </p>
      </div>
      
      <SearchBar />
    </div>
  )
}