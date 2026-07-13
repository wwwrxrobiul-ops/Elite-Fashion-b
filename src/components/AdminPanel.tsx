import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  ShoppingBag,
  ShoppingCart,
  Users,
  Settings,
  Bot,
  Percent,
  Plus,
  Trash2,
  Edit3,
  Check,
  AlertCircle,
  Eye,
  EyeOff,
  LogOut,
  Upload,
  Coins,
  FileText,
  Search,
  Bell,
  CheckCircle,
} from "lucide-react";
import { Product, Order, SystemSettings, ChatSession } from "../types";
import { db } from "../firebase";
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
} from "firebase/firestore";

interface AdminPanelProps {
  settings: SystemSettings;
  onUpdateSettings: (newSettings: SystemSettings) => void;
  products: Product[];
  onUpdateProducts: (newProducts: Product[]) => void;
  orders: Order[];
  onUpdateOrders: (newOrders: Order[]) => void;
  onClose: () => void;
}

export default function AdminPanel({
  settings,
  onUpdateSettings,
  products,
  onUpdateProducts,
  orders,
  onUpdateOrders,
  onClose,
}: AdminPanelProps) {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("ROBIUL HOSSEN");
  const [password, setPassword] = useState("");
  const [storedPassword, setStoredPassword] = useState("ROBIUL123");
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [isChangingPass, setIsChangingPass] = useState(false);
  const [newPass, setNewPass] = useState("");

  // Sync storedPassword with Firebase settings
  useEffect(() => {
    if (settings.adminPassword) {
      setStoredPassword(settings.adminPassword);
    }
  }, [settings.adminPassword]);

  // Active Tab State
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "products" | "orders" | "customers" | "settings" | "chatbot"
  >("dashboard");

  // Notifications State
  const [notifications, setNotifications] = useState<string[]>([
    "নতুন অর্ডার #1002 এসেছে (অপেক্ষমান)",
    "বিকাশ ট্রানজেকশন ID: TRX9988 কাস্টমার সাবমিট করেছে",
  ]);

  // Product CRUD states
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodName, setProdName] = useState("");
  const [prodCategory, setProdCategory] = useState("পুরুষ");
  const [prodBrand, setProdBrand] = useState("এলিট ফ্যাশন");
  const [prodSku, setProdSku] = useState("");
  const [prodPrice, setProdPrice] = useState(0);
  const [prodDiscountPrice, setProdDiscountPrice] = useState(0);
  const [prodStock, setProdStock] = useState(10);
  const [prodColors, setProdColors] = useState("লাল, কালো, সোনালী");
  const [prodSizes, setProdSizes] = useState("M, L, XL, XXL");
  const [prodDescription, setProdDescription] = useState("");
  const [prodImages, setProdImages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // Search filter states
  const [customerSearch, setCustomerSearch] = useState("");
  const [orderSearchQuery, setOrderSearchQuery] = useState("");
  const [orderSearchFilter, setOrderSearchFilter] = useState("all");

  // Chat sessions history logs
  const [chatLogs, setChatLogs] = useState<ChatSession[]>([]);
  const [activeChatLog, setActiveChatLog] = useState<ChatSession | null>(null);

  // Fetch Chat sessions from Firestore
  useEffect(() => {
    const fetchChatLogs = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "chats"));
        const logs: ChatSession[] = [];
        querySnapshot.forEach((doc) => {
          logs.push({ id: doc.id, ...doc.data() } as ChatSession);
        });
        setChatLogs(logs);
      } catch (e) {
        console.error("Error fetching chat logs:", e);
      }
    };
    if (isAuthenticated) {
      fetchChatLogs();
    }
  }, [isAuthenticated, activeTab]);

  // Handle Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const activePass = settings.adminPassword || "ROBIUL123";
    if (username === "ROBIUL HOSSEN" && password === activePass) {
      setIsAuthenticated(true);
      setLoginError("");
    } else {
      setLoginError("ভুল ইউজারনেম অথবা পাসওয়ার্ড। অনুগ্রহ করে আবার চেষ্টা করুন।");
    }
  };

  // Change Password
  const handleChangePassword = () => {
    if (newPass.trim().length >= 6) {
      setStoredPassword(newPass);
      onUpdateSettings({ ...settings, adminPassword: newPass });
      setIsChangingPass(false);
      setNewPass("");
      alert("পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে এবং ফায়ারস্টোরে সংরক্ষিত হয়েছে!");
    } else {
      alert("পাসওয়ার্ড অবশ্যই কমপক্ষে ৬ অক্ষরের হতে হবে।");
    }
  };

  // Convert File to Base64 (ছবি Upload, লিঙ্ক নয়)
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    setIsUploading(true);
    const filesArray = Array.from(e.target.files);

    const promises = filesArray.map((file: any) => {
      return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
      });
    });

    Promise.all(promises)
      .then((base64Images) => {
        setProdImages((prev) => [...prev, ...base64Images]);
        setIsUploading(false);
      })
      .catch((err) => {
        console.error("Image upload failed:", err);
        setIsUploading(false);
      });
  };

  // Convert Shop Logo to Base64
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      onUpdateSettings({ ...settings, logoUrl: reader.result as string });
    };
  };

  // Convert Special Banner to Base64
  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      onUpdateSettings({ ...settings, bannerImage: reader.result as string });
    };
  };

  // Save / Add Product
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim() || prodPrice <= 0 || prodImages.length === 0) {
      alert("দয়া করে নাম, মূল্য এবং কমপক্ষে ১টি ছবি আপলোড করুন।");
      return;
    }

    const newProductData = {
      name: prodName,
      category: prodCategory,
      brand: prodBrand,
      sku: prodSku || "EF-" + Math.floor(1000 + Math.random() * 9000),
      price: Number(prodPrice),
      discountPrice: prodDiscountPrice ? Number(prodDiscountPrice) : undefined,
      stock: Number(prodStock),
      colors: prodColors.split(",").map((c) => c.trim()).filter(Boolean),
      sizes: prodSizes.split(",").map((s) => s.trim()).filter(Boolean),
      description: prodDescription,
      images: prodImages,
      rating: editingProduct ? editingProduct.rating : 5,
      reviews: editingProduct ? editingProduct.reviews || [] : [],
    };

    try {
      if (editingProduct && editingProduct.id) {
        // Edit in Firestore
        const productRef = doc(db, "products", editingProduct.id);
        await updateDoc(productRef, newProductData);

        const updated = products.map((p) =>
          p.id === editingProduct.id ? { ...p, ...newProductData } : p
        );
        onUpdateProducts(updated);
        alert("প্রোডাক্ট সফলভাবে এডিট করা হয়েছে!");
      } else {
        // Add to Firestore
        const docRef = await addDoc(collection(db, "products"), newProductData);
        onUpdateProducts([{ id: docRef.id, ...newProductData }, ...products]);
        alert("নতুন প্রোডাক্ট সফলভাবে যুক্ত করা হয়েছে!");
      }

      // Reset Form
      setEditingProduct(null);
      setProdName("");
      setProdSku("");
      setProdPrice(0);
      setProdDiscountPrice(0);
      setProdStock(10);
      setProdColors("লাল, কালো, সোনালী");
      setProdSizes("M, L, XL, XXL");
      setProdDescription("");
      setProdImages([]);
    } catch (err) {
      console.error("Error saving product:", err);
      alert("সংরক্ষণ করার সময় সমস্যা হয়েছে।");
    }
  };

  // Delete Product
  const handleDeleteProduct = async (id: string) => {
    if (!confirm("আপনি কি নিশ্চিতভাবে এই প্রোডাক্টটি ডিলিট করতে চান?")) return;
    try {
      await deleteDoc(doc(db, "products", id));
      onUpdateProducts(products.filter((p) => p.id !== id));
      alert("প্রোডাক্টটি ডিলিট করা হয়েছে।");
    } catch (e) {
      console.error(e);
    }
  };

  // Populate form for Edit
  const startEditProduct = (p: Product) => {
    setEditingProduct(p);
    setProdName(p.name);
    setProdCategory(p.category);
    setProdBrand(p.brand);
    setProdSku(p.sku);
    setProdPrice(p.price);
    setProdDiscountPrice(p.discountPrice || 0);
    setProdStock(p.stock);
    setProdColors(p.colors.join(", "));
    setProdSizes(p.sizes.join(", "));
    setProdDescription(p.description);
    setProdImages(p.images);
  };

  // Update Order Status
  const handleUpdateOrderStatus = async (orderId: string, nextStatus: any) => {
    try {
      const orderRef = doc(db, "orders", orderId);
      await updateDoc(orderRef, { status: nextStatus, updatedAt: new Date().toISOString() });

      const updated = orders.map((o) =>
        o.id === orderId ? { ...o, status: nextStatus, updatedAt: new Date().toISOString() } : o
      );
      onUpdateOrders(updated);
      alert(`অর্ডারের স্ট্যাটাস পরিবর্তন করে "${nextStatus}" করা হয়েছে।`);
    } catch (e) {
      console.error("Order update error:", e);
    }
  };

  // Sales Statistics calculations
  const verifiedOrders = orders.filter((o) => o.status !== "Cancelled");
  const totalOrdersCount = orders.length;
  const totalSalesAmount = verifiedOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const paidSalesAmount = orders
    .filter((o) => o.status === "Paid" || o.status === "Processing" || o.status === "Shipped" || o.status === "Delivered")
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const totalCustomersCount = Array.from(new Set(orders.map((o) => o.customerPhone))).length;

  // Search orders logic
  const filteredOrders = orders.filter((o) => {
    const q = orderSearchQuery.toLowerCase();
    const matchesQuery =
      o.customerName.toLowerCase().includes(q) ||
      o.customerPhone.includes(q) ||
      o.invoiceId.toLowerCase().includes(q) ||
      (o.transactionId && o.transactionId.toLowerCase().includes(q)) ||
      o.paymentMethod.toLowerCase().includes(q);

    if (orderSearchFilter === "all") return matchesQuery;
    return matchesQuery && o.status.toLowerCase() === orderSearchFilter.toLowerCase();
  });

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-16">
      {/* 1. Login Screen */}
      {!isAuthenticated ? (
        <div className="max-w-md mx-auto mt-20 p-8 bg-white rounded-2xl shadow-xl border border-gray-100">
          <div className="text-center mb-6">
            <div className="w-14 h-14 bg-amber-500 rounded-full mx-auto flex items-center justify-center text-white mb-3">
              <Settings className="w-7 h-7" />
            </div>
            <h2 className="font-serif font-bold text-2xl text-slate-800">অ্যাডমিন লগইন</h2>
            <p className="text-xs text-gray-400 mt-1">এলিট ফ্যাশন ম্যানেজমেন্ট প্যানেল</p>
          </div>

          {loginError && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 mb-4">
              <AlertCircle className="w-4 h-4" />
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">অ্যাডমিন ইউজারনেম</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-amber-500"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">অ্যাডমিন পাসওয়ার্ড</label>
              <div className="relative">
                <input
                  type={showLoginPass ? "text" : "password"}
                  required
                  placeholder="আপনার পাসওয়ার্ড লিখুন"
                  className="w-full pl-3 pr-10 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-amber-500 font-mono"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPass(!showLoginPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer flex items-center justify-center"
                  title={showLoginPass ? "পাসওয়ার্ড হাইড করুন" : "পাসওয়ার্ড দেখুন"}
                >
                  {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm rounded-lg transition-colors"
            >
              নিরাপদ লগইন করুন
            </button>
          </form>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-900 text-white p-4 rounded-2xl shadow-md gap-4">
            <div>
              <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2 text-[#bf953f]">
                <Settings className="w-5 h-5 text-amber-500 animate-spin" />
                ম্যানেজমেন্ট ড্যাশবোর্ড
              </h2>
              <p className="text-xs text-slate-400">এলিট ফ্যাশন • স্বাগতম, {username}</p>
            </div>
            <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
              <button
                onClick={() => setIsChangingPass(!isChangingPass)}
                className="bg-slate-800 hover:bg-slate-750 text-amber-400 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors"
              >
                পাসওয়ার্ড পরিবর্তন
              </button>
              <button
                onClick={() => setIsAuthenticated(false)}
                className="bg-red-600 hover:bg-red-500 text-white p-2 rounded-lg text-xs font-medium transition-colors"
                title="লগআউট"
              >
                <LogOut className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="bg-white text-slate-900 hover:bg-gray-100 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors"
              >
                কাস্টমার ভিউ
              </button>
            </div>
          </div>

          {/* Password change dialog */}
          {isChangingPass && (
            <div className="mt-4 bg-white border border-gray-200 rounded-xl p-5 shadow-sm max-w-sm">
              <h4 className="font-semibold text-xs text-gray-700 mb-2">নতুন পাসওয়ার্ড লিখুন:</h4>
              <div className="relative mb-3">
                <input
                  type={showNewPass ? "text" : "password"}
                  placeholder="কমপক্ষে ৬টি অক্ষর"
                  className="w-full pl-3 pr-10 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none font-mono"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPass(!showNewPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer flex items-center justify-center"
                  title={showNewPass ? "হাইড করুন" : "দেখুন"}
                >
                  {showNewPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleChangePassword}
                  className="px-3.5 py-1.5 bg-emerald-600 text-white text-xs rounded-lg hover:bg-emerald-500 font-bold"
                >
                  সংরক্ষণ করুন
                </button>
                <button
                  onClick={() => setIsChangingPass(false)}
                  className="px-3.5 py-1.5 bg-gray-200 text-gray-700 text-xs rounded-lg hover:bg-gray-300"
                >
                  বাতিল
                </button>
              </div>
            </div>
          )}

          {/* Navigation Tabs */}
          <div className="flex overflow-x-auto gap-2 py-4 border-b border-gray-200 whitespace-nowrap scrollbar-none">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`flex items-center gap-1.5 px-4.5 py-2 rounded-full text-xs font-semibold transition-all ${
                activeTab === "dashboard" ? "bg-slate-900 text-white" : "bg-white text-slate-700 hover:bg-slate-100 border border-gray-200"
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              ড্যাশবোর্ড ওভারভিউ
            </button>
            <button
              onClick={() => setActiveTab("products")}
              className={`flex items-center gap-1.5 px-4.5 py-2 rounded-full text-xs font-semibold transition-all ${
                activeTab === "products" ? "bg-slate-900 text-white" : "bg-white text-slate-700 hover:bg-slate-100 border border-gray-200"
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              প্রোডাক্ট ম্যানাজমেন্ট ({products.length})
            </button>
            <button
              onClick={() => setActiveTab("orders")}
              className={`flex items-center gap-1.5 px-4.5 py-2 rounded-full text-xs font-semibold transition-all ${
                activeTab === "orders" ? "bg-slate-900 text-white" : "bg-white text-slate-700 hover:bg-slate-100 border border-gray-200"
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              অর্ডার ও পেমেন্ট ট্র্যাকিং ({orders.length})
            </button>
            <button
              onClick={() => setActiveTab("customers")}
              className={`flex items-center gap-1.5 px-4.5 py-2 rounded-full text-xs font-semibold transition-all ${
                activeTab === "customers" ? "bg-slate-900 text-white" : "bg-white text-slate-700 hover:bg-slate-100 border border-gray-200"
              }`}
            >
              <Users className="w-4 h-4" />
              কাস্টমার লিস্ট ({totalCustomersCount})
            </button>
            <button
              onClick={() => setActiveTab("chatbot")}
              className={`flex items-center gap-1.5 px-4.5 py-2 rounded-full text-xs font-semibold transition-all ${
                activeTab === "chatbot" ? "bg-slate-900 text-white" : "bg-white text-slate-700 hover:bg-slate-100 border border-gray-200"
              }`}
            >
              <Bot className="w-4 h-4" />
              ২৪/৭ এআই চ্যাটবট হিস্টোরি
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`flex items-center gap-1.5 px-4.5 py-2 rounded-full text-xs font-semibold transition-all ${
                activeTab === "settings" ? "bg-slate-900 text-white" : "bg-white text-slate-700 hover:bg-slate-100 border border-gray-200"
              }`}
            >
              <Settings className="w-4 h-4" />
              ওয়েবসাইট ও অফার সেটিংস
            </button>
          </div>

          {/* 2. TAB: Dashboard Overview */}
          {activeTab === "dashboard" && (
            <div className="space-y-6 mt-6 animate-fade-in">
              {/* Statistics Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl shadow-xs border border-gray-100">
                  <span className="text-gray-400 text-xs font-medium uppercase">মোট সেলস</span>
                  <p className="text-2xl font-extrabold text-slate-800 mt-1">৳{totalSalesAmount}</p>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">সর্বমোট ডেলিভারিযোগ্য অর্ডার</span>
                </div>
                <div className="bg-white p-5 rounded-2xl shadow-xs border border-gray-100">
                  <span className="text-gray-400 text-xs font-medium uppercase">সংগৃহীত পেমেন্ট (Paid)</span>
                  <p className="text-2xl font-extrabold text-emerald-600 mt-1">৳{paidSalesAmount}</p>
                  <span className="text-[10px] text-emerald-500 mt-0.5 block">বিকাশ/নগদ/রকেটে ভেরিফাইড</span>
                </div>
                <div className="bg-white p-5 rounded-2xl shadow-xs border border-gray-100">
                  <span className="text-gray-400 text-xs font-medium uppercase">মোট অর্ডার সংখ্যা</span>
                  <p className="text-2xl font-extrabold text-slate-800 mt-1">{totalOrdersCount} টি</p>
                  <span className="text-[10px] text-amber-500 mt-0.5 block">
                    {orders.filter((o) => o.status === "Pending").length} টি অর্ডার পেন্ডিং
                  </span>
                </div>
                <div className="bg-white p-5 rounded-2xl shadow-xs border border-gray-100">
                  <span className="text-gray-400 text-xs font-medium uppercase">ইউনিক ক্রেতা</span>
                  <p className="text-2xl font-extrabold text-slate-800 mt-1">{totalCustomersCount} জন</p>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">বাংলাদেশভিত্তিক মোবাইল নম্বর</span>
                </div>
              </div>

              {/* Notifications and quick stats */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Pending Payments Verification Table */}
                <div className="md:col-span-8 bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                  <h3 className="font-semibold text-slate-800 text-sm mb-4 flex items-center gap-1.5">
                    <Coins className="w-5 h-5 text-amber-500" />
                    অপেক্ষমান পেমেন্ট ও ট্রানজেকশন যাচাই করুন (Pending → Paid)
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 font-medium border-b border-gray-100">
                          <th className="py-2.5 px-3">অর্ডার ID</th>
                          <th className="py-2.5 px-3">ক্রেতা</th>
                          <th className="py-2.5 px-3">পদ্ধতি</th>
                          <th className="py-2.5 px-3">মোবাইল নং</th>
                          <th className="py-2.5 px-3">ট্রানজেকশন ID</th>
                          <th className="py-2.5 px-3">পরিমাণ</th>
                          <th className="py-2.5 px-3 text-right">অ্যাকশন</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.filter((o) => o.status === "Pending" && o.paymentMethod !== "Cash on Delivery").length === 0 ? (
                          <tr>
                            <td colSpan={7} className="text-center py-8 text-gray-400 italic">
                              কোনো অপেক্ষমান বিকাশ/নগদ পেমেন্ট ট্রানজেকশন নেই।
                            </td>
                          </tr>
                        ) : (
                          orders
                            .filter((o) => o.status === "Pending" && o.paymentMethod !== "Cash on Delivery")
                            .map((o) => (
                              <tr key={o.id} className="border-b border-gray-100 hover:bg-slate-50">
                                <td className="py-3 px-3 font-semibold text-slate-800">{o.invoiceId}</td>
                                <td className="py-3 px-3">{o.customerName}</td>
                                <td className="py-3 px-3">
                                  <span className="px-2 py-0.5 rounded bg-pink-50 text-pink-600 font-medium">
                                    {o.paymentMethod}
                                  </span>
                                </td>
                                <td className="py-3 px-3 font-mono text-gray-500">{o.paymentNumber || "N/A"}</td>
                                <td className="py-3 px-3 font-mono font-bold text-slate-800">{o.transactionId || "N/A"}</td>
                                <td className="py-3 px-3 font-bold">৳{o.paymentAmount || o.totalAmount}</td>
                                <td className="py-3 px-3 text-right">
                                  <button
                                    onClick={() => handleUpdateOrderStatus(o.id!, "Paid")}
                                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-semibold text-[10px]"
                                  >
                                    Verify & Paid
                                  </button>
                                </td>
                              </tr>
                            ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Notifications & System state */}
                <div className="md:col-span-4 bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                  <h3 className="font-semibold text-slate-800 text-sm mb-4 flex items-center gap-1.5">
                    <Bell className="w-5 h-5 text-red-500" />
                    রিয়েল-টাইম নোটিফিকেশন লগ
                  </h3>
                  <div className="space-y-3">
                    {notifications.map((n, i) => (
                      <div key={i} className="p-3 bg-amber-50/50 rounded-xl border border-amber-100/50 flex items-start gap-2 text-xs text-amber-900 leading-relaxed">
                        <CheckCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>{n}</span>
                      </div>
                    ))}
                    <p className="text-[10px] text-gray-400 text-center italic mt-4">
                      নতুন কোনো অর্ডার বা লেনদেন আসার সাথে সাথে এটি রিয়েল-টাইমে আপডেট হয়।
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. TAB: Product Management */}
          {activeTab === "products" && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mt-6 animate-fade-in">
              {/* Add / Edit Product Form */}
              <div className="md:col-span-5 bg-white p-5 rounded-2xl shadow-sm border border-gray-100 h-fit">
                <h3 className="font-semibold text-slate-800 text-sm mb-4 pb-2 border-b border-gray-100 flex items-center gap-1.5">
                  <Plus className="w-5 h-5 text-amber-500" />
                  {editingProduct ? "প্রোডাক্ট পরিবর্তন করুন" : "নতুন প্রোডাক্ট যুক্ত করুন"}
                </h3>
                <form onSubmit={handleSaveProduct} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block text-gray-600 font-medium mb-1">প্রোডাক্টের নাম *</label>
                    <input
                      type="text"
                      required
                      placeholder="উদা: প্রিমিয়াম গোল্ড সুতি পাঞ্জাবি"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none"
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-600 font-medium mb-1">ক্যাটাগরি *</label>
                      <select
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none"
                        value={prodCategory}
                        onChange={(e) => setProdCategory(e.target.value)}
                      >
                        <option value="পুরুষ">পুরুষ (Men's)</option>
                        <option value="মহিলা">মহিলা (Women's)</option>
                        <option value="বাচ্চাদের">বাচ্চাদের (Kids)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-gray-600 font-medium mb-1">ব্র্যান্ড</label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none"
                        value={prodBrand}
                        onChange={(e) => setProdBrand(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-600 font-medium mb-1">SKU কোড</label>
                      <input
                        type="text"
                        placeholder="ফাঁকা রাখলে অটো জেনারেট হবে"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none font-mono"
                        value={prodSku}
                        onChange={(e) => setProdSku(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-medium mb-1">স্টক সংখ্যা *</label>
                      <input
                        type="number"
                        required
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none"
                        value={prodStock}
                        onChange={(e) => setProdStock(Number(e.target.value))}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-600 font-medium mb-1">মূল্য BDT *</label>
                      <input
                        type="number"
                        required
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none font-semibold text-slate-800"
                        value={prodPrice}
                        onChange={(e) => setProdPrice(Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-medium mb-1">ছাড়ের মূল্য BDT</label>
                      <input
                        type="number"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none font-semibold text-rose-600"
                        value={prodDiscountPrice}
                        onChange={(e) => setProdDiscountPrice(Number(e.target.value))}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-600 font-medium mb-1">কালারসমূহ (কমা দিয়ে)</label>
                      <input
                        type="text"
                        placeholder="লাল, কালো, সোনালী"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none"
                        value={prodColors}
                        onChange={(e) => setProdColors(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-medium mb-1">সাইজসমূহ (কমা দিয়ে)</label>
                      <input
                        type="text"
                        placeholder="M, L, XL, XXL"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none"
                        value={prodSizes}
                        onChange={(e) => setProdSizes(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-600 font-medium mb-1">প্রোডাক্ট বিবরণ</label>
                    <textarea
                      rows={3}
                      placeholder="ফেব্রিক ডিটেইলস ও কাজের কোয়ালিটি বর্ণনা করুন..."
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none"
                      value={prodDescription}
                      onChange={(e) => setProdDescription(e.target.value)}
                    ></textarea>
                  </div>

                  {/* Multiple image upload component */}
                  <div>
                    <label className="block text-gray-600 font-medium mb-1">
                      পণ্য ছবি আপলোড (একাধিক ছবি সিলেক্ট করুন) *
                    </label>
                    <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center cursor-pointer hover:border-amber-400 transition-colors relative bg-slate-50">
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        onChange={handleImageUpload}
                        disabled={isUploading}
                      />
                      <Upload className="w-6 h-6 mx-auto text-gray-400 mb-1" />
                      <span className="text-[10px] text-gray-500 font-semibold block">
                        {isUploading ? "আপলোড হচ্ছে..." : "কম্পিউটার/মোবাইল গ্যালারি থেকে ছবি সিলেক্ট করুন"}
                      </span>
                    </div>

                    {/* Uploaded base64 images view */}
                    {prodImages.length > 0 && (
                      <div className="flex gap-2 mt-2.5 overflow-x-auto py-1">
                        {prodImages.map((img, idx) => (
                          <div key={idx} className="relative w-12 h-12 rounded overflow-hidden border shrink-0">
                            <img src={img} alt="Preview" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => setProdImages(prodImages.filter((_, i) => i !== idx))}
                              className="absolute top-0 right-0 bg-red-600 text-white p-0.5 rounded-full hover:bg-red-500 scale-75"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="submit"
                      disabled={isUploading}
                      className="flex-1 py-2 bg-slate-900 hover:bg-slate-850 text-white font-bold rounded-lg transition-colors"
                    >
                      {editingProduct ? "পরিবর্তন সংরক্ষণ" : "প্রোডাক্ট যোগ করুন"}
                    </button>
                    {editingProduct && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(null);
                          setProdName("");
                          setProdPrice(0);
                          setProdDiscountPrice(0);
                          setProdImages([]);
                        }}
                        className="px-4 py-2 bg-gray-200 text-gray-700 font-bold rounded-lg transition-colors"
                      >
                        বাতিল
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Products Catalog Table */}
              <div className="md:col-span-7 bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="font-semibold text-slate-800 text-sm mb-4 pb-2 border-b border-gray-100">
                  চলতি পণ্যের তালিকা ({products.length})
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 font-medium border-b border-gray-100">
                        <th className="py-2.5 px-3">ছবি</th>
                        <th className="py-2.5 px-3">নাম ও ক্যাটাগরি</th>
                        <th className="py-2.5 px-3">SKU</th>
                        <th className="py-2.5 px-3">স্টক</th>
                        <th className="py-2.5 px-3">মূল্য BDT</th>
                        <th className="py-2.5 px-3 text-right">অ্যাকশন</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-10 text-gray-400 italic">
                            কোনো প্রোডাক্ট যুক্ত করা হয়নি। দয়া করে এড করুন।
                          </td>
                        </tr>
                      ) : (
                        products.map((p) => (
                          <tr key={p.id} className="border-b border-gray-100 hover:bg-slate-50">
                            <td className="py-2 px-3">
                              <img
                                src={p.images[0]}
                                alt={p.name}
                                className="w-10 h-10 rounded object-cover border"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <div className="font-bold text-slate-800">{p.name}</div>
                              <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full inline-block mt-0.5">
                                {p.category}
                              </span>
                            </td>
                            <td className="py-2 px-3 font-mono font-medium text-slate-500">{p.sku}</td>
                            <td className="py-2 px-3">
                              <span className={`font-semibold ${p.stock <= 2 ? "text-red-500" : "text-gray-700"}`}>
                                {p.stock} পিস
                              </span>
                            </td>
                            <td className="py-2 px-3">
                              {p.discountPrice ? (
                                <div>
                                  <span className="font-bold text-slate-800">৳{p.discountPrice}</span>
                                  <span className="text-gray-400 line-through block text-[9px]">৳{p.price}</span>
                                </div>
                              ) : (
                                <span className="font-bold text-slate-800">৳{p.price}</span>
                              )}
                            </td>
                            <td className="py-2 px-3 text-right space-x-1.5 whitespace-nowrap">
                              <button
                                onClick={() => startEditProduct(p)}
                                className="p-1.5 bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-100 transition-colors"
                                title="এডিট করুন"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(p.id!)}
                                className="p-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                                title="ডিলিট করুন"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 4. TAB: Order Management with advanced search */}
          {activeTab === "orders" && (
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mt-6 animate-fade-in">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-4 border-b border-gray-100">
                <h3 className="font-semibold text-slate-800 text-sm">গ্রাহক অর্ডারসমূহ ({filteredOrders.length})</h3>

                {/* Filter and Advanced Searches */}
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                  <div className="relative flex-1 sm:w-60">
                    <input
                      type="text"
                      placeholder="অর্ডার ID, নাম, ট্রানজেকশন ID..."
                      className="w-full pl-3 pr-8 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none"
                      value={orderSearchQuery}
                      onChange={(e) => setOrderSearchQuery(e.target.value)}
                    />
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
                  </div>
                  <select
                    className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none"
                    value={orderSearchFilter}
                    onChange={(e) => setOrderSearchFilter(e.target.value)}
                  >
                    <option value="all">সকল অর্ডার</option>
                    <option value="Pending">Pending (অপেক্ষমান)</option>
                    <option value="Confirmed">Confirmed (নিশ্চিত)</option>
                    <option value="Paid">Paid (পরিশোধিত)</option>
                    <option value="Processing">Processing (প্যাকেজিং)</option>
                    <option value="Shipped">Shipped (ডেলিভারি পথে)</option>
                    <option value="Delivered">Delivered (সফল ডেলিভারি)</option>
                    <option value="Cancelled">Cancelled (বাতিল)</option>
                  </select>
                </div>
              </div>

              {/* Orders Table */}
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-medium border-b border-gray-100">
                      <th className="py-2.5 px-3">অর্ডার ID</th>
                      <th className="py-2.5 px-3">তারিখ ও কাস্টমার</th>
                      <th className="py-2.5 px-3">পণ্য তালিকা</th>
                      <th className="py-2.5 px-3">মোট টাকা</th>
                      <th className="py-2.5 px-3">পেমেন্ট বিবরণ</th>
                      <th className="py-2.5 px-3">অবস্থা (Status)</th>
                      <th className="py-2.5 px-3 text-right">স্ট্যাটাস পরিবর্তন করুন</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-10 text-gray-400 italic">
                          কোনো ম্যাচিং অর্ডার পাওয়া যায়নি।
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((o) => (
                        <tr key={o.id} className="border-b border-gray-100 hover:bg-slate-50">
                          <td className="py-3 px-3">
                            <span className="font-bold text-slate-800">{o.invoiceId}</span>
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-semibold text-slate-800">{o.customerName}</div>
                            <div className="text-[10px] text-gray-400 font-mono mt-0.5">{o.customerPhone}</div>
                            <div className="text-[9px] text-gray-400 font-mono mt-0.5">{new Date(o.createdAt).toLocaleDateString("bn-BD")}</div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="max-w-xs space-y-1">
                              {o.items.map((item, idx) => (
                                <div key={idx} className="flex items-center gap-1.5">
                                  <img src={item.image} alt={item.name} className="w-6 h-6 object-cover border rounded" />
                                  <span className="truncate max-w-[150px] font-medium">
                                    {item.name} ({item.size}, {item.color})
                                  </span>
                                  <span className="text-[10px] text-gray-400 font-bold shrink-0">x{item.quantity}</span>
                                </div>
                              ))}
                            </div>
                          </td>
                          <td className="py-3 px-3 font-bold text-slate-800">৳{o.totalAmount}</td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded bg-pink-50 text-pink-600 font-semibold block w-fit text-[10px]">
                              {o.paymentMethod}
                            </span>
                            {o.paymentMethod !== "Cash on Delivery" && (
                              <div className="mt-1 text-[10px] text-gray-500 font-mono">
                                <div>মোবাইল: {o.paymentNumber}</div>
                                <div>TrxID: <span className="font-bold text-slate-700">{o.transactionId}</span></div>
                                <div>টাকা: <span className="font-bold text-emerald-600">৳{o.paymentAmount}</span></div>
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2 py-1 rounded-full font-bold text-[10px] ${
                                o.status === "Pending"
                                  ? "bg-amber-100 text-amber-800"
                                  : o.status === "Paid"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : o.status === "Delivered"
                                  ? "bg-blue-100 text-blue-800"
                                  : o.status === "Cancelled"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-purple-100 text-purple-800"
                              }`}
                            >
                              {o.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <select
                              className="px-2 py-1 border border-gray-200 rounded focus:outline-none bg-slate-50 font-medium"
                              value={o.status}
                              onChange={(e) => handleUpdateOrderStatus(o.id!, e.target.value)}
                            >
                              <option value="Pending">Pending (অপেক্ষমান)</option>
                              <option value="Confirmed">Confirmed (নিশ্চিত)</option>
                              <option value="Paid">Paid (পরিশোধিত)</option>
                              <option value="Processing">Processing (প্যাকেজিং)</option>
                              <option value="Shipped">Shipped (ডেলিভারি পথে)</option>
                              <option value="Delivered">Delivered (ডেলিভারি সম্পূর্ণ)</option>
                              <option value="Cancelled">Cancelled (বাতিল)</option>
                            </select>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. TAB: Customers Purchase History list */}
          {activeTab === "customers" && (
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mt-6 animate-fade-in">
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-100">
                <h3 className="font-semibold text-slate-800 text-sm">সম্মানিত ক্রেতাদের তালিকা</h3>
                <input
                  type="text"
                  placeholder="মোবাইল বা নাম দিয়ে খুঁজুন..."
                  className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none w-52 sm:w-64"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                />
              </div>

              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-medium border-b border-gray-100">
                      <th className="py-2.5 px-3">নাম</th>
                      <th className="py-2.5 px-3">মোবাইল নম্বর</th>
                      <th className="py-2.5 px-3">ঠিকানা</th>
                      <th className="py-2.5 px-3">মোট পারচেজ সংখ্যা</th>
                      <th className="py-2.5 px-3">সর্বমোট কেনাকাটা মূল্য</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from(new Set(orders.map((o) => o.customerPhone)))
                      .filter((phone) => {
                        const matchingOrders = orders.filter((o) => o.customerPhone === phone);
                        const name = matchingOrders[0]?.customerName || "";
                        return name.toLowerCase().includes(customerSearch.toLowerCase()) || phone.includes(customerSearch);
                      })
                      .map((phone, index) => {
                        const customerOrders = orders.filter((o) => o.customerPhone === phone);
                        const firstOrder = customerOrders[0];
                        const totalSpent = customerOrders
                          .filter((o) => o.status !== "Cancelled")
                          .reduce((sum, o) => sum + o.totalAmount, 0);

                        return (
                          <tr key={index} className="border-b border-gray-100 hover:bg-slate-50">
                            <td className="py-3 px-3 font-semibold text-slate-800">{firstOrder?.customerName}</td>
                            <td className="py-3 px-3 font-mono text-gray-600">{phone}</td>
                            <td className="py-3 px-3 max-w-xs truncate">{firstOrder?.customerAddress}</td>
                            <td className="py-3 px-3 font-bold">{customerOrders.length} টি অর্ডার</td>
                            <td className="py-3 px-3 font-bold text-slate-900">৳{totalSpent}</td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. TAB: AI Chatbot History Logs */}
          {activeTab === "chatbot" && (
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mt-6 animate-fade-in">
              <h3 className="font-semibold text-slate-800 text-sm mb-4">২৪/৭ কাস্টমার এআই চ্যাটবট হিস্টোরি</h3>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Active Sessions Lists */}
                <div className="md:col-span-5 border border-gray-100 rounded-xl overflow-hidden max-h-[400px] overflow-y-auto">
                  <div className="bg-slate-50 p-2.5 font-bold text-xs border-b">সক্রিয় চ্যাট সেশনসমূহ</div>
                  {chatLogs.length === 0 ? (
                    <div className="p-5 text-center text-xs text-gray-400 italic">কোনো চ্যাট হিস্টোরি পাওয়া যায়নি।</div>
                  ) : (
                    chatLogs.map((log) => (
                      <div
                        key={log.id}
                        onClick={() => setActiveChatLog(log)}
                        className={`p-3 border-b border-gray-50 cursor-pointer hover:bg-slate-50 transition-colors text-xs ${
                          activeChatLog?.id === log.id ? "bg-amber-50/50 border-l-4 border-amber-500" : ""
                        }`}
                      >
                        <div className="font-bold text-slate-800">{log.customerName}</div>
                        <div className="text-[10px] text-gray-500 mt-0.5">মোবাইল: {log.customerPhone || "N/A"}</div>
                        <div className="text-[9px] text-gray-400 font-mono mt-1">
                          {new Date(log.createdAt).toLocaleString("bn-BD")}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Conversation Log details viewer */}
                <div className="md:col-span-7 border border-gray-100 rounded-xl p-4 bg-slate-50 flex flex-col h-[400px]">
                  {activeChatLog ? (
                    <>
                      <div className="border-b pb-2 mb-3 flex justify-between items-center text-xs">
                        <div>
                          <span className="font-bold text-slate-800">{activeChatLog.customerName}</span> এর সাথে কথোপকথন
                        </div>
                        <span className="text-[10px] text-gray-400">ID: {activeChatLog.id}</span>
                      </div>
                      <div className="flex-1 overflow-y-auto space-y-3">
                        {activeChatLog.messages?.map((msg, idx) => (
                          <div key={idx} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                            <div
                              className={`max-w-[80%] rounded-xl px-3 py-2 text-xs ${
                                msg.sender === "user"
                                  ? "bg-amber-500 text-white rounded-br-none"
                                  : "bg-white text-gray-800 border rounded-bl-none"
                              }`}
                            >
                              <p className="leading-relaxed">{msg.text}</p>
                              <span className="text-[8px] block text-right text-gray-400 mt-1">
                                {new Date(msg.timestamp || "").toLocaleTimeString("bn-BD")}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-xs text-gray-400 italic">
                      বাম পাশের তালিকা থেকে কাস্টমার সেশন সিলেক্ট করুন চ্যাট হিস্টোরি দেখার জন্য।
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 7. TAB: System Config & Offers */}
          {activeTab === "settings" && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mt-6 animate-fade-in text-xs">
              {/* Shop info config */}
              <div className="md:col-span-4 bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                <h3 className="font-semibold text-slate-800 text-sm mb-2 pb-2 border-b">দোকান ও যোগাযোগ বিবরণ</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-gray-600 font-medium mb-1">দোকানের নাম</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none"
                      value={settings.shopName}
                      onChange={(e) => onUpdateSettings({ ...settings, shopName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-gray-600 font-medium mb-1">দোকানের লোগো (ছবি Upload)</label>
                    <div className="flex items-center gap-3">
                      {settings.logoUrl && (
                        <img src={settings.logoUrl} alt="Logo" className="w-10 h-10 rounded-full border" />
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="text-xs w-full"
                        onChange={handleLogoUpload}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-600 font-medium mb-1">আউটলেট ঠিকানা</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none"
                      value={settings.address}
                      onChange={(e) => onUpdateSettings({ ...settings, address: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-gray-600 font-medium mb-1">গুগল ম্যাপ Embed লিংক</label>
                    <input
                      type="text"
                      placeholder="https://www.google.com/maps/embed?pb=..."
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none"
                      value={settings.googleMapUrl}
                      onChange={(e) => onUpdateSettings({ ...settings, googleMapUrl: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-gray-600 font-medium mb-1">মোবাইল নম্বর</label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none font-mono"
                        value={settings.contactMobile}
                        onChange={(e) => onUpdateSettings({ ...settings, contactMobile: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-medium mb-1">হোয়াটসঅ্যাপ নম্বর</label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none font-mono"
                        value={settings.whatsappNumber}
                        onChange={(e) => onUpdateSettings({ ...settings, whatsappNumber: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-600 font-medium mb-1">ইমেইল ঠিকানা</label>
                    <input
                      type="email"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none font-mono"
                      value={settings.contactEmail}
                      onChange={(e) => onUpdateSettings({ ...settings, contactEmail: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Wallet credentials config */}
              <div className="md:col-span-4 bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                <h3 className="font-semibold text-slate-800 text-sm mb-2 pb-2 border-b">মোবাইল পেমেন্ট ওয়ালেট সেটিংস</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-gray-600 font-medium mb-1">বিকাশ ওয়ালেট নম্বর</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none font-mono"
                      value={settings.bkashWallet}
                      onChange={(e) => onUpdateSettings({ ...settings, bkashWallet: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-gray-600 font-medium mb-1">নগদ ওয়ালেট নম্বর</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none font-mono"
                      value={settings.nagadWallet}
                      onChange={(e) => onUpdateSettings({ ...settings, nagadWallet: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-gray-600 font-medium mb-1">রকেট ওয়ালেট নম্বর</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none font-mono"
                      value={settings.rocketWallet}
                      onChange={(e) => onUpdateSettings({ ...settings, rocketWallet: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-gray-600 font-medium mb-1">পেমেন্ট করার সাধারণ নিয়মাবলী</label>
                    <textarea
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none leading-relaxed"
                      value={settings.paymentInstruction}
                      onChange={(e) => onUpdateSettings({ ...settings, paymentInstruction: e.target.value })}
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* Theme & Banners promo config */}
              <div className="md:col-span-4 bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                <h3 className="font-semibold text-slate-800 text-sm mb-2 pb-2 border-b">থিম ও ধামাকা অফার ব্যানার সেটিংস</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-gray-600 font-medium mb-1 font-bold text-slate-900">
                      লাক্সারি কালার থিমPreset সিলেক্ট করুন
                    </label>
                    <select
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none font-semibold text-[#bf953f]"
                      value={settings.themePreset}
                      onChange={(e) => onUpdateSettings({ ...settings, themePreset: e.target.value as any })}
                    >
                      <option value="Premium Gold">Premium Gold (গোল্ড ও কাঠকয়লা - ডিফল্ট)</option>
                      <option value="Royal Blue">Royal Blue (অভিজাত নীল ও গোল্ডেন)</option>
                      <option value="Classic Charcoal">Classic Charcoal (ক্ল্যাসিক ব্ল্যাক থিম)</option>
                      <option value="Emerald Luxury">Emerald Luxury (পান্না সবুজ ও শ্যাম্পেন)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-600 font-medium mb-1">অফার ব্যানার শিরোনাম</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none font-semibold"
                      value={settings.bannerTitle}
                      onChange={(e) => onUpdateSettings({ ...settings, bannerTitle: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 font-medium mb-1">অফার ব্যানার ছোট বর্ণনা</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none"
                      value={settings.bannerDescription}
                      onChange={(e) => onUpdateSettings({ ...settings, bannerDescription: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 font-medium mb-1">ব্যানার ডিসকাউন্ট পার্সেন্ট (%)</label>
                    <input
                      type="number"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none font-bold text-red-600"
                      value={settings.offerDiscount || 0}
                      onChange={(e) => onUpdateSettings({ ...settings, offerDiscount: Number(e.target.value) })}
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 font-medium mb-1">ব্যানার ব্যাকগ্রাউন্ড ইমেজ (Upload)</label>
                    <input
                      type="file"
                      accept="image/*"
                      className="text-xs"
                      onChange={handleBannerUpload}
                    />
                  </div>

                  {/* AI chatbot instructions configuration */}
                  <div className="pt-2 border-t mt-3">
                    <h4 className="font-semibold text-slate-800 text-[11px] mb-2 flex items-center gap-1">
                      <Bot className="w-3.5 h-3.5 text-amber-500" />
                      এআই চ্যাটবট অ্যাক্টিভেশন
                    </h4>
                    <div className="flex items-center gap-2 mb-2">
                      <input
                        type="checkbox"
                        id="botEnabled"
                        checked={settings.chatBotEnabled}
                        onChange={(e) => onUpdateSettings({ ...settings, chatBotEnabled: e.target.checked })}
                        className="w-4 h-4 text-amber-600 focus:ring-amber-500 border-gray-300 rounded"
                      />
                      <label htmlFor="botEnabled" className="font-semibold text-gray-700">২৪/৭ অটো রিপ্লাই চালু রাখুন</label>
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 mb-1">চ্যাটবটের কাস্টম নির্দেশাবলী (Prompt)</label>
                      <textarea
                        rows={3}
                        className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg focus:outline-none leading-relaxed"
                        value={settings.chatBotInstructions}
                        onChange={(e) => onUpdateSettings({ ...settings, chatBotInstructions: e.target.value })}
                        placeholder="উদা: কোনো কাস্টমার পাঞ্জাবি চাইলে বিশেষ ২০% ডিসকাউন্ট কোড বলবেন..."
                      ></textarea>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
