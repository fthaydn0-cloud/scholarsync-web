"use client";

import { useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { Lock, Plus, Calendar as CalendarIcon, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

export default function PrivateAgenda() {
  const currentUser = useAppStore((state) => state.currentUser);
  const events = useAppStore((state) => state.events);
  const addEvent = useAppStore((state) => state.addEvent);

  const [newNote, setNewNote] = useState("");

  if (!currentUser) return null;

  const myPrivateEvents = events.filter(e => e.ownerId === currentUser.id && e.isPrivate).sort((a, b) => b.date - a.date);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    // We save notes as events for the current day
    addEvent(newNote, Date.now(), true);
    setNewNote("");
  };

  return (
    <div className="bg-card border border-border p-6 rounded-2xl shadow-lg flex flex-col h-full animate-slide-in">
      <div className="flex items-center gap-2 mb-6 border-b border-border/50 pb-4">
        <div className="p-2 bg-orange-500/20 text-orange-500 rounded-full">
          <Lock size={20} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-card-foreground">Özel Ajandam</h2>
          <p className="text-xs text-secondary-foreground/60">Bu alanı sizden başka kimse göremez. Yalnızca size özeldir.</p>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-8">
        {/* Not Ekleme */}
        <div className="lg:w-1/3 flex flex-col">
          <form onSubmit={handleAddNote} className="flex flex-col bg-background/50 p-4 rounded-xl border border-border/50 h-full">
            <h3 className="text-sm font-semibold mb-4 text-foreground">Yeni Ajanda Notu</h3>
            <textarea
              placeholder="Özel planlarınızı, gizli kalmasını istediğiniz notları buraya yazabilirsiniz..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              className="flex-1 bg-background border border-border rounded-xl p-3 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500/50 resize-none mb-4 custom-scrollbar"
            />
            <button
              type="submit"
              disabled={!newNote.trim()}
              className="flex justify-center items-center bg-orange-600 text-white py-2 rounded-xl hover:bg-orange-700 transition-colors disabled:opacity-50"
            >
              <Plus size={16} className="mr-2" />
              Not Ekle
            </button>
          </form>
        </div>

        {/* Not Listesi */}
        <div className="lg:w-2/3 flex flex-col">
          <h3 className="text-sm font-semibold mb-4 text-foreground">Özel Notlarım & Takvim Kayıtlarım</h3>
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
            {myPrivateEvents.length === 0 ? (
               <div className="h-40 flex items-center justify-center text-secondary-foreground/50 text-sm border border-dashed border-border/50 rounded-xl">
                 Henüz özel ajanda kaydınız yok.
               </div>
            ) : (
              myPrivateEvents.map(evt => (
                <div key={evt.id} className="p-4 bg-background border border-border/50 border-l-4 border-l-orange-500 rounded-xl flex justify-between items-start group hover:border-orange-500/30 transition-colors">
                  <div className="flex flex-col">
                    <p className="text-sm text-foreground mb-1">{evt.title}</p>
                    <span className="text-[10px] flex items-center text-secondary-foreground/60">
                      <CalendarIcon size={10} className="mr-1"/>
                      {format(new Date(evt.date), "d MMMM yyyy - HH:mm", { locale: tr })}
                    </span>
                  </div>
                  <button className="text-secondary-foreground/40 hover:text-danger opacity-0 group-hover:opacity-100 transition-all">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
