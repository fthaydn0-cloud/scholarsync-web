"use client";

import { useAppStore } from "@/store/useAppStore";
import { User, LogIn } from "lucide-react";

export default function Login() {
  const users = useAppStore((state) => state.users);
  const login = useAppStore((state) => state.login);

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md bg-card border border-border p-8 rounded-2xl shadow-2xl animate-slide-in">
        <div className="flex justify-center mb-6">
          <div className="p-3 bg-primary/20 rounded-full text-primary">
            <User size={40} />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-center mb-2 tracking-tight text-card-foreground">ScholarSync</h1>
        <p className="text-center text-secondary-foreground/70 mb-8 text-sm">
          Akademik taahhütlerinizi yönetmek için devam edin
        </p>

        <div className="space-y-4">
          {users.map((user) => (
            <button
              key={user.id}
              onClick={() => login(user)}
              className="w-full flex items-center justify-between p-4 rounded-xl border border-border bg-background hover:border-primary transition-all group"
            >
              <div className="flex items-center space-x-4">
                <img src={user.avatarUrl} alt={user.name} className="w-12 h-12 rounded-full border border-border" />
                <div className="text-left">
                  <p className="font-semibold text-card-foreground">{user.name}</p>
                  <p className="text-xs text-secondary-foreground/70">Giriş yapmak için tıkla</p>
                </div>
              </div>
              <LogIn className="text-secondary-foreground/50 group-hover:text-primary transition-colors" size={20} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
