import React from "react";
import { Facebook, Instagram, Youtube, MapPin, Mail, Phone, ShieldCheck, RefreshCw, Truck } from "lucide-react";
import { SystemSettings } from "../types";

interface FooterProps {
  settings: SystemSettings;
  onNavigate: (page: string) => void;
}

export default function Footer({ settings, onNavigate }: FooterProps) {
  return (
    <footer className="bg-slate-900 text-gray-300 font-sans border-t border-slate-800">
      {/* Brand Benefit Highlights */}
      <div className="border-b border-slate-800 py-8 bg-slate-950">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
          <div className="flex items-center gap-4 justify-center md:justify-start">
            <div className="w-12 h-12 rounded-full bg-[#bf953f]/10 flex items-center justify-center text-[#bf953f]">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h5 className="font-semibold text-white text-sm">সমগ্র বাংলাদেশে ডেলিভারি</h5>
              <p className="text-xs text-gray-400 mt-0.5">ঢাকার ভেতরে ১-২ দিন, ঢাকার বাইরে ৩-৫ দিন</p>
            </div>
          </div>
          <div className="flex items-center gap-4 justify-center md:justify-start">
            <div className="w-12 h-12 rounded-full bg-[#bf953f]/10 flex items-center justify-center text-[#bf953f]">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div>
              <h5 className="font-semibold text-white text-sm">৭ দিনের রিটার্ন গ্যারান্টি</h5>
              <p className="text-xs text-gray-400 mt-0.5">সহজ রিটার্ন এবং এক্সচেঞ্জ সুবিধা</p>
            </div>
          </div>
          <div className="flex items-center gap-4 justify-center md:justify-start">
            <div className="w-12 h-12 rounded-full bg-[#bf953f]/10 flex items-center justify-center text-[#bf953f]">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h5 className="font-semibold text-white text-sm">১০০% নিরাপদ শপিং</h5>
              <p className="text-xs text-gray-400 mt-0.5">বিকাশ, নগদ বা রকেটে নিরাপদ লেনদেন</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* About Brand */}
        <div className="space-y-4">
          <h4 className="font-serif font-bold text-lg text-white tracking-wide">
            {settings.shopName}
          </h4>
          <p className="text-xs text-gray-400 leading-relaxed">
            বাংলাদেশের ঐতিহ্য ও আধুনিক ফ্যাশনের অপূর্ব সংমিশ্রণে প্রিমিয়াম লাক্সারি বুটিক ও পোশাকের নির্ভরযোগ্য নাম।
          </p>
          <div className="flex items-center space-x-3 pt-2">
            {settings.facebookUrl && (
              <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-full bg-slate-800 hover:bg-amber-500 hover:text-slate-900 transition-all">
                <Facebook className="w-4 h-4" />
              </a>
            )}
            {settings.instagramUrl && (
              <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-full bg-slate-800 hover:bg-amber-500 hover:text-slate-900 transition-all">
                <Instagram className="w-4 h-4" />
              </a>
            )}
            {settings.youtubeUrl && (
              <a href={settings.youtubeUrl} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-full bg-slate-800 hover:bg-amber-500 hover:text-slate-900 transition-all">
                <Youtube className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        {/* Categories Link */}
        <div className="space-y-4">
          <h4 className="font-semibold text-white text-sm tracking-wider uppercase">পণ্য ক্যাটাগরি</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <button onClick={() => onNavigate("Shop")} className="hover:text-amber-400 transition-colors">
                সকল পাঞ্জাবি ও শেরওয়ানি
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate("Shop")} className="hover:text-amber-400 transition-colors">
                ঐতিহ্যবাহী জামদানি ও সুতি শাড়ি
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate("Shop")} className="hover:text-amber-400 transition-colors">
                বাচ্চাদের উৎসবের পোশাক
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate("Offer")} className="hover:text-amber-400 transition-colors">
                ধামাকা অফার জোন
              </button>
            </li>
          </ul>
        </div>

        {/* Customer Care Links */}
        <div className="space-y-4">
          <h4 className="font-semibold text-white text-sm tracking-wider uppercase">গ্রাহক সেবা ও নীতি</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <button onClick={() => onNavigate("ReturnPolicy")} className="hover:text-amber-400 transition-colors">
                রিটার্ন পলিসি
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate("RefundPolicy")} className="hover:text-amber-400 transition-colors">
                রিফান্ড পলিসি
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate("PrivacyPolicy")} className="hover:text-amber-400 transition-colors">
                প্রাইভেসি পলিসি
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate("TermsConditions")} className="hover:text-amber-400 transition-colors">
                টার্মস এন্ড কন্ডিশনস
              </button>
            </li>
          </ul>
        </div>

        {/* Store Location */}
        <div className="space-y-4">
          <h4 className="font-semibold text-white text-sm tracking-wider uppercase">যোগাযোগ করুন</h4>
          <ul className="space-y-2 text-xs text-gray-400">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-amber-500 shrink-0" />
              <span>{settings.address}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-amber-500 shrink-0" />
              <span>{settings.contactMobile}</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-amber-500 shrink-0" />
              <span>{settings.contactEmail}</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Google Maps View (if URL available) */}
      {settings.googleMapUrl && (
        <div className="max-w-7xl mx-auto px-6 pb-8">
          <div className="w-full h-40 rounded-xl overflow-hidden shadow-inner opacity-80 hover:opacity-100 transition-opacity">
            <iframe
              src={settings.googleMapUrl}
              className="w-full h-full border-0"
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="এলিট ফ্যাশন গুগল ম্যাপ"
            ></iframe>
          </div>
        </div>
      )}

      {/* Payments Logos Section & Copyright */}
      <div className="bg-slate-950 py-6 border-t border-slate-800/60 text-center text-xs">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-500">
            &copy; {new Date().getFullYear()} {settings.shopName}. All Rights Reserved. Designed for elite fashion lovers in Bangladesh.
          </p>

          {/* Core Bangladesh mobile financial logos styling */}
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-gray-500 font-medium">নিরাপদ পেমেন্ট মেথড:</span>
            {/* bKash badge */}
            <div className="px-2 py-1 bg-pink-600 rounded text-white font-bold text-[10px] tracking-wide">
              bKash
            </div>
            {/* Nagad badge */}
            <div className="px-2 py-1 bg-orange-600 rounded text-white font-bold text-[10px] tracking-wide">
              Nagad
            </div>
            {/* Rocket badge */}
            <div className="px-2 py-1 bg-purple-700 rounded text-white font-bold text-[10px] tracking-wide">
              Rocket
            </div>
            {/* Cash on Delivery badge */}
            <div className="px-2 py-1 bg-emerald-700 rounded text-white font-bold text-[10px] tracking-wide">
              COD
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
