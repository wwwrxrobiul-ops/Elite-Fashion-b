import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, X, Send, Sparkles, Loader } from "lucide-react";
import { db } from "../firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { Product, SystemSettings } from "../types";

interface AIChatBotProps {
  settings: SystemSettings;
  products: Product[];
}

interface Message {
  id: string;
  sender: "user" | "assistant";
  text: string;
  time: string;
}

export default function AIChatBot({ settings, products }: AIChatBotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      sender: "assistant",
      text: "আসসালামু আলাইকুম! এলিট ফ্যাশনে আপনাকে স্বাগতম। আমি আপনার ২৪/৭ এআই অ্যাসিস্ট্যান্ট। পণ্য, সাইজ, ডেলিভারি বা অফার সংক্রান্ত যেকোনো প্রশ্ন আমাকে করতে পারেন।",
      time: new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [isUserInfoSubmitted, setIsUserInfoSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  if (!settings.chatBotEnabled) return null;

  // Pre-configured Quick Questions in Bengali
  const quickQuestions = [
    "ঢাকার বাইরে ডেলিভারি চার্জ কত?",
    "রিটার্ন পলিসি কি?",
    "কিভাবে পেমেন্ট করবো?",
    "নতুন পাঞ্জাবি কালেকশন দেখাও",
  ];

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = {
      id: Math.random().toString(),
      sender: "user",
      text: textToSend,
      time: new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setLoading(true);

    try {
      // Save user conversation session to Firestore
      let currentSessionId = sessionId;
      if (!currentSessionId) {
        const docRef = await addDoc(collection(db, "chats"), {
          customerName: customerName || "Anonymous User",
          customerPhone: customerPhone || "Not Provided",
          messages: [{ sender: "user", text: textToSend, timestamp: new Date().toISOString() }],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        currentSessionId = docRef.id;
        setSessionId(docRef.id);
      } else {
        // In real use we could append messages, but we store user metadata on startup
      }

      // Generate context messages for API
      const historyForApi = messages
        .concat(userMsg)
        .map((m) => ({
          role: m.sender,
          text: m.text,
        }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: historyForApi,
          shopSettings: settings,
          productsList: products,
          customerName: customerName,
        }),
      });

      const data = await response.json();
      const assistantMsg: Message = {
        id: Math.random().toString(),
        sender: "assistant",
        text: data.reply || "দুঃখিত, আমি ঠিক বুঝতে পারিনি। দয়া করে আবার বলুন।",
        time: new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, assistantMsg]);

      // Save assistant response to Firestore chat session
      if (currentSessionId) {
        // Just for administrative history
        await addDoc(collection(db, `chats/${currentSessionId}/messages_log`), {
          sender: "assistant",
          text: assistantMsg.text,
          timestamp: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error("AI Auto chat error:", error);
      const errorMsg: Message = {
        id: Math.random().toString(),
        sender: "assistant",
        text: "দুঃখিত, সংযোগে কিছু সমস্যা হয়েছে। অনুগ্রহ করে কিছু ক্ষণ পরে আবার চেষ্টা করুন অথবা আমাদের কল করুন।",
        time: new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleStartChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) return;
    setIsUserInfoSubmitted(true);
    // Welcoming personalized message
    setMessages((prev) => [
      ...prev,
      {
        id: "personalized-welcome",
        sender: "assistant",
        text: `ধন্যবাদ, ${customerName}! আমি আপনাকে কিভাবে সাহায্য করতে পারি? আপনার পছন্দের পণ্য সম্পর্কে জানতে সরাসরি টাইপ করুন।`,
        time: new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  // Get active color based on theme
  const getThemeColor = () => {
    switch (settings.themePreset) {
      case "Premium Gold": return "from-[#bf953f] to-[#aa771c] hover:opacity-90";
      case "Royal Blue": return "from-[#1e3a8a] to-[#3b82f6] hover:opacity-90";
      case "Classic Charcoal": return "from-[#1e293b] to-[#475569] hover:opacity-90";
      case "Emerald Luxury": return "from-[#064e3b] to-[#10b981] hover:opacity-90";
      default: return "from-amber-500 to-amber-700";
    }
  };

  const getThemeBorder = () => {
    switch (settings.themePreset) {
      case "Premium Gold": return "border-[#bf953f]";
      case "Royal Blue": return "border-[#1e3a8a]";
      case "Classic Charcoal": return "border-slate-800";
      case "Emerald Luxury": return "border-emerald-800";
      default: return "border-amber-600";
    }
  };

  const getThemeBg = () => {
    switch (settings.themePreset) {
      case "Premium Gold": return "bg-[#bf953f]";
      case "Royal Blue": return "bg-[#1e3a8a]";
      case "Classic Charcoal": return "bg-[#1e293b]";
      case "Emerald Luxury": return "bg-[#064e3b]";
      default: return "bg-amber-600";
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          id="chat-bubble-toggle"
          className={`flex items-center justify-center w-14 h-14 rounded-full shadow-2xl text-white bg-gradient-to-r ${getThemeColor()} transition-all duration-300 transform hover:scale-110 active:scale-95`}
        >
          <MessageSquare className="w-6 h-6 animate-pulse" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="w-[360px] sm:w-[400px] h-[550px] bg-white rounded-2xl shadow-3xl flex flex-col border border-gray-100 overflow-hidden animate-fade-in">
          {/* Header */}
          <div className={`p-4 bg-gradient-to-r ${getThemeColor()} text-white flex justify-between items-center shadow-md`}>
            <div className="flex items-center space-x-2">
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-amber-200" />
              </div>
              <div>
                <h4 className="font-semibold text-sm leading-tight">{settings.shopName} AI সহকারী</h4>
                <span className="text-[10px] text-emerald-300 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-ping"></span>
                  ২৪/৭ অনলাইন
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:text-gray-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User info registration if not done yet */}
          {!isUserInfoSubmitted ? (
            <div className="flex-1 p-6 flex flex-col justify-center bg-slate-50">
              <div className="text-center mb-6">
                <Sparkles className="w-12 h-12 mx-auto text-[#bf953f] mb-3" />
                <h5 className="font-semibold text-gray-800 text-lg">স্বাগতম এলিট ফ্যাশন চ্যাটে!</h5>
                <p className="text-xs text-gray-500 mt-1">
                  আপনার সাথে চমৎকার আলোচনার জন্য অনুগ্রহ করে আপনার তথ্য দিন
                </p>
              </div>
              <form onSubmit={handleStartChat} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">আপনার নাম *</label>
                  <input
                    type="text"
                    required
                    placeholder="উদা: রবিউল হোসেন"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">মোবাইল নম্বর (ঐচ্ছিক)</label>
                  <input
                    type="tel"
                    placeholder="উদা: ০১৭১২৩৪৫৬৭৮"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className={`w-full py-2 px-4 rounded-lg text-white font-medium text-sm bg-gradient-to-r ${getThemeColor()} shadow-md transition-all duration-200 mt-2`}
                >
                  চ্যাট শুরু করুন
                </button>
              </form>
            </div>
          ) : (
            <>
              {/* Chat Messages */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 shadow-sm text-sm ${
                        m.sender === "user"
                          ? "bg-[#bf953f] text-white rounded-br-none"
                          : "bg-white text-gray-800 rounded-bl-none border border-gray-100"
                      }`}
                    >
                      <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>
                      <span
                        className={`text-[9px] block text-right mt-1 ${
                          m.sender === "user" ? "text-amber-100" : "text-gray-400"
                        }`}
                      >
                        {m.time}
                      </span>
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-white text-gray-800 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm border border-gray-100 flex items-center gap-2">
                      <Loader className="w-4 h-4 text-amber-600 animate-spin" />
                      <span className="text-xs text-gray-400">এলিট এআই ভাবছে...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Suggestion Prompts */}
              <div className="px-3 py-2 bg-white border-t border-gray-100 flex gap-1.5 overflow-x-auto whitespace-nowrap">
                {quickQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(q)}
                    className="bg-slate-50 hover:bg-slate-100 text-gray-600 text-[11px] px-2.5 py-1.5 rounded-full border border-gray-100 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Input Area */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend(inputText);
                }}
                className="p-3 bg-white border-t border-gray-100 flex items-center gap-2"
              >
                <input
                  type="text"
                  placeholder="আপনার প্রশ্ন বাংলায় লিখুন..."
                  className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-amber-500"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || loading}
                  className={`p-2.5 rounded-lg text-white ${
                    inputText.trim() ? `${getThemeBg()} hover:scale-105` : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  } transition-all duration-200`}
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
}
