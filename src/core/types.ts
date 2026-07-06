export type Role = "student" | "moderator";

export interface CurrentUser {
  id: string;
  role: Role;
  enrolledCourseIds: string[];
}

export interface SaveRecord {
  deletedAt: Date | null;
}

// Shared API response shapes (server builds them, client hooks consume them).
export interface FeedPost {
  id: string;
  title: string;
  body: string;
  author: { id: string; name: string };
  createdAt: string;
  savesCount: number;
  hasSaved: boolean;
}

export interface FeedResponse {
  items: FeedPost[];
  hasMore: boolean;
}

export interface SavedListItem extends FeedPost {
  savedAt: string;
}

export interface SavedListResponse {
  items: SavedListItem[];
  hasMore: boolean;
}
