import { relations } from "drizzle-orm";
import { sqliteTable, text, integer, primaryKey, uniqueIndex } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role", { enum: ["student", "moderator"] }).notNull(),
});

export const courses = sqliteTable("courses", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
});

export const enrollments = sqliteTable(
  "enrollments",
  {
    userId: text("user_id").notNull().references(() => users.id),
    courseId: text("course_id").notNull().references(() => courses.id),
  },
  (t) => [primaryKey({ columns: [t.userId, t.courseId] })]
);

export const posts = sqliteTable("posts", {
  id: text("id").primaryKey(),
  courseId: text("course_id").notNull().references(() => courses.id),
  authorId: text("author_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  body: text("body").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const savedPosts = sqliteTable(
  "saved_posts",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id),
    // cascade: moderator post-deletion removes its saves in one statement
    postId: text("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
    savedAt: integer("saved_at", { mode: "timestamp" }).notNull(),
    deletedAt: integer("deleted_at", { mode: "timestamp" }), // null = active
  },
  (t) => [uniqueIndex("user_post_unique").on(t.userId, t.postId)]
);

// relations power db.query.*.findMany({ with: ... }) hydration
export const postsRelations = relations(posts, ({ one, many }) => ({
  author: one(users, { fields: [posts.authorId], references: [users.id] }),
  saves: many(savedPosts),
}));

export const savedPostsRelations = relations(savedPosts, ({ one }) => ({
  post: one(posts, { fields: [savedPosts.postId], references: [posts.id] }),
  user: one(users, { fields: [savedPosts.userId], references: [users.id] }),
}));