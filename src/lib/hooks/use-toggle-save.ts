"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api-client";
import { postKeys, savedKeys } from "../query-keys";
import { useCurrentUser } from "../current-user";
import type { FeedResponse } from "@/core/types";

export function useToggleSave() {
  const qc = useQueryClient();
  const { userId } = useCurrentUser();

  return useMutation({
    mutationFn: ({ postId, save }: { postId: string; save: boolean }) =>
      api(`/api/posts/${postId}/save`, userId, { method: save ? "POST" : "DELETE" }),

    onMutate: async ({ postId, save }) => {
      await qc.cancelQueries({ queryKey: postKeys.all });
      const snapshots = qc.getQueriesData({ queryKey: postKeys.all });

      // flip hasSaved / adjust count in every cached feed page
      qc.setQueriesData({ queryKey: postKeys.all }, (old: FeedResponse | undefined) => {
        if (!old?.items) return old;
        return {
          ...old,
          items: old.items.map((p) =>
            p.id === postId
              ? { ...p, hasSaved: save, savesCount: p.savesCount + (save ? 1 : -1) }
              : p,
          ),
        };
      });

      return { snapshots };
    },

    onError: (_err, _vars, ctx) => {
      ctx?.snapshots.forEach(([key, data]) => qc.setQueryData(key, data)); // rollback
    },

    onSettled: () => {
      qc.invalidateQueries({ queryKey: postKeys.all }); // reconcile counts with server
      qc.invalidateQueries({ queryKey: savedKeys.all }); // ordering/pagination truth
    },
  });
}
