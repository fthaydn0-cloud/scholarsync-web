"use client";

import { useMemo, useState } from "react";
import { useAppStore, TaskStatus } from "@/store/useAppStore";
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, closestCorners, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import KanbanCard from "./KanbanCard";
import { PlusCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface KanbanBoardProps {
  userId: string;
  isOwner: boolean;
  title: string;
  avatarUrl?: string;
  onOpenDetails: (taskId: string) => void;
}

const COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: "Pending", title: "Bekliyor" },
  { id: "In Progress", title: "Devam Ediyor" },
  { id: "Completed", title: "Tamamlandı" },
];

export default function KanbanBoard({ userId, isOwner, title, avatarUrl, onOpenDetails }: KanbanBoardProps) {
  const tasks = useAppStore((state) => state.tasks);
  const updateTaskStatus = useAppStore((state) => state.updateTaskStatus);
  const addTask = useAppStore((state) => state.addTask);

  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  const userTasks = useMemo(() => tasks.filter((t) => t.ownerId === userId).sort((a, b) => b.createdAt - a.createdAt), [tasks, userId]);

  const activeTask = useMemo(() => userTasks.find((t) => t.id === activeId), [activeId, userTasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor)
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;

    if (!over) return;

    const taskId = active.id as string;
    const overId = over.id as string;

    // Is the user dropping it directly onto a column container?
    const isOverColumn = COLUMNS.some((col) => col.id === overId);

    if (isOverColumn) {
      updateTaskStatus(taskId, overId as TaskStatus);
      return;
    }

    // Is the user dropping it onto another task? Find that task's status
    const overTask = userTasks.find((t) => t.id === overId);
    if (overTask) {
      updateTaskStatus(taskId, overTask.status);
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask(newTaskTitle, "Daily");
    setNewTaskTitle("");
    setIsAdding(false);
  };

  return (
    <div className="bg-card border border-border p-6 rounded-2xl shadow-lg flex flex-col mb-8 animate-slide-in">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          {avatarUrl && <img src={avatarUrl} alt="Avatar" className="w-10 h-10 rounded-full border border-primary/20" />}
          <h2 className="text-xl font-bold text-card-foreground">
            {title}
          </h2>
        </div>
        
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
        <form onSubmit={handleAddTask} className="mb-6 p-4 bg-background rounded-xl border border-border/50 animate-slide-in xl:w-1/3">
          <input
            type="text"
            placeholder="Görev adı..."
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            className="w-full bg-transparent border-b border-border/50 text-foreground px-2 py-1 mb-4 focus:outline-none focus:border-primary transition-colors placeholder:text-secondary-foreground/40"
            autoFocus
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="text-xs bg-primary text-white px-4 py-1.5 rounded-lg hover:bg-primary/90 transition-colors cursor-pointer"
            >
              Hızlı Ekle
            </button>
          </div>
        </form>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[500px]">
          {COLUMNS.map((col) => {
            const tasksInColumn = userTasks.filter((t) => t.status === col.id);
            return (
              <div key={col.id} className="flex flex-col bg-secondary/20 rounded-2xl overflow-hidden border border-border/50">
                <div className={cn(
                  "py-3 px-4 font-semibold text-sm border-b",
                  col.id === "Pending" ? "bg-gray-500/10 text-gray-500 border-gray-500/20" :
                  col.id === "In Progress" ? "bg-orange-500/10 text-orange-500 border-orange-500/20" :
                  "bg-success/10 text-success border-success/20"
                )}>
                  {col.title} <span className="opacity-50 ml-1">({tasksInColumn.length})</span>
                </div>
                
                {/* Droppable container area setup via SortableContext */}
                <div className="flex-1 p-3 overflow-y-auto custom-scrollbar">
                  <SortableContext
                    id={col.id}
                    items={tasksInColumn.map((t) => t.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-3 min-h-[150px]">
                      {tasksInColumn.map((task) => (
                        <KanbanCard
                          key={task.id}
                          task={task}
                          isOwner={isOwner}
                          onOpenDetails={onOpenDetails}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </div>
              </div>
            );
          })}
        </div>
        <DragOverlay>
          {activeTask ? (
            <div className="w-[280px] md:w-[320px] xl:w-[360px]">
              <KanbanCard task={activeTask} isOwner={isOwner} onOpenDetails={() => {}} isOverlay={true} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
