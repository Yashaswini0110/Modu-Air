import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useProductStore } from '../store/useProductStore';
import { useCartStore } from '../store/useCartStore';
import { useWishlistStore } from '../store/useWishlistStore';
import { trackAddToCart, trackViewItem } from '../services/analytics';
import toast from 'react-hot-toast';

const categories = [
  { id: 'all', label: 'All' },
  { id: 'purifier', label: 'Purifiers' },
  { id: 'filter', label: 'Filters' },
  { id: 'power_module', label: 'Power' },
  { id: 'aqi_sensor', label: 'AQI' },
  { id: 'accessory', label: 'Accessories' },
];

export const PremiumProducts: React.FC = () => {
  const { products } = useProductStore();
  const { addToCart } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [maxPrice, setMaxPrice] = useState(7000);

  const filtered = products.filter((p) => {
    if (!p.isPublished) return false;
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.tagline.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch && p.price <= maxPrice;
  });

  return (
    <div className="bg-white text-[#1d1d1f] min-h-screen py-16">
      <div className="max-w-5xl mx-auto px-6">
        <h1 className="text-5xl font-semibold tracking-tight">Store</h1>
        <p className="mt-3 text-[#86868b] max-w-lg">Purifiers and the modules that keep them running. Plant-based PLA.</p>

        <div className="mt-10 flex flex-col gap-4">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search"
            className="w-full bg-[#f5f5f7] border border-transparent rounded-xl px-4 py-3 text-sm outline-none focus:border-[#0071e3]"
          />
          <div className="flex flex-wrap gap-4 items-center">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`text-sm ${selectedCategory === cat.id ? 'text-[#1d1d1f]' : 'text-[#86868b]'}`}
              >
                {cat.label}
              </button>
            ))}
            <label className="text-sm text-[#86868b] ml-auto flex items-center gap-2">
              Up to ₹{maxPrice.toLocaleString('en-IN')}
              <input type="range" min={500} max={7000} step={250} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} />
            </label>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-14">
          {filtered.map((product) => (
            <article key={product.id}>
              <Link to={`/product/${product.id}`} className="block bg-[#f5f5f7] rounded-2xl aspect-square p-6">
                <img
                  src={product.coverImage || '/pavitra_purifier.png'}
                  alt={product.name}
                  onError={(e) => { e.currentTarget.src = '/pavitra_purifier.png'; }}
                  className="w-full h-full object-contain"
                />
              </Link>
              <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                  <Link to={`/product/${product.id}`} className="text-base font-semibold">{product.name}</Link>
                  <p className="text-sm text-[#86868b]">₹{product.price.toLocaleString('en-IN')}</p>
                </div>
                <button
                  onClick={() => {
                    addToCart(product, 1);
                    trackAddToCart(product, 1);
                    toast.success(`${product.name} added to bag`);
                  }}
                  className="ab-link text-sm shrink-0"
                >
                  Add
                </button>
              </div>
              <button
                onClick={() => {
                  toggleWishlist(product.id);
                  toast.success(isInWishlist(product.id) ? 'Removed from wishlist' : 'Saved');
                }}
                className="text-xs text-[#86868b] mt-1"
              >
                {isInWishlist(product.id) ? 'Saved' : 'Save'}
              </button>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

export const PremiumProduct: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { products } = useProductStore();
  const { addToCart } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const product = products.find((p) => p.id === id) || products[0];
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(product.coverImage || '/pavitra_purifier.png');
  const saved = isInWishlist(product.id);

  useEffect(() => {
    if (product) trackViewItem(product);
  }, [product?.id]);

  const handleAdd = () => {
    addToCart(product, quantity);
    trackAddToCart(product, quantity);
    toast.success(`${quantity} × ${product.name} added to bag`);
  };

  return (
    <div className="bg-white text-[#1d1d1f] min-h-screen pb-24">
      <div className="max-w-5xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        <div>
          <div className="bg-[#f5f5f7] rounded-3xl aspect-square p-8 flex items-center justify-center">
            <img
              src={selectedImage || product.coverImage || '/pavitra_purifier.png'}
              alt={product.name}
              onError={(e) => { e.currentTarget.src = '/pavitra_purifier.png'; }}
              className="w-full h-full object-contain"
            />
          </div>
          {product.images && product.images.length > 1 && (
            <div className="flex gap-3 mt-4">
              {product.images.map((img) => (
                <button key={img} onClick={() => setSelectedImage(img)} className="w-16 h-16 bg-[#f5f5f7] rounded-xl p-1">
                  <img src={img} alt="" className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:pt-8">
          <p className="text-xs text-[#86868b]">{product.sku}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">{product.name}</h1>
          <p className="mt-4 text-2xl">₹{product.price.toLocaleString('en-IN')}</p>
          {product.originalPrice > product.price && (
            <p className="text-sm text-[#86868b] line-through">₹{product.originalPrice.toLocaleString('en-IN')}</p>
          )}
          <p className="mt-6 text-sm text-[#86868b] leading-relaxed">{product.description}</p>
          <ul className="mt-6 space-y-2 text-sm">
            {product.features.slice(0, 5).map((feat) => (
              <li key={feat}>{feat}</li>
            ))}
          </ul>
          <div className="mt-8 flex items-center gap-4">
            <div className="flex items-center gap-3 text-sm">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease">−</button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} aria-label="Increase">+</button>
            </div>
            <button onClick={handleAdd} className="ab-buy">Add to Bag</button>
            <button
              onClick={() => {
                toggleWishlist(product.id);
                toast.success(saved ? 'Removed from wishlist' : 'Saved');
              }}
              className="text-sm text-[#0071e3]"
            >
              {saved ? 'Saved' : 'Save'}
            </button>
          </div>
          <p className="mt-8 text-xs text-[#86868b]">Free delivery in India. 7-day returns. 1-year warranty. H13 HEPA. Modular. Plant-based PLA.</p>
        </div>
      </div>

      <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white/90 backdrop-blur border-t border-[#d2d2d7] px-4 py-3 flex items-center justify-between">
        <span className="text-base">₹{product.price.toLocaleString('en-IN')}</span>
        <button onClick={handleAdd} className="ab-buy">Add to Bag</button>
      </div>
    </div>
  );
};
