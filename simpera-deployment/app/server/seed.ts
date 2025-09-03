import { db } from "./db";
import { users } from "@shared/schema";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

export async function seedDatabase() {
  console.log("🌱 Starting database seeding...");
  
  try {
    // Create demo users
    const demoUsers = [
      {
        id: "admin-demo",
        username: "admin",
        password: await hashPassword("admin123"),
        fullName: "Administrator SIMPERA",
        role: "admin" as const,
      },
      {
        id: "pa-tutuyan-demo", 
        username: "patutuyan",
        password: await hashPassword("pa123"),
        fullName: "Petugas PA Tutuyan",
        role: "pa_tutuyan" as const,
      },
      {
        id: "pemda-demo",
        username: "pemda", 
        password: await hashPassword("pemda123"),
        fullName: "Petugas Pemda Boltim",
        role: "pemda_boltim" as const,
      }
    ];

    // Insert demo users
    for (const user of demoUsers) {
      try {
        await db.insert(users).values(user).onConflictDoUpdate({
          target: users.id,
          set: {
            password: user.password,
            fullName: user.fullName,
            role: user.role,
          },
        });
        console.log(`✅ Created/updated user: ${user.username} (${user.role})`);
      } catch (error) {
        console.log(`⚠️  User ${user.username} might already exist, skipping...`);
      }
    }

    console.log("🎉 Database seeding completed successfully!");
    console.log("\n📋 Demo Accounts Created:");
    console.log("Admin: username=admin, password=admin123");
    console.log("PA Tutuyan: username=patutuyan, password=pa123"); 
    console.log("Pemda Boltim: username=pemda, password=pemda123");

  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}