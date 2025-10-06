import React from 'react';
import { HashRouter, Routes, Route, NavLink, Navigate, useLocation } from 'react-router-dom'; // Removed useParams
import { StoreProvider } from './contexts/StoreContext';
import { ProductProvider } from './contexts/ProductContext';
import { CartProvider } from './contexts/CartContext';
import { AuthProvider, useAuth } from './contexts/AuthContext'; 
import { OrderProvider } from './contexts/OrderContext';
import { LocationProvider, useLocationContext } from './contexts/LocationContext'; 
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage'; // Added ShopPage import
import CartPage from './pages/CartPage';
import SettingsPage from './pages/SettingsPage';
import LoginPage from './pages/LoginPage'; 
import RegisterPage from './pages/RegisterPage'; 
import ProfilePage from './pages/ProfilePage'; 
import MyStorePage from './pages/MyStorePage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import SearchPage from './pages/SearchPage';
import ProductDetailPage from './pages/ProductDetailPage';
import AppHeader from './AppHeader';
import ZipCodePromptModal from './components/ZipCodePromptModal'; 
import RadiusControlModal from './components/RadiusControlModal'; // Import RadiusControlModal
import { UserRole } from './types';
import OrderHistoryPage from './pages/OrderHistoryPage'; 


interface ProtectedRouteProps {
  children: React.ReactElement;
  allowedRoles?: UserRole[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { currentUser, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div className="flex justify-center items-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-purple-600"></div></div>;
  }

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/" replace />; 
  }

  return children;
};

const AppContent: React.FC = () => {
  const { 
    isZipModalOpen, 
    locationError: zipLocationError, 
    handleZipSubmit, 
    handleShopAllUSFromZipModal,
    handleZipModalCloseWithoutChoice,
    isRadiusModalOpen, 
    closeRadiusModal,  
    radius,            
    setShoppingRadius  
  } = useLocationContext();
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <>
      {!isAuthPage && <AppHeader isAuthPage={false} />} {/* Header only on non-auth pages */}
      <main className={`flex-grow ${isAuthPage ? 'h-full overflow-hidden' : 'container mx-auto px-4 py-8'}`}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} /> {/* Added ShopPage route */}
          <Route path="/cart" element={<CartPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/product/:productId" element={<ProductDetailPage />} />
          
          <Route 
            path="/settings" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <SettingsPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/my-store" 
            element={
              <ProtectedRoute allowedRoles={['store_owner']}>
                <MyStorePage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } 
          />
          <Route
            path="/orders" 
            element={
              <ProtectedRoute>
                <OrderHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/order-confirmation/:orderId"
            element={
              <ProtectedRoute>
                <OrderConfirmationPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <ZipCodePromptModal
        isOpen={isZipModalOpen}
        onClose={handleZipModalCloseWithoutChoice} 
        onZipSubmit={handleZipSubmit}
        onShopAllUS={handleShopAllUSFromZipModal}
        initialError={zipLocationError}
      />
      <RadiusControlModal
        isOpen={isRadiusModalOpen}
        onClose={closeRadiusModal}
        currentRadius={radius}
        onApplyRadius={setShoppingRadius}
      />
      {!isAuthPage && (
        <footer className="bg-gray-800 text-white text-center p-4">
          © {new Date().getFullYear()} Pondeer. All rights reserved.
        </footer>
      )}
    </>
  );
}


const App: React.FC = () => {
  return (
    <AuthProvider>
      <StoreProvider>
        <ProductProvider>
          <OrderProvider>
            <CartProvider>
              <LocationProvider>
                <HashRouter>
                  <div className="min-h-screen flex flex-col bg-gray-100"> 
                    <AppContent />
                  </div>
                </HashRouter>
              </LocationProvider>
            </CartProvider>
          </OrderProvider>
        </ProductProvider>
      </StoreProvider>
    </AuthProvider>
  );
};

export default App;