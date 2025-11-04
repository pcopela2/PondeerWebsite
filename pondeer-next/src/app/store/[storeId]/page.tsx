import { notFound } from 'next/navigation';
import prisma from '@/lib/db';
import PageRenderer from '@/components/PageRenderer';
import ProductCard from '@/components/ProductCard';

interface StorePageProps {
  params: {
    storeId: string;
  };
}

export default async function StorePage({ params }: StorePageProps) {
  const { storeId } = params;

  // Fetch store information
  const store = await prisma.store.findUnique({
    where: { id: storeId },
    include: {
      products: {
        where: { status: 'ACTIVE' },
        take: 20,
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!store) {
    notFound();
  }

  // Default product grid fallback
  const defaultContent = (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Store Header */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
          <div className="flex items-center space-x-6">
            {store.imageUrl && (
              <img
                src={store.imageUrl}
                alt={store.name}
                className="w-24 h-24 object-cover rounded-lg"
              />
            )}
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">{store.name}</h1>
              {store.description && (
                <p className="text-gray-600 mb-4">{store.description}</p>
              )}
              <div className="flex items-center text-sm text-gray-500">
                <span>{store.city}, {store.stateOrProvince}</span>
                {store.products.length > 0 && (
                  <span className="ml-4">{store.products.length} products</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {store.products.length > 0 ? (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {store.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-20">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">No Products Available</h2>
            <p className="text-gray-600">This store doesn't have any products yet.</p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <PageRenderer 
      pageType="STORE_PAGE"
      storeId={storeId}
      fallbackContent={defaultContent}
    />
  );
}
