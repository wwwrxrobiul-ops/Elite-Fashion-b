import React, { useState } from "react";
import { Search, ShoppingBag, Heart, User, Sparkles, MapPin, Phone, HelpCircle } from "lucide-react";
import { Product, SystemSettings } from "../types";

interface NavbarProps {
  settings: SystemSettings;
  cartCount: number;
  wishlistCount: number;
  onNavigate: (page: string, params?: any) => void;
  products: Product[];
  activePage: string;
  onAdminToggle: () => void;
  isAdminMode: boolean;
}

export default function Navbar({
  settings,
  cartCount,
  wishlistCount,
  onNavigate,
  products,
  activePage,
  onAdminToggle,
  isAdminMode,
}: NavbarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Filter products for suggestion box
  const suggestions = searchQuery.trim()
    ? products
        .filter((p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.brand.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 5)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onNavigate("Shop", { search: searchQuery });
      setShowSuggestions(false);
    }
  };

  const getThemeBg = () => {
    switch (settings.themePreset) {
      case "Premium Gold": return "bg-[#bf953f]";
      case "Royal Blue": return "bg-[#1e3a8a]";
      case "Classic Charcoal": return "bg-slate-800";
      case "Emerald Luxury": return "bg-[#064e3b]";
      default: return "bg-amber-600";
    }
  };

  const getThemeText = () => {
    switch (settings.themePreset) {
      case "Premium Gold": return "text-[#bf953f]";
      case "Royal Blue": return "text-[#1e3a8a]";
      case "Classic Charcoal": return "text-slate-800";
      case "Emerald Luxury": return "text-[#064e3b]";
      default: return "text-amber-600";
    }
  };

  const navItems = [
    { label: "হোম", page: "Home" },
    { label: "শপ (সব পণ্য)", page: "Shop" },
    { label: "পাঞ্জাবি ও পুরুষ", page: "Men" },
    { label: "শাড়ি ও নারী", page: "Women" },
    { label: "বাচ্চাদের কালেকশন", page: "Kids" },
    { label: "অফার ও ডিসকাউন্ট", page: "Offer" },
    { label: "অর্ডার ট্র্যাকিং", page: "Tracking" },
    { label: "যোগাযোগ", page: "Contact" },
  ];

  return (
    <header className="w-full bg-white shadow-sm sticky top-0 z-40 font-sans">
      {/* Top Bar with Contacts and Admin access */}
      <div className="bg-slate-900 text-white text-[11px] sm:text-xs py-2 px-4 sm:px-6 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <span className="flex items-center gap-1">
            <Phone className="w-3.5 h-3.5 text-[#bf953f]" />
            {settings.contactMobile}
          </span>
          <span className="hidden md:flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#bf953f]" />
            {settings.address}
          </span>
        </div>
        <div className="flex items-center space-x-3 sm:space-x-4">
          <button
            onClick={() => onNavigate("About")}
            className="hover:text-[#bf953f] transition-colors"
          >
            আমাদের সম্পর্কে
          </button>
          <button
            onClick={onAdminToggle}
            className={`flex items-center gap-1 py-1 px-2.5 rounded-full text-[10px] sm:text-xs font-semibold transition-all ${
              isAdminMode
                ? "bg-amber-500 text-slate-900 hover:bg-amber-400"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <User className="w-3 h-3" />
            {isAdminMode ? "কাস্টমার ভিউ" : "অ্যাডমিন প্যানেল (ROBIUL)"}
          </button>
        </div>
      </div>

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand Logo & Name */}
        <div
          onClick={() => onNavigate("Home")}
          className="flex items-center space-x-2.5 cursor-pointer group"
        >
          {settings.logoUrl ? (
            <img
              src={settings.logoUrl}
              alt={settings.shopName}
              className="w-10 h-10 object-contain rounded-full shadow-sm"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-slate-950 flex items-center justify-center text-[#bf953f] font-serif font-bold text-xl border border-amber-300">
              EF
            </div>
          )}
          <div>
            <h1 className="font-serif font-bold text-xl sm:text-2xl tracking-wide text-slate-900 flex items-center gap-1">
              {settings.shopName}
              <Sparkles className="w-4 h-4 text-[#bf953f] animate-pulse" />
            </h1>
            <p className="text-[10px] tracking-widest text-gray-400 font-medium uppercase">
              Bangladesh Premium Boutique
            </p>
          </div>
        </div>

        {/* Search Bar with Autocomplete suggestions */}
        <form
          onSubmit={handleSearchSubmit}
          className="relative w-full md:w-96"
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
        >
          <div className="relative">
            <input
              type="text"
              placeholder="পণ্য, ক্যাটাগরি বা ব্র্যান্ড খুঁজুন..."
              className="w-full pl-4 pr-10 py-2 text-sm bg-slate-50 border border-gray-200 rounded-full focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all text-slate-800"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
            />
            <button
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-slate-900 transition-colors"
            >
              <Search className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Autocomplete Suggestions Panel */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 mt-1.5 bg-white border border-gray-100 rounded-xl shadow-xl z-50 overflow-hidden py-1 max-h-60 overflow-y-auto">
              <div className="px-3 py-1 text-[10px] font-semibold text-gray-400 uppercase tracking-wider bg-slate-50">
                স্মার্ট অনুসন্ধান পরামর্শ
              </div>
              {suggestions.map((p) => (
                <div
                  key={p.id}
                  onClick={() => {
                    setSearchQuery(p.name);
                    onNavigate("ProductDetails", { product: p });
                  }}
                  className="px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer transition-colors"
                >
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    className="w-8 h-8 rounded object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-800 truncate">{p.name}</p>
                    <p className="text-[10px] text-gray-400 font-mono">
                      ৳{p.discountPrice || p.price}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </form>

        {/* Action Buttons: Wishlist, Cart */}
        <div className="flex items-center space-x-5">
          {/* Wishlist */}
          <button
            onClick={() => onNavigate("Wishlist")}
            className="relative p-1.5 text-gray-600 hover:text-red-500 transition-colors"
            title="উইশলিস্ট"
          >
            <Heart className="w-6 h-6" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white font-bold text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center animate-bounce">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Shopping Bag / Cart */}
          <button
            onClick={() => onNavigate("Cart")}
            className="relative p-1.5 text-gray-600 hover:text-[#bf953f] transition-colors"
            title="শপিং ব্যাগ"
          >
            <ShoppingBag className="w-6 h-6" />
            {cartCount > 0 && (
              <span className={`absolute -top-1 -right-1 text-white font-bold text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center ${getThemeBg()}`}>
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Navigation Bar */}
      <nav className="border-t border-gray-100 bg-slate-50 hidden sm:block">
        <div className="max-w-7xl mx-auto px-4 flex justify-center items-center overflow-x-auto whitespace-nowrap py-1">
          {navItems.map((item) => {
            let isCurrent = activePage === item.page;
            if (item.page === "Men" && activePage === "Shop_Men") isCurrent = true;
            if (item.page === "Women" && activePage === "Shop_Women") isCurrent = true;
            if (item.page === "Kids" && activePage === "Shop_Kids") isCurrent = true;

            return (
              <button
                key={item.page}
                onClick={() => {
                  if (item.page === "Men") {
                    onNavigate("Shop", { category: "পুরুষ" });
                  } else if (item.page === "Women") {
                    onNavigate("Shop", { category: "মহিলা" });
                  } else if (item.page === "Kids") {
                    onNavigate("Shop", { category: "বাচ্চাদের" });
                  } else {
                    onNavigate(item.page);
                  }
                }}
                className={`px-5 py-3 text-xs sm:text-sm font-medium transition-colors border-b-2 hover:text-[#bf953f] ${
                  isCurrent
                    ? `${getThemeText()} border-[#bf953f]`
                    : "text-gray-600 border-transparent hover:border-gray-200"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
