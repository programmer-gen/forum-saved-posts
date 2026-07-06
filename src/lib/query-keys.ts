export const meKeys = {
  profile: (userId: string) => ["me", userId] as const,
};

export const postKeys = {
  all: ["posts"] as const,
  feed: (courseId: string, page: number) => ["posts", "feed", courseId, page] as const,
};

export const savedKeys = {
  all: ["saved"] as const,
  list: (page: number) => ["saved", "list", page] as const,
};
