"use client";

import { useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";
import { X, FileText, Link as LinkIcon, Plus, Trash2, ExternalLink, ListChecks, CheckCircle2, Circle } from "lucide-react";

interface TaskDetailsModalProps {
  taskId: string;
  onClose: () => void;
}

export default function TaskDetailsModal({ taskId, onClose }: TaskDetailsModalProps) {
  const task = useAppStore(state => state.tasks.find(t => t.id === taskId));
  const updateTaskNotes = useAppStore(state => state.updateTaskNotes);
  const addTaskResource = useAppStore(state => state.addTaskResource);
  const removeTaskResource = useAppStore(state => state.removeTaskResource);
  const addSubTask = useAppStore(state => state.addSubTask);
  const toggleSubTask = useAppStore(state => state.toggleSubTask);
  const deleteSubTask = useAppStore(state => state.deleteSubTask);

  const [notes, setNotes] = useState(task?.notes || "");
  const [newResourceTitle, setNewResourceTitle] = useState("");
  const [newResourceUrl, setNewResourceUrl] = useState("");
  const [newSubTaskTitle, setNewSubTaskTitle] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  if (!task) return null;

  const handleSaveNotes = () => {
    setIsSaving(true);
    updateTaskNotes(taskId, notes);
    setTimeout(() => setIsSaving(false), 500); // give some visual feedback
  };

  const handleAddResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResourceTitle.trim() || !newResourceUrl.trim()) return;
    // ensure URL format
    const url = newResourceUrl.startsWith('http') ? newResourceUrl : `https://${newResourceUrl}`;
    addTaskResource(taskId, newResourceTitle, url);
    setNewResourceTitle("");
    setNewResourceUrl("");
  };

  const handleAddSubTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubTaskTitle.trim()) return;
    addSubTask(taskId, newSubTaskTitle);
    setNewSubTaskTitle("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-slide-in">
      <div className="bg-card border border-border w-full max-w-3xl rounded-2xl shadow-2xl flex flex-col h-[80vh] md:h-[600px] overflow-hidden">
        
        {/* Header */}
        <div className="flex justify-between items-center bg-secondary/30 px-6 py-4 border-b border-border">
          <div>
            <h2 className="text-xl font-bold text-card-foreground">{task.title}</h2>
            <p className="text-xs text-secondary-foreground/70">Planlanan Çalışma Detayları ve Kaynaklar</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-danger/20 hover:text-danger rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          {/* Notes & Checklist Section */}
          <div className="flex-1 flex flex-col p-6 border-b md:border-b-0 md:border-r border-border/50 overflow-y-auto custom-scrollbar">
            
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-3 flex items-center text-foreground">
                <ListChecks size={16} className="mr-2 text-primary" />
                Alt Görevler (Checklist)
              </h3>
              
              <form onSubmit={handleAddSubTask} className="flex gap-2 mb-3">
                <input
                  type="text"
                  placeholder="Yeni alt görev ekle..."
                  value={newSubTaskTitle}
                  onChange={(e) => setNewSubTaskTitle(e.target.value)}
                  className="flex-1 bg-background border border-border px-3 py-1.5 rounded-lg text-sm focus:outline-none focus:border-primary text-foreground"
                />
                <button type="submit" disabled={!newSubTaskTitle.trim()} className="bg-primary hover:bg-primary/90 text-white p-1.5 rounded-lg disabled:opacity-50">
                  <Plus size={16} />
                </button>
              </form>

              <div className="space-y-3">
                {task.subTasks?.map(st => (
                  <div key={st.id} className={cn(
                    "flex items-center justify-between group p-3 rounded-xl transition-all border",
                    st.isCompleted
                      ? "bg-success/10 border-success/30 text-success"
                      : "bg-background/50 hover:bg-background border-border/40"
                  )}>
                    <button onClick={() => toggleSubTask(taskId, st.id)} className="flex items-center gap-3 flex-1 text-left">
                      {st.isCompleted ? (
                        <div className="bg-success text-white rounded-full shadow-sm shrink-0">
                          <CheckCircle2 size={20} />
                        </div>
                      ) : (
                        <Circle size={20} className="text-secondary-foreground/40 shrink-0" />
                      )}
                      <span className={cn("text-sm transition-colors font-medium", st.isCompleted ? "text-success/80 line-through" : "text-foreground")}>
                        {st.title}
                      </span>
                    </button>
                    <button onClick={() => deleteSubTask(taskId, st.id)} className="text-danger/40 hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity p-2">
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <h3 className="text-sm font-semibold mb-3 flex items-center text-foreground">
              <FileText size={16} className="mr-2 text-primary" />
              Süreç Notları
            </h3>
            <textarea
              className="flex-1 bg-background border border-border rounded-xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary resize-none custom-scrollbar text-foreground"
              placeholder="Bu çalışma ile ilgili notlarınızı buraya alabilirsiniz..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <div className="flex justify-end mt-4">
              <button
                onClick={handleSaveNotes}
                className="bg-primary hover:bg-primary/90 text-white text-xs px-4 py-2 rounded-lg transition-colors flex items-center"
              >
                {isSaving ? "Kaydedildi!" : "Notları Kaydet"}
              </button>
            </div>
          </div>

          {/* Resources & Links Section */}
          <div className="flex-1 flex flex-col p-6 bg-background/30 overflow-y-auto custom-scrollbar">
            <h3 className="text-sm font-semibold mb-3 flex items-center text-foreground">
              <LinkIcon size={16} className="mr-2 text-primary" />
              İlgili Kaynaklar & Bağlantılar
            </h3>
            
            <form onSubmit={handleAddResource} className="flex flex-col gap-2 mb-6 bg-background p-4 border border-border/50 rounded-xl">
              <input
                type="text"
                placeholder="Kaynak/Dosya Adı..."
                value={newResourceTitle}
                onChange={(e) => setNewResourceTitle(e.target.value)}
                className="bg-transparent border-b border-border px-2 py-1.5 text-xs focus:outline-none focus:border-primary text-foreground"
              />
              <input
                type="text"
                placeholder="URL / Link... (örn: drive.google...)"
                value={newResourceUrl}
                onChange={(e) => setNewResourceUrl(e.target.value)}
                className="bg-transparent border-b border-border px-2 py-1.5 text-xs focus:outline-none focus:border-primary text-foreground"
              />
              <button
                type="submit"
                disabled={!newResourceTitle.trim() || !newResourceUrl.trim()}
                className="self-end mt-2 flex items-center bg-secondary hover:bg-secondary/80 text-secondary-foreground text-[10px] px-3 py-1.5 rounded-lg transition-colors"
              >
                <Plus size={12} className="mr-1" />
                Ekle
              </button>
            </form>

            <div className="space-y-2">
              {(!task.resources || task.resources.length === 0) ? (
                <p className="text-xs text-secondary-foreground/50 text-center py-4 border border-dashed border-border/50 rounded-lg">
                  Henüz kaynak eklenmemiş.
                </p>
              ) : (
                task.resources.map(resource => (
                  <div key={resource.id} className="flex justify-between items-center p-3 bg-card border border-border/40 rounded-xl group hover:border-primary/50 transition-colors">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <div className="p-1.5 bg-primary/10 text-primary rounded-md">
                        <LinkIcon size={12} />
                      </div>
                      <a 
                        href={resource.url} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-xs text-foreground font-medium hover:underline hover:text-primary truncate max-w-[150px] md:max-w-[180px] flex items-center gap-1"
                      >
                        {resource.title}
                        <ExternalLink size={10} className="opacity-50" />
                      </a>
                    </div>
                    <button
                      onClick={() => removeTaskResource(task.id, resource.id)}
                      className="text-secondary-foreground/40 hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label="Kaynağı Sil"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
