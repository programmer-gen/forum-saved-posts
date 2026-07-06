import type { CurrentUser } from "./types";

export function canViewCourse(user: CurrentUser, courseId: string): boolean {
  if (user.role === "moderator") return true;
  return user.enrolledCourseIds.includes(courseId);
}

export function canViewPost(user: CurrentUser, post: { courseId: string }): boolean {
  return canViewCourse(user, post.courseId);
}

export function canDeletePost(user: CurrentUser): boolean {
  return user.role === "moderator";
}
