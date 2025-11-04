import PageRenderer from '@/components/PageRenderer';

export default function RootPage() {
  return (
    <PageRenderer 
      pageType="HOME"
      fallbackContent={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">Welcome to Pondeer</h1>
            <p className="text-xl text-gray-600 mb-8">Discover and shop products from multiple stores in one place</p>
            <a 
              href="/shop" 
              className="inline-block bg-purple-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-purple-700 transition-colors"
            >
              Start Shopping
            </a>
          </div>
        </div>
      }
    />
  );
}
