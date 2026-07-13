import React from "react";
import { Star, Heart, ShoppingCart } from "lucide-react";
import { Product, SystemSettings } from "../types";

interface ProductCardProps {
  key?: string | number;
  product: Product;
  onNavigate: (page: string, params?: any) => void;
  onAddToCart: (product: Product, selectedColor?: string, selectedSize?: string) => void;
  onAddToWishlist: (product: Product) => void;
  isWishlisted: boolean;
  settings: SystemSettings;
}

export default function ProductCard({
  product,
  onNavigate,
  onAddToCart,
  onAddToWishlist,
  isWishlisted,
  settings,
}: ProductCardProps) {
  // Calculate discount percentage
  const discountPercent = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const getThemeText = () => {
    switch (settings.themePreset) {
      case "Premium Gold": return "text-[#bf953f]";
      case "Royal Blue": return "text-[#1e3a8a]";
      case "Classic Charcoal": return "text-slate-800";
      case "Emerald Luxury": return "text-[#064e3b]";
      default: return "text-amber-600";
    }
  };

  const getThemeBg = () => {
    switch (settings.themePreset) {
      case "Premium Gold": return "bg-[#bf953f] hover:bg-[#aa771c]";
      case "Royal Blue": return "bg-[#1e3a8a] hover:bg-[#1e40af]";
      case "Classic Charcoal": return "bg-slate-800 hover:bg-slate-900";
      case "Emerald Luxury": return "bg-[#064e3b] hover:bg-emerald-950";
      default: return "bg-amber-600 hover:bg-amber-700";
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl border border-gray-100/60 transition-all duration-300 group overflow-hidden flex flex-col h-full font-sans">
      {/* Product Image Section */}
      <div className="relative aspect-square overflow-hidden bg-slate-50 shrink-0">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 cursor-pointer"
          onClick={() => onNavigate("ProductDetails", { product })}
          referrerPolicy="no-referrer"
        />

        {/* Wishlist toggle button */}
        <button
          onClick={() => onAddToWishlist(product)}
          className={`absolute top-3 right-3 p-2 rounded-full shadow-md backdrop-blur-md transition-all ${
            isWishlisted ? "bg-red-50 text-red-500 scale-110" : "bg-white/80 text-gray-500 hover:text-red-500"
          }`}
        >
          <Heart className="w-4 h-4 fill-current" />
        </button>

        {/* Discount Badge */}
        {discountPercent > 0 && (
          <div className="absolute top-3 left-3 bg-red-500 text-white font-bold text-[10px] px-2.5 py-1 rounded-full shadow-sm">
            {discountPercent}% ছাড়
          </div>
        )}

        {/* Stock Out Badge */}
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-xs">
            <span className="bg-red-600 text-white font-bold text-xs px-4 py-1.5 rounded-full uppercase tracking-wider">
              স্টক শেষ (Sold Out)
            </span>
          </div>
        )}
      </div>

      {/* Product Meta details */}
      <div className="p-4 flex flex-col flex-1">
        {/* Brand & Category */}
        <div className="flex justify-between items-center text-[10px] text-gray-400 font-medium">
          <span>{product.brand}</span>
          <span className="bg-slate-100 px-2 py-0.5 rounded-full">{product.category}</span>
        </div>

        {/* Title */}
        <h3
          onClick={() => onNavigate("ProductDetails", { product })}
          className="font-semibold text-sm text-slate-800 mt-2 hover:text-[#bf953f] cursor-pointer line-clamp-1 transition-colors leading-relaxed"
        >
          {product.name}
        </h3>

        {/* Ratings and Reviews count */}
        <div className="flex items-center gap-1 mt-1.5">
          <div className="flex items-center text-amber-400">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-3 h-3 ${
                  i < Math.round(product.rating) ? "fill-current" : "text-gray-200"
                }`}
              />
            ))}
          </div>
          <span className="text-[10px] text-gray-400 font-medium">
            ({product.reviews?.length || 0} রিভিউ)
          </span>
        </div>

        {/* Pricing structure */}
        <div className="mt-auto pt-3 flex items-baseline justify-between">
          <div className="flex flex-col">
            {product.discountPrice ? (
              <div className="flex items-baseline space-x-1.5">
                <span className={`text-base font-bold ${getThemeText()}`}>
                  ৳{product.discountPrice}
                </span>
                <span className="text-xs text-gray-400 line-through">
                  ৳{product.price}
                </span>
              </div>
            ) : (
              <span className={`text-base font-bold ${getThemeText()}`}>
                ৳{product.price}
              </span>
            )}
          </div>

          {/* Quick Cart button */}
          {product.stock > 0 && (
            <button
              onClick={() => onAddToCart(product, product.colors[0], product.sizes[0])}
              className={`p-2 rounded-xl text-white ${getThemeBg()} transition-all duration-200 transform active:scale-90`}
              title="কার্টে যোগ করুন"
            >
              <ShoppingCart className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
