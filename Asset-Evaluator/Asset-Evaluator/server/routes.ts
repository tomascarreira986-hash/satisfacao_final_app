import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import MemoryStore from "memorystore";

const SessionStore = MemoryStore(session);

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Simple session setup for admin auth
  app.use(
    session({
      cookie: { maxAge: 86400000 },
      store: new SessionStore({
        checkPeriod: 86400000,
      }),
      resave: false,
      saveUninitialized: false,
      secret: "admin-secret-1234", 
    })
  );

  // Middleware to check admin auth
  const requireAdmin = (req: any, res: any, next: any) => {
    if (req.session && req.session.isAdmin) {
      next();
    } else {
      res.status(401).json({ message: "Unauthorized" });
    }
  };

  // Login
  app.post(api.admin.login.path, (req, res) => {
    const { password } = req.body;
    if (password === "1234") {
      req.session.isAdmin = true;
      res.json({ success: true });
    } else {
      res.status(401).json({ message: "Invalid password" });
    }
  });

  // Create Feedback
  app.post(api.feedback.create.path, async (req, res) => {
    try {
      const input = api.feedback.create.input.parse(req.body);
      const result = await storage.createFeedback(input);
      res.status(201).json(result);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid input" });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  // Get List (Admin only)
  app.get(api.feedback.list.path, requireAdmin, async (req, res) => {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
    const result = await storage.getFeedbackList(limit);
    res.json(result);
  });

  // Get Stats (Admin only)
  app.get(api.feedback.stats.path, requireAdmin, async (req, res) => {
    const result = await storage.getStats();
    res.json(result);
  });

  // Export (Admin only)
  app.get(api.feedback.export.path, requireAdmin, async (req, res) => {
    const format = req.params.format as 'csv' | 'txt';
    if (format !== 'csv' && format !== 'txt') {
      return res.status(400).send("Invalid format");
    }
    
    const data = await storage.exportData(format);
    
    res.setHeader('Content-Type', format === 'csv' ? 'text/csv' : 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename=feedback_export.${format}`);
    res.send(data);
  });

  return httpServer;
}
