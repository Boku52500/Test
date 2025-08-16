import React from 'react';
import ProductContainer from './ProductContainer';
import InstagramGallery from './InstagramGallery';
import Footer from './Footer';
import { Product } from '../types/Product';

interface HeroPageProps {
  onProductSelect?: (product: Product) => void;
}

export default function HeroPage({ onProductSelect }: HeroPageProps) {

  return (
    <div className="font-sans text-gray-700 overflow-x-hidden">
      {/* Hero Section */}
      <div
        className="relative w-full h-screen bg-cover bg-center"
        style={{ 
          backgroundImage: "url('/assets/hero.png')"
        }}
      >
        {/* Hero content - navbar is now handled separately */}
      </div>

      {/* Product Container Section */}
      <ProductContainer onProductSelect={onProductSelect} />

      {/* Instagram Gallery Section */}
      <InstagramGallery urls={[
        "https://www.instagram.com/p/DMfCoViI9oT/?img_index=1",
        "https://www.instagram.com/p/DMAOlI6oqBj/?img_index=1",
        "https://www.instagram.com/p/DLuvQY_IgL2/?img_index=1"
      ]} />

      <Footer />
    </div>
  );
}
