"use client";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { api } from "../api-client";
import { postKeys } from "../query-keys";
import { useCurrentUser } from "../current-user";
import type { FeedResponse } from "@/core/types";

export function useFeed(courseId: string, page: number, opts?: { enabled?: boolean }) {
  const { userId } = useCurrentUser();
  return useQuery({
    queryKey: [...postKeys.feed(courseId, page), userId], // user in key: switching users refetches
    queryFn: () => api<FeedResponse>(`/api/courses/${courseId}/posts?page=${page}`, userId),
    placeholderData: keepPreviousData,
    enabled: opts?.enabled ?? true,
  });
}
