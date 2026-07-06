"use client";
import { createContext, useContext, useState } from "react";

const Ctx = createContext<{ userId: string; setUserId: (id: string) => void }>({
  userId: "u-alice",
  setUserId: () => {},
});

export function CurrentUserProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState("u-alice");
  return <Ctx.Provider value={{ userId, setUserId }}>{children}</Ctx.Provider>;
}

export const useCurrentUser = () => useContext(Ctx);
