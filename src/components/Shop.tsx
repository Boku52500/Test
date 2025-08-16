import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ChevronDown, ChevronRight, Heart, Grid3X3, SlidersHorizontal, LayoutGrid } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { Product } from '../types/Product';

type SortOption = 'best-selling' | 'price-low-high' | 'price-high-low' | 'name-a-z' | 'name-z-a' | 'newest';
type GridMode = 'grid-4' | 'grid-3' | 'list';

interface ShopProps {
  onProductSelect: (product: Product) => void;
  categoryFilter?: string;
}

const Shop: React.FC<ShopProps> = ({ onProductSelect, categoryFilter }) => {
  // Apply category filter from navbar
  useEffect(() => {
    if (categoryFilter) {
      setSelectedFilters(prev => ({
        ...prev,
        categories: [categoryFilter]
      }));
    }
  }, [categoryFilter]);
  const [viewMode, setViewMode] = useState<GridMode>('grid-4');
  const [showFilters, setShowFilters] = useState(false); // sidebar hidden by default
  const [sortBy, setSortBy] = useState<SortOption>('best-selling');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const sortDropdownRef = useRef<HTMLDivElement>(null);

  // Close sort dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target as Node)) {
        setShowSortDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Helper function to get sort label
  const getSortLabel = (sortOption: SortOption): string => {
    switch (sortOption) {
      case 'best-selling': return 'BEST SELLING';
      case 'price-low-high': return 'PRICE: LOW TO HIGH';
      case 'price-high-low': return 'PRICE: HIGH TO LOW';
      case 'name-a-z': return 'NAME: A TO Z';
      case 'name-z-a': return 'NAME: Z TO A';
      case 'newest': return 'NEWEST FIRST';
      default: return 'BEST SELLING';
    }
  };
  const [expandedFilters, setExpandedFilters] = useState({
    availability: false,
    products: false,
    colour: false,
    byFit: false,
    length: false,
    price: false,
    size: false,
    sleeveLength: false
  });

  const { products: allProducts, loading, error } = useProducts();
  
  // Calculate initial price range from products
  const initialPriceRange = useMemo(() => {
    if (allProducts.length === 0) return [0, 1000];
    const prices = allProducts.map(p => p.price);
    return [Math.floor(Math.min(...prices)), Math.ceil(Math.max(...prices))] as [number, number];
  }, [allProducts]);

  const [selectedFilters, setSelectedFilters] = useState({
    categories: [] as string[],
    colors: [] as string[],
    sizes: [] as string[],
    priceRange: initialPriceRange
  });

  // Update price range when products load
  useEffect(() => {
    if (allProducts.length > 0) {
      setSelectedFilters(prev => ({
        ...prev,
        priceRange: initialPriceRange
      }));
    }
  }, [allProducts, initialPriceRange]);

  const toggleFilter = (filterName: keyof typeof expandedFilters) => {
    setExpandedFilters(prev => ({
      ...prev,
      [filterName]: !prev[filterName]
    }));
  };

  const toggleCategoryFilter = (category: string) => {
    setSelectedFilters(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category]
    }));
  };

  const toggleColorFilter = (color: string) => {
    setSelectedFilters(prev => ({
      ...prev,
      colors: prev.colors.includes(color)
        ? prev.colors.filter(c => c !== color)
        : [...prev.colors, color]
    }));
  };

  const toggleSizeFilter = (size: string) => {
    setSelectedFilters(prev => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter(s => s !== size)
        : [...prev.sizes, size]
    }));
  };

  const updatePriceRange = (min: number, max: number) => {
    setSelectedFilters(prev => ({
      ...prev,
      priceRange: [min, max]
    }));
  };

  const clearAllFilters = () => {
    setSelectedFilters({
      categories: [],
      colors: [],
      sizes: [],
      priceRange: [minPrice, maxPrice]
    });
  };

  const removeFilter = (type: string, value: string) => {
    switch (type) {
      case 'category':
        toggleCategoryFilter(value);
        break;
      case 'color':
        toggleColorFilter(value);
        break;
      case 'size':
        toggleSizeFilter(value);
        break;
    }
  };

  const hasActiveFilters = selectedFilters.categories.length > 0 || 
                          selectedFilters.colors.length > 0 || 
                          selectedFilters.sizes.length > 0;



  // Filter and sort products based on selected filters and sort option
  const filteredProducts = useMemo(() => {
    const filtered = allProducts.filter(product => {
      // Category filter
      if (selectedFilters.categories.length > 0 && !selectedFilters.categories.includes(product.category)) {
        return false;
      }

      // Color filter
      if (selectedFilters.colors.length > 0) {
        const productColors = product.colors.map(c => c.name.toLowerCase());
        const hasMatchingColor = selectedFilters.colors.some(color => 
          productColors.includes(color.toLowerCase())
        );
        if (!hasMatchingColor) return false;
      }

      // Size filter
      if (selectedFilters.sizes.length > 0) {
        const hasMatchingSize = selectedFilters.sizes.some(size => 
          product.sizes.includes(size)
        );
        if (!hasMatchingSize) return false;
      }

      // Price filter
      if (product.price < selectedFilters.priceRange[0] || product.price > selectedFilters.priceRange[1]) {
        return false;
      }

      return true;
    });

    // Sort products based on selected sort option
    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'price-low-high':
          return a.price - b.price;
        case 'price-high-low':
          return b.price - a.price;
        case 'name-a-z':
          return a.name.localeCompare(b.name);
        case 'name-z-a':
          return b.name.localeCompare(a.name);
        case 'newest':
          return new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime();
        case 'best-selling':
        default:
          // For best-selling, we could use a sales count if available, otherwise keep original order
          return 0;
      }
    });

    return sorted;
  }, [allProducts, selectedFilters, sortBy]);

  // Get unique values for filters
  const availableCategories = useMemo(() => {
    return Array.from(new Set(allProducts.map(p => p.category)));
  }, [allProducts]);

  const availableColors = useMemo(() => {
    const colorMap = new Map<string, string>();
    allProducts.forEach(product => {
      product.colors.forEach(color => {
        colorMap.set(color.name, color.value);
      });
    });
    return Array.from(colorMap.entries()).map(([name, value]) => ({ name, value }));
  }, [allProducts]);

  const availableSizes = useMemo(() => {
    const sizes = new Set<string>();
    allProducts.forEach(product => {
      product.sizes.forEach(size => sizes.add(size));
    });
    return Array.from(sizes).sort();
  }, [allProducts]);

  const minPrice = useMemo(() => {
    return allProducts.length > 0 ? Math.min(...allProducts.map(p => p.price)) : 0;
  }, [allProducts]);

  const maxPrice = useMemo(() => {
    return allProducts.length > 0 ? Math.max(...allProducts.map(p => p.price)) : 1000;
  }, [allProducts]);

  const FilterSection = ({ title, isExpanded, onToggle, children }: {
    title: string;
    isExpanded: boolean;
    onToggle: () => void;
    children: React.ReactNode;
  }) => (
    <div className="border-b border-black py-2">
      <button
        onClick={onToggle}
        className="flex items-center justify-between w-full text-left text-base font-medium text-black hover:text-gray-700"
      >
        {title}
        {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
      </button>
      {isExpanded && (
        <div className="mt-2">
          {children}
        </div>
      )}
    </div>
  );

  // Create skeleton cards for loading state
  const SkeletonCard = () => (
    <div className="group relative bg-white">
      <div className="relative overflow-hidden">
        <div className="w-full h-64 bg-gray-200"></div>
      </div>
      <div className="mt-4">
        <div className="h-4 bg-gray-200 rounded mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
      </div>
    </div>
  );

  const LoadingProductCard = ({ product }: { product: Product }) => {
    return (
      <div 
        key={product.id} 
        className="group relative bg-white cursor-pointer"
        onClick={() => onProductSelect?.(product)}
      >
        <div className="relative overflow-hidden">
          <img
            src={product.images[0] || '/assets/placeholder.jpg'}
            alt={product.name}
            className="w-full h-auto object-contain group-hover:opacity-90 transition-opacity duration-300"
          />
          <button 
            className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            onClick={(e) => {
              e.stopPropagation();
              // Handle wishlist functionality here
            }}
          >
            <Heart className="w-4 h-4 text-gray-600 hover:text-red-500" />
          </button>
        </div>
        <div className="mt-4">
          <h3 className="text-base font-medium text-black">{product.name}</h3>
          <p className="mt-1 text-base text-black">£{product.price}</p>
        </div>
      </div>
    );
  };

  if (error) {
    return (
      <div className="min-h-screen bg-white pt-20 flex items-center justify-center">
        <div className="text-xl text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pt-20">
      {/* All Products Header */}
      <div className="w-full flex flex-col items-center justify-center py-12 bg-white">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">Shop</h1>
        <h1 className="text-2xl text-gray-900 mb-2 text-center">Always - Be Seen</h1>
      </div>

      {/* Header */}
      <div className="border border-black bg-white mx-8">
        <div className="px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2 text-base text-black hover:text-gray-900 border border-black px-3 py-1 rounded"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>FILTER</span>
            </button>
            <div className="relative">
              <button
                onClick={() => setShowSortDropdown(!showSortDropdown)}
                className="flex items-center space-x-2 text-base text-black hover:text-gray-900 border border-black px-3 py-1 rounded"
              >
                <span>{getSortLabel(sortBy)}</span>
                <ChevronDown className="w-4 h-4" />
              </button>
              {showSortDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-black rounded-md shadow-lg z-10">
                  {[
                    { value: 'best-selling', label: 'Best Selling' },
                    { value: 'newest', label: 'Newest' },
                    { value: 'price-low-high', label: 'Price: Low to High' },
                    { value: 'price-high-low', label: 'Price: High to Low' },
                    { value: 'name-a-z', label: 'Name: A-Z' },
                    { value: 'name-z-a', label: 'Name: Z-A' }
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setSortBy(option.value as SortOption);
                        setShowSortDropdown(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 ${
                        sortBy === option.value ? 'bg-gray-100 font-medium' : ''
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('grid-4')}
              className={`p-2 border border-black rounded ${viewMode === 'grid-4' ? 'text-gray-900 bg-gray-100' : 'text-gray-400'}`}
              title="4 per row"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('grid-3')}
              className={`p-2 border border-black rounded ${viewMode === 'grid-3' ? 'text-gray-900 bg-gray-100' : 'text-gray-400'}`}
              title="3 per row"
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            
          </div>
        </div>
      </div>

      {/* Selected Filters Display */}
      {hasActiveFilters && (
        <div className="mx-8 mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-black">Active Filters</h3>
            <button
              onClick={clearAllFilters}
              className="text-sm text-red-600 hover:text-red-800 underline"
            >
              Clear All
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedFilters.categories.map(category => (
              <span
                key={category}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-black text-white"
              >
                {category}
                <button
                  onClick={() => removeFilter('category', category)}
                  className="ml-2 text-white hover:text-gray-300"
                >
                  ×
                </button>
              </span>
            ))}
            {selectedFilters.colors.map(color => (
              <span
                key={color}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-black text-white"
              >
                {color}
                <button
                  onClick={() => removeFilter('color', color)}
                  className="ml-2 text-white hover:text-gray-300"
                >
                  ×
                </button>
              </span>
            ))}
            {selectedFilters.sizes.map(size => (
              <span
                key={size}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-black text-white"
              >
                {size}
                <button
                  onClick={() => removeFilter('size', size)}
                  className="ml-2 text-white hover:text-gray-300"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex mx-8">
        {/* Sidebar Filters */}
        <div className={`transition-all duration-300 ease-out overflow-hidden ${
          showFilters ? 'w-64' : 'w-0'
        }`}>
          <div className="w-64 bg-white border-r border-black h-screen sticky top-16 overflow-y-auto p-4">
            <FilterSection
              title="PRODUCTS"
              isExpanded={expandedFilters.products}
              onToggle={() => toggleFilter('products')}
            >
              <div className="flex flex-col divide-y divide-black">
                {availableCategories.map(category => (
                  <label key={category} className="flex items-center text-black text-base py-1">
                    <input 
                      type="checkbox" 
                      className="rounded border-black text-black focus:ring-black mr-2" 
                      checked={selectedFilters.categories.includes(category)}
                      onChange={() => toggleCategoryFilter(category)}
                    />
                    {category}
                  </label>
                ))}
              </div>
            </FilterSection>

            <FilterSection
              title="COLOUR"
              isExpanded={expandedFilters.colour}
              onToggle={() => toggleFilter('colour')}
            >
              <div className="flex flex-col divide-y divide-black">
                {availableColors.map(color => (
                  <label key={color.name} className="flex items-center text-black text-base py-1">
                    <input 
                      type="checkbox" 
                      className="rounded border-black text-black focus:ring-black mr-2" 
                      checked={selectedFilters.colors.includes(color.name)}
                      onChange={() => toggleColorFilter(color.name)}
                    />
                    <div className="flex items-center">
                      <div 
                        className="w-4 h-4 rounded-full border border-gray-300 mr-2"
                        style={{ backgroundColor: color.value }}
                      />
                      {color.name}
                    </div>
                  </label>
                ))}
              </div>
            </FilterSection>

            <FilterSection
              title="PRICE"
              isExpanded={expandedFilters.price}
              onToggle={() => toggleFilter('price')}
            >
              <div className="space-y-4">
                <div className="multi-range-slider">
                  <input
                    type="range"
                    min={minPrice}
                    max={maxPrice}
                    value={selectedFilters.priceRange[0]}
                    onChange={(e) => {
                      const value = parseInt(e.target.value);
                      if (value <= selectedFilters.priceRange[1]) {
                        updatePriceRange(value, selectedFilters.priceRange[1]);
                      }
                    }}
                    className="thumb thumb--left"
                  />
                  <input
                    type="range"
                    min={minPrice}
                    max={maxPrice}
                    value={selectedFilters.priceRange[1]}
                    onChange={(e) => {
                      const value = parseInt(e.target.value);
                      if (value >= selectedFilters.priceRange[0]) {
                        updatePriceRange(selectedFilters.priceRange[0], value);
                      }
                    }}
                    className="thumb thumb--right"
                  />
                  
                  <div className="slider">
                    <div className="slider__track"></div>
                    <div 
                      className="slider__range"
                      style={{
                        left: `${((selectedFilters.priceRange[0] - minPrice) / (maxPrice - minPrice)) * 100}%`,
                        width: `${((selectedFilters.priceRange[1] - selectedFilters.priceRange[0]) / (maxPrice - minPrice)) * 100}%`
                      }}
                    ></div>
                  </div>
                </div>

                {/* Price Display */}
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-500 mb-1">Min</span>
                    <span className="text-sm font-medium text-black">£{selectedFilters.priceRange[0]}</span>
                  </div>
                  <div className="w-8 h-px bg-gray-300"></div>
                  <div className="flex flex-col text-right">
                    <span className="text-xs text-gray-500 mb-1">Max</span>
                    <span className="text-sm font-medium text-black">£{selectedFilters.priceRange[1]}</span>
                  </div>
                </div>

                {/* Range Info */}
                <div className="text-xs text-gray-400 text-center">
                  Range: £{minPrice} - £{maxPrice}
                </div>
              </div>
            </FilterSection>

            <FilterSection
              title="SIZE"
              isExpanded={expandedFilters.size}
              onToggle={() => toggleFilter('size')}
            >
              <div className="grid grid-cols-3 gap-2">
                {availableSizes.map(size => (
                  <button 
                    key={size} 
                    onClick={() => toggleSizeFilter(size)}
                    className={`border-b text-base py-1 px-2 hover:border-gray-900 transition-colors ${
                      selectedFilters.sizes.includes(size) 
                        ? 'border-black bg-black text-white' 
                        : 'border-black'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </FilterSection>

          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1 p-6">
          {loading ? (
            // Show skeleton cards while loading
            <div className={`grid ${
              viewMode === 'grid-4' 
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' 
                : viewMode === 'grid-3'
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
                : 'grid-cols-1 gap-4'
            }`}>
              {Array.from({ length: 8 }).map((_, index) => (
                <SkeletonCard key={index} />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              No products found matching your filters.
            </div>
          ) : (
            <div className={`grid ${
              viewMode === 'grid-4' 
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' 
                : viewMode === 'grid-3'
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
                : 'grid-cols-1 gap-4'
            }`}>
              {filteredProducts.map((product: Product) => (
                <LoadingProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shop;
