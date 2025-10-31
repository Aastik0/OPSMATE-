import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  completed: boolean("completed").default(false).notNull(),
  priority: text("priority", { enum: ["low", "medium", "high"] }).default("medium").notNull(),
  category: text("category"),
  dueDate: timestamp("due_date"),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  completedAt: timestamp("completed_at"),
});

export const reminders = pgTable("reminders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  taskId: varchar("task_id").references(() => tasks.id).notNull(),
  reminderDate: timestamp("reminder_date").notNull(),
  message: text("message").notNull(),
  sent: boolean("sent").default(false).notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

export const businessNews = pgTable("business_news", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  summary: text("summary"),
  source: text("source"),
  publishedAt: timestamp("published_at").notNull(),
  url: text("url"),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

export const strategyDigests = pgTable("strategy_digests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  weekOf: timestamp("week_of").notNull(),
  insights: text("insights").array().notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertReminderSchema = createInsertSchema(reminders).omit({
  id: true,
  createdAt: true,
  sent: true,
});

export const insertBusinessNewsSchema = createInsertSchema(businessNews).omit({
  id: true,
  createdAt: true,
});

export const insertStrategyDigestSchema = createInsertSchema(strategyDigests).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasks.$inferSelect;

export type InsertReminder = z.infer<typeof insertReminderSchema>;
export type Reminder = typeof reminders.$inferSelect;

export type InsertBusinessNews = z.infer<typeof insertBusinessNewsSchema>;
export type BusinessNews = typeof businessNews.$inferSelect;

export type InsertStrategyDigest = z.infer<typeof insertStrategyDigestSchema>;
export type StrategyDigest = typeof strategyDigests.$inferSelect;
