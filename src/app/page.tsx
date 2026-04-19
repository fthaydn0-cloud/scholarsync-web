"use client";

import { useAppStore } from "@/store/useAppStore";
import LoginScreen from "@/components/LoginScreen";
import Dashboard from "@/components/Dashboard";
import FirebaseProvider from "@/components/FirebaseProvider";

export default function Home() {
  const currentUser = useAppStore((state) => state.currentUser);

  return (
    <main className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      {!currentUser ? (
        <LoginScreen />
      ) : (
        <FirebaseProvider>
          <Dashboard />
        </FirebaseProvider>
      )}
    </main>
  );
}
