import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTaskSchema, insertReminderSchema } from "@shared/schema";
import axios from "axios";
import multer from "multer";
import { z } from "zod";

const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Task CRUD operations
  app.get("/api/tasks", async (_req, res) => {
    try {
      const tasks = await storage.getTasks();
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const validatedTask = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(validatedTask);
      res.json(task);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid task data", details: error.errors });
      } else {
        console.error("Error creating task:", error);
        res.status(500).json({ error: "Failed to create task" });
      }
    }
  });

  app.put("/api/tasks/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = insertTaskSchema.partial().parse(req.body);
      const task = await storage.updateTask(id, updates);
      
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      
      res.json(task);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid task data", details: error.errors });
      } else {
        console.error("Error updating task:", error);
        res.status(500).json({ error: "Failed to update task" });
      }
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteTask(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Task not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting task:", error);
      res.status(500).json({ error: "Failed to delete task" });
    }
  });

  app.get("/api/tasks/overdue", async (_req, res) => {
    try {
      const tasks = await storage.getOverdueTasks();
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching overdue tasks:", error);
      res.status(500).json({ error: "Failed to fetch overdue tasks" });
    }
  });

  // Email generation
  app.post("/api/generate-email", async (req, res) => {
    try {
      const { prompt } = req.body;
      
      if (!prompt) {
        return res.status(400).json({ error: "Email prompt is required" });
      }

      const webhookUrl = process.env.EMAIL_GENERATOR_WEBHOOK_URL;
      if (!webhookUrl) {
        return res.status(500).json({ error: "Email generator webhook URL not configured" });
      }

      const response = await axios.post(webhookUrl, { prompt }, {
        timeout: 30000,
        headers: { 'Content-Type': 'application/json' }
      });

      res.json({ generatedEmail: response.data.email || response.data });
    } catch (error) {
      console.error("Error generating email:", error);
      if (axios.isAxiosError(error)) {
        res.status(500).json({ 
          error: "Failed to generate email", 
          details: error.response?.data || error.message 
        });
      } else {
        res.status(500).json({ error: "Failed to generate email" });
      }
    }
  });

  // Meeting notes processing
  app.post("/api/process-meeting", upload.single('file'), async (req: Request & { file?: Express.Multer.File }, res) => {
    try {
      const file = req.file;
      
      if (!file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const webhookUrl = process.env.MEETING_PROCESSOR_WEBHOOK_URL;
      if (!webhookUrl) {
        return res.status(500).json({ error: "Meeting processor webhook URL not configured" });
      }

      // In a real implementation, you'd send the file to the webhook
      // For now, we'll simulate the response
      const response = await axios.post(webhookUrl, {
        fileName: file.originalname,
        fileSize: file.size,
        mimeType: file.mimetype
      }, {
        timeout: 60000,
        headers: { 'Content-Type': 'application/json' }
      });

      // Extract tasks from the response and save them
      const extractedTasks = response.data.tasks || [];
      const savedTasks = [];

      for (const taskData of extractedTasks) {
        try {
          const validatedTask = insertTaskSchema.parse({
            title: taskData.title,
            description: taskData.description,
            dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
            priority: taskData.priority || 'medium',
            category: taskData.category || 'Meeting'
          });
          
          const task = await storage.createTask(validatedTask);
          savedTasks.push(task);
        } catch (taskError) {
          console.error("Error saving extracted task:", taskError);
        }
      }

      res.json({ 
        extractedTasks: savedTasks,
        summary: response.data.summary 
      });
    } catch (error) {
      console.error("Error processing meeting:", error);
      if (axios.isAxiosError(error)) {
        res.status(500).json({ 
          error: "Failed to process meeting", 
          details: error.response?.data || error.message 
        });
      } else {
        res.status(500).json({ error: "Failed to process meeting" });
      }
    }
  });

  // Data visualization
  app.post("/api/visualize-data", upload.single('file'), async (req: Request & { file?: Express.Multer.File }, res) => {
    try {
      const file = req.file;
      
      if (!file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const webhookUrl = process.env.DATA_VISUALIZATION_WEBHOOK_URL;
      if (!webhookUrl) {
        return res.status(500).json({ error: "Data visualization webhook URL not configured" });
      }

      const response = await axios.post(webhookUrl, {
        fileName: file.originalname,
        fileSize: file.size,
        mimeType: file.mimetype
      }, {
        timeout: 60000,
        headers: { 'Content-Type': 'application/json' }
      });

      res.json(response.data);
    } catch (error) {
      console.error("Error visualizing data:", error);
      if (axios.isAxiosError(error)) {
        res.status(500).json({ 
          error: "Failed to visualize data", 
          details: error.response?.data || error.message 
        });
      } else {
        res.status(500).json({ error: "Failed to visualize data" });
      }
    }
  });

  // Business news
  app.get("/api/business-news", async (_req, res) => {
    try {
      const newsApiUrl = process.env.BUSINESS_NEWS_API_URL;
      if (!newsApiUrl) {
        return res.status(500).json({ error: "Business news API URL not configured" });
      }

      const response = await axios.get(newsApiUrl, {
        timeout: 10000,
        headers: { 'Content-Type': 'application/json' }
      });

      // Save news to storage and return
      const news = await storage.getBusinessNews();
      res.json(response.data.articles || news);
    } catch (error) {
      console.error("Error fetching business news:", error);
      // Return cached news if API fails
      const cachedNews = await storage.getBusinessNews();
      res.json(cachedNews);
    }
  });

  // Strategy digest
  app.get("/api/strategy-digest", async (_req, res) => {
    try {
      const digestApiUrl = process.env.STRATEGY_DIGEST_API_URL;
      if (!digestApiUrl) {
        return res.status(500).json({ error: "Strategy digest API URL not configured" });
      }

      const response = await axios.get(digestApiUrl, {
        timeout: 10000,
        headers: { 'Content-Type': 'application/json' }
      });

      res.json(response.data);
    } catch (error) {
      console.error("Error fetching strategy digest:", error);
      // Return cached digest if API fails
      const cachedDigest = await storage.getLatestStrategyDigest();
      res.json(cachedDigest);
    }
  });

  // Voice assistant chat
  app.post("/api/voice-chat", async (req, res) => {
    try {
      const { message, isVoiceQuery } = req.body;
      
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      // Check if it's a task-related query
      const taskKeywords = ['task', 'todo', 'reminder', 'due', 'schedule'];
      const isTaskQuery = taskKeywords.some(keyword => 
        message.toLowerCase().includes(keyword)
      );

      if (isTaskQuery) {
        // Query local tasks
        const tasks = await storage.getTasks();
        const overdueTasks = await storage.getOverdueTasks();
        
        return res.json({
          response: `You have ${tasks.filter(t => !t.completed).length} active tasks and ${overdueTasks.length} overdue tasks.`,
          taskData: { tasks: tasks.slice(0, 5), overdueTasks }
        });
      }

      // For general questions, use LLM webhook
      const llmWebhookUrl = process.env.VOICE_ASSISTANT_WEBHOOK_URL;
      if (!llmWebhookUrl) {
        return res.status(500).json({ error: "Voice assistant webhook URL not configured" });
      }

      const response = await axios.post(llmWebhookUrl, { message }, {
        timeout: 30000,
        headers: { 'Content-Type': 'application/json' }
      });

      res.json({ response: response.data.response || response.data });
    } catch (error) {
      console.error("Error processing voice chat:", error);
      if (axios.isAxiosError(error)) {
        res.status(500).json({ 
          error: "Failed to process voice query", 
          details: error.response?.data || error.message 
        });
      } else {
        res.status(500).json({ error: "Failed to process voice query" });
      }
    }
  });

  // Stats endpoint
  app.get("/api/stats", async (_req, res) => {
    try {
      const allTasks = await storage.getTasks();
      const activeTasks = allTasks.filter(t => !t.completed).length;
      const completedTasks = allTasks.filter(t => t.completed).length;
      
      res.json({
        activeTasks,
        completedTasks,
        emailsGenerated: 47, // This would be tracked in real implementation
        reportsGenerated: 8,
        productivityScore: Math.min(100, Math.round((completedTasks / Math.max(allTasks.length, 1)) * 100))
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
