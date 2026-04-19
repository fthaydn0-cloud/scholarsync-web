"use client";

import { useState } from "react";
import { format, isSameDay } from "date-fns";
import { tr } from "date-fns/locale";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { useAppStore } from "@/store/useAppStore";
import { Calendar, Plus, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SharedCalendar() {
  const [selectedDay, setSelectedDay] = useState<Date | undefined>(new Date());
  const [newEventTitle, setNewEventTitle] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);

  const events = useAppStore((state) => state.events);
  const tasks = useAppStore((state) => state.tasks);
  const addEvent = useAppStore((state) => state.addEvent);
  const currentUser = useAppStore((state) => state.currentUser);
  const users = useAppStore((state) => state.users);

  if (!currentUser) return null;

  // Modifiers to dot the calendar
  const eventDays = events
    .filter(e => !e.isPrivate || e.ownerId === currentUser.id)
    .map(e => new Date(e.date));
  
  // We won't map all tasks immediately to calendar dots unless there's a specific deadline logic,
  // but let's assume if deadline logic exists, we could map them. For now, just user events.

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim() || !selectedDay) return;
    addEvent(newEventTitle, selectedDay.getTime(), isPrivate);
    setNewEventTitle("");
    setIsPrivate(false);
  };

  const selectedDateEvents = events.filter(e => selectedDay && isSameDay(new Date(e.date), selectedDay))
    .filter(e => !e.isPrivate || e.ownerId === currentUser.id);

  return (
    <div className="bg-card border border-border p-6 rounded-2xl shadow-lg animate-slide-in">
      <div className="flex items-center gap-2 mb-6 border-b border-border/50 pb-4">
        <div className="p-2 bg-primary/20 text-primary rounded-full">
          <Calendar size={20} />
        </div>
        <h2 className="text-xl font-bold text-card-foreground">Sistem Takvimi</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="flex justify-center border-r border-border/50 pr-4">
          <style>{`
            .rdp {
              --rdp-cell-size: 40px;
              --rdp-accent-color: var(--primary);
              --rdp-background-color: var(--primary);
              --rdp-outline: 2px solid var(--primary);
              margin: 0;
            }
            .rdp-day_selected, .rdp-day_selected:focus-visible, .rdp-day_selected:hover {
              background-color: var(--primary);
              color: white;
            }
          `}</style>
          <DayPicker
            mode="single"
            selected={selectedDay}
            onSelect={setSelectedDay}
            modifiers={{ event: eventDays }}
            modifiersClassNames={{ event: "font-bold text-primary underline decoration-2 underline-offset-4" }}
          />
        </div>

        <div className="flex flex-col space-y-6">
          <div>
            <h3 className="font-semibold mb-3 text-foreground">
              {selectedDay ? format(selectedDay, "d MMMM yyyy", { locale: tr }) : "Tarih Seçilmedi"}
            </h3>
            <div className="space-y-3">
              {selectedDateEvents.length === 0 ? (
                <p className="text-sm text-secondary-foreground/60 italic">Bu tarihte planlı etkinlik veya teslim yok.</p>
              ) : (
                selectedDateEvents.map(evt => {
                  const owner = users.find(u => u.id === evt.ownerId);
                  const isMe = owner?.id === currentUser.id;
                  return (
                    <div key={evt.id} className="flex flex-col p-3 bg-background border border-border/50 rounded-lg border-l-4 border-l-primary">
                      <div className="flex justify-between items-start">
                        <span className="font-medium text-sm flex items-center gap-2">
                          {evt.isPrivate && <Lock size={12} className="text-orange-500" />}
                          {evt.title}
                        </span>
                        <span className="text-[10px] bg-secondary/50 px-2 py-0.5 rounded-full text-secondary-foreground">
                          {isMe ? "Ben" : owner?.name}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <form onSubmit={handleAddEvent} className="mt-auto bg-background/50 p-4 rounded-xl border border-border/50">
            <p className="text-xs font-semibold mb-3 text-secondary-foreground">Yeni Etkinlik Ekle</p>
            <input
              type="text"
              placeholder="Etkinlik başlığı..."
              value={newEventTitle}
              onChange={(e) => setNewEventTitle(e.target.value)}
              className="w-full bg-transparent border border-border rounded-lg px-3 py-2 text-sm mb-3 focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
            />
            <div className="flex justify-between items-center">
              <label className="flex items-center text-xs text-secondary-foreground cursor-pointer group">
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(e) => setIsPrivate(e.target.checked)}
                  className="mr-2 accent-primary"
                />
                <span className="group-hover:text-foreground transition-colors">Sadece Bana Özel (Ajanda)</span>
              </label>
              <button
                type="submit"
                disabled={!selectedDay || !newEventTitle.trim()}
                className="flex items-center bg-primary text-white text-xs px-4 py-2 rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-colors"
              >
                <Plus size={14} className="mr-1" />
                Ekle
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
