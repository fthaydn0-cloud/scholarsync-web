"use client";

import { useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { db } from "@/firebase-config";
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";
import { Search, UserPlus, X, AlertCircle, CheckCircle2 } from "lucide-react";

interface MatchUserModalProps {
  onClose: () => void;
}

export default function MatchUserModal({ onClose }: MatchUserModalProps) {
  const currentUser = useAppStore(state => state.currentUser);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSearchAndMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !currentUser) return;
    if (email === currentUser.email) {
      setError("Kendi e-postanızı giremezsiniz.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const q = query(collection(db, "users"), where("email", "==", email.trim()));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        setError("Bu e-posta adresine ait kullanıcı bulunamadı.");
      } else {
        const partnerDoc = querySnapshot.docs[0];
        const partnerId = partnerDoc.id;

        // İki tarafın da referanslarını birbirine bağlayalım
        await updateDoc(doc(db, "users", currentUser.id), { partnerId: partnerId });
        await updateDoc(doc(db, "users", partnerId), { partnerId: currentUser.id });

        setSuccess(`Harika! ${partnerDoc.data().name} ile başarıyla eşleştiniz.`);
        
        setTimeout(() => {
          onClose();
        }, 2000);
      }
    } catch (err) {
      console.error(err);
      setError("Bağlantı sırasında bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-slide-in backdrop-blur-sm">
      <div className="bg-card border border-border w-full max-w-md rounded-2xl shadow-2xl p-6 relative">
        <button onClick={onClose} className="absolute right-4 top-4 text-secondary-foreground hover:text-danger transition-colors">
          <X size={20} />
        </button>
        
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center">
            <UserPlus size={32} className="text-primary" />
          </div>
        </div>

        <h2 className="text-xl font-bold text-center text-card-foreground mb-2">Kullanıcı Eşleştir</h2>
        <p className="text-sm text-secondary-foreground/70 text-center mb-6">
          Çalışma arkadaşınızın sisteme kayıtlı olduğu E-Posta adresini girin. Panolarınız birbirine bağlanacaktır.
        </p>

        <form onSubmit={handleSearchAndMatch} className="flex flex-col gap-4">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-3 text-secondary-foreground/50" />
            <input
              type="email"
              placeholder="Partner E-Posta (Örn: dr.ahmet@gmail.com)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-background border border-border rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:border-primary transition-colors text-foreground"
              required
            />
          </div>

          {error && (
            <div className="flex items-center text-sm text-danger bg-danger/10 p-3 rounded-lg animate-shake">
              <AlertCircle size={16} className="mr-2 shrink-0" />
              {error}
            </div>
          )}

          {success && (
            <div className="flex items-center text-sm text-success bg-success/10 p-3 rounded-lg">
              <CheckCircle2 size={16} className="mr-2 shrink-0" />
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !!success}
            className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3 rounded-xl transition-all shadow-lg flex items-center justify-center disabled:opacity-50"
          >
            {loading ? "Aranıyor..." : "Bağlantı İsteği Gönder"}
          </button>
        </form>
      </div>
    </div>
  );
}
