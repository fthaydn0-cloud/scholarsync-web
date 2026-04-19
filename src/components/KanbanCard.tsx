"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Task } from "@/store/useAppStore";
import { useAppStore } from "@/store/useAppStore";
import { Clock, Calendar, FileStack, AlertCircle, GripVertical } from "lucide-react";
import CountdownHourglass from "./CountdownHourglass";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

interface KanbanCardProps {
  task: Task;
  isOwner: boolean;
  onOpenDetails: (taskId: string) => void;
  isOverlay?: boolean;
}

export default function KanbanCard({ task, isOwner, onOpenDetails, isOverlay }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "Task",
      task,
    },
    disabled: !isOwner || isOverlay, // Prevent hook conflict if rendering in overlay
  });

  const style = {
    transition,
    transform: CSS.Translate.toString(transform),
  };

  const totalSubtasks = task.subTasks?.length || 0;
  const completedSubtasks = task.subTasks?.filter((st) => st.isCompleted).length || 0;
  const subtaskRatio = totalSubtasks === 0 ? 0 : completedSubtasks / totalSubtasks;

  const getBorderColor = () => {
    if (task.status === "Completed") return "border-success/50 hover:border-success shadow-success/10";
    if (task.status === "In Progress") return "border-orange-500/50 hover:border-orange-500 shadow-orange-500/10";
    return "border-border hover:border-secondary-foreground/30";
  };

  const activeStyleClass = isDragging && !isOverlay ? "opacity-40 border-2 border-dashed border-primary bg-primary/10 shadow-none" : "";

  return (
    <div
      ref={isOverlay ? undefined : setNodeRef}
      style={isOverlay ? undefined : style}
      className={cn(
        "p-4 bg-background border rounded-xl transition-all group relative cursor-default shadow-sm",
        !isDragging && !isOverlay && "hover:shadow-md",
        getBorderColor(),
        activeStyleClass
      )}
    >
      <div className="flex gap-2">
        {/* Drag handle */}
        {isOwner && (
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab hover:bg-secondary/50 p-1 rounded-lg text-secondary-foreground/40 hover:text-foreground mt-0.5 shrink-0"
          >
            <GripVertical size={14} />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start mb-2 gap-2">
            <h4
              className={cn(
                "text-sm font-semibold break-words",
                task.status === "Completed" ? "line-through text-secondary-foreground/50" : "text-foreground"
              )}
            >
              {task.title}
            </h4>
          </div>

          <div className="flex items-center gap-2 mb-3">
            <span className="text-[10px] flex items-center text-secondary-foreground/60 bg-secondary/30 px-2 py-0.5 rounded-full shrink-0">
              {task.period === "Daily" ? <Clock size={10} className="mr-1" /> : <Calendar size={10} className="mr-1" />}
              {task.period === "Daily" ? "Günlük" : "Haftalık"}
            </span>
            <CountdownHourglass createdAt={task.createdAt} period={task.period} status={task.status} />
          </div>

          {totalSubtasks > 0 && (
            <div className="mb-4">
              <div className="flex justify-between text-[10px] text-secondary-foreground/70 mb-1">
                <span>Alt Görevler</span>
                <span>{completedSubtasks}/{totalSubtasks}</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-1.5">
                <div
                  className="bg-primary h-1.5 rounded-full transition-all"
                  style={{ width: `${subtaskRatio * 100}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex justify-between items-end mt-2 pt-3 border-t border-border/50">
            <span className="text-[9px] text-secondary-foreground/40">
              {format(new Date(task.createdAt), "d MMM HH:mm", { locale: tr })}
            </span>
            <button
              onClick={() => onOpenDetails(task.id)}
              className="flex items-center text-[10px] text-indigo-500 hover:bg-indigo-500/10 px-2 py-1 rounded-md transition-colors"
            >
              <FileStack size={10} className="mr-1" />
              Detay & Dosyalar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
