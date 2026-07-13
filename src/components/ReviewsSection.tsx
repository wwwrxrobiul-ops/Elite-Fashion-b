import React, { useState } from "react";
import { Star, MessageSquare, Plus, Check } from "lucide-react";
import { Product, Review } from "../types";

interface ReviewsSectionProps {
  product: Product;
  onAddReview: (review: Review) => void;
}

export default function ReviewsSection({ product, onAddReview }: ReviewsSectionProps) {
  const [customerName, setCustomerName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !comment.trim()) return;

    const newReview: Review = {
      id: Math.random().toString(),
      customerName: customerName,
      rating: rating,
      comment: comment,
      date: new Date().toLocaleDateString("bn-BD"),
    };

    onAddReview(newReview);
    setSubmitted(true);
    setCustomerName("");
    setComment("");
    setRating(5);

    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 font-sans mt-8 shadow-sm">
      <h3 className="font-serif font-bold text-lg text-slate-900 border-b border-gray-100 pb-4 flex items-center gap-2">
        <MessageSquare className="w-5 h-5 text-amber-500" />
        গ্রাহক রিভিউ ও রেটিং ({product.reviews?.length || 0})
      </h3>

      {/* Ratings summary and Reviews list */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mt-6">
        {/* Rating score box */}
        <div className="md:col-span-4 bg-slate-50 rounded-xl p-5 text-center flex flex-col justify-center items-center">
          <span className="text-4xl font-extrabold text-slate-800">{product.rating.toFixed(1)}</span>
          <div className="flex items-center text-amber-400 my-2">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${
                  i < Math.round(product.rating) ? "fill-current" : "text-gray-200"
                }`}
              />
            ))}
          </div>
          <span className="text-xs text-gray-400">১০০% ভেরিফাইড ক্রেতা</span>
        </div>

        {/* Existing reviews list */}
        <div className="md:col-span-8 space-y-4 max-h-96 overflow-y-auto pr-2">
          {product.reviews && product.reviews.length > 0 ? (
            product.reviews.map((r) => (
              <div key={r.id} className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="font-semibold text-xs text-slate-800">{r.customerName}</h5>
                    <div className="flex items-center text-amber-400 my-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3 h-3 ${i < r.rating ? "fill-current" : "text-gray-200"}`}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="text-[10px] text-gray-400 font-mono">{r.date}</span>
                </div>
                <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">{r.comment}</p>
              </div>
            ))
          ) : (
            <p className="text-xs text-gray-400 italic text-center py-8">
              এই প্রোডাক্টে এখনো কোনো রিভিউ দেয়া হয়নি। প্রথম রিভিউটি আপনি দিন!
            </p>
          )}
        </div>
      </div>

      {/* Add new review form */}
      <div className="mt-8 border-t border-gray-100 pt-6">
        <h4 className="font-semibold text-sm text-slate-800 mb-4 flex items-center gap-1.5">
          <Plus className="w-4 h-4 text-[#bf953f]" />
          আপনার মূল্যবান রিভিউ যোগ করুন
        </h4>

        {submitted ? (
          <div className="p-4 bg-emerald-50 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
            <Check className="w-4 h-4" />
            ধন্যবাদ! আপনার রিভিওটি সফলভাবে যুক্ত হয়েছে।
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">আপনার নাম *</label>
                <input
                  type="text"
                  required
                  placeholder="উদা: রবিউল হাসান"
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-amber-500 bg-slate-50"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">রেটিং দিন *</label>
                <div className="flex items-center space-x-1.5 py-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="text-amber-400 hover:scale-110 transition-transform"
                    >
                      <Star className={`w-6 h-6 ${star <= rating ? "fill-current" : "text-gray-200"}`} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">মন্তব্য *</label>
              <textarea
                required
                rows={3}
                placeholder="পোশাকের ফেব্রিক, কোয়ালিটি ও ফিটিং কেমন লেগেছে লিখুন..."
                className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-amber-500 bg-slate-50"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              ></textarea>
            </div>
            <button
              type="submit"
              className="px-5 py-2 bg-slate-900 hover:bg-slate-850 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
            >
              রিভিউ সাবমিট করুন
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
