import { relations } from "drizzle-orm";
import { pgTable, pgEnum, text, timestamp, primaryKey, uniqueIndex } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["student", "moderator"]);

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  role: roleEnum("role").notNull(),
});

export const courses = pgTable("courses", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
});

export const enrollments = pgTable(
  "enrollments",
  {
    userId: text("user_id").notNull().references(() => users.id),
    courseId: text("course_id").notNull().references(() => courses.id),
  },
  (t) => [primaryKey({ columns: [t.userId, t.courseId] })]
);

export const posts = pgTable("posts", {
  id: text("id").primaryKey(),
  courseId: text("course_id").notNull().references(() => courses.id),
  authorId: text("author_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

export const savedPosts = pgTable(
  "saved_posts",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id),
    // cascade: moderator post-deletion removes its saves in one statement
    postId: text("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
    savedAt: timestamp("saved_at", { withTimezone: true }).notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }), // null = active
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
