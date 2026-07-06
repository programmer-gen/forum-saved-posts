"use client";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { api } from "../api-client";
import { savedKeys } from "../query-keys";
import { useCurrentUser } from "../current-user";
import type { SavedListResponse } from "@/core/types";

export function useSavedPosts(page: number) {
  const { userId } = useCurrentUser();
  return useQuery({
    queryKey: [...savedKeys.list(page), userId],
    queryFn: () => api<SavedListResponse>(`/api/me/saved?page=${page}`, userId),
    placeholderData: keepPreviousData,
  });
}
