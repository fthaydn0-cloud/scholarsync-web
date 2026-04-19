"use client";

import { useMemo } from "react";
import { Quote } from "lucide-react";

const QUOTES = [
  { text: "Güzel gören güzel düşünür, güzel düşünen hayatından lezzet alır.", author: "Bediüzzaman Said Nursî", source: "Risale-i Nur" },
  { text: "Bâki kalan bu kubbede bir hoş sadâ imiş.", author: "Bâkî", source: "Divan Edebiyatı" },
  { text: "Cihan bağında ey âşık, visal istersen eğer; \n Düşme haktan yana, doğruluktan ayrılma yeter.", author: "Fuzûlî", source: "Divan Edebiyatı" },
  { text: "Her dert, içinde bir derman saklar.", author: "Mevlana", source: "Mesnevi" },
  { text: "Kader gayrete aşıktır.", author: "Yunus Emre", source: "Halk Edebiyatı" },
];

export default function DailyQuote() {
  // Use today's date to pick a consistent quote for the entire day.
  const dailyQuote = useMemo(() => {
    const today = new Date();
    // A simple hash to make it change daily
    const index = (today.getFullYear() + today.getMonth() + today.getDate()) % QUOTES.length;
    return QUOTES[index];
  }, []);

  return (
    <div className="bg-card/50 border border-primary/20 p-6 rounded-2xl shadow-sm relative overflow-hidden animate-slide-in">
      <Quote className="absolute -top-4 -left-4 text-primary/10 w-24 h-24 rotate-180" />
      <div className="relative z-10 flex flex-col items-center text-center space-y-4">
        <p className="text-lg md:text-xl font-serif italic text-foreground/90 whitespace-pre-line leading-relaxed">
          &quot;{dailyQuote.text}&quot;
        </p>
        <div className="flex flex-col items-center">
          <span className="text-sm font-semibold text-primary">{dailyQuote.author}</span>
          <span className="text-[10px] text-secondary-foreground/50 border border-primary/20 rounded-full px-2 py-0.5 mt-1">
            {dailyQuote.source}
          </span>
        </div>
      </div>
    </div>
  );
}
