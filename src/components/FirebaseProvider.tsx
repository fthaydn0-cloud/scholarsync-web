import { useEffect } from "react";
import { collection, onSnapshot, query, setDoc, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/firebase-config";
import { useAppStore, User, Task, Nudge, CalendarEvent, SharedFile } from "@/store/useAppStore";

export default function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const currentUser = useAppStore((state) => state.currentUser);

  useEffect(() => {
    if (!currentUser) return;

    // Listen to Users
    const qUsers = query(collection(db, "users"));
    const unsubscribeUsers = onSnapshot(qUsers, (snapshot) => {
      const usersData = snapshot.docs.map(doc => doc.data() as User);
      useAppStore.setState({ users: usersData });
      
      const updatedMe = usersData.find(u => u.id === currentUser.id);
      if (updatedMe) {
        useAppStore.setState({ currentUser: updatedMe });
      }
    });

    // Listen to Tasks
    const qTasks = query(collection(db, "tasks"));
    const unsubscribeTasks = onSnapshot(qTasks, (snapshot) => {
      const tasksData = snapshot.docs.map(doc => doc.data() as Task);
      useAppStore.setState({ tasks: [...tasksData].sort((a,b) => b.createdAt - a.createdAt) });
    });

    // Listen to Nudges
    const qNudges = query(collection(db, "nudges"));
    const unsubscribeNudges = onSnapshot(qNudges, (snapshot) => {
      const nudgesData = snapshot.docs.map(doc => doc.data() as Nudge);
      useAppStore.setState({ nudges: [...nudgesData].sort((a,b) => b.sentAt - a.sentAt) });
    });

    // Listen to Events
    const qEvents = query(collection(db, "events"));
    const unsubscribeEvents = onSnapshot(qEvents, (snapshot) => {
      const eventsData = snapshot.docs.map(doc => doc.data() as CalendarEvent);
      useAppStore.setState({ events: eventsData });
    });

    // Listen to Files
    const qFiles = query(collection(db, "files"));
    const unsubscribeFiles = onSnapshot(qFiles, (snapshot) => {
      const filesData = snapshot.docs.map(doc => doc.data() as SharedFile);
      useAppStore.setState({ files: [...filesData].sort((a,b) => b.uploadedAt - a.uploadedAt) });
    });

    return () => {
      unsubscribeUsers();
      unsubscribeTasks();
      unsubscribeNudges();
      unsubscribeEvents();
      unsubscribeFiles();
    };
  }, [currentUser]);

  return <>{children}</>;
}
