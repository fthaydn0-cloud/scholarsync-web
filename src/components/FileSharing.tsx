"use client";

import { useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { FileUp, File, FileText } from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

export default function FileSharing() {
  const files = useAppStore((state) => state.files);
  const uploadFile = useAppStore((state) => state.uploadFile);
  const users = useAppStore((state) => state.users);
  const [isUploading, setIsUploading] = useState(false);

  const handleSimulateUpload = () => {
    setIsUploading(true);
    // Simulate network delay
    setTimeout(() => {
      const fileNames = ["Makale_Taslak_v2.pdf", "Veri_Analizi_Rapor.docx", "Gozden_Gecirme_Notlari.pdf"];
      const randomName = fileNames[Math.floor(Math.random() * fileNames.length)];
      uploadFile(randomName, (Math.random() * 5 + 1).toFixed(1) + " MB");
      setIsUploading(false);
    }, 1500);
  };

  return (
    <div className="bg-card border border-border p-6 rounded-2xl shadow-lg flex flex-col h-[400px]">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-card-foreground flex items-center gap-2">
          Ortak Dosya Alanı
        </h2>
        <button
          onClick={handleSimulateUpload}
          disabled={isUploading}
          className="flex items-center text-sm px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
          ) : (
            <FileUp size={16} className="mr-2" />
          )}
          {isUploading ? "Yükleniyor..." : "Dosya Yükle"}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
        {files.length === 0 ? (
          <div className="h-full flex items-center justify-center text-secondary-foreground/50 text-sm">
            Henüz dosya yüklenmedi.
          </div>
        ) : (
          files.map((file) => {
            const uploader = users.find(u => u.id === file.uploaderId);
            const isPdf = file.name.endsWith(".pdf");
            return (
              <div
                key={file.id}
                className="flex items-center p-3 bg-background border border-border/40 rounded-xl hover:bg-secondary/10 transition-colors"
              >
                <div className={`p-2 rounded-lg ${isPdf ? "bg-red-500/10 text-red-400" : "bg-blue-500/10 text-blue-400"} mr-4`}>
                  {isPdf ? <FileText size={24} /> : <File size={24} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
                  <div className="flex items-center text-[10px] text-secondary-foreground/60 mt-1">
                    <span>{file.size}</span>
                    <span className="mx-2">•</span>
                    <span>{uploader?.name}</span>
                    <span className="mx-2">•</span>
                    <span>{format(new Date(file.uploadedAt), "d MMM HH:mm", { locale: tr })}</span>
                  </div>
                </div>
                <button className="text-xs px-3 py-1 bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-lg transition-colors ml-2">
                  İndir
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
