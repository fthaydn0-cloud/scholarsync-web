"use client";

import { useState, useEffect, useRef } from "react";
import { useAppStore } from "@/store/useAppStore";
import { Bell, Zap, MessageCircleHeart, Send } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const PRESET_NUDGES = [
  { icon: "☕", text: "Kahve molası hak edildi!" },
  { icon: "🚀", text: "Harika gidiyorsun!" },
  { icon: "🆘", text: "Tıkandım, bir ara bakabilir misin?" },
];

export default function NudgeSystem() {
  const currentUser = useAppStore((state) => state.currentUser);
  const sendNudge = useAppStore((state) => state.sendNudge);
  const nudges = useAppStore((state) => state.nudges);
  const markNudgeAsRead = useAppStore((state) => state.markNudgeAsRead);
  const users = useAppStore((state) => state.users);

  const [customMsg, setCustomMsg] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const unreadCount = nudges.filter(n => n.receiverId === currentUser?.id && !n.isRead).length;

  // Focus to latest message
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
    // Her mesaj alanına bakıldığında (veya mesaj geldiğinde) okunmamışları okundu olarak işaretleyelim, 
    // ama bunu güvenli şekilde sadece unreadCount > 0 ise yapalım.
    if (currentUser && unreadCount > 0) {
      nudges.forEach(n => {
        if (n.receiverId === currentUser.id && !n.isRead) {
          markNudgeAsRead(n.id);
        }
      });
    }
  }, [nudges, currentUser, markNudgeAsRead, unreadCount]);

  const handleSendCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customMsg.trim()) return;
    sendNudge(customMsg);
    setCustomMsg("");
  };

  const handleSendPreset = (msg: string) => {
    sendNudge(msg);
  };

  // Filter messages involving the current user
  const chatHistory = nudges
    .filter(n => n.senderId === currentUser?.id || n.receiverId === currentUser?.id)
    .sort((a, b) => a.sentAt - b.sentAt);

  return (
    <div className="bg-card border border-border p-6 rounded-2xl shadow-lg flex flex-col h-[500px]">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-card-foreground flex items-center gap-2">
          Mesajlar & Dürtmeler
        </h2>
        <div className="relative p-2 bg-primary/20 text-primary rounded-full">
          <MessageCircleHeart size={20} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full animate-pulse">
              {unreadCount}
            </span>
          )}
        </div>
      </div>

      {/* Chat History */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto mb-4 space-y-3 pr-2 custom-scrollbar border-y border-border/50 py-4">
        {chatHistory.length === 0 ? (
          <div className="h-full flex items-center justify-center text-secondary-foreground/50 text-sm text-center">
            Henüz dürtme gönderilmedi. <br/> Birini dürterek motive edin!
          </div>
        ) : (
          chatHistory.map((nudge) => {
            const isMe = nudge.senderId === currentUser?.id;
            const user = users.find(u => u.id === nudge.senderId);
            return (
              <div key={nudge.id} className={cn("flex w-full", isMe ? "justify-end" : "justify-start")}>
                <div className={cn(
                  "max-w-[75%] rounded-2xl px-4 py-2 text-sm",
                  isMe ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-secondary text-secondary-foreground rounded-bl-sm"
                )}>
                  {!isMe && <p className="text-[10px] font-bold opacity-70 mb-1">{user?.name}</p>}
                  <p>{nudge.message}</p>
                  <p className={cn("text-[10px] mt-1 text-right", isMe ? "text-primary-foreground/70" : "text-secondary-foreground/50")}>
                    {format(new Date(nudge.sentAt), "HH:mm")}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="flex flex-col space-y-3">
        <div className="flex flex-wrap gap-2">
          {PRESET_NUDGES.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendPreset(preset.text)}
              className="flex items-center text-xs px-2 py-1.5 bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-lg transition-colors cursor-pointer"
            >
              <span className="text-primary mr-1">{preset.icon}</span>
              {preset.text}
            </button>
          ))}
        </div>

        <form onSubmit={handleSendCustom} className="flex gap-2 relative">
          <input
            type="text"
            maxLength={60}
            placeholder="Özel mesaj yaz..."
            value={customMsg}
            onChange={(e) => setCustomMsg(e.target.value)}
            className="flex-1 bg-background border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow text-foreground"
          />
          <button
            type="submit"
            disabled={!customMsg.trim()}
            className="bg-primary hover:bg-primary/90 disabled:opacity-50 text-white px-4 rounded-xl transition-all flex justify-center items-center cursor-pointer"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}

