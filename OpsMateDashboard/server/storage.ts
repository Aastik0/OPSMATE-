import { 
  type User, type InsertUser,
  type Task, type InsertTask,
  type Reminder, type InsertReminder,
  type BusinessNews, type InsertBusinessNews,
  type StrategyDigest, type InsertStrategyDigest
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Task methods
  getTasks(): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, updates: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;
  getTasksByStatus(completed: boolean): Promise<Task[]>;
  getOverdueTasks(): Promise<Task[]>;
  
  // Reminder methods
  getReminders(): Promise<Reminder[]>;
  createReminder(reminder: InsertReminder): Promise<Reminder>;
  updateReminder(id: string, updates: Partial<InsertReminder>): Promise<Reminder | undefined>;
  getPendingReminders(): Promise<Reminder[]>;
  
  // Business News methods
  getBusinessNews(): Promise<BusinessNews[]>;
  createBusinessNews(news: InsertBusinessNews): Promise<BusinessNews>;
  
  // Strategy Digest methods
  getLatestStrategyDigest(): Promise<StrategyDigest | undefined>;
  createStrategyDigest(digest: InsertStrategyDigest): Promise<StrategyDigest>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private tasks: Map<string, Task> = new Map();
  private reminders: Map<string, Reminder> = new Map();
  private businessNews: Map<string, BusinessNews> = new Map();
  private strategyDigests: Map<string, StrategyDigest> = new Map();

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Task methods
  async getTasks(): Promise<Task[]> {
    return Array.from(this.tasks.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getTask(id: string): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const id = randomUUID();
    const task: Task = {
      ...insertTask,
      id,
      description: insertTask.description ?? null,
      category: insertTask.category ?? null,
      dueDate: insertTask.dueDate ?? null,
      createdAt: new Date(),
      completedAt: null,
    };
    this.tasks.set(id, task);
    return task;
  }

  async updateTask(id: string, updates: Partial<InsertTask>): Promise<Task | undefined> {
    const existing = this.tasks.get(id);
    if (!existing) return undefined;

    const updated: Task = {
      ...existing,
      ...updates,
      completedAt: updates.completed === true ? new Date() : 
                   updates.completed === false ? null : existing.completedAt,
    };
    this.tasks.set(id, updated);
    return updated;
  }

  async deleteTask(id: string): Promise<boolean> {
    return this.tasks.delete(id);
  }

  async getTasksByStatus(completed: boolean): Promise<Task[]> {
    return Array.from(this.tasks.values())
      .filter(task => task.completed === completed)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getOverdueTasks(): Promise<Task[]> {
    const now = new Date();
    return Array.from(this.tasks.values())
      .filter(task => !task.completed && task.dueDate && new Date(task.dueDate) < now)
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());
  }

  // Reminder methods
  async getReminders(): Promise<Reminder[]> {
    return Array.from(this.reminders.values());
  }

  async createReminder(insertReminder: InsertReminder): Promise<Reminder> {
    const id = randomUUID();
    const reminder: Reminder = {
      ...insertReminder,
      id,
      sent: false,
      createdAt: new Date(),
    };
    this.reminders.set(id, reminder);
    return reminder;
  }

  async updateReminder(id: string, updates: Partial<InsertReminder>): Promise<Reminder | undefined> {
    const existing = this.reminders.get(id);
    if (!existing) return undefined;

    const updated: Reminder = { ...existing, ...updates };
    this.reminders.set(id, updated);
    return updated;
  }

  async getPendingReminders(): Promise<Reminder[]> {
    const now = new Date();
    return Array.from(this.reminders.values())
      .filter(reminder => !reminder.sent && new Date(reminder.reminderDate) <= now);
  }

  // Business News methods
  async getBusinessNews(): Promise<BusinessNews[]> {
    return Array.from(this.businessNews.values())
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  }

  async createBusinessNews(insertNews: InsertBusinessNews): Promise<BusinessNews> {
    const id = randomUUID();
    const news: BusinessNews = {
      ...insertNews,
      id,
      summary: insertNews.summary ?? null,
      source: insertNews.source ?? null,
      url: insertNews.url ?? null,
      createdAt: new Date(),
    };
    this.businessNews.set(id, news);
    return news;
  }

  // Strategy Digest methods
  async getLatestStrategyDigest(): Promise<StrategyDigest | undefined> {
    const digests = Array.from(this.strategyDigests.values())
      .sort((a, b) => new Date(b.weekOf).getTime() - new Date(a.weekOf).getTime());
    return digests[0];
  }

  async createStrategyDigest(insertDigest: InsertStrategyDigest): Promise<StrategyDigest> {
    const id = randomUUID();
    const digest: StrategyDigest = {
      ...insertDigest,
      id,
      createdAt: new Date(),
    };
    this.strategyDigests.set(id, digest);
    return digest;
  }
}

export const storage = new MemStorage();
