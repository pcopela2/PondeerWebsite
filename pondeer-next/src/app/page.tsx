export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Welcome to Pondeer
        </h1>
        <p className="text-gray-600 mb-6">
          Your local marketplace for discovering and connecting with local businesses.
        </p>
        <div className="space-y-3">
          <a 
            href="/home" 
            className="block w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 transition-colors"
          >
            Go to Home
          </a>
          <a 
            href="/login" 
            className="block w-full bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 transition-colors"
          >
            Login
          </a>
          <a 
            href="/register" 
            className="block w-full bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 transition-colors"
          >
            Register
          </a>
        </div>
      </div>
    </div>
  )
}
