import React, { useState, useEffect } from "react";
import {
  Star,
  ShoppingBag,
  Heart,
  Phone,
  Mail,
  MapPin,
  Facebook,
  Instagram,
  Youtube,
  Trash2,
  Plus,
  Minus,
  Check,
  AlertCircle,
  Truck,
  HelpCircle,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
  Loader,
  Clock,
  ExternalLink,
  MessageCircle,
} from "lucide-react";

import { db } from "./firebase";
import {
  collection,
  getDocs,
  doc,
  setDoc,
  addDoc,
  updateDoc,
} from "firebase/firestore";

import { Product, Order, SystemSettings, OrderItem, Review } from "./types";

// Import Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProductCard from "./components/ProductCard";
import ReviewsSection from "./components/ReviewsSection";
import AdminPanel from "./components/AdminPanel";
import AIChatBot from "./components/AIChatBot";

// Seed Data for Default Elite Fashion Settings
const DEFAULT_SETTINGS: SystemSettings = {
  shopName: "এলিট ফ্যাশন",
  logoUrl: "",
  address: "দোকান নং: ১২, ৩য় তলা, গুলশান পিংক সিটি শপিং কমপ্লেক্স, গুলশান-২, ঢাকা-১২১২",
  googleMapUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3651.0543666240673!2d90.41019637537385!3d23.781075078648358!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c7a33a36dc8b%3A0xb3514fc7cfbb080d!2sPink%20City%20Shopping%20Complex!5e0!3m2!1sen!2sbd!4v1700000000000",
  contactMobile: "+৮৮০১৭১২৩৪৫৬৭৮",
  whatsappNumber: "+৮৮০১৭১২৩৪৫৬৭৮",
  contactEmail: "info@elitefashion.com.bd",
  facebookUrl: "https://facebook.com/elitefashion.bd",
  instagramUrl: "https://instagram.com/elitefashion.bd",
  tiktokUrl: "https://tiktok.com/@elitefashion.bd",
  youtubeUrl: "https://youtube.com/@elitefashion.bd",
  bkashWallet: "01712345678 (Personal)",
  nagadWallet: "01712345678 (Personal)",
  rocketWallet: "01712345678-9 (Personal)",
  paymentInstruction: "বিকাশ, নগদ বা রকেট অ্যাপে গিয়ে 'Send Money' করুন। এরপর সফল ট্রানজেকশনের আইডি (Transaction ID) এবং প্রেরক মোবাইল নম্বর নিচের ফর্মে প্রদান করে অর্ডার কনফার্ম করুন।",
  themePreset: "Premium Gold",
  bannerImage: "",
  bannerTitle: "এলিট রাজকীয় ইদ কালেকশন ২০২৬",
  bannerDescription: "সুতি জামদানি শাড়ি, ডিজাইনার পাঞ্জাবি এবং ছোটমণিদের গর্জিয়াস শেরওয়ানিতে অফার ধামাকা!",
  offerTitle: "ঈদ-উল-আজহা স্পেশাল ডিসকাউন্ট অফার",
  offerDescription: "নির্বাচিত সকল প্রিমিয়াম ক্যাটাগরির পোশাকে ২০% পর্যন্ত নিশ্চিত নগদ মূল্যছাড় এবং ফ্রি হোম ডেলিভারি সুবিধা।",
  offerDiscount: 20,
  chatBotEnabled: true,
  chatBotInstructions: "কাস্টমার যদি কোনো পোশাকের দাম বা অফার জানতে চায়, তবে মিষ্টি ভাষায় এলিট ফ্যাশনের ঈদ ধামাকা ২০% অফারের কথা বলুন। ঢাকার ভেতরে ডেলিভারি চার্জ ৮০ টাকা এবং ঢাকার বাইরে ১৫০ টাকা। কাস্টমারের মোবাইল নম্বর চাইলে সেটি দিন এবং ক্যাশ অন ডেলিভারিতে শপিং করতে উৎসাহিত করুন।"
};

// Seed Data for Default Premium Clothing Products
const DEFAULT_PRODUCTS: Product[] = [
  {
    name: "হাতে বোনা হাফ-সিল্ক গোল্ডেন জামদানি শাড়ি",
    category: "মহিলা",
    brand: "এলিট বুটিক",
    sku: "EF-SAREE-101",
    price: 8500,
    discountPrice: 6800,
    stock: 5,
    colors: ["মেরুন", "রয়্যাল ব্লু", "বটল গ্রিন", "গোল্ডেন"],
    sizes: ["ফ্রি সাইজ"],
    description: "ঐতিহ্যবাহী সোনারগাঁওয়ের তাঁতীদের নিজের হাতে বোনা পিওর হাফ-সিল্ক জামদানি শাড়ি। সুতা এবং নিখুঁত জরির কাজ দ্বারা সম্পন্ন হয়েছে এই অসাধারণ ডিজাইনের শাড়িটি। যেকোনো পারিবারিক জমকালো উৎসব বা বিয়ের অনুষ্ঠানের জন্য অনন্য একটি পোশাক।",
    images: [
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='500' height='500' viewBox='0 0 500 500'><rect width='100%' height='100%' fill='%234a0e17'/><path d='M50 50 C200 200, 300 100, 450 450' stroke='%23bf953f' stroke-width='12' fill='none'/><circle cx='250' cy='250' r='120' fill='none' stroke='%23fcf6ba' stroke-width='4' stroke-dasharray='10,5'/><path d='M100 400 L400 100' stroke='%23bf953f' stroke-width='6'/><text x='50%' y='50%' font-family='serif' font-size='22' fill='%23fbf5b7' text-anchor='middle' font-weight='bold'>Elite Jamdani</text></svg>",
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='500' height='500' viewBox='0 0 500 500'><rect width='100%' height='100%' fill='%230b1c3c'/><path d='M50 450 L450 50' stroke='%23bf953f' stroke-width='10'/><text x='50%' y='40%' font-family='serif' font-size='20' fill='%23fbf5b7' text-anchor='middle'>Handwoven Silk</text></svg>"
    ],
    rating: 4.8,
    reviews: [
      { id: "r1", customerName: "তাসনিম জাহান", rating: 5, comment: "শাড়িটা অনেক হালকা এবং কাজগুলো খুবই সুন্দর। যেমন ছবিতে দেখেছি ঠিক তেমনই পেয়েছি। অনেক ধন্যবাদ এলিট ফ্যাশন!", date: "০২/০৬/২০২৬" },
      { id: "r2", customerName: "সুমি আক্তার", rating: 4, comment: "খুব চমৎকার কালার কম্বিনেশন, গুলশান আউটলেট থেকে সরাসরি ডেলিভারি পেয়েছি ৩ দিনের ভেতর।", date: "১৫/০৬/২০২৬" }
    ]
  },
  {
    name: "ডিজাইনার রয়্যাল এমব্রয়ডারি কটন জয়সিল্ক পাঞ্জাবি",
    category: "পুরুষ",
    brand: "এলিট ম্যান",
    sku: "EF-PUNJ-202",
    price: 5500,
    discountPrice: 4400,
    stock: 12,
    colors: ["অফ-হোয়াইট", "ডিপ ব্লু", "মরু গোল্ডেন", "কালো"],
    sizes: ["M", "L", "XL", "XXL"],
    description: "জমকালো ঈদের উৎসবের আমেজ ফুটিয়ে তুলতে প্রিমিয়াম জয়সিল্ক ফেব্রিক দিয়ে তৈরি আমাদের এই সিগনেচার এমব্রয়ডারি পাঞ্জাবি। গলার কলার ও বুকে সুনিপুণ হাতের কারুকাজ সম্পন্ন। এটি পরে আপনি পাবেন অত্যন্ত মার্জিত এবং রাজকীয় লুক।",
    images: [
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='500' height='500' viewBox='0 0 500 500'><rect width='100%' height='100%' fill='%231b263b'/><path d='M250 50 V450 M150 150 H350 M150 250 H350' stroke='%23bf953f' stroke-width='8'/><polygon points='250,50 320,100 180,100' fill='%23bf953f'/><text x='50%' y='85%' font-family='serif' font-size='22' fill='%23fcf6ba' text-anchor='middle' font-weight='bold'>Royal Panjabi</text></svg>"
    ],
    rating: 4.9,
    reviews: [
      { id: "r3", customerName: "রবিউল হোসেন", rating: 5, comment: "ফিটিং দুর্দান্ত এবং এমব্রয়ডারি কাজ চমৎকার। কাপড়টি গায়ে দিতে খুবই আরামদায়ক।", date: "১০/০৭/২০২৬" }
    ]
  },
  {
    name: "বাচ্চাদের রাজকুমারী গর্জিয়াস জর্জেট লেহেঙ্গা সেট",
    category: "বাচ্চাদের",
    brand: "এলিট কিডস",
    sku: "EF-KID-303",
    price: 4500,
    discountPrice: 3600,
    stock: 8,
    colors: ["রাস্পবেরি গোলাপী", "হলুদ", "লাল"],
    sizes: ["26", "28", "30", "32"],
    description: "ছোট সোনামণিদের উৎসবের আনন্দের জন্য প্রিমিয়াম ডিজাইনার জর্জেট লেহেঙ্গা সেট। এটিতে করা হয়েছে আকর্ষণীয় কারচুপির কাজ এবং জমকালো জরি ওয়ার্ক। সাথে রয়েছে ম্যাচিং ওড়না। জর্জেটের নিচে ইনার দেওয়া আছে যা বাচ্চার কোমল ত্বকের জন্য সম্পূর্ণ নিরাপদ ও আরামদায়ক।",
    images: [
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='500' height='500' viewBox='0 0 500 500'><rect width='100%' height='100%' fill='%23500742'/><polygon points='250,80 380,400 120,400' fill='none' stroke='%23bf953f' stroke-width='8'/><circle cx='250' cy='180' r='40' fill='%23fcf6ba'/><text x='50%' y='92%' font-family='serif' font-size='22' fill='%23fbf5b7' text-anchor='middle' font-weight='bold'>Princess Lehenga</text></svg>"
    ],
    rating: 4.7,
    reviews: []
  },
  {
    name: "অ্যারিস্টোক্রেট লাক্সারি পিওর কটন সেমি-ফিটেড পাঞ্জাবি",
    category: "পুরুষ",
    brand: "এলিট ম্যান",
    sku: "EF-PUNJ-204",
    price: 3200,
    discountPrice: 2500,
    stock: 15,
    colors: ["সাদা", "আকাশি", "অ্যাশ", "হালকা পেস্ট"],
    sizes: ["M", "L", "XL"],
    description: "যারা গরমে আরামদায়ক সুতি কাপড় পছন্দ করেন, তাদের জন্য প্রিমিয়াম ডাবল কটন সুতার তৈরি সেমি-ফিটেড পাঞ্জাবি। নিখুঁত রঙের গ্যারান্টি এবং মার্জিত ডিজাইন যা প্রতিদিনের ব্যবহারের জন্য অত্যন্ত মানানসই।",
    images: [
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='500' height='500' viewBox='0 0 500 500'><rect width='100%' height='100%' fill='%2311301c'/><path d='M150 150 H350 V380 H150 Z' fill='none' stroke='%23bf953f' stroke-width='6'/><text x='50%' y='55%' font-family='serif' font-size='22' fill='%23fcf6ba' text-anchor='middle' font-weight='bold'>Aristocrat Cotton</text></svg>"
    ],
    rating: 4.6,
    reviews: [
      { id: "r4", customerName: "আসিফ আহমেদ", rating: 4, comment: "খুবই ক্লাসিক এবং সাধারণ পাঞ্জাবি। গরমে পরার জন্য আদর্শ।", date: "১২/০৬/২০২৬" }
    ]
  }
];

export default function App() {
  // Global States loaded from Firestore
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_SETTINGS);
  const [orders, setOrders] = useState<Order[]>([]);

  // UI / Navigation States
  const [activePage, setActivePage] = useState<string>("Home");
  const [activePageParams, setActivePageParams] = useState<any>({});
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Administrative Navigation
  const [isAdminMode, setIsAdminMode] = useState(false);

  // Search filter page states
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedBrand, setSelectedBrand] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<number>(10000);

  // Tracking query
  const [trackingQuery, setTrackingQuery] = useState("");
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [trackingError, setTrackingError] = useState("");

  // Contact form state
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSuccess, setContactSuccess] = useState(false);

  // Checkout billing address form
  const [billingName, setBillingName] = useState("");
  const [billingPhone, setBillingPhone] = useState("");
  const [billingAddress, setBillingAddress] = useState("");
  const [billingEmail, setBillingEmail] = useState("");
  const [deliveryArea, setDeliveryArea] = useState<"inside" | "outside">("inside");

  // Checkout Payment Inputs
  const [paymentMethod, setPaymentMethod] = useState<"bKash" | "Nagad" | "Rocket" | "Cash on Delivery">("Cash on Delivery");
  const [paymentNumber, setPaymentNumber] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [paymentAmount, setPaymentAmount] = useState<number>(0);

  // Active Invoice details after checkout success
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  // Detail view selection states
  const [selectedDetailColor, setSelectedDetailColor] = useState<string>("");
  const [selectedDetailSize, setSelectedDetailSize] = useState<string>("");
  const [activeDetailImage, setActiveDetailImage] = useState<string>("");

  // Navigation History stacks for reliable Back Button
  const [navHistory, setNavHistory] = useState<string[]>(["Home"]);
  const [navParamsHistory, setNavParamsHistory] = useState<any[]>([{}]);

  // Prepared WhatsApp link after checkout
  const [preparedWhatsappUrl, setPreparedWhatsappUrl] = useState<string>("");

  // Fetch / Seed Firestore Data
  useEffect(() => {
    const initStoreData = async () => {
      try {
        setLoading(true);

        // 1. Fetch/Seed System Settings
        const settingsSnap = await getDocs(collection(db, "settings"));
        let currentSettings = DEFAULT_SETTINGS;
        if (settingsSnap.empty) {
          // Seed settings
          await setDoc(doc(db, "settings", "singleton"), DEFAULT_SETTINGS);
          console.log("Seeded default settings in Firestore.");
        } else {
          settingsSnap.forEach((doc) => {
            currentSettings = { id: doc.id, ...doc.data() } as SystemSettings;
          });
        }
        setSettings(currentSettings);

        // 2. Fetch/Seed Products
        const productsSnap = await getDocs(collection(db, "products"));
        const productsList: Product[] = [];
        if (productsSnap.empty) {
          // Seed products
          for (const prod of DEFAULT_PRODUCTS) {
            const docRef = await addDoc(collection(db, "products"), prod);
            productsList.push({ id: docRef.id, ...prod });
          }
          console.log("Seeded default premium products in Firestore.");
        } else {
          productsSnap.forEach((doc) => {
            productsList.push({ id: doc.id, ...doc.data() } as Product);
          });
        }
        setProducts(productsList);

        // 3. Fetch Orders
        const ordersSnap = await getDocs(collection(db, "orders"));
        const ordersList: Order[] = [];
        ordersSnap.forEach((doc) => {
          ordersList.push({ id: doc.id, ...doc.data() } as Order);
        });
        setOrders(ordersList);

        // 4. Load Cart & Wishlist from localStorage
        const storedCart = localStorage.getItem("ef_cart");
        if (storedCart) setCart(JSON.parse(storedCart));

        const storedWishlist = localStorage.getItem("ef_wishlist");
        if (storedWishlist) setWishlist(JSON.parse(storedWishlist));

      } catch (err) {
        console.error("Error connecting to central Firestore database:", err);
      } finally {
        setLoading(false);
      }
    };

    initStoreData();
  }, []);

  // Update Cart LocalStorage and State
  const updateCart = (newCart: OrderItem[]) => {
    setCart(newCart);
    localStorage.setItem("ef_cart", JSON.stringify(newCart));
  };

  // Update Wishlist LocalStorage and State
  const updateWishlist = (newWishlist: Product[]) => {
    setWishlist(newWishlist);
    localStorage.setItem("ef_wishlist", JSON.stringify(newWishlist));
  };

  // Navigation controller
  const navigateTo = (page: string, params: any = {}) => {
    setActivePage(page);
    setActivePageParams(params);
    
    setNavHistory((prev) => {
      // Avoid consecutive duplicate states in history stack
      if (prev[prev.length - 1] === page) {
        return prev;
      }
      return [...prev, page];
    });
    setNavParamsHistory((prev) => {
      if (navHistory[navHistory.length - 1] === page) {
        return prev;
      }
      return [...prev, params];
    });

    window.scrollTo({ top: 0, behavior: "smooth" });

    // Handle deep search routing parameters
    if (page === "Shop") {
      if (params.category) setSelectedCategory(params.category);
      if (params.search) {
        // Simple autocomplete search override
        setSelectedCategory("");
      }
    }
  };

  // Back Button controller
  const navigateBack = () => {
    if (navHistory.length > 1) {
      const newHistory = [...navHistory];
      newHistory.pop(); // Remove current page
      const prevPage = newHistory[newHistory.length - 1];

      const newParamsHistory = [...navParamsHistory];
      newParamsHistory.pop(); // Remove current params
      const prevParams = newParamsHistory[newParamsHistory.length - 1];

      setNavHistory(newHistory);
      setNavParamsHistory(newParamsHistory);
      setActivePage(prevPage);
      setActivePageParams(prevParams);
    } else {
      // Default fallback
      setActivePage("Home");
      setActivePageParams({});
      setNavHistory(["Home"]);
      setNavParamsHistory([{}]);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Sync details selection states when entering details page
  useEffect(() => {
    if (activePage === "ProductDetails" && activePageParams.product) {
      const prod = activePageParams.product;
      setSelectedDetailColor(prod.colors && prod.colors.length > 0 ? prod.colors[0] : "Default");
      setSelectedDetailSize(prod.sizes && prod.sizes.length > 0 ? prod.sizes[0] : "Default");
      setActiveDetailImage(prod.images && prod.images.length > 0 ? prod.images[0] : "");
    }
  }, [activePage, activePageParams]);

  // Add Product to Cart
  const handleAddToCart = (product: Product, color?: string, size?: string) => {
    const selColor = color || product.colors[0] || "Default";
    const selSize = size || product.sizes[0] || "Default";

    const existingIndex = cart.findIndex(
      (item) =>
        item.productId === product.id &&
        item.color === selColor &&
        item.size === selSize
    );

    if (existingIndex > -1) {
      const updated = [...cart];
      updated[existingIndex].quantity += 1;
      updateCart(updated);
    } else {
      const newItem: OrderItem = {
        productId: product.id!,
        name: product.name,
        price: product.price,
        discountPrice: product.discountPrice,
        color: selColor,
        size: selSize,
        quantity: 1,
        image: product.images[0],
      };
      updateCart([...cart, newItem]);
    }
    alert("পণ্যটি আপনার শপিং ব্যাগে যুক্ত করা হয়েছে!");
  };

  // Toggle Wishlist
  const handleAddToWishlist = (product: Product) => {
    const exists = wishlist.some((p) => p.id === product.id);
    if (exists) {
      updateWishlist(wishlist.filter((p) => p.id !== product.id));
      alert("পণ্যটি উইশলিস্ট থেকে বাদ দেওয়া হয়েছে।");
    } else {
      updateWishlist([...wishlist, product]);
      alert("পণ্যটি উইশলিস্টে যুক্ত করা হয়েছে!");
    }
  };

  // Update Firestore Settings (used in Admin panel)
  const handleUpdateSettings = async (newSettings: SystemSettings) => {
    try {
      await setDoc(doc(db, "settings", "singleton"), newSettings);
      setSettings(newSettings);
    } catch (e) {
      console.error(e);
    }
  };

  // Handle Order Placement
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!billingName.trim() || !billingPhone.trim() || !billingAddress.trim()) {
      alert("দয়া করে নাম, সচল মোবাইল নম্বর এবং ডেলিভারি ঠিকানা প্রদান করুন।");
      return;
    }

    if (paymentMethod !== "Cash on Delivery" && (!paymentNumber || !transactionId)) {
      alert("দয়া করে আপনার পেমেন্ট নম্বর এবং সঠিক ট্রানজেকশন আইডি দিন।");
      return;
    }

    const shippingFee = deliveryArea === "inside" ? 80 : 150;
    const cartTotal = cart.reduce(
      (sum, item) => sum + (item.discountPrice || item.price) * item.quantity,
      0
    );
    const finalAmount = cartTotal + shippingFee;

    const invoiceId = "EF-" + Math.floor(100000 + Math.random() * 900000);

    const newOrder: Order = {
      invoiceId: invoiceId,
      customerName: billingName,
      customerPhone: billingPhone,
      customerAddress: billingAddress,
      customerEmail: billingEmail,
      items: cart,
      totalAmount: finalAmount,
      status: "Pending",
      paymentMethod: paymentMethod,
      paymentNumber: paymentNumber,
      transactionId: transactionId,
      paymentAmount: paymentMethod !== "Cash on Delivery" ? (paymentAmount || finalAmount) : undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      // Create Document in Firestore
      const docRef = await addDoc(collection(db, "orders"), newOrder);
      const placedOrder = { id: docRef.id, ...newOrder };

      // Update local state orders list
      setOrders([placedOrder, ...orders]);
      setCompletedOrder(placedOrder);

      // Deduct Stock
      for (const item of cart) {
        const prod = products.find((p) => p.id === item.productId);
        if (prod) {
          const nextStock = Math.max(0, prod.stock - item.quantity);
          await updateDoc(doc(db, "products", item.productId), { stock: nextStock });
        }
      }

      // Prepare WhatsApp message URL
      const cleanWaNumber = settings.whatsappNumber ? settings.whatsappNumber.replace(/[^\d]/g, '') : "8801700000000";
      const itemDetailsText = cart.map((item, idx) => {
        const pPrice = item.discountPrice || item.price;
        return `${idx + 1}. ${item.name} (${item.color || "Default"}, ${item.size || "Default"}) - ${item.quantity} পিস (৳${pPrice} করে)`;
      }).join("\n");

      const waMsg = `এলিট ফ্যাশন (Elite Fashion) - নতুন অর্ডার বিবরণী\n` +
        `----------------------------------------\n` +
        `ইনভয়েস নম্বর: ${invoiceId}\n` +
        `কাস্টমার নাম: ${billingName}\n` +
        `মোবাইল নম্বর: ${billingPhone}\n` +
        `ডেলিভারি ঠিকানা: ${billingAddress}\n` +
        `ইমেইল: ${billingEmail || "প্রদান করা হয়নি"}\n` +
        `পেমেন্ট পদ্ধতি: ${paymentMethod}\n` +
        (paymentNumber ? `প্রেরক নম্বর: ${paymentNumber}\n` : '') +
        (transactionId ? `ট্রানজেকশন ID: ${transactionId}\n` : '') +
        `----------------------------------------\n` +
        `অর্ডারকৃত পণ্যসমূহ:\n${itemDetailsText}\n` +
        `----------------------------------------\n` +
        `ডেলিভারি চার্জ: ৳${shippingFee}\n` +
        `সর্বমোট মূল্য: ৳${finalAmount}`;

      const waUrl = `https://wa.me/${cleanWaNumber}?text=${encodeURIComponent(waMsg)}`;
      setPreparedWhatsappUrl(waUrl);

      // Attempt to open WhatsApp automatically in a new tab
      try {
        window.open(waUrl, "_blank");
      } catch (err) {
        console.warn("Popup blocked, fallback to manual button in Order Confirmation screen.");
      }

      // Empty Cart
      updateCart([]);

      // Redirect to Confirmation Success Invoice page
      navigateTo("OrderConfirmation");

      // Reset billing inputs
      setBillingName("");
      setBillingPhone("");
      setBillingAddress("");
      setBillingEmail("");
      setPaymentNumber("");
      setTransactionId("");
      setPaymentAmount(0);

    } catch (error) {
      console.error("Order placement failed in database:", error);
      alert("অর্ডার সম্পন্ন করার সময় কোনো সমস্যা হয়েছে। দয়া করে আবার চেষ্টা করুন।");
    }
  };

  // Track Order by Invoice ID or Mobile
  const handleTrackOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setTrackingError("");
    setTrackedOrder(null);

    const q = trackingQuery.trim().toLowerCase();
    if (!q) return;

    const found = orders.find(
      (o) => o.invoiceId.toLowerCase() === q || o.customerPhone === q
    );

    if (found) {
      setTrackedOrder(found);
    } else {
      setTrackingError("দুঃখিত, এই নম্বর বা আইডি সম্বলিত কোনো অর্ডার খুঁজে পাওয়া যায়নি।");
    }
  };

  // Add review directly inside App state & Firestore
  const handleAddProductReview = async (productId: string, newReview: Review) => {
    const updatedProducts = products.map((p) => {
      if (p.id === productId) {
        const reviews = p.reviews ? [newReview, ...p.reviews] : [newReview];
        const ratingSum = reviews.reduce((sum, r) => sum + r.rating, 0);
        const avgRating = ratingSum / reviews.length;
        return { ...p, reviews, rating: avgRating };
      }
      return p;
    });

    setProducts(updatedProducts);

    // Save in Firestore
    const targetProduct = updatedProducts.find((p) => p.id === productId);
    if (targetProduct) {
      try {
        await updateDoc(doc(db, "products", productId), {
          reviews: targetProduct.reviews,
          rating: targetProduct.rating,
        });
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Get active luxury theme borders, backgrounds & text based on current settings.themePreset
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
      case "Royal Blue": return "bg-[#1e3a8a] hover:bg-[#1d4ed8]";
      case "Classic Charcoal": return "bg-slate-800 hover:bg-slate-900";
      case "Emerald Luxury": return "bg-[#064e3b] hover:bg-emerald-900";
      default: return "bg-amber-600 hover:bg-amber-700";
    }
  };

  const getThemeBorder = () => {
    switch (settings.themePreset) {
      case "Premium Gold": return "border-[#bf953f]";
      case "Royal Blue": return "border-[#1e3a8a]";
      case "Classic Charcoal": return "border-slate-800";
      case "Emerald Luxury": return "border-[#064e3b]";
      default: return "border-amber-600";
    }
  };

  if (loading) {
    return (
      <div className="w-screen h-screen flex flex-col items-center justify-center bg-[#faf9f6] gap-3">
        <Loader className="w-10 h-10 text-amber-500 animate-spin" />
        <h2 className="text-sm font-semibold text-gray-500 tracking-wide font-sans">
          এলিট ফ্যাশন সেন্ট্রাল ডাটাবেজ কানেক্ট হচ্ছে...
        </h2>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#faf9f6]">
      {/* Dynamic Navigation Header */}
      <Navbar
        settings={settings}
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        wishlistCount={wishlist.length}
        onNavigate={navigateTo}
        products={products}
        activePage={activePage}
        onAdminToggle={() => setIsAdminMode(!isAdminMode)}
        isAdminMode={isAdminMode}
      />

      {/* ADMIN CONSOLE VIEW SWITCH */}
      {isAdminMode ? (
        <AdminPanel
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          products={products}
          onUpdateProducts={(updated) => setProducts(updated)}
          orders={orders}
          onUpdateOrders={(updated) => setOrders(updated)}
          onClose={() => setIsAdminMode(false)}
        />
      ) : (
        <main className="flex-1">
          {/* A. PAGE: Home */}
          {activePage === "Home" && (
            <div className="animate-fade-in pb-16">
              {/* Luxury Hero Showcase Section */}
              <div className="relative bg-slate-950 text-white min-h-[350px] sm:min-h-[480px] flex items-center overflow-hidden">
                {settings.bannerImage ? (
                  <img
                    src={settings.bannerImage}
                    alt="Banner"
                    className="absolute inset-0 w-full h-full object-cover opacity-40"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-900 to-slate-800 opacity-90" />
                )}

                <div className="relative max-w-5xl mx-auto px-6 sm:px-12 py-16 text-center sm:text-left z-10">
                  <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/10 text-amber-300 font-bold text-[10px] uppercase tracking-widest mb-4">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    ২০২৬ বাংলাদেশ প্রিমিয়াম ফ্যাশন
                  </div>
                  <h2 className="font-serif font-extrabold text-3xl sm:text-5xl leading-tight text-white tracking-wide max-w-3xl">
                    {settings.bannerTitle}
                  </h2>
                  <p className="text-gray-300 text-sm sm:text-base mt-4 max-w-xl leading-relaxed">
                    {settings.bannerDescription}
                  </p>

                  <div className="mt-8 flex flex-col sm:flex-row justify-center sm:justify-start gap-4">
                    <button
                      onClick={() => navigateTo("Shop")}
                      className={`px-6 py-3 font-semibold text-xs sm:text-sm text-white rounded-full flex items-center justify-center gap-2 shadow-lg transition-transform hover:-translate-y-0.5 ${getThemeBg()}`}
                    >
                      কালেকশন দেখুন
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => navigateTo("Offer")}
                      className="px-6 py-3 font-semibold text-xs sm:text-sm bg-white/10 text-white border border-white/20 hover:bg-white/20 rounded-full transition-all"
                    >
                      ঈদ অফার জোন %
                    </button>
                  </div>
                </div>
              </div>

              {/* Category Quick Selector cards */}
              <div className="max-w-7xl mx-auto px-4 mt-12">
                <div className="text-center mb-8">
                  <h3 className="font-serif font-bold text-2xl text-slate-900">ক্যাটাগরি গ্যালারি</h3>
                  <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider">অভিজাত ও ফ্যাশনেবল পোশাকের সমাহার</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {/* Category Card Men */}
                  <div
                    onClick={() => navigateTo("Shop", { category: "পুরুষ" })}
                    className="relative rounded-2xl overflow-hidden aspect-[4/3] group cursor-pointer shadow-sm hover:shadow-xl transition-all"
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent z-10" />
                    <div className="absolute inset-0 bg-slate-900 group-hover:scale-105 transition-transform duration-500 flex items-center justify-center text-amber-100/10 font-bold text-7xl font-serif">
                      MEN
                    </div>
                    <div className="absolute bottom-5 left-5 z-20 text-white">
                      <h4 className="font-bold text-lg">পাঞ্জাবি ও পুরুষ ফ্যাশন</h4>
                      <p className="text-[10px] text-amber-300 mt-1 font-medium">কালেকশন এক্সপ্লোর করুন &rarr;</p>
                    </div>
                  </div>

                  {/* Category Card Women */}
                  <div
                    onClick={() => navigateTo("Shop", { category: "মহিলা" })}
                    className="relative rounded-2xl overflow-hidden aspect-[4/3] group cursor-pointer shadow-sm hover:shadow-xl transition-all"
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent z-10" />
                    <div className="absolute inset-0 bg-rose-950 group-hover:scale-105 transition-transform duration-500 flex items-center justify-center text-amber-100/10 font-bold text-7xl font-serif">
                      WOMEN
                    </div>
                    <div className="absolute bottom-5 left-5 z-20 text-white">
                      <h4 className="font-bold text-lg">শাড়ি ও সালোয়ার কামিজ</h4>
                      <p className="text-[10px] text-amber-300 mt-1 font-medium">কালেকশন এক্সপ্লোর করুন &rarr;</p>
                    </div>
                  </div>

                  {/* Category Card Kids */}
                  <div
                    onClick={() => navigateTo("Shop", { category: "বাচ্চাদের" })}
                    className="relative rounded-2xl overflow-hidden aspect-[4/3] group cursor-pointer shadow-sm hover:shadow-xl transition-all"
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent z-10" />
                    <div className="absolute inset-0 bg-emerald-950 group-hover:scale-105 transition-transform duration-500 flex items-center justify-center text-amber-100/10 font-bold text-7xl font-serif">
                      KIDS
                    </div>
                    <div className="absolute bottom-5 left-5 z-20 text-white">
                      <h4 className="font-bold text-lg">সোনামণিদের গর্জিয়াস পোশাক</h4>
                      <p className="text-[10px] text-amber-300 mt-1 font-medium">কালেকশন এক্সপ্লোর করুন &rarr;</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Flash Sale Banner + Showcase with Countdown Timer */}
              <div className="max-w-7xl mx-auto px-4 mt-16">
                <div className="bg-gradient-to-r from-red-600 to-amber-600 rounded-2xl p-6 sm:p-8 text-white flex flex-col md:flex-row justify-between items-center gap-6 shadow-lg">
                  <div className="text-center md:text-left">
                    <span className="bg-white/20 text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                      সীমিত সময়ের অফার (Flash Sale)
                    </span>
                    <h3 className="font-serif font-extrabold text-2xl sm:text-3xl mt-3">
                      চলছে ২০% ফ্ল্যাট ডিসকাউন্ট ধামাকা!
                    </h3>
                    <p className="text-xs text-amber-100 mt-1.5">
                      অনলাইন বা সরাসরি গুলশান শোরুম থেকে অর্ডার করুন সম্পূর্ণ নিরাপদে
                    </p>
                  </div>
                  {/* Countdown clock visual */}
                  <div className="flex gap-3 text-center">
                    <div className="bg-slate-900/60 backdrop-blur-md rounded-xl p-2.5 min-w-[55px]">
                      <span className="block text-lg font-bold">০৩</span>
                      <span className="text-[9px] text-gray-300 font-medium">দিন</span>
                    </div>
                    <div className="bg-slate-900/60 backdrop-blur-md rounded-xl p-2.5 min-w-[55px]">
                      <span className="block text-lg font-bold">১২</span>
                      <span className="text-[9px] text-gray-300 font-medium">ঘণ্টা</span>
                    </div>
                    <div className="bg-slate-900/60 backdrop-blur-md rounded-xl p-2.5 min-w-[55px]">
                      <span className="block text-lg font-bold">৪৫</span>
                      <span className="text-[9px] text-gray-300 font-medium">মিনিট</span>
                    </div>
                  </div>
                </div>

                {/* Flash Sale products list */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8">
                  {products.slice(0, 4).map((prod) => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      onNavigate={navigateTo}
                      onAddToCart={handleAddToCart}
                      onAddToWishlist={handleAddToWishlist}
                      isWishlisted={wishlist.some((p) => p.id === prod.id)}
                      settings={settings}
                    />
                  ))}
                </div>
              </div>

              {/* Best Selling Products */}
              <div className="max-w-7xl mx-auto px-4 mt-16">
                <div className="text-center mb-10">
                  <h3 className="font-serif font-bold text-2xl text-slate-900">বেস্ট সেলিং কালেকশন</h3>
                  <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider">চলতি সপ্তাহের সবচেয়ে জনপ্রিয় ফ্যাশন ট্রেন্ড</p>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {products.slice().reverse().slice(0, 4).map((prod) => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      onNavigate={navigateTo}
                      onAddToCart={handleAddToCart}
                      onAddToWishlist={handleAddToWishlist}
                      isWishlisted={wishlist.some((p) => p.id === prod.id)}
                      settings={settings}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* B. PAGE: Shop */}
          {activePage === "Shop" && (
            <div className="max-w-7xl mx-auto px-4 py-10 animate-fade-in font-sans">
              <div className="text-center sm:text-left mb-8">
                <h2 className="font-serif font-bold text-3xl text-slate-900">এলিট প্রিমিয়াম ফ্যাশন শপ</h2>
                <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider">গুণগত মান এবং আভিজাত্যের নিশ্চয়তা</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                {/* Side Bar Filters */}
                <aside className="md:col-span-3 bg-white p-5 rounded-2xl border border-gray-100 h-fit space-y-6 text-xs">
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm mb-3">ক্যাটাগরি</h4>
                    <div className="space-y-2">
                      {["", "পুরুষ", "মহিলা", "বাচ্চাদের"].map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`w-full text-left py-1.5 px-2.5 rounded font-medium transition-colors ${
                            selectedCategory === cat ? "bg-amber-50 text-amber-800 font-bold" : "text-gray-600 hover:bg-slate-50"
                          }`}
                        >
                          {cat === "" ? "সকল ক্যাটাগরি" : cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-800 text-sm mb-3">ব্র্যান্ড ফিল্টার</h4>
                    <div className="space-y-2">
                      {["", "এলিট বুটিক", "এলিট ম্যান", "এলিট কিডস"].map((br) => (
                        <button
                          key={br}
                          onClick={() => setSelectedBrand(br)}
                          className={`w-full text-left py-1.5 px-2.5 rounded font-medium transition-colors ${
                            selectedBrand === br ? "bg-amber-50 text-amber-800 font-bold" : "text-gray-600 hover:bg-slate-50"
                          }`}
                        >
                          {br === "" ? "সকল ব্র্যান্ড" : br}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-800 text-sm mb-3">মূল্য সীমা (BDT)</h4>
                    <input
                      type="range"
                      min="1000"
                      max="10000"
                      step="500"
                      className="w-full accent-amber-600"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(Number(e.target.value))}
                    />
                    <div className="flex justify-between text-gray-500 font-semibold mt-1">
                      <span>৳১,০০০</span>
                      <span>৳{maxPrice} পর্যন্ত</span>
                    </div>
                  </div>
                </aside>

                {/* Shop Products Grid */}
                <section className="md:col-span-9">
                  {products.filter((p) => {
                    const matchCategory = selectedCategory ? p.category === selectedCategory : true;
                    const matchBrand = selectedBrand ? p.brand === selectedBrand : true;
                    const matchPrice = (p.discountPrice || p.price) <= maxPrice;
                    const matchSearch = activePageParams.search
                      ? p.name.toLowerCase().includes(activePageParams.search.toLowerCase()) ||
                        p.category.toLowerCase().includes(activePageParams.search.toLowerCase())
                      : true;

                    return matchCategory && matchBrand && matchPrice && matchSearch;
                  }).length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
                      <AlertCircle className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                      <p className="text-xs text-gray-400 italic">দুঃখিত, এই ক্যাটাগরিতে কোনো পণ্য পাওয়া যায়নি।</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                      {products
                        .filter((p) => {
                          const matchCategory = selectedCategory ? p.category === selectedCategory : true;
                          const matchBrand = selectedBrand ? p.brand === selectedBrand : true;
                          const matchPrice = (p.discountPrice || p.price) <= maxPrice;
                          const matchSearch = activePageParams.search
                            ? p.name.toLowerCase().includes(activePageParams.search.toLowerCase()) ||
                              p.category.toLowerCase().includes(activePageParams.search.toLowerCase())
                            : true;

                          return matchCategory && matchBrand && matchPrice && matchSearch;
                        })
                        .map((prod) => (
                          <ProductCard
                            key={prod.id}
                            product={prod}
                            onNavigate={navigateTo}
                            onAddToCart={handleAddToCart}
                            onAddToWishlist={handleAddToWishlist}
                            isWishlisted={wishlist.some((p) => p.id === prod.id)}
                            settings={settings}
                          />
                        ))}
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}

          {/* C. PAGE: Product Details */}
          {activePage === "ProductDetails" && activePageParams.product && (
            <div className="max-w-6xl mx-auto px-4 py-8 animate-fade-in font-sans">
              
              {/* Back Button */}
              <div className="mb-6">
                <button
                  onClick={navigateBack}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-gray-200 shadow-xs hover:shadow-sm text-xs font-bold transition-all cursor-pointer"
                  id="product-details-back-btn"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-amber-500" />
                  পেছনে যান (Back)
                </button>
              </div>

              {/* Product Layout */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 bg-white p-6 sm:p-8 rounded-2xl border border-gray-100/80 shadow-xs">
                {/* Images view with Picker */}
                <div className="space-y-4">
                  <div className="aspect-square bg-slate-50 rounded-2xl overflow-hidden border border-gray-100">
                    <img
                      src={activeDetailImage || activePageParams.product.images[0]}
                      alt={activePageParams.product.name}
                      className="w-full h-full object-cover transition-all duration-300"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  {activePageParams.product.images.length > 1 && (
                    <div className="flex gap-2.5 overflow-x-auto py-1">
                      {activePageParams.product.images.map((img: string, idx: number) => {
                        const isMain = activeDetailImage === img || (!activeDetailImage && idx === 0);
                        return (
                          <button
                            key={idx}
                            onClick={() => setActiveDetailImage(img)}
                            className={`w-16 h-16 rounded-xl border overflow-hidden shrink-0 bg-slate-50 cursor-pointer focus:outline-none transition-all ${
                              isMain ? "border-amber-500 ring-2 ring-amber-500/20 scale-105" : "border-gray-100 hover:border-gray-300"
                            }`}
                          >
                            <img src={img} alt="Thumbnail" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Details info */}
                <div className="flex flex-col">
                  <div className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                    {activePageParams.product.brand} • SKU: {activePageParams.product.sku}
                  </div>
                  <h2 className="font-serif font-bold text-2xl text-slate-900 mt-2 leading-snug">
                    {activePageParams.product.name}
                  </h2>

                  {/* Selected Variant Summary */}
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <div className="px-2.5 py-1 text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200/50 rounded-full">
                      কালার: {selectedDetailColor || "ডিফল্ট"}
                    </div>
                    <div className="px-2.5 py-1 text-[10px] font-bold bg-slate-50 text-slate-700 border border-slate-200 rounded-full">
                      সাইজ: {selectedDetailSize || "ডিফল্ট"}
                    </div>
                  </div>

                  {/* Rating Stars */}
                  <div className="flex items-center gap-1.5 mt-4">
                    <div className="flex items-center text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < Math.round(activePageParams.product.rating) ? "fill-current" : "text-gray-200"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-gray-500 font-semibold">
                      ({activePageParams.product.rating.toFixed(1)} / ৫.০ • {activePageParams.product.reviews?.length || 0} রিভিউ)
                    </span>
                  </div>

                  {/* Pricing */}
                  <div className="my-5 p-4 bg-slate-50 rounded-xl">
                    {activePageParams.product.discountPrice ? (
                      <div>
                        <div className="text-2xl font-extrabold text-red-600">
                          ৳{activePageParams.product.discountPrice}
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          পূর্ববর্তী মূল্য: <span className="line-through">৳{activePageParams.product.price}</span> ({(Math.round(((activePageParams.product.price - activePageParams.product.discountPrice) / activePageParams.product.price) * 100))}% মূল্যছাড়)
                        </div>
                      </div>
                    ) : (
                      <div className="text-2xl font-extrabold text-slate-800">
                        ৳{activePageParams.product.price}
                      </div>
                    )}
                  </div>

                  {/* Category & Status */}
                  <div className="space-y-2 text-xs text-gray-600 pb-5 border-b border-gray-100">
                    <div>
                      ক্যাটাগরি: <span className="font-bold text-slate-800">{activePageParams.product.category}</span>
                    </div>
                    <div>
                      অবস্থা:{" "}
                      {activePageParams.product.stock > 0 ? (
                        <span className="text-emerald-600 font-bold bg-emerald-50 px-2.5 py-0.5 rounded-full inline-block">
                          স্টকে আছে ({activePageParams.product.stock} পিস)
                        </span>
                      ) : (
                        <span className="text-red-600 font-bold bg-red-50 px-2.5 py-0.5 rounded-full inline-block">
                          স্টক শেষ (Sold Out)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Color & Size selection */}
                  <div className="py-5 space-y-5 border-b border-gray-100">
                    {activePageParams.product.colors && activePageParams.product.colors.length > 0 && (
                      <div>
                        <span className="text-xs font-bold text-slate-700">কালার নির্বাচন করুন:</span>
                        <div className="flex flex-wrap gap-2.5 mt-2">
                          {activePageParams.product.colors.map((c: string, idx: number) => {
                            const isSelected = selectedDetailColor === c;
                            return (
                              <button
                                key={c}
                                onClick={() => {
                                  setSelectedDetailColor(c);
                                  if (activePageParams.product.images && activePageParams.product.images[idx]) {
                                    setActiveDetailImage(activePageParams.product.images[idx]);
                                  }
                                }}
                                className={`px-4 py-2 border rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                  isSelected
                                    ? "border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-500/20"
                                    : "border-gray-200 bg-white text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                {c}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {activePageParams.product.sizes && activePageParams.product.sizes.length > 0 && (
                      <div>
                        <span className="text-xs font-bold text-slate-700">সাইজ নির্বাচন করুন:</span>
                        <div className="flex flex-wrap gap-2.5 mt-2">
                          {activePageParams.product.sizes.map((s: string) => {
                            const isSelected = selectedDetailSize === s;
                            return (
                              <button
                                key={s}
                                onClick={() => setSelectedDetailSize(s)}
                                className={`px-4 py-2 border rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                  isSelected
                                    ? "border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-500/20"
                                    : "border-gray-200 bg-white text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                {s}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Call to action */}
                  <div className="flex gap-3.5 pt-6 mt-auto">
                    {activePageParams.product.stock > 0 ? (
                      <button
                        onClick={() => handleAddToCart(activePageParams.product, selectedDetailColor, selectedDetailSize)}
                        className={`flex-1 py-3 px-6 text-sm font-bold text-white rounded-xl flex items-center justify-center gap-2 shadow-md transition-transform hover:-translate-y-0.5 cursor-pointer ${getThemeBg()}`}
                      >
                        শপিং ব্যাগে রাখুন
                      </button>
                    ) : (
                      <button
                        disabled
                        className="flex-1 py-3 px-6 text-sm font-bold bg-gray-200 text-gray-400 rounded-xl cursor-not-allowed text-center"
                      >
                        স্টক শেষ
                      </button>
                    )}

                    <button
                      onClick={() => handleAddToWishlist(activePageParams.product)}
                      className={`p-3 rounded-xl border border-gray-200 hover:text-red-500 transition-colors cursor-pointer ${
                        wishlist.some((p) => p.id === activePageParams.product.id)
                          ? "text-red-500 fill-current bg-red-50/40 border-red-200"
                          : "text-gray-500 bg-slate-50"
                      }`}
                    >
                      <Heart className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Product description */}
              <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 mt-8">
                <h3 className="font-serif font-bold text-lg text-slate-900 border-b pb-3 mb-4">পণ্য বিবরণী</h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                  {activePageParams.product.description}
                </p>
              </div>

              {/* Reviews Section Integration */}
              <ReviewsSection
                product={activePageParams.product}
                onAddReview={(newR) => handleAddProductReview(activePageParams.product.id!, newR)}
              />
            </div>
          )}

          {/* D. PAGE: Shopping Cart */}
          {activePage === "Cart" && (
            <div className="max-w-5xl mx-auto px-4 py-8 animate-fade-in font-sans">
              <div className="mb-6">
                <button
                  onClick={navigateBack}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-gray-200 shadow-xs hover:shadow-sm text-xs font-bold transition-all cursor-pointer"
                  id="cart-back-btn"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-amber-500" />
                  পেছনে যান (Back)
                </button>
              </div>

              <h2 className="font-serif font-bold text-2xl text-slate-900 border-b pb-3 mb-8 flex items-center gap-2">
                <ShoppingBag className="w-6 h-6 text-amber-500" />
                আপনার শপিং ব্যাগ ({cart.reduce((sum, item) => sum + item.quantity, 0)})
              </h2>

              {cart.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                  <ShoppingBag className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-sm text-gray-500 italic">আপনার শপিং ব্যাগটি বর্তমানে খালি আছে!</p>
                  <button
                    onClick={() => navigateTo("Shop")}
                    className={`mt-4 px-5 py-2 rounded-full text-xs font-semibold text-white shadow-sm ${getThemeBg()}`}
                  >
                    শপিং করতে যান
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                  {/* Cart Items List */}
                  <div className="md:col-span-8 space-y-4">
                    {cart.map((item, idx) => {
                      const itemPrice = item.discountPrice || item.price;
                      return (
                        <div
                          key={idx}
                          className="bg-white p-4 rounded-xl border border-gray-100 flex gap-4 items-center"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-16 h-16 rounded-xl object-cover border"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-xs sm:text-sm text-slate-800 truncate">
                              {item.name}
                            </h4>
                            <p className="text-[10px] text-gray-400 mt-0.5">
                              সাইজ: {item.size} • কালার: {item.color}
                            </p>
                            <span className={`text-xs font-bold block mt-1.5 ${getThemeText()}`}>
                              ৳{itemPrice}
                            </span>
                          </div>

                          {/* Increment / Decrement Quantities */}
                          <div className="flex items-center gap-2 border border-gray-200 rounded-lg p-1">
                            <button
                              onClick={() => {
                                if (item.quantity > 1) {
                                  const updated = [...cart];
                                  updated[idx].quantity -= 1;
                                  updateCart(updated);
                                }
                              }}
                              className="p-1 hover:bg-slate-100 rounded text-gray-500"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-bold w-5 text-center">{item.quantity}</span>
                            <button
                              onClick={() => {
                                const updated = [...cart];
                                updated[idx].quantity += 1;
                                updateCart(updated);
                              }}
                              className="p-1 hover:bg-slate-100 rounded text-gray-500"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Delete from Cart */}
                          <button
                            onClick={() => {
                              const updated = cart.filter((_, i) => i !== idx);
                              updateCart(updated);
                              alert("পণ্যটি ব্যাগ থেকে বাদ দেওয়া হয়েছে।");
                            }}
                            className="text-gray-400 hover:text-red-500 p-2"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Summary Box */}
                  <div className="md:col-span-4 bg-white p-5 rounded-2xl border border-gray-100 h-fit space-y-4 text-xs">
                    <h3 className="font-semibold text-slate-800 text-sm">হিসাব বিবরণী</h3>
                    <div className="space-y-2 border-b border-gray-100 pb-3">
                      <div className="flex justify-between text-gray-500">
                        <span>মোট পোশাকের মূল্য:</span>
                        <span className="font-bold">
                          ৳
                          {cart.reduce(
                            (sum, item) => sum + (item.discountPrice || item.price) * item.quantity,
                            0
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between text-gray-500">
                        <span>ডেলিভারি চার্জ:</span>
                        <span className="font-semibold text-gray-400">অর্ডার ফর্মে নির্ধারণ হবে</span>
                      </div>
                    </div>

                    <button
                      onClick={() => navigateTo("Checkout")}
                      className={`w-full py-2.5 rounded-lg text-white font-bold text-center shadow-md flex items-center justify-center gap-1.5 transition-all ${getThemeBg()}`}
                    >
                      চেকআউটে যান (Order Info)
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* E. PAGE: Checkout Form with bKash / Nagad / Rocket / COD logos */}
          {activePage === "Checkout" && (
            <div className="max-w-5xl mx-auto px-4 py-8 animate-fade-in font-sans text-xs">
              <div className="mb-6">
                <button
                  type="button"
                  onClick={navigateBack}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-gray-200 shadow-xs hover:shadow-sm text-xs font-bold transition-all cursor-pointer"
                  id="checkout-back-btn"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-amber-500" />
                  পেছনে যান (Back)
                </button>
              </div>

              <h2 className="font-serif font-bold text-2xl text-slate-900 border-b pb-3 mb-8">
                অর্ডার নিশ্চিতকরণ ও পেমেন্ট (Checkout)
              </h2>

              <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 md:grid-cols-12 gap-8">
                {/* Billing details Form */}
                <div className="md:col-span-7 bg-white p-5 rounded-2xl border border-gray-100 space-y-4">
                  <h3 className="font-semibold text-slate-800 text-sm pb-2 border-b">ডেলিভারি ঠিকানা ও তথ্য</h3>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-gray-600 font-semibold mb-1">আপনার নাম *</label>
                      <input
                        type="text"
                        required
                        placeholder="উদা: রবিউল হোসেন"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-slate-50"
                        value={billingName}
                        onChange={(e) => setBillingName(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-gray-600 font-semibold mb-1">মোবাইল নম্বর * (অর্ডার ট্র্যাকিংয়ের জন্য)</label>
                      <input
                        type="tel"
                        required
                        placeholder="উদা: ০১৭১২৩৪৫৬৭৮"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-slate-50 font-mono"
                        value={billingPhone}
                        onChange={(e) => setBillingPhone(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-gray-600 font-semibold mb-1">পূর্ণাঙ্গ ডেলিভারি ঠিকানা *</label>
                      <textarea
                        required
                        rows={3}
                        placeholder="বাসা নং, রোড নং, থানা, জেলা উল্লেখ করুন..."
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-slate-50"
                        value={billingAddress}
                        onChange={(e) => setBillingAddress(e.target.value)}
                      ></textarea>
                    </div>

                    <div>
                      <label className="block text-gray-600 font-semibold mb-1">ইমেইল (ঐচ্ছিক)</label>
                      <input
                        type="email"
                        placeholder="support@elitefashion.com"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-slate-50 font-mono"
                        value={billingEmail}
                        onChange={(e) => setBillingEmail(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-gray-600 font-semibold mb-1">ডেলিভারি এলাকা নির্বাচন করুন *</label>
                      <div className="flex gap-4 mt-2">
                        <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                          <input
                            type="radio"
                            name="deliveryArea"
                            checked={deliveryArea === "inside"}
                            onChange={() => setDeliveryArea("inside")}
                            className="text-amber-600 accent-amber-600"
                          />
                          ঢাকার ভেতরে (৳৮০ চার্জ)
                        </label>
                        <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                          <input
                            type="radio"
                            name="deliveryArea"
                            checked={deliveryArea === "outside"}
                            onChange={() => setDeliveryArea("outside")}
                            className="text-amber-600 accent-amber-600"
                          />
                          ঢাকার বাইরে (৳১৫০ চার্জ)
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right side: Payment Method selector and Checkout calculation */}
                <div className="md:col-span-5 space-y-6">
                  {/* Summary calculations */}
                  <div className="bg-white p-5 rounded-2xl border border-gray-100 space-y-3">
                    <h3 className="font-semibold text-slate-800 text-sm">হিসাব বিবরণী</h3>
                    <div className="space-y-2 pb-2 border-b">
                      <div className="flex justify-between text-gray-500 font-medium">
                        <span>উপ-মোট (Subtotal):</span>
                        <span>
                          ৳
                          {cart.reduce(
                            (sum, item) => sum + (item.discountPrice || item.price) * item.quantity,
                            0
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between text-gray-500 font-medium">
                        <span>ডেলিভারি চার্জ:</span>
                        <span>৳{deliveryArea === "inside" ? 80 : 150}</span>
                      </div>
                    </div>
                    <div className="flex justify-between text-slate-900 font-extrabold text-sm pt-1">
                      <span>সর্বমোট মূল্য:</span>
                      <span>
                        ৳
                        {cart.reduce(
                          (sum, item) => sum + (item.discountPrice || item.price) * item.quantity,
                          0
                        ) + (deliveryArea === "inside" ? 80 : 150)}
                      </span>
                    </div>
                  </div>

                  {/* Payment Method Option Selector with official-like logos styling */}
                  <div className="bg-white p-5 rounded-2xl border border-gray-100 space-y-4">
                    <h3 className="font-semibold text-slate-800 text-sm">পেমেন্ট পদ্ধতি নির্বাচন করুন</h3>

                    <div className="grid grid-cols-2 gap-3.5">
                      {/* Cash on Delivery option card */}
                      <div
                        onClick={() => setPaymentMethod("Cash on Delivery")}
                        className={`p-3 border rounded-xl cursor-pointer text-center transition-all ${
                          paymentMethod === "Cash on Delivery"
                            ? `${getThemeBorder()} bg-amber-50/20`
                            : "border-gray-100 bg-slate-50 hover:bg-white"
                        }`}
                      >
                        <div className="font-bold text-[11px] text-gray-700">Cash on Delivery</div>
                        <span className="text-[9px] text-gray-400 mt-1 block">হাতে পেয়ে পরিশোধ</span>
                      </div>

                      {/* bKash card option */}
                      <div
                        onClick={() => setPaymentMethod("bKash")}
                        className={`p-3 border rounded-xl cursor-pointer text-center transition-all ${
                          paymentMethod === "bKash"
                            ? "border-pink-500 bg-pink-50/10"
                            : "border-gray-100 bg-slate-50 hover:bg-white"
                        }`}
                      >
                        <div className="font-extrabold text-[11px] text-pink-600">bKash (বিকাশ)</div>
                        <span className="text-[9px] text-gray-400 mt-1 block">মোবাইল ওয়ালেট</span>
                      </div>

                      {/* Nagad option card */}
                      <div
                        onClick={() => setPaymentMethod("Nagad")}
                        className={`p-3 border rounded-xl cursor-pointer text-center transition-all ${
                          paymentMethod === "Nagad"
                            ? "border-orange-500 bg-orange-50/10"
                            : "border-gray-100 bg-slate-50 hover:bg-white"
                        }`}
                      >
                        <div className="font-extrabold text-[11px] text-orange-600">Nagad (নগদ)</div>
                        <span className="text-[9px] text-gray-400 mt-1 block">মোবাইল ওয়ালেট</span>
                      </div>

                      {/* Rocket option card */}
                      <div
                        onClick={() => setPaymentMethod("Rocket")}
                        className={`p-3 border rounded-xl cursor-pointer text-center transition-all ${
                          paymentMethod === "Rocket"
                            ? "border-purple-600 bg-purple-50/10"
                            : "border-gray-100 bg-slate-50 hover:bg-white"
                        }`}
                      >
                        <div className="font-extrabold text-[11px] text-purple-700">Rocket (রকেট)</div>
                        <span className="text-[9px] text-gray-400 mt-1 block">ডাচ বাংলা ব্যাংক</span>
                      </div>
                    </div>

                    {/* bKash/Nagad/Rocket instructions if selected */}
                    {paymentMethod !== "Cash on Delivery" && (
                      <div className="bg-slate-50 p-4 rounded-xl border border-gray-100 space-y-3.5 mt-4">
                        <div className="font-bold text-slate-800">
                          {paymentMethod === "bKash" && `বিকাশ নম্বর: ${settings.bkashWallet}`}
                          {paymentMethod === "Nagad" && `নগদ নম্বর: ${settings.nagadWallet}`}
                          {paymentMethod === "Rocket" && `রকেট নম্বর: ${settings.rocketWallet}`}
                        </div>

                        <p className="text-[10px] text-gray-500 leading-relaxed italic">
                          {settings.paymentInstruction}
                        </p>

                        <div className="space-y-2.5 pt-1">
                          <div>
                            <label className="block text-gray-600 font-semibold mb-1">প্রেরক মোবাইল নম্বর *</label>
                            <input
                              type="text"
                              required
                              placeholder="০১৭১২৩৪৫৬৭৮"
                              className="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:outline-none font-mono"
                              value={paymentNumber}
                              onChange={(e) => setPaymentNumber(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="block text-gray-600 font-semibold mb-1">ট্রানজেকশন ID (Transaction ID) *</label>
                            <input
                              type="text"
                              required
                              placeholder="উদা: TRX88776655"
                              className="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:outline-none font-mono font-bold uppercase text-slate-800"
                              value={transactionId}
                              onChange={(e) => setTransactionId(e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Place Order CTA */}
                    <button
                      type="submit"
                      className={`w-full py-3 mt-4 text-white font-bold text-center rounded-xl shadow-lg transition-transform hover:-translate-y-0.5 ${getThemeBg()}`}
                    >
                      অর্ডার সম্পন্ন করুন
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* F. PAGE: Order Placement Confirmation Success */}
          {activePage === "OrderConfirmation" && completedOrder && (
            <div className="max-w-2xl mx-auto px-4 py-16 animate-fade-in font-sans text-xs">
              <div className="bg-white p-6 sm:p-10 rounded-3xl border border-gray-100 shadow-xl text-center space-y-6">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
                  <Check className="w-8 h-8 font-extrabold" />
                </div>

                <div>
                  <h2 className="font-serif font-extrabold text-2xl text-slate-800">আপনার অর্ডারটি সফল হয়েছে!</h2>
                  <p className="text-xs text-gray-400 mt-1">আমাদের প্রিমিয়াম আউটলেট থেকে আপনাকে অভিনন্দন।</p>
                </div>

                {/* Invoice tracker panel details */}
                <div className="bg-slate-50 p-5 rounded-2xl text-left border border-gray-100 space-y-3 font-medium">
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-400">মেমো বা ইনভয়েস নম্বর:</span>
                    <span className="font-bold font-mono text-slate-800 text-sm">{completedOrder.invoiceId}</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-400">ক্রেতার নাম:</span>
                    <span className="text-slate-800">{completedOrder.customerName}</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-400">মোবাইল নম্বর:</span>
                    <span className="text-slate-800 font-mono">{completedOrder.customerPhone}</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-400">পেমেন্ট মেথড:</span>
                    <span className="text-pink-600 font-bold">{completedOrder.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-1">
                    <span>সর্বমোট পরিশোধযোগ্য টাকা:</span>
                    <span>৳{completedOrder.totalAmount}</span>
                  </div>
                </div>

                {preparedWhatsappUrl && (
                  <div className="p-4 bg-emerald-50 border border-emerald-250 rounded-2xl text-center space-y-2.5">
                    <p className="text-emerald-800 font-bold text-xs leading-relaxed">
                      অর্ডারটি সম্পূর্ণ করতে নিচের বাটনে ক্লিক করে অর্ডারের বিবরণী আমাদের হোয়াটসঅ্যাপ নম্বরে পাঠিয়ে দিন।
                    </p>
                    <a
                      href={preparedWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-xl shadow-md text-xs transition-all hover:scale-105 active:scale-95"
                    >
                      <Phone className="w-4 h-4 fill-current text-white" />
                      হোয়াটসঅ্যাপে সম্পূর্ণ অর্ডার পাঠান (Send to WhatsApp)
                    </a>
                  </div>
                )}

                <div className="flex justify-center gap-4 pt-4">
                  <button
                    onClick={() => {
                      setTrackingQuery(completedOrder.invoiceId);
                      navigateTo("Tracking");
                    }}
                    className={`px-6 py-2.5 rounded-full text-white font-bold text-xs shadow-md transition-transform hover:-translate-y-0.5 ${getThemeBg()}`}
                  >
                    অর্ডার ট্র্যাক করুন
                  </button>
                  <button
                    onClick={() => navigateTo("Home")}
                    className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-full transition-colors"
                  >
                    আরো শপিং করুন
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* G. PAGE: Wishlist */}
          {activePage === "Wishlist" && (
            <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in font-sans">
              <div className="mb-6">
                <button
                  onClick={navigateBack}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-gray-200 shadow-xs hover:shadow-sm text-xs font-bold transition-all cursor-pointer"
                  id="wishlist-back-btn"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-amber-500" />
                  পেছনে যান (Back)
                </button>
              </div>

              <h2 className="font-serif font-bold text-2xl text-slate-900 border-b pb-3 mb-8 flex items-center gap-2">
                <Heart className="w-6 h-6 text-red-500 fill-current" />
                আপনার পছন্দের উইশলিস্ট ({wishlist.length})
              </h2>

              {wishlist.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                  <Heart className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-sm text-gray-500 italic">আপনার উইশলিস্টটি বর্তমানে খালি আছে।</p>
                  <button
                    onClick={() => navigateTo("Shop")}
                    className={`mt-4 px-5 py-2 rounded-full text-xs font-semibold text-white shadow-sm ${getThemeBg()}`}
                  >
                    পছন্দের পোশাক খুঁজুন
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {wishlist.map((prod) => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      onNavigate={navigateTo}
                      onAddToCart={handleAddToCart}
                      onAddToWishlist={handleAddToWishlist}
                      isWishlisted={true}
                      settings={settings}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* H. PAGE: Order Tracking timeline */}
          {activePage === "Tracking" && (
            <div className="max-w-2xl mx-auto px-4 py-8 animate-fade-in font-sans text-xs">
              <div className="mb-6 text-left">
                <button
                  onClick={navigateBack}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-gray-200 shadow-xs hover:shadow-sm text-xs font-bold transition-all cursor-pointer"
                  id="tracking-back-btn"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-amber-500" />
                  পেছনে যান (Back)
                </button>
              </div>

              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-lg space-y-6">
                <div className="text-center">
                  <Clock className="w-10 h-10 text-amber-500 mx-auto" />
                  <h2 className="font-serif font-bold text-2xl text-slate-800 mt-2">অর্ডার ট্র্যাকিং সিস্টেম</h2>
                  <p className="text-gray-400 mt-1">ইনভয়েস নম্বর অথবা আপনার কাস্টমার মোবাইল নম্বর দিয়ে ট্র্যাক করুন</p>
                </div>

                <form onSubmit={handleTrackOrder} className="flex gap-2.5">
                  <input
                    type="text"
                    required
                    placeholder="উদা: EF-123456 বা ০১৭১২৩৪৫৬৭৮"
                    className="flex-1 px-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none"
                    value={trackingQuery}
                    onChange={(e) => setTrackingQuery(e.target.value)}
                  />
                  <button
                    type="submit"
                    className={`px-5 py-2 rounded-xl text-white font-bold ${getThemeBg()}`}
                  >
                    খুঁজুন
                  </button>
                </form>

                {trackingError && (
                  <div className="p-3 bg-red-50 text-red-700 rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    {trackingError}
                  </div>
                )}

                {/* Tracked Order status details */}
                {trackedOrder && (
                  <div className="space-y-6 pt-4 border-t border-gray-100">
                    <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl font-bold text-slate-800">
                      <span>অর্ডার ID: {trackedOrder.invoiceId}</span>
                      <span className="text-amber-600 font-extrabold">৳{trackedOrder.totalAmount}</span>
                    </div>

                    {/* Timeline status list */}
                    <div className="relative border-l-2 border-gray-100 pl-6 space-y-6 ml-2 text-left font-medium">
                      {/* Timeline points */}
                      {[
                        { step: "Pending", label: "অর্ডার সাবমিট হয়েছে (Pending)", desc: "কাস্টমার অর্ডারটি সাবমিট করেছে" },
                        { step: "Confirmed", label: "অর্ডার নিশ্চিত (Confirmed)", desc: "এলিট ফ্যাশন টিম অর্ডারটি রিভিউ করে কনফার্ম করেছে" },
                        { step: "Paid", label: "পেমেন্ট পরিশোধিত (Paid)", desc: "বিকাশ/নগদ/রকেট বা ক্যাশ অন ডেলিভারি পেমেন্ট ভেরিফাইড" },
                        { step: "Processing", label: "প্যাকেজিং হচ্ছে (Processing)", desc: "আউটলেট থেকে সুনিপুণভাবে কাপড় ভাঁজ করে প্যাকেজিং হচ্ছে" },
                        { step: "Shipped", label: "ডেলিভারি পথে (Shipped)", desc: "ডেলিভারি ম্যান বা কুরিয়ার সার্ভিসে পণ্যটি পাঠানো হয়েছে" },
                        { step: "Delivered", label: "সফল ডেলিভারি (Delivered)", desc: "পণ্যটি কাস্টমারের কাছে সফলভাবে পৌঁছে দেওয়া হয়েছে" }
                      ].map((item, idx) => {
                        const statuses = ["Pending", "Confirmed", "Paid", "Processing", "Shipped", "Delivered"];
                        const currentIdx = statuses.indexOf(trackedOrder.status);
                        const stepIdx = statuses.indexOf(item.step);
                        const isActive = currentIdx >= stepIdx && trackedOrder.status !== "Cancelled";

                        return (
                          <div key={idx} className="relative">
                            <span
                              className={`absolute -left-[31px] top-0.5 w-4 h-4 rounded-full border-2 bg-white flex items-center justify-center ${
                                isActive ? "border-[#bf953f] bg-amber-400" : "border-gray-200"
                              }`}
                            />
                            <div>
                              <h4 className={`text-xs font-bold ${isActive ? "text-slate-800" : "text-gray-400"}`}>
                                {item.label}
                              </h4>
                              <p className="text-[10px] text-gray-400 mt-0.5">{item.desc}</p>
                            </div>
                          </div>
                        );
                      })}

                      {/* Cancelled step override */}
                      {trackedOrder.status === "Cancelled" && (
                        <div className="relative text-red-600">
                          <span className="absolute -left-[31px] top-0.5 w-4 h-4 rounded-full border-2 bg-red-100 border-red-600" />
                          <h4 className="text-xs font-bold">অর্ডারটি বাতিল করা হয়েছে (Cancelled)</h4>
                          <p className="text-[10px] text-red-400 mt-0.5">অনিবার্য কারণবশত বা কাস্টমারের অনুরোধে এটি বাতিল হয়েছে।</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* I. PAGE: Contact Us */}
          {activePage === "Contact" && (
            <div className="max-w-5xl mx-auto px-4 py-8 animate-fade-in font-sans text-xs">
              <div className="mb-6 text-left">
                <button
                  onClick={navigateBack}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-gray-200 shadow-xs hover:shadow-sm text-xs font-bold transition-all cursor-pointer"
                  id="contact-back-btn"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-amber-500" />
                  পেছনে যান (Back)
                </button>
              </div>
              <div className="text-center mb-10">
                <h2 className="font-serif font-bold text-3xl text-slate-900">যোগাযোগ করুন</h2>
                <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider">আমাদের প্রিমিয়াম কাস্টমার কেয়ার টিম ২৪/৭ পাশে রয়েছে</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                {/* Information contact cards */}
                <div className="md:col-span-5 bg-white p-5 rounded-2xl border border-gray-100 space-y-6">
                  <h3 className="font-semibold text-slate-800 text-sm">আমাদের শোরুম ঠিকানা</h3>

                  <div className="space-y-4">
                    <div className="flex gap-3.5 items-start">
                      <div className="p-2.5 rounded-xl bg-amber-50 text-[#bf953f] shrink-0">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-800">শো-রুম ঠিকানা</h4>
                        <p className="text-gray-500 leading-relaxed mt-0.5">{settings.address}</p>
                      </div>
                    </div>

                    <div className="flex gap-3.5 items-start">
                      <div className="p-2.5 rounded-xl bg-amber-50 text-[#bf953f] shrink-0">
                        <Phone className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-800">হেল্পলাইন নম্বর</h4>
                        <p className="text-gray-500 font-mono mt-0.5">{settings.contactMobile}</p>
                      </div>
                    </div>

                    <div className="flex gap-3.5 items-start">
                      <div className="p-2.5 rounded-xl bg-amber-50 text-[#bf953f] shrink-0">
                        <Mail className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-800">ইমেইল ঠিকানা</h4>
                        <p className="text-gray-500 font-mono mt-0.5">{settings.contactEmail}</p>
                      </div>
                    </div>
                  </div>

                  {/* Social links */}
                  <div className="pt-4 border-t border-gray-50">
                    <h4 className="font-semibold text-slate-800 text-xs mb-3">আমাদের সোশ্যাল মিডিয়া পেজ</h4>
                    <div className="flex items-center space-x-3">
                      {settings.facebookUrl && (
                        <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-100 text-slate-800 hover:bg-[#bf953f] hover:text-white rounded-full transition-all">
                          <Facebook className="w-4 h-4" />
                        </a>
                      )}
                      {settings.instagramUrl && (
                        <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-100 text-slate-800 hover:bg-[#bf953f] hover:text-white rounded-full transition-all">
                          <Instagram className="w-4 h-4" />
                        </a>
                      )}
                      {settings.youtubeUrl && (
                        <a href={settings.youtubeUrl} target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-100 text-slate-800 hover:bg-[#bf953f] hover:text-white rounded-full transition-all">
                          <Youtube className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Inquiry submit Form */}
                <div className="md:col-span-7 bg-white p-5 rounded-2xl border border-gray-100">
                  <h3 className="font-semibold text-slate-800 text-sm mb-4">আমাদের মেসেজ পাঠান</h3>

                  {contactSuccess ? (
                    <div className="p-4 bg-emerald-50 text-emerald-800 rounded-xl flex items-center gap-2">
                      <Check className="w-4 h-4" />
                      আপনার বার্তাটি সফলভাবে পাঠানো হয়েছে। ধন্যবাদ!
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        setContactSuccess(true);
                        setContactName("");
                        setContactEmail("");
                        setContactMessage("");
                        setTimeout(() => setContactSuccess(false), 4000);
                      }}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-gray-600 font-semibold mb-1">আপনার নাম *</label>
                          <input
                            type="text"
                            required
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none"
                            value={contactName}
                            onChange={(e) => setContactName(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="block text-gray-600 font-semibold mb-1">ইমেইল ঠিকানা *</label>
                          <input
                            type="email"
                            required
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none"
                            value={contactEmail}
                            onChange={(e) => setContactEmail(e.target.value)}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-gray-600 font-semibold mb-1">আপনার মেসেজ বা জিজ্ঞাসা *</label>
                        <textarea
                          required
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none"
                          value={contactMessage}
                          onChange={(e) => setContactMessage(e.target.value)}
                        ></textarea>
                      </div>

                      <button
                        type="submit"
                        className={`py-2 px-6 rounded-lg text-white font-bold transition-transform ${getThemeBg()}`}
                      >
                        মেসেজ সাবমিট করুন
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* J. PAGE: About Us */}
          {activePage === "About" && (
            <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in font-sans">
              <div className="mb-6 text-left">
                <button
                  onClick={navigateBack}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-gray-200 shadow-xs hover:shadow-sm text-xs font-bold transition-all cursor-pointer"
                  id="about-back-btn"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-amber-500" />
                  পেছনে যান (Back)
                </button>
              </div>
              <div className="bg-white p-6 sm:p-10 rounded-3xl border border-gray-100 shadow-sm text-center space-y-6">
                <h2 className="font-serif font-extrabold text-3xl text-slate-900 border-b pb-3 flex justify-center items-center gap-1">
                  এলিট ফ্যাশন (Elite Fashion)
                  <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
                </h2>

                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed text-justify">
                  এলিট ফ্যাশন বাংলাদেশভিত্তিক একটি প্রিমিয়াম লাইফস্টাইল ও বুটিক ব্র্যান্ড। ঐতিহ্যবাহী ঢাকাই জামদানি, মসলিন এবং পিওর সুতি পাঞ্জাবির আধুনিক সংমিশ্রণে এলিট ফ্যাশন কাজ করে আসছে দীর্ঘ বছর ধরে। আমাদের উদ্দেশ্য হলো সমগ্র বাংলাদেশে অত্যন্ত দ্রুত গতিতে এবং শতভাগ নিরাপদে প্রিমিয়াম কোয়ালিটির পোশাক ক্রেতাদের হাতে তুলে দেওয়া। 
                </p>

                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed text-justify">
                  গুলশান পিংক সিটিতে অবস্থিত শোরুম ছাড়াও আধুনিক ই-কমার্স সাইটের মাধ্যমে আমরা অত্যন্ত দ্রুত সময়ের ভেতর ক্যাশ অন ডেলিভারি সেবা দিয়ে আসছি। আমাদের প্রতিটি কাপড়ের পেছনে রয়েছে দক্ষ ও পেশাদার তাঁতীদের নিজের হাতের নিখুঁত বুটিক কাজ। গুণগত মান নিয়ে আমরা আপোষহীন।
                </p>

                <div className="grid grid-cols-3 gap-4 pt-6 text-center">
                  <div className="p-4 bg-slate-50 rounded-2xl border">
                    <span className="block text-lg font-bold text-[#bf953f]">১০০%</span>
                    <span className="text-[10px] text-gray-400 font-bold block mt-1">ভার্জিন কটন ও সিল্ক</span>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border">
                    <span className="block text-lg font-bold text-[#bf953f]">২৪/৭</span>
                    <span className="text-[10px] text-gray-400 font-bold block mt-1">এআই কাস্টমার এ্যাসিস্ট্যান্স</span>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border">
                    <span className="block text-lg font-bold text-[#bf953f]">১০,০০০+</span>
                    <span className="text-[10px] text-gray-400 font-bold block mt-1">সন্তুষ্ট গ্রাহক</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* LEGAL PAGES: Return, Refund, Privacy, Terms */}
          {activePage === "ReturnPolicy" && (
            <div className="max-w-3xl mx-auto px-4 py-8 animate-fade-in font-sans text-xs">
              <div className="mb-6">
                <button
                  onClick={navigateBack}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-gray-200 shadow-xs hover:shadow-sm text-xs font-bold transition-all cursor-pointer"
                  id="return-back-btn"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-amber-500" />
                  পেছনে যান (Back)
                </button>
              </div>
              <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 leading-relaxed text-gray-600 space-y-4">
                <h2 className="font-serif font-bold text-xl text-slate-800 border-b pb-2">রিটার্ন পলিসি (Return Policy)</h2>
                <p>১. এলিট ফ্যাশনের কোনো কাপড়ে যদি ছেঁড়া, ডিফেক্ট বা রঙের ত্রুটি থাকে, তবে ডেলিভারি পাওয়ার ৭ দিনের মধ্যে তা ফেরত দিতে পারবেন।</p>
                <p>২. পণ্যটি অবশ্যই অব্যবহৃত অবস্থায়, ধোয়া হয়নি এমন এবং মূল প্রাইস ট্যাগ এবং বারকোডসহ ফেরত দিতে হবে।</p>
                <p>৩. সাইজ পরিবর্তন বা এক্সচেঞ্জ করার ক্ষেত্রে স্টক সাপেক্ষে কাস্টমারকে নতুন সাইজ পাঠিয়ে দেওয়া হবে।</p>
              </div>
            </div>
          )}

          {activePage === "RefundPolicy" && (
            <div className="max-w-3xl mx-auto px-4 py-8 animate-fade-in font-sans text-xs">
              <div className="mb-6">
                <button
                  onClick={navigateBack}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-gray-200 shadow-xs hover:shadow-sm text-xs font-bold transition-all cursor-pointer"
                  id="refund-back-btn"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-amber-500" />
                  পেছনে যান (Back)
                </button>
              </div>
              <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 leading-relaxed text-gray-600 space-y-4">
                <h2 className="font-serif font-bold text-xl text-slate-800 border-b pb-2">রিফান্ড পলিসি (Refund Policy)</h2>
                <p>১. পেমেন্ট নিশ্চিত হওয়ার পর যদি কোনো পণ্য স্টকে না থাকে, তবে ৩ কার্যদিবসের মধ্যে আপনার বিকাশ/নগদ/রকেটে রিফান্ড করা হবে।</p>
                <p>২. রিফান্ডের আবেদনের সময় কাস্টমারকে সঠিক অর্ডার আইডি ও পেমেন্ট নম্বর প্রদান করতে হবে।</p>
              </div>
            </div>
          )}

          {activePage === "PrivacyPolicy" && (
            <div className="max-w-3xl mx-auto px-4 py-8 animate-fade-in font-sans text-xs">
              <div className="mb-6">
                <button
                  onClick={navigateBack}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-gray-200 shadow-xs hover:shadow-sm text-xs font-bold transition-all cursor-pointer"
                  id="privacy-back-btn"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-amber-500" />
                  পেছনে যান (Back)
                </button>
              </div>
              <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 leading-relaxed text-gray-600 space-y-4">
                <h2 className="font-serif font-bold text-xl text-slate-800 border-b pb-2">প্রাইভেসি পলিসি (Privacy Policy)</h2>
                <p>১. আমরা আমাদের কাস্টমারদের নাম, মোবাইল নম্বর এবং ডেলিভারি ঠিকানা সম্পূর্ণ গোপন রাখি এবং তা তৃতীয় কোনো পক্ষের কাছে বিক্রি বা শেয়ার করি না।</p>
                <p>২. ওয়েবসাইট নিরাপত্তার জন্য সেশন কুকিজ এবং ক্রিপ্টোগ্রাফিক প্রোটোকল ব্যবহার করা হয় যা আপনার অ্যাকাউন্টের নিরাপত্তা নিশ্চিত করে।</p>
              </div>
            </div>
          )}

          {activePage === "TermsConditions" && (
            <div className="max-w-3xl mx-auto px-4 py-8 animate-fade-in font-sans text-xs">
              <div className="mb-6">
                <button
                  onClick={navigateBack}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-gray-200 shadow-xs hover:shadow-sm text-xs font-bold transition-all cursor-pointer"
                  id="terms-back-btn"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-amber-500" />
                  পেছনে যান (Back)
                </button>
              </div>
              <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 leading-relaxed text-gray-600 space-y-4">
                <h2 className="font-serif font-bold text-xl text-slate-800 border-b pb-2">টার্মস এন্ড কন্ডিশনস (Terms & Conditions)</h2>
                <p>১. এলিট ফ্যাশনের ওয়েবসাইটে প্রদর্শিত প্রতিটি মূল্য ট্যাক্স এবং ভ্যাটসহ চূড়ান্ত মূল্য।</p>
                <p>২. ক্যাশ অন ডেলিভারির ক্ষেত্রে পার্সেলটি খোলার আগে কুরিয়ার সার্ভিসকে মূল্য পরিশোধ করতে হবে। কোনো কারণে সাইজ অমিল হলে ডেলিভারি ম্যানের সামনে আমাদের কাস্টমার কেয়ারে যোগাযোগ করুন।</p>
              </div>
            </div>
          )}
        </main>
      )}

      {/* Floating Direct WhatsApp Chat Button */}
      {!isAdminMode && (
        <a
          href={`https://wa.me/${settings.whatsappNumber ? settings.whatsappNumber.replace(/\D/g, "") : "8801712345678"}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 left-6 z-40 bg-emerald-500 hover:bg-emerald-600 text-white p-3.5 sm:p-4 rounded-full shadow-2xl flex items-center gap-2 group transition-all duration-300 hover:scale-110 active:scale-95 animate-bounce"
          style={{ animationDuration: "3s" }}
          title="হোয়াটসঅ্যাপে সরাসরি যোগাযোগ করুন"
          id="floating-whatsapp-btn"
        >
          {/* Pulsing ring overlay */}
          <span className="absolute inset-0 rounded-full bg-emerald-500 opacity-40 animate-ping group-hover:hidden" />
          <MessageCircle className="w-5 h-5 fill-current text-white relative z-10" />
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 ease-out text-[11px] font-bold text-white whitespace-nowrap relative z-10 hidden sm:inline-block">
            হোয়াটসঅ্যাপ চ্যাট
          </span>
        </a>
      )}

      {/* Floating 24/7 AI Chatbot Companion */}
      {!isAdminMode && (
        <AIChatBot settings={settings} products={products} />
      )}

      {/* Dynamic Footer Layout */}
      <Footer settings={settings} onNavigate={navigateTo} />
    </div>
  );
}
