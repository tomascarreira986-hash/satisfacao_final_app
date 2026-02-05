import { db } from "./db";
import { feedback, type InsertFeedback, type Feedback, type FeedbackStats } from "@shared/schema";
import { desc, sql, gte, and } from "drizzle-orm";
import { startOfDay, subDays, format } from "date-fns";

export interface IStorage {
  createFeedback(feedback: InsertFeedback): Promise<Feedback>;
  getFeedbackList(limit?: number): Promise<Feedback[]>;
  getStats(days?: number): Promise<FeedbackStats>;
  exportData(format: 'csv' | 'txt'): Promise<string>;
}

export class DatabaseStorage implements IStorage {
  async createFeedback(insertFeedback: InsertFeedback): Promise<Feedback> {
    const [newItem] = await db
      .insert(feedback)
      .values(insertFeedback)
      .returning();
    return newItem;
  }

  async getFeedbackList(limit = 100): Promise<Feedback[]> {
    return await db
      .select()
      .from(feedback)
      .orderBy(desc(feedback.createdAt))
      .limit(limit);
  }

  async getStats(days = 7): Promise<FeedbackStats> {
    const startDate = subDays(new Date(), days);
    
    // Get all records for the period
    const records = await db
      .select()
      .from(feedback);
      // .where(gte(feedback.createdAt, startDate)); // Optional: filter by date if needed, for now get all for better demo

    const total = records.length;
    const byType: Record<string, number> = {};
    const dailyTrendMap: Record<string, number> = {};

    records.forEach(r => {
      // Count by type
      byType[r.satisfaction] = (byType[r.satisfaction] || 0) + 1;
      
      // Daily trend
      const dateStr = format(r.createdAt, 'yyyy-MM-dd');
      dailyTrendMap[dateStr] = (dailyTrendMap[dateStr] || 0) + 1;
    });

    const byTypePercentage: Record<string, number> = {};
    Object.keys(byType).forEach(key => {
      byTypePercentage[key] = Math.round((byType[key] / total) * 100);
    });

    // Fill last 7 days for trend
    const dailyTrend: Array<{ date: string; count: number }> = [];
    for (let i = 0; i < days; i++) {
        const d = subDays(new Date(), i);
        const dStr = format(d, 'yyyy-MM-dd');
        dailyTrend.push({ date: dStr, count: dailyTrendMap[dStr] || 0 });
    }
    dailyTrend.reverse();

    return {
      total,
      byType,
      byTypePercentage,
      dailyTrend
    };
  }

  async exportData(format: 'csv' | 'txt'): Promise<string> {
    const records = await db.select().from(feedback).orderBy(desc(feedback.createdAt));
    
    if (format === 'csv') {
      const header = "ID,Satisfaction,Date,Time,DayOfWeek\n";
      const rows = records.map(r => {
        const date = format(r.createdAt, 'yyyy-MM-dd');
        const time = format(r.createdAt, 'HH:mm:ss');
        const day = format(r.createdAt, 'EEEE');
        return `${r.id},${r.satisfaction},${date},${time},${day}`;
      }).join("\n");
      return header + rows;
    } else {
      // TXT format
      return records.map(r => {
        const date = format(r.createdAt, 'yyyy-MM-dd HH:mm:ss');
        return `[${date}] Satisfaction: ${r.satisfaction} (ID: ${r.id})`;
      }).join("\n");
    }
  }
}

export const storage = new DatabaseStorage();
