"use client";

import { useEffect, useState } from "react";

export interface UserState {
  id: string | null;
  displayName: string;
  avatarColor: string;
  avatarIcon: string;
}

const DEFAULT_STATE: UserState = {
  id: null,
  displayName: "",
  avatarColor: "#10B981",
  avatarIcon: "⚽",
};

export function useUser() {
  const [user, setUser] = useState<UserState>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("wc2026_user");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setUser(parsed);
      } catch {}
    }
    setLoaded(true);
  }, []);

  function updateUser(updates: Partial<UserState>) {
    const newUser = { ...user, ...updates };
    setUser(newUser);
    localStorage.setItem("wc2026_user", JSON.stringify(newUser));
  }

  function clearUser() {
    setUser(DEFAULT_STATE);
    localStorage.removeItem("wc2026_user");
  }

  return { user, updateUser, clearUser, loaded };
}
