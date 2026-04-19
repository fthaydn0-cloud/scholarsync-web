"use client";

import { useState } from "react";
import { useAppStore, TaskPeriod } from "@/store/useAppStore";
import { PlusCircle, Calendar, Clock } from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface TaskColumnProps {
  userId: string;
  isOwner: boolean;
  title: string;
}

import CountdownHourglass from "./CountdownHourglass";
import TaskDetailsModal from "./TaskDetailsModal";
import { FileStack } from "lucide-react";

export default function TaskColumn({ userId, isOwner, title }: TaskColumnProps) {
  const tasks = useAppStore((state) => state.tasks);
  const addTask = useAppStore((state) => state.addTask);
  const updateTaskStatus = useAppStore((state) => state.updateTaskStatus);
  const deleteTask = useAppStore((state) => state.deleteTask);

  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskPeriod, setNewTaskPeriod] = useState<TaskPeriod>("Daily");
  const [isAdding, setIsAdding] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const userTasks = tasks.filter((t) => t.ownerId === userId).sort((a, b) => b.createdAt - a.createdAt);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask(newTaskTitle, newTaskPeriod);
    setNewTaskTitle("");
    setIsAdding(false);
  };

  return (
    <>
      <div className="bg-card border border-border p-6 rounded-2xl shadow-lg flex flex-col h-[600px]">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-card-foreground flex items-center gap-2">
            {title}
          </h2>
          {isOwner && (
            <button
              onClick={() => setIsAdding(!isAdding)}
              className="flex items-center text-sm px-3 py-1.5 bg-primary/10 text-primary hover:bg-primary/20 rounded-full transition-colors"
            >
              <PlusCircle size={16} className="mr-1" />
              Yeni Görev
            </button>
          )}
        </div>

        {isOwner && isAdding && (
          <form onSubmit={handleAddTask} className="mb-6 p-4 bg-background rounded-xl border border-border/50 animate-slide-in">
            <input
              type="text"
              placeholder="Görev adı..."
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="w-full bg-transparent border-b border-border/50 text-foreground px-2 py-1 mb-4 focus:outline-none focus:border-primary transition-colors placeholder:text-secondary-foreground/40"
              autoFocus
            />
            <div className="flex justify-between items-center">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setNewTaskPeriod("Daily")}
                  className={cn("px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors", newTaskPeriod === "Daily" ? "bg-primary text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80")}
                >
                  Günlük
                </button>
                <button
                  type="button"
                  onClick={() => setNewTaskPeriod("Weekly")}
                  className={cn("px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors", newTaskPeriod === "Weekly" ? "bg-primary text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80")}
                >
                  Haftalık
                </button>
              </div>
              <button
                type="submit"
                className="text-xs bg-primary text-white px-4 py-1.5 rounded-lg hover:bg-primary/90 transition-colors cursor-pointer"
              >
                Ekle
              </button>
            </div>
          </form>
        )}

        <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
          {userTasks.length === 0 ? (
            <div className="h-full flex items-center justify-center text-secondary-foreground/50 text-sm border border-dashed border-border/50 rounded-xl">
              Henüz görev bulunmuyor.
            </div>
          ) : (
            userTasks.map((task) => (
              <div
                key={task.id}
                className="p-4 bg-background border border-border/40 rounded-xl hover:border-primary/50 transition-colors group relative"
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className={cn("text-sm font-medium", task.status === 'Completed' ? "line-through text-secondary-foreground/50" : "text-foreground")}>{task.title}</h4>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] flex items-center text-secondary-foreground/60 bg-secondary/30 px-2 py-0.5 rounded-full">
                      {task.period === 'Daily' ? <Clock size={10} className="mr-1"/> : <Calendar size={10} className="mr-1"/>}
                      {task.period === 'Daily' ? 'Günlük' : 'Haftalık'}
                    </span>
                  </div>
                </div>
                
                {/* Hourglass */}
                <div className="flex justify-start">
                  <CountdownHourglass createdAt={task.createdAt} period={task.period} status={task.status} />
                </div>

                <div className="flex justify-between items-end mt-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] text-secondary-foreground/40">
                      Oluşturulma: {format(new Date(task.createdAt), "d MMM HH:mm", { locale: tr })}
                    </span>
                    <button 
                      onClick={() => setSelectedTaskId(task.id)}
                      className="flex items-center text-[10px] text-primary hover:underline group-hover:text-primary transition-colors cursor-pointer"
                    >
                      <FileStack size={10} className="mr-1" />
                      Çalışma Detayları & Kaynaklar
                    </button>
                  </div>
                  
                  {isOwner ? (
                    <select
                      value={task.status}
                      onChange={(e) => updateTaskStatus(task.id, e.target.value as any)}
                      className={cn(
                        "text-xs px-2 py-1 rounded border-none appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary/50",
                        task.status === 'Pending' ? "bg-orange-500/20 text-orange-400" :
                        task.status === 'In Progress' ? "bg-blue-500/20 text-blue-400" :
                        "bg-success/20 text-success"
                      )}
                    >
                      <option value="Pending" className="bg-card text-foreground">Bekliyor</option>
                      <option value="In Progress" className="bg-card text-foreground">Devam Ediyor</option>
                      <option value="Completed" className="bg-card text-foreground">Tamamlandı</option>
                    </select>
                  ) : (
                    <span className={cn(
                      "text-xs px-2 py-1 rounded",
                      task.status === 'Pending' ? "bg-orange-500/20 text-orange-400" :
                      task.status === 'In Progress' ? "bg-blue-500/20 text-blue-400" :
                      "bg-success/20 text-success"
                    )}>
                      {task.status === 'Pending' ? 'Bekliyor' : task.status === 'In Progress' ? 'Devam Ediyor' : 'Tamamlandı'}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      
      {selectedTaskId && (
        <TaskDetailsModal taskId={selectedTaskId} onClose={() => setSelectedTaskId(null)} />
      )}
    </>
  );
}
