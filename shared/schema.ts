import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, jsonb, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name"),
  email: text("email"),
  unit: text("unit"),
  role: varchar("role", { enum: ["admin", "pa_tutuyan", "pemda_boltim"] }).notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  uploaderId: varchar("uploader_id").notNull().references(() => users.id),
  files: jsonb("files").$type<Array<{
    name: string;
    path: string;
    type: string;
    size: number;
  }>>().notNull(),
  caseClassification: varchar("case_classification", { 
    enum: ["cerai_talak", "cerai_gugat", "dispensasi_kawin", "itsbat_nikah"] 
  }).notNull(),
  caseNumber: text("case_number").notNull(),
  plaintiff: text("plaintiff").notNull(),
  defendant: text("defendant").notNull(),
  involvedASN: jsonb("involved_asn").$type<string[]>().notNull(),
  verdict: text("verdict"),
  bhtDate: text("bht_date"),
  status: varchar("status", { enum: ["pending", "sent", "received", "processed"] }).default("pending"),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").notNull().references(() => users.id),
  recipientId: varchar("recipient_id").notNull().references(() => users.id),
  type: varchar("type", { enum: ["document", "notification", "divorce_permit"] }).notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  priority: varchar("priority", { enum: ["normal", "penting", "mendesak"] }).default("normal"),
  attachments: jsonb("attachments").$type<Array<{
    name: string;
    path: string;
    type: string;
    size: number;
  }>>(),
  documentId: varchar("document_id").references(() => documents.id),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").notNull().references(() => users.id),
  recipientId: varchar("recipient_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

export const asnPermits = pgTable("asn_permits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  uploaderId: varchar("uploader_id").notNull().references(() => users.id),
  fullName: text("full_name").notNull(),
  nip: text("nip").notNull(),
  birthPlace: text("birth_place").notNull(),
  birthDate: text("birth_date").notNull(),
  workUnit: text("work_unit").notNull(),
  position: text("position").notNull(),
  files: jsonb("files").$type<Array<{
    name: string;
    path: string;
    type: string;
    size: number;
    category: 'permit' | 'support_statement' | 'salary_slip';
  }>>(),
  status: varchar("status", { enum: ["pending", "approved", "rejected"] }).default("pending"),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

export const ptspMeetings = pgTable("ptsp_meetings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  zoomLink: text("zoom_link").notNull(),
  scheduledAt: timestamp("scheduled_at").notNull(),
  createdById: varchar("created_by_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

export const asnDocuments = pgTable("asn_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  uploaderId: varchar("uploader_id").notNull().references(() => users.id),
  type: varchar("type", { enum: ["surat_keterangan", "izin_cerai"] }).notNull(),
  
  // Data ASN
  asnName: text("asn_name"),
  nipAsn: text("nip_asn"),
  keterangan: text("keterangan"),
  
  // Data untuk izin cerai
  namaLengkap: text("nama_lengkap"),
  nip: text("nip"),
  tempatLahir: text("tempat_lahir"),
  tanggalLahir: text("tanggal_lahir"),
  satuanKerja: text("satuan_kerja"),
  jabatan: text("jabatan"),
  tanggalBht: text("tanggal_bht"),
  
  // File paths
  files: jsonb("files").$type<Array<{
    name: string;
    path: string;
    type: string;
    size: number;
    category: 'main' | 'pernyataan' | 'slip_gaji';
  }>>(),
  
  status: varchar("status", { enum: ["pending", "approved", "rejected"] }).default("pending"),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

export const systemSettings = pgTable("system_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  userName: text("user_name").notNull(),
  action: text("action").notNull(),
  details: text("details").notNull(),
  ipAddress: text("ip_address"),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  documents: many(documents),
  sentNotifications: many(notifications, { relationName: "sender" }),
  receivedNotifications: many(notifications, { relationName: "recipient" }),
  sentMessages: many(chatMessages, { relationName: "sender" }),
  receivedMessages: many(chatMessages, { relationName: "recipient" }),
  asnPermits: many(asnPermits),
  ptspMeetings: many(ptspMeetings),
  asnDocuments: many(asnDocuments),
}));

export const documentsRelations = relations(documents, ({ one, many }) => ({
  uploader: one(users, {
    fields: [documents.uploaderId],
    references: [users.id],
  }),
  notifications: many(notifications),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  sender: one(users, {
    fields: [notifications.senderId],
    references: [users.id],
    relationName: "sender",
  }),
  recipient: one(users, {
    fields: [notifications.recipientId],
    references: [users.id],
    relationName: "recipient",
  }),
  document: one(documents, {
    fields: [notifications.documentId],
    references: [documents.id],
  }),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  sender: one(users, {
    fields: [chatMessages.senderId],
    references: [users.id],
    relationName: "sender",
  }),
  recipient: one(users, {
    fields: [chatMessages.recipientId],
    references: [users.id],
    relationName: "recipient",
  }),
}));

export const asnPermitsRelations = relations(asnPermits, ({ one }) => ({
  uploader: one(users, {
    fields: [asnPermits.uploaderId],
    references: [users.id],
  }),
}));

export const ptspMeetingsRelations = relations(ptspMeetings, ({ one }) => ({
  createdBy: one(users, {
    fields: [ptspMeetings.createdById],
    references: [users.id],
  }),
}));

export const asnDocumentsRelations = relations(asnDocuments, ({ one }) => ({
  uploader: one(users, {
    fields: [asnDocuments.uploaderId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  uploaderId: true,
  createdAt: true,
  status: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
  isRead: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
  isRead: true,
});

export const insertAsnPermitSchema = createInsertSchema(asnPermits).omit({
  id: true,
  uploaderId: true,
  createdAt: true,
  status: true,
});

export const insertPtspMeetingSchema = createInsertSchema(ptspMeetings).omit({
  id: true,
  createdAt: true,
});

export const insertSystemSettingsSchema = createInsertSchema(systemSettings).omit({
  id: true,
  updatedAt: true,
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  createdAt: true,
});

export const insertAsnDocumentSchema = createInsertSchema(asnDocuments).omit({
  id: true,
  uploaderId: true,
  createdAt: true,
  status: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type AsnPermit = typeof asnPermits.$inferSelect;
export type InsertAsnPermit = z.infer<typeof insertAsnPermitSchema>;
export type PtspMeeting = typeof ptspMeetings.$inferSelect;
export type InsertPtspMeeting = z.infer<typeof insertPtspMeetingSchema>;

export type AsnDocument = typeof asnDocuments.$inferSelect;
export type InsertAsnDocument = z.infer<typeof insertAsnDocumentSchema>;
export type SystemSetting = typeof systemSettings.$inferSelect;
export type InsertSystemSetting = z.infer<typeof insertSystemSettingsSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
