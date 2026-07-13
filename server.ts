import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Initialize Gemini API Client
// Note: We check if GEMINI_API_KEY exists. If not, we log a warning but don't crash
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Gemini API initialized successfully.");
  } catch (err) {
    console.error("Error initializing Gemini API:", err);
  }
} else {
  console.warn("GEMINI_API_KEY environment variable is missing or placeholder. AI auto-chat will use smart rule fallback.");
}

// Bangladesh delivery details & FAQs
const DEFAULT_SHOP_CONTEXT = `
দোকানের নাম: এলিট ফ্যাশন (Elite Fashion)
ঠিকানা: গুলশান, ঢাকা, বাংলাদেশ
মোবাইল: +৮৮০১৭১২৩৪৫৬৭৮
ইমেইল: support@elitefashion.com.bd
ফেসবুক: fb.com/elitefashion.bd
ইনস্টাগ্রাম: instagram.com/elitefashion.bd

ডেলিভারি চার্জ:
- ঢাকার ভেতরে: ৮০ টাকা (১-২ দিন)
- ঢাকার বাইরে: ১৫০ টাকা (৩-৫ দিন)

রিটার্ন পলিসি:
- পণ্যটি কোনো ক্ষতি বা ত্রুটিযুক্ত থাকলে ডেলিভারি পাওয়ার ৭ দিনের মধ্যে ফেরত বা এক্সচেঞ্জ করা যাবে।
- পণ্যটি অবশ্যই অব্যবহৃত এবং মূল ট্যাগসহ হতে হবে।

পেমেন্ট মেথড:
- বিকাশ (bKash), নগদ (Nagad), রকেট (Rocket), এবং ক্যাশ অন ডেলিভারি (Cash on Delivery)।
`;

// API endpoint for Gemini-powered auto reply chatbot
app.post("/api/chat", async (req, res) => {
  const { messages, shopSettings, productsList, customerName } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array is required." });
  }

  // Fallback reply if Gemini is not configured
  const fallbackReplies = [
    "আসসালামু আলাইকুম! এলিট ফ্যাশনে আপনাকে স্বাগতম। আপনার মেসেজটি আমরা পেয়েছি। আমাদের প্রতিনিধি শীঘ্রই আপনার সাথে যোগাযোগ করবেন।",
    "ধন্যবাদ এলিট ফ্যাশনের সাথে থাকার জন্য। আপনি কি আমাদের নতুন কালেকশন দেখতে চান? দয়া করে আপনার মোবাইল নম্বরটি দিয়ে আমাদের সাহায্য করুন।",
    "আপনার মেসেজটির জন্য ধন্যবাদ। ডেলিভারি সংক্রান্ত যেকোনো তথ্যের জন্য ঢাকার ভেতরে ৮০ টাকা এবং ঢাকার বাইরে ১৫০ টাকা ডেলিভারি চার্জ প্রযোজ্য।"
  ];
  const selectFallback = () => fallbackReplies[Math.floor(Math.random() * fallbackReplies.length)];

  if (!ai) {
    console.log("Using fallback auto-reply (No Gemini API key)");
    return res.json({ reply: selectFallback() });
  }

  try {
    // Construct system instructions
    const shopName = shopSettings?.shopName || "এলিট ফ্যাশন (Elite Fashion)";
    const shopMobile = shopSettings?.contactMobile || "+৮৮০১৭১২৩৪৫৬৭৮";
    const shopAddress = shopSettings?.address || "গুলশান, ঢাকা, বাংলাদেশ";
    const bkash = shopSettings?.bkashWallet || "01712345678 (Personal)";
    const nagad = shopSettings?.nagadWallet || "01712345678 (Personal)";
    const rocket = shopSettings?.rocketWallet || "01712345678 (Personal)";
    const instructions = shopSettings?.chatBotInstructions || "";

    // Generate summaries of active products for the AI
    let productsContext = "আউটলেটে এখন যেসব সুন্দর প্রোডাক্ট স্টক আছে:\n";
    if (productsList && Array.isArray(productsList) && productsList.length > 0) {
      productsList.forEach((p: any) => {
        const discPriceStr = p.discountPrice ? `(ছাড়ের মূল্য: ৳${p.discountPrice})` : "";
        productsContext += `- ${p.name} (ক্যাটাগরি: ${p.category}, সাইজ: ${p.sizes?.join(", ") || "N/A"}, কালার: ${p.colors?.join(", ") || "N/A"}, স্টক: ${p.stock > 0 ? "আছে" : "স্টক শেষ"}, মূল্য: ৳${p.price} ${discPriceStr}, SKU: ${p.sku || "N/A"})\n`;
      });
    } else {
      productsContext += "বর্তমানে আমাদের কিছু চমৎকার সুতি শাড়ি, প্রিমিয়াম পাঞ্জাবি এবং বাচ্চাদের পোশাকের স্টক রয়েছে। দয়া করে ক্যাশ অন ডেলিভারিতে অর্ডার করুন।\n";
    }

    const systemInstruction = `
আপনি হলেন '${shopName}' এর একজন অত্যন্ত ভদ্র, নম্র এবং দক্ষ AI অ্যাসিস্ট্যান্ট। আপনার কাজ হলো বাংলা ভাষায় গ্রাহকদের চমৎকার ও হেল্পফুল উত্তর দেয়া। 

দোকানের সাধারণ বিবরণ ও নির্দেশিকা:
- ঠিকানা: ${shopAddress}
- মোবাইল নম্বর: ${shopMobile}
- পেমেন্ট নম্বর: বিকাশ (${bkash}), নগদ (${nagad}), রকেট (${rocket})।
- ঢাকার ভেতরে ডেলিভারি চার্জ ৮০ টাকা (১-২ দিন), ঢাকার বাইরে ১৫০ টাকা (৩-৫ দিন)।
- এডমিনের দেওয়া কাস্টম নির্দেশিকা: ${instructions}

${productsContext}

কাস্টমারের নাম: ${customerName || "গ্রাহক"}

অনুগ্রহ করে আপনার উত্তরটি সবসময় মিষ্টি ভাষায় বাংলায় দিন। কোনো পণ্যের দাম, সাইজ, স্টক বা ডেলিভারি নিয়ে জিজ্ঞাসা করলে নিখুঁত তথ্য দিন। উত্তরটি সংক্ষিপ্ত ও সাবলীল রাখুন যাতে কাস্টমার সহজেই পড়ে বুঝতে পারেন।
`;

    // Map messages to Gemini Content structure
    const contents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.text }]
    }));

    // Call Gemini API with multiple fallback models and retries
    const models = ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"];
    let aiReply = "";
    let success = false;
    let lastError: any = null;

    for (const model of models) {
      if (success) break;
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          console.log(`[Chat Bot] Trying model ${model}, attempt ${attempt}/2...`);
          const response = await ai.models.generateContent({
            model: model,
            contents: contents,
            config: {
              systemInstruction: systemInstruction,
              temperature: 0.7,
              maxOutputTokens: 1000,
            }
          });

          if (response && response.text) {
            aiReply = response.text;
            success = true;
            console.log(`[Chat Bot] Successfully generated reply using ${model}.`);
            break;
          }
        } catch (err: any) {
          lastError = err;
          console.warn(`[Chat Bot] Model ${model} failed on attempt ${attempt}:`, err.message || err);
          if (attempt < 2) {
            await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
          }
        }
      }
    }

    if (!success) {
      console.warn("All Gemini models failed. Falling back to rule-based offline greeting.");
      aiReply = selectFallback() + " (AI সাময়িকভাবে অফলাইন রয়েছে, আমাদের টিম শীঘ্রই আপনাকে সহায়তা করবে।)";
    }

    return res.json({ reply: aiReply });
  } catch (error: any) {
    console.warn("Chat handler processing error:", error.message || error);
    return res.json({ reply: selectFallback() + " (AI সাময়িকভাবে অফলাইন রয়েছে, আমাদের টিম শীঘ্রই আপনাকে সহায়তা করবে।)" });
  }
});

// Vite setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Elite Fashion Server] Running successfully on http://0.0.0.0:${PORT}`);
  });
}

startServer();
