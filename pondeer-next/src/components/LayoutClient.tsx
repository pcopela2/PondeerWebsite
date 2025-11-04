'use client';

import { useLocationContext } from '@/contexts/LocationContext';
import ZipCodePromptModal from './ZipCodePromptModal';
import RadiusControlModal from './RadiusControlModal';

export default function LayoutClient() {
  const { 
    isZipModalOpen, 
    locationError, 
    handleZipSubmit, 
    handleShopAllUSFromZipModal,
    handleZipModalCloseWithoutChoice,
    isRadiusModalOpen, 
    closeRadiusModal,  
    radius,            
    setShoppingRadius  
  } = useLocationContext();

  return (
    <>
      <ZipCodePromptModal
        isOpen={isZipModalOpen}
        onClose={handleZipModalCloseWithoutChoice}
        onZipSubmit={handleZipSubmit}
        onShopAllUS={handleShopAllUSFromZipModal}
        initialError={locationError}
      />
      <RadiusControlModal
        isOpen={isRadiusModalOpen}
        onClose={closeRadiusModal}
        currentRadius={radius}
        onApplyRadius={setShoppingRadius}
      />
    </>
  );
}

