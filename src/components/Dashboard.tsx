"use client";

import { useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { LogOut, LayoutDashboard, CalendarDays, Lock, PieChart as PieChartIcon, Camera } from "lucide-react";
import { cn } from "@/lib/utils";
import { doc, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/firebase-config";
import ProgressBar from "./ProgressBar";
import KanbanBoard from "./KanbanBoard";
import FileSharing from "./FileSharing";
import NudgeSystem from "./NudgeSystem";
import DailyQuote from "./DailyQuote";
import SharedCalendar from "./SharedCalendar";
import PrivateAgenda from "./PrivateAgenda";
import PomodoroWidget from "./PomodoroWidget";
import Analytics from "./Analytics";
import TaskDetailsModal from "./TaskDetailsModal";
import MatchUserModal from "./MatchUserModal";
import { User } from "@/store/useAppStore";

type Tab = "pano" | "takvim" | "ajanda" | "analiz";

export default function Dashboard() {
  const currentUser = useAppStore((state) => state.currentUser);
  const users = useAppStore((state) => state.users);
  const logout = useAppStore((state) => state.logout);

  const [activeTab, setActiveTab] = useState<Tab>("pano");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isMatchModalOpen, setIsMatchModalOpen] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;

    try {
      setIsUploadingAvatar(true);
      const storageRef = ref(storage, `avatars/${currentUser.id}_${Date.now()}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      await updateDoc(doc(db, "users", currentUser.id), { avatarUrl: url });
    } catch (err) {
      console.error("Avatar upload error:", err);
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return "?";
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const renderAvatar = (user: User | undefined | null) => {
    if (!user) return <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center text-xl font-bold text-secondary-foreground">?</div>;
    if (user.avatarUrl) {
       return <img src={user.avatarUrl} alt={user.name} className="w-16 h-16 rounded-full border-2 border-primary/50 object-cover" />;
    }
    return (
      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-xl font-bold text-primary border-2 border-primary/30">
        {getInitials(user.name)}
      </div>
    );
  };

  if (!currentUser) return null;

  const partnerInfo = users.find((u) => u.id === currentUser.partnerId);
  const partnerInDeepWork = partnerInfo?.deepWork?.active && partnerInfo.deepWork.endTime > Date.now();

  return (
    <div className="min-h-screen p-6 max-w-7xl mx-auto space-y-6 animate-slide-in pb-20">
      {/* Header */}
      <header className="flex flex-col xl:flex-row items-center justify-between bg-card p-6 rounded-2xl border border-border shadow-lg gap-4">
        <div className="flex items-center space-x-4 w-full xl:w-auto">
          <div className="relative group cursor-pointer inline-block">
            <label className={cn("relative block rounded-full overflow-hidden shadow-sm transition-all hover:ring-4 hover:ring-primary/20", isUploadingAvatar && "opacity-50 animate-pulse")}>
              {renderAvatar(currentUser)}
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} disabled={isUploadingAvatar} />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                 <Camera size={20} className="text-white" />
              </div>
            </label>
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-card-foreground">Hoş Geldiniz, {currentUser.name}</h1>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              {!currentUser.partnerId ? (
                <button 
                  onClick={() => setIsMatchModalOpen(true)} 
                  className="text-xs font-semibold bg-primary text-white px-3 py-1 rounded-full shadow-md hover:bg-primary/90 transition-colors animate-pulse-slow"
                >
                  Kullanıcı Eşleştir
                </button>
              ) : (
                <span className="text-sm font-medium text-secondary-foreground/70">{currentUser.name} & {partnerInfo?.name || "Bilinmeyen Partner"}</span>
              )}
              {partnerInDeepWork && (
                <span className="flex items-center text-[10px] bg-indigo-500/10 text-indigo-500 border border-indigo-500/30 px-2 py-0.5 rounded-full animate-pulse-slow font-semibold">
                  <Lock size={10} className="mr-1" />
                  {partnerInfo?.name} Odaklanma Seansında (Rahatsız Etmeyin)
                </span>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4 flex-wrap justify-end w-full xl:w-auto">
          {/* Pomodoro Widget */}
          <PomodoroWidget />

          {/* Navigation Tabs */}
          <div className="flex bg-background border border-border p-1 rounded-xl overflow-x-auto custom-scrollbar">
            <button
              onClick={() => setActiveTab("pano")}
              className={cn("flex items-center px-4 py-2 rounded-lg text-sm transition-all whitespace-nowrap", activeTab === "pano" ? "bg-primary text-white shadow-sm" : "text-secondary-foreground hover:bg-secondary/50")}
            >
              <LayoutDashboard size={16} className="mr-2" />
              Ortak Pano
            </button>
            <button
              onClick={() => setActiveTab("takvim")}
              className={cn("flex items-center px-4 py-2 rounded-lg text-sm transition-all whitespace-nowrap", activeTab === "takvim" ? "bg-primary text-white shadow-sm" : "text-secondary-foreground hover:bg-secondary/50")}
            >
              <CalendarDays size={16} className="mr-2" />
              Sistem Takvimi
            </button>
            <button
              onClick={() => setActiveTab("ajanda")}
              className={cn("flex items-center px-4 py-2 rounded-lg text-sm transition-all whitespace-nowrap", activeTab === "ajanda" ? "bg-orange-600 text-white shadow-sm" : "text-secondary-foreground hover:bg-secondary/50")}
            >
              <Lock size={16} className="mr-2" />
              Özel Ajandam
            </button>
            <button
              onClick={() => setActiveTab("analiz")}
              className={cn("flex items-center px-4 py-2 rounded-lg text-sm transition-all whitespace-nowrap", activeTab === "analiz" ? "bg-blue-600 text-white shadow-sm" : "text-secondary-foreground hover:bg-secondary/50")}
            >
              <PieChartIcon size={16} className="mr-2" />
              Performans Karnesi
            </button>
          </div>

          <button
            onClick={logout}
            className="flex items-center p-2 bg-secondary/50 hover:bg-danger hover:text-white text-secondary-foreground rounded-xl transition-colors cursor-pointer"
            title="Çıkış Yap"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {/* Daily Quote Row */}
      {activeTab !== "analiz" && <DailyQuote />}

      {/* Tab Contents */}
      {activeTab === "pano" && (
        <div className="space-y-6 animate-slide-in">
          {/* Progress Bars */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ProgressBar userId={currentUser.id} title={`${currentUser.name} İlerlemesi`} />
            <ProgressBar userId={currentUser.partnerId} title={`${partnerInfo?.name} İlerlemesi`} />
          </div>

          {/* Kanban Boards */}
          <div className="flex flex-col space-y-8">
            <KanbanBoard 
              userId={currentUser.id} 
              isOwner={true} 
              title={`${currentUser.name} Taahhütleri`}
              avatarUrl={currentUser.avatarUrl}
              onOpenDetails={(id) => setSelectedTaskId(id)} 
            />
            {currentUser.partnerId && (
              <KanbanBoard 
                userId={currentUser.partnerId} 
                isOwner={false} 
                title={`${partnerInfo?.name || 'Partner'} Taahhütleri`} 
                avatarUrl={partnerInfo?.avatarUrl}
                onOpenDetails={(id) => setSelectedTaskId(id)} 
              />
            )}
          </div>

          {/* Utilities Column */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
            <FileSharing />
            <NudgeSystem />
          </div>
        </div>
      )}

      {activeTab === "takvim" && (
        <SharedCalendar />
      )}

      {activeTab === "ajanda" && (
        <PrivateAgenda />
      )}

      {activeTab === "analiz" && (
        <Analytics />
      )}

      {/* Global Task Modal */}
      {selectedTaskId && (
        <TaskDetailsModal taskId={selectedTaskId} onClose={() => setSelectedTaskId(null)} />
      )}

      {/* Match Modal */}
      {isMatchModalOpen && (
        <MatchUserModal onClose={() => setIsMatchModalOpen(false)} />
      )}
    </div>
  );
}
