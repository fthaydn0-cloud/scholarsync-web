"use client";

import { useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { auth, db } from "@/firebase-config";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { Lock, Unlock, Mail, KeyRound, User as UserIcon, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function LoginScreen() {
  const login = useAppStore((state) => state.login);
  const [isLoginView, setIsLoginView] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    if (!isLoginView && !name) return;

    setLoading(true);
    setErrorMsg("");

    try {
      if (isLoginView) {
        // LOGIN
        const userCred = await signInWithEmailAndPassword(auth, email, password);
        handleSuccess(userCred.user.uid);
      } else {
        // REGISTER
        const userCred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCred.user, { displayName: name });
        // Create Firestore profile
        await setDoc(doc(db, "users", userCred.user.uid), {
          id: userCred.user.uid,
          name: name,
          email: email,
          partnerId: null,
          avatarUrl: null
        });
        handleSuccess(userCred.user.uid);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg("İşlem başarısız, bilgileri kontrol edin.");
    } finally {
      setLoading(false);
    }
  };

  const handleSuccess = async (uid: string) => {
    setIsSuccess(true);
    try {
      const { getDoc } = await import("firebase/firestore");
      const userDoc = await getDoc(doc(db, "users", uid));
      if (userDoc.exists()) {
        setTimeout(() => {
          login(userDoc.data() as any);
        }, 1200);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2670&auto=format&fit=crop')] bg-cover bg-center flex items-center justify-center relative overflow-hidden p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-md" />

      <div className={cn(
        "relative w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-3xl shadow-2xl transition-all duration-700",
        isSuccess ? "scale-105 opacity-0 pointer-events-none" : "scale-100 opacity-100"
      )}>
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 bg-primary/20 flex items-center justify-center rounded-2xl mb-6 shadow-inner border border-white/10">
            {isSuccess ? <Unlock size={32} className="text-white" /> : <Lock size={32} className="text-white" />}
          </div>
          
          <h1 className="text-3xl font-extrabold text-white mb-2 text-center tracking-tight">ScholarSync</h1>
          <p className="text-white/60 text-sm mb-8 text-center font-medium">Birlikte çalışmanın en verimli yolu.</p>

          <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
            {!isLoginView && (
              <div className="relative group">
                <UserIcon size={18} className="absolute left-4 top-[14px] text-white/50 group-focus-within:text-primary transition-colors" />
                <input
                  type="text"
                  placeholder="Adınız Soyadınız"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white/5 border border-white/20 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white/10 transition-all placeholder:text-white/30"
                  required={!isLoginView}
                />
              </div>
            )}
            <div className="relative group">
              <Mail size={18} className="absolute left-4 top-[14px] text-white/50 group-focus-within:text-primary transition-colors" />
              <input
                type="email"
                placeholder="E-Posta Adresiniz"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/20 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white/10 transition-all placeholder:text-white/30"
                required
              />
            </div>
            <div className="relative group">
              <KeyRound size={18} className="absolute left-4 top-[14px] text-white/50 group-focus-within:text-primary transition-colors" />
              <input
                type="password"
                placeholder="Şifreniz"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/20 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white/10 transition-all placeholder:text-white/30"
                required
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-danger font-medium text-center bg-danger/10 py-1 rounded-md">{errorMsg}</p>
            )}

            <button
              type="submit"
              disabled={loading || isSuccess}
              className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-primary/30 flex items-center justify-center cursor-pointer mt-2 disabled:opacity-50"
            >
              {loading ? "Bekleniyor..." : isSuccess ? "Başarılı!" : (isLoginView ? "Giriş Yap" : "Kayıt Ol")}
              {!loading && !isSuccess && <ArrowRight size={18} className="ml-2" />}
            </button>
          </form>

          <button
            type="button"
            onClick={() => { setIsLoginView(!isLoginView); setErrorMsg(""); }}
            className="text-sm font-semibold text-white/80 hover:text-white mt-6 transition-colors underline underline-offset-4 cursor-pointer"
          >
            {isLoginView ? "Hesabınız yok mu? Yeni Kayıt Oluşturun." : "Zaten hesabınız var mı? Giriş Yapın."}
          </button>
        </div>
      </div>
    </div>
  );
}
