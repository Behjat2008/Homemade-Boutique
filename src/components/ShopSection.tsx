import {Heart, Search, ShoppingBag, Star} from 'lucide-react';
import {useMemo} from 'react';
import {useStore} from '../context/StoreContext';
import {ProductArtwork} from './ProductArtwork';

const FILTER_TABS = [
  {id: 'all', label: 'Sab Kapre'},
  {id: 'frock', label: 'Frocks'},
  {id: 'jhabla', label: 'Jhablay'},
  {id: 'shalwar', label: 'Shalwar Kameez'},
  {id: 'sharara', label: 'Sharara Set'},
  {id: 'ghaghra', label: 'Ghaghra Choli'},
  {id: 'kurta', label: 'Kurta Shalwar'},
  {id: 'new', label: 'New Arrivals'},
  {id: 'sale', label: 'On Sale'},
];

export function ShopSection() {
  const {
    products,
    categories,
    loadingProducts,
    activeFilter,
    setActiveFilter,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    wishlist,
    toggleWishlist,
    selectedSizes,
    selectSize,
    addToCart,
    setSelectedProduct,
  } = useStore();

  const filteredProducts = useMemo(() => {
    let list = [...products];
    if (activeFilter === 'new') {
      list = list.filter((p) => p.isNew);
    } else if (activeFilter === 'sale') {
      list = list.filter((p) => p.old !== null && p.old > p.price);
    } else if (activeFilter !== 'all') {
      list = list.filter((p) => p.cat === activeFilter);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.desc.toLowerCase().includes(q) ||
          p.cat.toLowerCase().includes(q),
      );
    }

    if (sortBy === 'low') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'high') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);
    else if (sortBy === 'newest') list.sort((a, b) => b.id - a.id);

    return list;
  }, [products, activeFilter, searchQuery, sortBy]);

  const getCategoryLabel = (catId: string) =>
    categories.find((c) => c.id === catId)?.name || catId;

  return (
    <section id="shop" className="py-16 bg-[#F6EFEA]">
      <div className="max-w-[1200px] mx-auto px-5">
        {/* Header & Search/Sort */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A82E58]">
              Summer Collection 2026
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#261717] mt-1">
              Handmade Dresses
            </h2>
            <p className="text-sm text-[#6B5454] mt-1 tabular-nums">
              {loadingProducts
                ? 'Loading collection...'
                : `${filteredProducts.length} handmade piece${filteredProducts.length === 1 ? '' : 's'} available`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#7D6666] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search frock, jhabla, kurta..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#DFCFC7] bg-white text-sm text-[#261717] placeholder:text-[#968080] focus:outline-none focus:border-[#A82E58]"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="px-3.5 py-2.5 rounded-lg border border-[#DFCFC7] bg-white text-sm text-[#261717] focus:outline-none focus:border-[#A82E58] cursor-pointer"
            >
              <option value="default">Featured</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="newest">Newest First</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#ECE2DC] rounded-xl mb-8">
          {FILTER_TABS.map((tab) => {
            const active = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#261717] shadow-sm'
                    : 'text-[#614B4B] hover:text-[#261717]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {loadingProducts ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({length: 6}).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#EADBD3] overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#EFE5DF]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-24 bg-[#EFE5DF] rounded" />
                  <div className="h-5 w-44 bg-[#EFE5DF] rounded" />
                  <div className="h-9 w-full bg-[#EFE5DF] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#EADBD3] py-16 px-6 text-center">
            <h3 className="font-display text-xl font-bold text-[#261717]">
              Koi dress nahi mili
            </h3>
            <p className="text-sm text-[#6B5454] mt-2">
              Try clearing your search or choosing another category.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveFilter('all');
                setSearchQuery('');
              }}
              className="mt-5 px-5 py-2.5 rounded-lg bg-[#A82E58] text-white text-xs font-semibold cursor-pointer"
            >
              Show All Dresses
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const isWishlisted = wishlist.includes(product.id);
              const activeSize =
                selectedSizes[product.id] || product.sizes[0] || '2Y';

              return (
                <article
                  key={product.id}
                  className="group bg-white rounded-2xl border border-[#EADBD3] overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* Image Container */}
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="w-full h-full block text-left cursor-pointer"
                      aria-label={`View details for ${product.name}`}
                    >
                      <ProductArtwork
                        imageUrl={product.imageUrl}
                        name={product.name}
                        cat={product.cat}
                        bg={product.bg}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => void toggleWishlist(product.id)}
                      aria-label={
                        isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'
                      }
                      className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 border border-[#EADBD3] flex items-center justify-center text-[#A82E58] hover:scale-105 transition-transform cursor-pointer"
                    >
                      <Heart
                        className="w-4 h-4"
                        fill={isWishlisted ? '#A82E58' : 'none'}
                      />
                    </button>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col">
                    {/* Clean unboxed metadata */}
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6B5454]">
                      <span>
                        {getCategoryLabel(product.cat)}
                        {product.badge ? ` · ${product.badge}` : ''}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Star className="w-3.5 h-3.5 text-[#D48A1D] fill-[#D48A1D]" />
                        {product.rating.toFixed(1)} ({product.reviews})
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="text-left mt-1.5 cursor-pointer"
                    >
                      <h3 className="font-display text-lg font-bold text-[#261717] group-hover:text-[#A82E58] transition-colors">
                        {product.name}
                      </h3>
                    </button>

                    {/* Size Selector */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {product.sizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => selectSize(product.id, sz)}
                          className={`px-2.5 py-1 rounded text-xs font-medium border transition-colors cursor-pointer ${
                            activeSize === sz
                              ? 'border-[#A82E58] bg-[#FFF0F5] text-[#A82E58]'
                              : 'border-[#E5D6CE] text-[#5E4747] hover:border-[#C5A79C]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>

                    {/* Price & Primary Action */}
                    <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-[#F3E8E2]">
                      <div className="tabular-nums">
                        <span className="text-base font-bold text-[#261717]">
                          Rs {product.price.toLocaleString()}
                        </span>
                        {product.old && (
                          <span className="ml-2 text-xs text-[#8D7676] line-through">
                            Rs {product.old.toLocaleString()}
                          </span>
                        )}
                        <div className="text-[11px] text-[#7A6161]">
                          {product.stock > 0
                            ? `${product.stock} in stock`
                            : 'Out of stock'}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={product.stock <= 0}
                        onClick={() => addToCart(product, activeSize, 1)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#A82E58] text-white text-xs font-semibold hover:bg-[#8E2449] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        {product.stock > 0 ? 'Add to Bag' : 'Sold Out'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
