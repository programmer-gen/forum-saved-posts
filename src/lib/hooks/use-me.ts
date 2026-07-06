"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api-client";
import { meKeys } from "../query-keys";
import { useCurrentUser } from "../current-user";
import type { CurrentUser } from "@/core/types";

export function useMe() {
  const { userId } = useCurrentUser();
  return useQuery({
    queryKey: meKeys.profile(userId),
    queryFn: () => api<CurrentUser>("/api/me", userId),
  });
}
