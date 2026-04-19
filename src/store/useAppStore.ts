import { create } from 'zustand';
import { doc, setDoc, updateDoc, deleteDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { db } from "@/firebase-config";

export type User = {
  id: string;
  name: string;
  email?: string;
  partnerId: string;
  avatarUrl: string;
  deepWork?: {
    active: boolean;
    endTime: number;
  };
};

export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';
export type TaskPeriod = 'Daily' | 'Weekly';

export type SubTask = {
  id: string;
  title: string;
  isCompleted: boolean;
};

export type Task = {
  id: string;
  title: string;
  period: TaskPeriod;
  status: TaskStatus;
  ownerId: string;
  createdAt: number;
  notes?: string;
  resources?: { id: string; title: string; url: string }[];
  subTasks?: SubTask[];
};

export type SharedFile = {
  id: string;
  name: string;
  size: string;
  uploaderId: string;
  uploadedAt: number;
};

export type Nudge = {
  id: string;
  senderId: string;
  receiverId: string;
  message: string;
  sentAt: number;
  isRead: boolean;
};

export type CalendarEvent = {
  id: string;
  title: string;
  date: number;
  ownerId: string;
  isPrivate: boolean; // if true, only appears in Private Agenda
};

type AppState = {
  currentUser: User | null;
  users: User[];
  tasks: Task[];
  files: SharedFile[];
  nudges: Nudge[];
  events: CalendarEvent[];

  // Actions
  login: (user: User) => void;
  updateUser: (updates: Partial<User>) => void;
  logout: () => void;
  startDeepWork: (minutes: number) => void;
  stopDeepWork: () => void;
  addTask: (title: string, period: TaskPeriod) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  deleteTask: (taskId: string) => void;
  updateTaskNotes: (taskId: string, notes: string) => void;
  addTaskResource: (taskId: string, title: string, url: string) => void;
  removeTaskResource: (taskId: string, resourceId: string) => void;
  addSubTask: (taskId: string, title: string) => void;
  toggleSubTask: (taskId: string, subTaskId: string) => void;
  deleteSubTask: (taskId: string, subTaskId: string) => void;
  uploadFile: (name: string, size: string) => void;
  sendNudge: (message: string) => void;
  markNudgeAsRead: (nudgeId: string) => void;
  addEvent: (title: string, date: number, isPrivate: boolean) => void;
};

import { persist } from 'zustand/middleware';

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users: [],
      tasks: [],
      files: [],
      nudges: [],
      events: [],

      login: (user) => {
        set({ currentUser: user });
      },
      
      updateUser: (updates) => {
        const { currentUser } = get();
        if (currentUser) {
          set({ currentUser: { ...currentUser, ...updates } });
        }
      },

      logout: () => set({ currentUser: null }),

      startDeepWork: (minutes) => {
        const { currentUser } = get();
        if (!currentUser) return;
        const deepWork = {
          active: true,
          endTime: Date.now() + minutes * 60 * 1000,
        };
        const updatedCurrentUser = { ...currentUser, deepWork };
        set((state) => ({
          currentUser: updatedCurrentUser,
          users: state.users.map((u) => (u.id === currentUser.id ? updatedCurrentUser : u)),
        }));
      },

      stopDeepWork: () => {
        const { currentUser } = get();
        if (!currentUser) return;
        const deepWork = {
          active: false,
          endTime: 0,
        };
        const updatedCurrentUser = { ...currentUser, deepWork };
        set((state) => ({
          currentUser: updatedCurrentUser,
          users: state.users.map((u) => (u.id === currentUser.id ? updatedCurrentUser : u)),
        }));
      },

      addTask: (title, period) => {
        const { currentUser } = get();
        if (!currentUser) return;
        const newTask: Task = {
          id: Math.random().toString(36).substring(7),
          title,
          period,
          status: 'Pending',
          ownerId: currentUser.id,
          createdAt: Date.now(),
          notes: "",
          resources: [],
          subTasks: [],
        };
        // Optimistic UI
        set((state) => ({ tasks: [newTask, ...state.tasks] }));
        // Sync to Firebase
        setDoc(doc(db, "tasks", newTask.id), newTask).catch(console.error);
      },

      updateTaskStatus: (taskId, status) => {
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
        }));
        updateDoc(doc(db, "tasks", taskId), { status }).catch(console.error);
      },

      deleteTask: (taskId) => {
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== taskId),
        }));
        deleteDoc(doc(db, "tasks", taskId)).catch(console.error);
      },

      updateTaskNotes: (taskId, notes) => {
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === taskId ? { ...t, notes } : t)),
        }));
        updateDoc(doc(db, "tasks", taskId), { notes }).catch(console.error);
      },

      addTaskResource: (taskId, title, url) => {
        const newResource = { id: Math.random().toString(36).substring(7), title, url };
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === taskId ? { ...t, resources: [...(t.resources || []), newResource] } : t))
        }));
        const taskRef = doc(db, "tasks", taskId);
        updateDoc(taskRef, { resources: arrayUnion(newResource) }).catch(console.error);
      },

      removeTaskResource: (taskId, resourceId) => {
        const task = get().tasks.find(t => t.id === taskId);
        const resourceToRemove = task?.resources?.find(r => r.id === resourceId);
        if (task && resourceToRemove) {
          set((state) => ({
            tasks: state.tasks.map((t) => (t.id === taskId ? { ...t, resources: (t.resources || []).filter(r => r.id !== resourceId) } : t))
          }));
          updateDoc(doc(db, "tasks", taskId), { resources: arrayRemove(resourceToRemove) }).catch(console.error);
        }
      },

      addSubTask: (taskId, title) => {
        const newSubTask = { id: Math.random().toString(36).substring(7), title, isCompleted: false };
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === taskId ? { ...t, subTasks: [...(t.subTasks || []), newSubTask] } : t))
        }));
        updateDoc(doc(db, "tasks", taskId), { subTasks: arrayUnion(newSubTask) }).catch(console.error);
      },

      toggleSubTask: (taskId, subTaskId) => {
        const task = get().tasks.find(t => t.id === taskId);
        if (task && task.subTasks) {
          const updatedSubTasks = task.subTasks.map(st => st.id === subTaskId ? { ...st, isCompleted: !st.isCompleted } : st);
          set((state) => ({
            tasks: state.tasks.map((t) => (t.id === taskId ? { ...t, subTasks: updatedSubTasks } : t))
          }));
          updateDoc(doc(db, "tasks", taskId), { subTasks: updatedSubTasks }).catch(console.error);
        }
      },

      deleteSubTask: (taskId, subTaskId) => {
        const task = get().tasks.find(t => t.id === taskId);
        if (task && task.subTasks) {
          const updatedSubTasks = task.subTasks.filter(st => st.id !== subTaskId);
          set((state) => ({
            tasks: state.tasks.map((t) => (t.id === taskId ? { ...t, subTasks: updatedSubTasks } : t))
          }));
          updateDoc(doc(db, "tasks", taskId), { subTasks: updatedSubTasks }).catch(console.error);
        }
      },

      uploadFile: (name, size) => {
        const { currentUser } = get();
        if (!currentUser) return;
        const newFile: SharedFile = {
          id: Math.random().toString(36).substring(7),
          name,
          size,
          uploaderId: currentUser.id,
          uploadedAt: Date.now(),
        };
        set((state) => ({ files: [newFile, ...state.files] }));
      },

      sendNudge: (message) => {
        const { currentUser } = get();
        if (!currentUser) return;
        const newNudge: Nudge = {
          id: Math.random().toString(36).substring(7),
          senderId: currentUser.id,
          receiverId: currentUser.partnerId,
          message,
          sentAt: Date.now(),
          isRead: false,
        };
        set((state) => ({ nudges: [newNudge, ...state.nudges] }));
        setDoc(doc(db, "nudges", newNudge.id), newNudge).catch(console.error);
      },

      markNudgeAsRead: (nudgeId) => {
        set((state) => ({
          nudges: state.nudges.map((n) => (n.id === nudgeId ? { ...n, isRead: true } : n)),
        }));
      },

      addEvent: (title, date, isPrivate) => {
        const { currentUser } = get();
        if (!currentUser) return;
        const newEvent: CalendarEvent = {
          id: Math.random().toString(36).substring(7),
          title,
          date,
          ownerId: currentUser.id,
          isPrivate,
        };
        set((state) => ({ events: [...state.events, newEvent] }));
      },
    }),
    {
      name: 'scholarsync-auth-v2',
    }
  )
);

// İki farklı tarayıcı penceresi/sekmesi (Kullanıcı 1 ve 2) arası anlık iletişim (Mock Firebase gerçel zaman simülasyonu)
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === 'scholarsync-storage' && e.newValue) {
      try {
        const parsed = JSON.parse(e.newValue);
        if (parsed.state) {
          useAppStore.setState(parsed.state);
        }
      } catch (err) {
        console.error("Storage sync error", err);
      }
    }
  });
}
