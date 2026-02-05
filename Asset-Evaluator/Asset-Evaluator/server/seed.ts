import { db } from "./db";
import { feedback } from "@shared/schema";
import { subDays, subHours } from "date-fns";

async function seed() {
  const count = await db.select().from(feedback);
  if (count.length > 0) return;

  console.log("Seeding feedback data...");
  const records = [];
  const types = ['very_satisfied', 'very_satisfied', 'very_satisfied', 'satisfied', 'satisfied', 'unsatisfied'];
  
  for (let i = 0; i < 50; i++) {
    const daysAgo = Math.floor(Math.random() * 7);
    const hoursAgo = Math.floor(Math.random() * 24);
    const date = subHours(subDays(new Date(), daysAgo), hoursAgo);
    const type = types[Math.floor(Math.random() * types.length)];
    
    records.push({
      satisfaction: type,
      createdAt: date,
    });
  }

  await db.insert(feedback).values(records);
  console.log("Seeded 50 records");
}

seed().catch(console.error).finally(() => process.exit(0));
