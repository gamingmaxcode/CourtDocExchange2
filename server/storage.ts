import { 
  users, 
  documents, 
  notifications, 
  chatMessages, 
  asnPermits, 
  ptspMeetings,
  asnDocuments,
  type User, 
  type InsertUser,
  type Document,
  type InsertDocument,
  type Notification,
  type InsertNotification,
  type ChatMessage,
  type InsertChatMessage,
  type AsnPermit,
  type InsertAsnPermit,
  type PtspMeeting,
  type InsertPtspMeeting,
  type AsnDocument,
  type InsertAsnDocument
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, or, and } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Document operations
  createDocument(document: InsertDocument & { uploaderId: string }): Promise<Document>;
  getDocuments(): Promise<Document[]>;
  getDocumentById(id: string): Promise<Document | undefined>;
  updateDocumentStatus(id: string, status: string): Promise<void>;
  
  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotificationsByUser(userId: string): Promise<Notification[]>;
  markNotificationAsRead(id: string): Promise<void>;
  
  // Chat operations
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getChatMessages(user1Id: string, user2Id: string): Promise<ChatMessage[]>;
  markMessageAsRead(id: string): Promise<void>;
  
  // ASN Permit operations
  createAsnPermit(permit: InsertAsnPermit & { uploaderId: string }): Promise<AsnPermit>;
  getAsnPermits(): Promise<AsnPermit[]>;
  updateAsnPermitStatus(id: string, status: string): Promise<void>;
  
  // PTSP Meeting operations
  createPtspMeeting(meeting: InsertPtspMeeting & { createdById: string }): Promise<PtspMeeting>;
  getPtspMeetings(): Promise<PtspMeeting[]>;
  
  // ASN Document operations
  createAsnDocument(document: InsertAsnDocument & { uploaderId: string }): Promise<AsnDocument>;
  getAsnDocuments(): Promise<AsnDocument[]>;
  getAsnDocumentById(id: string): Promise<AsnDocument | undefined>;
  updateAsnDocumentStatus(id: string, status: string): Promise<void>;
  
  sessionStore: session.SessionStore;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.SessionStore;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createDocument(document: InsertDocument & { uploaderId: string }): Promise<Document> {
    const [doc] = await db
      .insert(documents)
      .values(document)
      .returning();
    return doc;
  }

  async getDocuments(): Promise<Document[]> {
    return await db.select().from(documents).orderBy(desc(documents.createdAt));
  }

  async getDocumentById(id: string): Promise<Document | undefined> {
    const [doc] = await db.select().from(documents).where(eq(documents.id, id));
    return doc || undefined;
  }

  async updateDocumentStatus(id: string, status: string): Promise<void> {
    await db
      .update(documents)
      .set({ status: status as any })
      .where(eq(documents.id, id));
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [notif] = await db
      .insert(notifications)
      .values(notification)
      .returning();
    return notif;
  }

  async getNotificationsByUser(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.recipientId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [msg] = await db
      .insert(chatMessages)
      .values(message)
      .returning();
    return msg;
  }

  async getChatMessages(user1Id: string, user2Id: string): Promise<ChatMessage[]> {
    return await db
      .select()
      .from(chatMessages)
      .where(
        or(
          and(eq(chatMessages.senderId, user1Id), eq(chatMessages.recipientId, user2Id)),
          and(eq(chatMessages.senderId, user2Id), eq(chatMessages.recipientId, user1Id))
        )
      )
      .orderBy(chatMessages.createdAt);
  }

  async markMessageAsRead(id: string): Promise<void> {
    await db
      .update(chatMessages)
      .set({ isRead: true })
      .where(eq(chatMessages.id, id));
  }

  async createAsnPermit(permit: InsertAsnPermit & { uploaderId: string }): Promise<AsnPermit> {
    const [asnPermit] = await db
      .insert(asnPermits)
      .values(permit)
      .returning();
    return asnPermit;
  }

  async getAsnPermits(): Promise<AsnPermit[]> {
    return await db.select().from(asnPermits).orderBy(desc(asnPermits.createdAt));
  }

  async updateAsnPermitStatus(id: string, status: string): Promise<void> {
    await db
      .update(asnPermits)
      .set({ status: status as any })
      .where(eq(asnPermits.id, id));
  }

  async createPtspMeeting(meeting: InsertPtspMeeting & { createdById: string }): Promise<PtspMeeting> {
    const [ptspMeeting] = await db
      .insert(ptspMeetings)
      .values(meeting)
      .returning();
    return ptspMeeting;
  }

  async getPtspMeetings(): Promise<PtspMeeting[]> {
    return await db.select().from(ptspMeetings).orderBy(desc(ptspMeetings.createdAt));
  }

  async createAsnDocument(document: InsertAsnDocument & { uploaderId: string }): Promise<AsnDocument> {
    const [asnDoc] = await db
      .insert(asnDocuments)
      .values(document)
      .returning();
    return asnDoc;
  }

  async getAsnDocuments(): Promise<AsnDocument[]> {
    return await db.select().from(asnDocuments).orderBy(desc(asnDocuments.createdAt));
  }

  async getAsnDocumentById(id: string): Promise<AsnDocument | undefined> {
    const [doc] = await db.select().from(asnDocuments).where(eq(asnDocuments.id, id));
    return doc || undefined;
  }

  async updateAsnDocumentStatus(id: string, status: string): Promise<void> {
    await db
      .update(asnDocuments)
      .set({ status: status as any })
      .where(eq(asnDocuments.id, id));
  }
}

import { pool } from "./db";
export const storage = new DatabaseStorage();
