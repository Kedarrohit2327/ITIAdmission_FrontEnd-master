import { createContext, useContext, useState } from "react";
import { soundEngine } from "../utils/soundEngine";
import { nanoid } from 'nanoid';

const NotificationContext = createContext();
export const useNotification = () => useContext(NotificationContext);

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);

  const notify = (message, type = "info") => {
    // Generate unique ID using nanoid
    const id = nanoid();

    setNotifications((prev) => [...prev, { id, message, type }]);

    // 🔊 Sound rules
    if (type === "success") soundEngine.play("success");
    if (type === "error") soundEngine.play("error");
    if (type === "critical") soundEngine.play("critical");
  };

  const removeNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <NotificationContext value={{ notify, notifications, removeNotification }}>
      {children}
    </NotificationContext>
  );
}
