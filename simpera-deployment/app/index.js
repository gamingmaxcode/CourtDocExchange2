var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  asnDocuments: () => asnDocuments,
  asnDocumentsRelations: () => asnDocumentsRelations,
  asnPermits: () => asnPermits,
  asnPermitsRelations: () => asnPermitsRelations,
  auditLogs: () => auditLogs,
  chatMessages: () => chatMessages,
  chatMessagesRelations: () => chatMessagesRelations,
  documents: () => documents,
  documentsRelations: () => documentsRelations,
  insertAsnDocumentSchema: () => insertAsnDocumentSchema,
  insertAsnPermitSchema: () => insertAsnPermitSchema,
  insertAuditLogSchema: () => insertAuditLogSchema,
  insertChatMessageSchema: () => insertChatMessageSchema,
  insertDocumentSchema: () => insertDocumentSchema,
  insertNotificationSchema: () => insertNotificationSchema,
  insertPtspMeetingSchema: () => insertPtspMeetingSchema,
  insertSystemSettingsSchema: () => insertSystemSettingsSchema,
  insertUserSchema: () => insertUserSchema,
  notifications: () => notifications,
  notificationsRelations: () => notificationsRelations,
  ptspMeetings: () => ptspMeetings,
  ptspMeetingsRelations: () => ptspMeetingsRelations,
  systemSettings: () => systemSettings,
  users: () => users,
  usersRelations: () => usersRelations
});
import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
var users, documents, notifications, chatMessages, asnPermits, ptspMeetings, asnDocuments, systemSettings, auditLogs, usersRelations, documentsRelations, notificationsRelations, chatMessagesRelations, asnPermitsRelations, ptspMeetingsRelations, asnDocumentsRelations, insertUserSchema, insertDocumentSchema, insertNotificationSchema, insertChatMessageSchema, insertAsnPermitSchema, insertPtspMeetingSchema, insertSystemSettingsSchema, insertAuditLogSchema, insertAsnDocumentSchema;
var init_schema = __esm({
  "shared/schema.ts"() {
    "use strict";
    users = pgTable("users", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      username: text("username").notNull().unique(),
      password: text("password").notNull(),
      fullName: text("full_name"),
      email: text("email"),
      unit: text("unit"),
      role: varchar("role", { enum: ["admin", "pa_tutuyan", "pemda_boltim"] }).notNull(),
      createdAt: timestamp("created_at").default(sql`now()`).notNull()
    });
    documents = pgTable("documents", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      uploaderId: varchar("uploader_id").notNull().references(() => users.id),
      files: jsonb("files").$type().notNull(),
      caseClassification: varchar("case_classification", {
        enum: ["cerai_talak", "cerai_gugat", "dispensasi_kawin", "itsbat_nikah"]
      }).notNull(),
      caseNumber: text("case_number").notNull(),
      plaintiff: text("plaintiff").notNull(),
      defendant: text("defendant").notNull(),
      involvedASN: jsonb("involved_asn").$type().notNull(),
      verdict: text("verdict"),
      bhtDate: text("bht_date"),
      status: varchar("status", { enum: ["pending", "sent", "received", "processed"] }).default("pending"),
      createdAt: timestamp("created_at").default(sql`now()`).notNull()
    });
    notifications = pgTable("notifications", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      senderId: varchar("sender_id").notNull().references(() => users.id),
      recipientId: varchar("recipient_id").notNull().references(() => users.id),
      type: varchar("type", { enum: ["document", "notification", "divorce_permit"] }).notNull(),
      title: text("title").notNull(),
      content: text("content").notNull(),
      priority: varchar("priority", { enum: ["normal", "penting", "mendesak"] }).default("normal"),
      attachments: jsonb("attachments").$type(),
      documentId: varchar("document_id").references(() => documents.id),
      isRead: boolean("is_read").default(false),
      createdAt: timestamp("created_at").default(sql`now()`).notNull()
    });
    chatMessages = pgTable("chat_messages", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      senderId: varchar("sender_id").notNull().references(() => users.id),
      recipientId: varchar("recipient_id").notNull().references(() => users.id),
      message: text("message").notNull(),
      isRead: boolean("is_read").default(false),
      createdAt: timestamp("created_at").default(sql`now()`).notNull()
    });
    asnPermits = pgTable("asn_permits", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      uploaderId: varchar("uploader_id").notNull().references(() => users.id),
      fullName: text("full_name").notNull(),
      nip: text("nip").notNull(),
      birthPlace: text("birth_place").notNull(),
      birthDate: text("birth_date").notNull(),
      workUnit: text("work_unit").notNull(),
      position: text("position").notNull(),
      files: jsonb("files").$type(),
      status: varchar("status", { enum: ["pending", "approved", "rejected"] }).default("pending"),
      createdAt: timestamp("created_at").default(sql`now()`).notNull()
    });
    ptspMeetings = pgTable("ptsp_meetings", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      title: text("title").notNull(),
      description: text("description"),
      zoomLink: text("zoom_link").notNull(),
      scheduledAt: timestamp("scheduled_at").notNull(),
      createdById: varchar("created_by_id").notNull().references(() => users.id),
      createdAt: timestamp("created_at").default(sql`now()`).notNull()
    });
    asnDocuments = pgTable("asn_documents", {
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
      files: jsonb("files").$type(),
      status: varchar("status", { enum: ["pending", "approved", "rejected"] }).default("pending"),
      createdAt: timestamp("created_at").default(sql`now()`).notNull()
    });
    systemSettings = pgTable("system_settings", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      key: text("key").notNull().unique(),
      value: jsonb("value").notNull(),
      updatedAt: timestamp("updated_at").default(sql`now()`).notNull()
    });
    auditLogs = pgTable("audit_logs", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      userId: varchar("user_id").references(() => users.id),
      userName: text("user_name").notNull(),
      action: text("action").notNull(),
      details: text("details").notNull(),
      ipAddress: text("ip_address"),
      createdAt: timestamp("created_at").default(sql`now()`).notNull()
    });
    usersRelations = relations(users, ({ many }) => ({
      documents: many(documents),
      sentNotifications: many(notifications, { relationName: "sender" }),
      receivedNotifications: many(notifications, { relationName: "recipient" }),
      sentMessages: many(chatMessages, { relationName: "sender" }),
      receivedMessages: many(chatMessages, { relationName: "recipient" }),
      asnPermits: many(asnPermits),
      ptspMeetings: many(ptspMeetings),
      asnDocuments: many(asnDocuments)
    }));
    documentsRelations = relations(documents, ({ one, many }) => ({
      uploader: one(users, {
        fields: [documents.uploaderId],
        references: [users.id]
      }),
      notifications: many(notifications)
    }));
    notificationsRelations = relations(notifications, ({ one }) => ({
      sender: one(users, {
        fields: [notifications.senderId],
        references: [users.id],
        relationName: "sender"
      }),
      recipient: one(users, {
        fields: [notifications.recipientId],
        references: [users.id],
        relationName: "recipient"
      }),
      document: one(documents, {
        fields: [notifications.documentId],
        references: [documents.id]
      })
    }));
    chatMessagesRelations = relations(chatMessages, ({ one }) => ({
      sender: one(users, {
        fields: [chatMessages.senderId],
        references: [users.id],
        relationName: "sender"
      }),
      recipient: one(users, {
        fields: [chatMessages.recipientId],
        references: [users.id],
        relationName: "recipient"
      })
    }));
    asnPermitsRelations = relations(asnPermits, ({ one }) => ({
      uploader: one(users, {
        fields: [asnPermits.uploaderId],
        references: [users.id]
      })
    }));
    ptspMeetingsRelations = relations(ptspMeetings, ({ one }) => ({
      createdBy: one(users, {
        fields: [ptspMeetings.createdById],
        references: [users.id]
      })
    }));
    asnDocumentsRelations = relations(asnDocuments, ({ one }) => ({
      uploader: one(users, {
        fields: [asnDocuments.uploaderId],
        references: [users.id]
      })
    }));
    insertUserSchema = createInsertSchema(users).omit({
      id: true,
      createdAt: true
    });
    insertDocumentSchema = createInsertSchema(documents).omit({
      id: true,
      uploaderId: true,
      createdAt: true,
      status: true
    });
    insertNotificationSchema = createInsertSchema(notifications).omit({
      id: true,
      createdAt: true,
      isRead: true
    });
    insertChatMessageSchema = createInsertSchema(chatMessages).omit({
      id: true,
      createdAt: true,
      isRead: true
    });
    insertAsnPermitSchema = createInsertSchema(asnPermits).omit({
      id: true,
      uploaderId: true,
      createdAt: true,
      status: true
    });
    insertPtspMeetingSchema = createInsertSchema(ptspMeetings).omit({
      id: true,
      createdAt: true
    });
    insertSystemSettingsSchema = createInsertSchema(systemSettings).omit({
      id: true,
      updatedAt: true
    });
    insertAuditLogSchema = createInsertSchema(auditLogs).omit({
      id: true,
      createdAt: true
    });
    insertAsnDocumentSchema = createInsertSchema(asnDocuments).omit({
      id: true,
      uploaderId: true,
      createdAt: true,
      status: true
    });
  }
});

// server/db.ts
import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
var pool, db;
var init_db = __esm({
  "server/db.ts"() {
    "use strict";
    init_schema();
    neonConfig.webSocketConstructor = ws;
    if (!process.env.DATABASE_URL) {
      throw new Error(
        "DATABASE_URL must be set. Did you forget to provision a database?"
      );
    }
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
    db = drizzle({ client: pool, schema: schema_exports });
  }
});

// server/storage.ts
import { eq, desc, or, and } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
var PostgresSessionStore, DatabaseStorage, storage;
var init_storage = __esm({
  "server/storage.ts"() {
    "use strict";
    init_schema();
    init_db();
    PostgresSessionStore = connectPg(session);
    DatabaseStorage = class {
      sessionStore;
      constructor() {
        this.sessionStore = new PostgresSessionStore({
          pool,
          createTableIfMissing: true
        });
      }
      async getUser(id) {
        const [user] = await db.select().from(users).where(eq(users.id, id));
        return user || void 0;
      }
      async getUserByUsername(username) {
        const [user] = await db.select().from(users).where(eq(users.username, username));
        return user || void 0;
      }
      async createUser(insertUser) {
        const [user] = await db.insert(users).values(insertUser).returning();
        return user;
      }
      async createDocument(document) {
        const [doc] = await db.insert(documents).values(document).returning();
        return doc;
      }
      async getDocuments() {
        return await db.select().from(documents).orderBy(desc(documents.createdAt));
      }
      async getDocumentById(id) {
        const [doc] = await db.select().from(documents).where(eq(documents.id, id));
        return doc || void 0;
      }
      async updateDocumentStatus(id, status) {
        await db.update(documents).set({ status }).where(eq(documents.id, id));
      }
      async createNotification(notification) {
        const [notif] = await db.insert(notifications).values(notification).returning();
        return notif;
      }
      async getNotificationsByUser(userId) {
        return await db.select().from(notifications).where(eq(notifications.recipientId, userId)).orderBy(desc(notifications.createdAt));
      }
      async markNotificationAsRead(id) {
        await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id));
      }
      async createChatMessage(message) {
        const [msg] = await db.insert(chatMessages).values(message).returning();
        return msg;
      }
      async getChatMessages(user1Id, user2Id) {
        return await db.select().from(chatMessages).where(
          or(
            and(eq(chatMessages.senderId, user1Id), eq(chatMessages.recipientId, user2Id)),
            and(eq(chatMessages.senderId, user2Id), eq(chatMessages.recipientId, user1Id))
          )
        ).orderBy(chatMessages.createdAt);
      }
      async markMessageAsRead(id) {
        await db.update(chatMessages).set({ isRead: true }).where(eq(chatMessages.id, id));
      }
      async createAsnPermit(permit) {
        const [asnPermit] = await db.insert(asnPermits).values(permit).returning();
        return asnPermit;
      }
      async getAsnPermits() {
        return await db.select().from(asnPermits).orderBy(desc(asnPermits.createdAt));
      }
      async updateAsnPermitStatus(id, status) {
        await db.update(asnPermits).set({ status }).where(eq(asnPermits.id, id));
      }
      async createPtspMeeting(meeting) {
        const [ptspMeeting] = await db.insert(ptspMeetings).values(meeting).returning();
        return ptspMeeting;
      }
      async getPtspMeetings() {
        return await db.select().from(ptspMeetings).orderBy(desc(ptspMeetings.createdAt));
      }
      async createAsnDocument(document) {
        const [asnDoc] = await db.insert(asnDocuments).values(document).returning();
        return asnDoc;
      }
      async getAsnDocuments() {
        return await db.select().from(asnDocuments).orderBy(desc(asnDocuments.createdAt));
      }
      async getAsnDocumentById(id) {
        const [doc] = await db.select().from(asnDocuments).where(eq(asnDocuments.id, id));
        return doc || void 0;
      }
      async updateAsnDocumentStatus(id, status) {
        await db.update(asnDocuments).set({ status }).where(eq(asnDocuments.id, id));
      }
      // Admin operations
      async getAllUsers() {
        return await db.select().from(users).orderBy(desc(users.createdAt));
      }
      async updateUser(id, userData) {
        const [updatedUser] = await db.update(users).set(userData).where(eq(users.id, id)).returning();
        return updatedUser || void 0;
      }
      async deleteUser(id) {
        const result = await db.delete(users).where(eq(users.id, id));
        return result.rowCount !== null && result.rowCount > 0;
      }
      async getSystemSettings() {
        return await db.select().from(systemSettings);
      }
      async updateSystemSettings(settings) {
        for (const setting of settings) {
          await db.insert(systemSettings).values({
            key: setting.key,
            value: setting.value
          }).onConflictDoUpdate({
            target: systemSettings.key,
            set: {
              value: setting.value,
              updatedAt: /* @__PURE__ */ new Date()
            }
          });
        }
      }
      async getAuditLogs() {
        return await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(100);
      }
      async createAuditLog(logData) {
        const [log2] = await db.insert(auditLogs).values(logData).returning();
        return log2;
      }
    };
    storage = new DatabaseStorage();
  }
});

// server/auth.ts
var auth_exports = {};
__export(auth_exports, {
  hashPassword: () => hashPassword,
  setupAuth: () => setupAuth
});
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import session2 from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const buf = await scryptAsync(password, salt, 64);
  return `${buf.toString("hex")}.${salt}`;
}
async function comparePasswords(supplied, stored) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = await scryptAsync(supplied, salt, 64);
  return timingSafeEqual(hashedBuf, suppliedBuf);
}
function setupAuth(app2) {
  const sessionSettings = {
    secret: process.env.SESSION_SECRET || "simpera-secret-key-2024",
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
    cookie: {
      maxAge: 24 * 60 * 60 * 1e3
      // 24 hours
    }
  };
  app2.set("trust proxy", 1);
  app2.use(session2(sessionSettings));
  app2.use(passport.initialize());
  app2.use(passport.session());
  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user || !await comparePasswords(password, user.password)) {
          return done(null, false);
        } else {
          return done(null, user);
        }
      } catch (error) {
        return done(error);
      }
    })
  );
  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });
  app2.post("/api/login", async (req, res, next) => {
    const { username, password, captcha, captchaKey } = req.body;
    const sessionCaptcha = req.session.captchaData?.[captchaKey];
    if (!sessionCaptcha || sessionCaptcha.toLowerCase() !== captcha.toLowerCase()) {
      return res.status(400).json({ message: "Kode keamanan tidak valid" });
    }
    if (req.session.captchaData) {
      delete req.session.captchaData[captchaKey];
    }
    passport.authenticate("local", (err, user, info) => {
      if (err) return next(err);
      if (!user) return res.status(400).json({ message: "Username atau password salah" });
      req.logIn(user, (err2) => {
        if (err2) return next(err2);
        res.status(200).json(user);
      });
    })(req, res, next);
  });
  app2.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });
  app2.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    res.json(req.user);
  });
}
var scryptAsync;
var init_auth = __esm({
  "server/auth.ts"() {
    "use strict";
    init_storage();
    scryptAsync = promisify(scrypt);
  }
});

// server/objectAcl.ts
var objectAcl_exports = {};
__export(objectAcl_exports, {
  ObjectAccessGroupType: () => ObjectAccessGroupType,
  ObjectPermission: () => ObjectPermission,
  canAccessObject: () => canAccessObject,
  getObjectAclPolicy: () => getObjectAclPolicy,
  setObjectAclPolicy: () => setObjectAclPolicy
});
function isPermissionAllowed(requested, granted) {
  if (requested === "read" /* READ */) {
    return ["read" /* READ */, "write" /* WRITE */].includes(granted);
  }
  return granted === "write" /* WRITE */;
}
function createObjectAccessGroup(group) {
  switch (group.type) {
    // Implement the case for each type of access group to instantiate.
    //
    // For example:
    // case "USER_LIST":
    //   return new UserListAccessGroup(group.id);
    // case "EMAIL_DOMAIN":
    //   return new EmailDomainAccessGroup(group.id);
    // case "GROUP_MEMBER":
    //   return new GroupMemberAccessGroup(group.id);
    // case "SUBSCRIBER":
    //   return new SubscriberAccessGroup(group.id);
    default:
      throw new Error(`Unknown access group type: ${group.type}`);
  }
}
async function setObjectAclPolicy(objectFile, aclPolicy) {
  const [exists] = await objectFile.exists();
  if (!exists) {
    throw new Error(`Object not found: ${objectFile.name}`);
  }
  await objectFile.setMetadata({
    metadata: {
      [ACL_POLICY_METADATA_KEY]: JSON.stringify(aclPolicy)
    }
  });
}
async function getObjectAclPolicy(objectFile) {
  const [metadata] = await objectFile.getMetadata();
  const aclPolicy = metadata?.metadata?.[ACL_POLICY_METADATA_KEY];
  if (!aclPolicy) {
    return null;
  }
  return JSON.parse(aclPolicy);
}
async function canAccessObject({
  userId,
  objectFile,
  requestedPermission
}) {
  const aclPolicy = await getObjectAclPolicy(objectFile);
  if (!aclPolicy) {
    return false;
  }
  if (aclPolicy.visibility === "public" && requestedPermission === "read" /* READ */) {
    return true;
  }
  if (!userId) {
    return false;
  }
  if (aclPolicy.owner === userId) {
    return true;
  }
  for (const rule of aclPolicy.aclRules || []) {
    const accessGroup = createObjectAccessGroup(rule.group);
    if (await accessGroup.hasMember(userId) && isPermissionAllowed(requestedPermission, rule.permission)) {
      return true;
    }
  }
  return false;
}
var ACL_POLICY_METADATA_KEY, ObjectAccessGroupType, ObjectPermission;
var init_objectAcl = __esm({
  "server/objectAcl.ts"() {
    "use strict";
    ACL_POLICY_METADATA_KEY = "custom:aclPolicy";
    ObjectAccessGroupType = /* @__PURE__ */ ((ObjectAccessGroupType2) => {
      return ObjectAccessGroupType2;
    })(ObjectAccessGroupType || {});
    ObjectPermission = /* @__PURE__ */ ((ObjectPermission2) => {
      ObjectPermission2["READ"] = "read";
      ObjectPermission2["WRITE"] = "write";
      return ObjectPermission2;
    })(ObjectPermission || {});
  }
});

// server/objectStorage.ts
var objectStorage_exports = {};
__export(objectStorage_exports, {
  ObjectNotFoundError: () => ObjectNotFoundError,
  ObjectStorageService: () => ObjectStorageService,
  objectStorageClient: () => objectStorageClient
});
import { Storage } from "@google-cloud/storage";
import { randomUUID } from "crypto";
function parseObjectPath(path4) {
  if (!path4.startsWith("/")) {
    path4 = `/${path4}`;
  }
  const pathParts = path4.split("/");
  if (pathParts.length < 3) {
    throw new Error("Invalid path: must contain at least a bucket name");
  }
  const bucketName = pathParts[1];
  const objectName = pathParts.slice(2).join("/");
  return {
    bucketName,
    objectName
  };
}
async function signObjectURL({
  bucketName,
  objectName,
  method,
  ttlSec
}) {
  const request = {
    bucket_name: bucketName,
    object_name: objectName,
    method,
    expires_at: new Date(Date.now() + ttlSec * 1e3).toISOString()
  };
  const response = await fetch(
    `${REPLIT_SIDECAR_ENDPOINT}/object-storage/signed-object-url`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(request)
    }
  );
  if (!response.ok) {
    throw new Error(
      `Failed to sign object URL, errorcode: ${response.status}, make sure you're running on Replit`
    );
  }
  const { signed_url: signedURL } = await response.json();
  return signedURL;
}
var REPLIT_SIDECAR_ENDPOINT, objectStorageClient, ObjectNotFoundError, ObjectStorageService;
var init_objectStorage = __esm({
  "server/objectStorage.ts"() {
    "use strict";
    init_objectAcl();
    REPLIT_SIDECAR_ENDPOINT = "http://127.0.0.1:1106";
    objectStorageClient = new Storage({
      credentials: {
        audience: "replit",
        subject_token_type: "access_token",
        token_url: `${REPLIT_SIDECAR_ENDPOINT}/token`,
        type: "external_account",
        credential_source: {
          url: `${REPLIT_SIDECAR_ENDPOINT}/credential`,
          format: {
            type: "json",
            subject_token_field_name: "access_token"
          }
        },
        universe_domain: "googleapis.com"
      },
      projectId: ""
    });
    ObjectNotFoundError = class _ObjectNotFoundError extends Error {
      constructor() {
        super("Object not found");
        this.name = "ObjectNotFoundError";
        Object.setPrototypeOf(this, _ObjectNotFoundError.prototype);
      }
    };
    ObjectStorageService = class {
      constructor() {
      }
      // Gets the public object search paths.
      getPublicObjectSearchPaths() {
        const pathsStr = process.env.PUBLIC_OBJECT_SEARCH_PATHS || "";
        const paths = Array.from(
          new Set(
            pathsStr.split(",").map((path4) => path4.trim()).filter((path4) => path4.length > 0)
          )
        );
        if (paths.length === 0) {
          throw new Error(
            "PUBLIC_OBJECT_SEARCH_PATHS not set. Create a bucket in 'Object Storage' tool and set PUBLIC_OBJECT_SEARCH_PATHS env var (comma-separated paths)."
          );
        }
        return paths;
      }
      // Gets the private object directory.
      getPrivateObjectDir() {
        const dir = process.env.PRIVATE_OBJECT_DIR || "";
        if (!dir) {
          throw new Error(
            "PRIVATE_OBJECT_DIR not set. Create a bucket in 'Object Storage' tool and set PRIVATE_OBJECT_DIR env var."
          );
        }
        return dir;
      }
      // Search for a public object from the search paths.
      async searchPublicObject(filePath) {
        for (const searchPath of this.getPublicObjectSearchPaths()) {
          const fullPath = `${searchPath}/${filePath}`;
          const { bucketName, objectName } = parseObjectPath(fullPath);
          const bucket = objectStorageClient.bucket(bucketName);
          const file = bucket.file(objectName);
          const [exists] = await file.exists();
          if (exists) {
            return file;
          }
        }
        return null;
      }
      // Downloads an object to the response.
      async downloadObject(file, res, cacheTtlSec = 3600) {
        try {
          const [metadata] = await file.getMetadata();
          const aclPolicy = await getObjectAclPolicy(file);
          const isPublic = aclPolicy?.visibility === "public";
          res.set({
            "Content-Type": metadata.contentType || "application/octet-stream",
            "Content-Length": metadata.size,
            "Cache-Control": `${isPublic ? "public" : "private"}, max-age=${cacheTtlSec}`
          });
          const stream = file.createReadStream();
          stream.on("error", (err) => {
            console.error("Stream error:", err);
            if (!res.headersSent) {
              res.status(500).json({ error: "Error streaming file" });
            }
          });
          stream.pipe(res);
        } catch (error) {
          console.error("Error downloading file:", error);
          if (!res.headersSent) {
            res.status(500).json({ error: "Error downloading file" });
          }
        }
      }
      // Gets the upload URL for an object entity.
      async getObjectEntityUploadURL() {
        const privateObjectDir = this.getPrivateObjectDir();
        if (!privateObjectDir) {
          throw new Error(
            "PRIVATE_OBJECT_DIR not set. Create a bucket in 'Object Storage' tool and set PRIVATE_OBJECT_DIR env var."
          );
        }
        const objectId = randomUUID();
        const fullPath = `${privateObjectDir}/uploads/${objectId}`;
        const { bucketName, objectName } = parseObjectPath(fullPath);
        return signObjectURL({
          bucketName,
          objectName,
          method: "PUT",
          ttlSec: 900
        });
      }
      // Gets the object entity file from the object path.
      async getObjectEntityFile(objectPath) {
        if (!objectPath.startsWith("/objects/")) {
          throw new ObjectNotFoundError();
        }
        const parts = objectPath.slice(1).split("/");
        if (parts.length < 2) {
          throw new ObjectNotFoundError();
        }
        const entityId = parts.slice(1).join("/");
        let entityDir = this.getPrivateObjectDir();
        if (!entityDir.endsWith("/")) {
          entityDir = `${entityDir}/`;
        }
        const objectEntityPath = `${entityDir}${entityId}`;
        const { bucketName, objectName } = parseObjectPath(objectEntityPath);
        const bucket = objectStorageClient.bucket(bucketName);
        const objectFile = bucket.file(objectName);
        const [exists] = await objectFile.exists();
        if (!exists) {
          throw new ObjectNotFoundError();
        }
        return objectFile;
      }
      normalizeObjectEntityPath(rawPath) {
        if (!rawPath.startsWith("https://storage.googleapis.com/")) {
          return rawPath;
        }
        const url = new URL(rawPath);
        const rawObjectPath = url.pathname;
        let objectEntityDir = this.getPrivateObjectDir();
        if (!objectEntityDir.endsWith("/")) {
          objectEntityDir = `${objectEntityDir}/`;
        }
        if (!rawObjectPath.startsWith(objectEntityDir)) {
          return rawObjectPath;
        }
        const entityId = rawObjectPath.slice(objectEntityDir.length);
        return `/objects/${entityId}`;
      }
      // Tries to set the ACL policy for the object entity and return the normalized path.
      async trySetObjectEntityAclPolicy(rawPath, aclPolicy) {
        const normalizedPath = this.normalizeObjectEntityPath(rawPath);
        if (!normalizedPath.startsWith("/")) {
          return normalizedPath;
        }
        const objectFile = await this.getObjectEntityFile(normalizedPath);
        await setObjectAclPolicy(objectFile, aclPolicy);
        return normalizedPath;
      }
      // Checks if the user can access the object entity.
      async canAccessObjectEntity({
        userId,
        objectFile,
        requestedPermission
      }) {
        return canAccessObject({
          userId,
          objectFile,
          requestedPermission: requestedPermission ?? "read" /* READ */
        });
      }
    };
  }
});

// server/seed.ts
var seed_exports = {};
__export(seed_exports, {
  seedDatabase: () => seedDatabase
});
import { scrypt as scrypt2, randomBytes as randomBytes2 } from "crypto";
import { promisify as promisify2 } from "util";
async function hashPassword2(password) {
  const salt = randomBytes2(16).toString("hex");
  const buf = await scryptAsync2(password, salt, 64);
  return `${buf.toString("hex")}.${salt}`;
}
async function seedDatabase() {
  console.log("\u{1F331} Starting database seeding...");
  try {
    const demoUsers = [
      {
        id: "admin-demo",
        username: "admin",
        password: await hashPassword2("admin123"),
        fullName: "Administrator SIMPERA",
        role: "admin"
      },
      {
        id: "pa-tutuyan-demo",
        username: "patutuyan",
        password: await hashPassword2("pa123"),
        fullName: "Petugas PA Tutuyan",
        role: "pa_tutuyan"
      },
      {
        id: "pemda-demo",
        username: "pemda",
        password: await hashPassword2("pemda123"),
        fullName: "Petugas Pemda Boltim",
        role: "pemda_boltim"
      }
    ];
    for (const user of demoUsers) {
      try {
        await db.insert(users).values(user).onConflictDoUpdate({
          target: users.id,
          set: {
            password: user.password,
            fullName: user.fullName,
            role: user.role
          }
        });
        console.log(`\u2705 Created/updated user: ${user.username} (${user.role})`);
      } catch (error) {
        console.log(`\u26A0\uFE0F  User ${user.username} might already exist, skipping...`);
      }
    }
    console.log("\u{1F389} Database seeding completed successfully!");
    console.log("\n\u{1F4CB} Demo Accounts Created:");
    console.log("Admin: username=admin, password=admin123");
    console.log("PA Tutuyan: username=patutuyan, password=pa123");
    console.log("Pemda Boltim: username=pemda, password=pemda123");
  } catch (error) {
    console.error("\u274C Error seeding database:", error);
    throw error;
  }
}
var scryptAsync2;
var init_seed = __esm({
  "server/seed.ts"() {
    "use strict";
    init_db();
    init_schema();
    scryptAsync2 = promisify2(scrypt2);
  }
});

// server/index.ts
import express2 from "express";

// server/routes.ts
init_auth();
init_storage();
init_schema();
import { createServer } from "http";
import multer from "multer";
import path from "path";
var upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 10 * 1024 * 1024
    // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [".pdf", ".docx", ".doc"];
    const fileExt = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error("File type not allowed"));
    }
  }
});
var asnDocUpload = multer({
  dest: "uploads/asn-documents/",
  limits: {
    fileSize: 10 * 1024 * 1024
    // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [".pdf", ".docx", ".doc", ".jpg", ".jpeg", ".png"];
    const fileExt = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error("File type not allowed"));
    }
  }
});
function requireAuth(req, res, next) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Authentication required" });
  }
  next();
}
async function registerRoutes(app2) {
  setupAuth(app2);
  app2.post("/api/documents", requireAuth, upload.array("files", 10), async (req, res) => {
    try {
      const files = req.files;
      if (!files || files.length === 0) {
        return res.status(400).json({ message: "At least one file is required" });
      }
      const fileData = files.map((file) => ({
        name: file.originalname,
        path: file.path,
        type: file.mimetype,
        size: file.size
      }));
      const documentData = insertDocumentSchema.parse({
        ...req.body,
        involvedASN: JSON.parse(req.body.involvedASN || "[]"),
        files: fileData,
        bhtDate: req.body.bhtDate || null
      });
      const document = await storage.createDocument({
        ...documentData,
        uploaderId: req.user.id
      });
      if (req.user.role === "pa_tutuyan") {
        await storage.createNotification({
          senderId: req.user.id,
          recipientId: "pemda-demo",
          // This should be dynamic
          type: "document",
          title: "Putusan Baru Diterima",
          content: `Putusan untuk perkara ${document.caseNumber} telah dikirim`,
          documentId: document.id
        });
      }
      res.status(201).json(document);
    } catch (error) {
      console.error("Document upload error:", error);
      res.status(500).json({ message: "Error uploading document" });
    }
  });
  app2.get("/api/documents", requireAuth, async (req, res) => {
    try {
      const documents2 = await storage.getDocuments();
      res.json(documents2);
    } catch (error) {
      res.status(500).json({ message: "Error fetching documents" });
    }
  });
  app2.post("/api/objects/upload", requireAuth, async (req, res) => {
    try {
      const { ObjectStorageService: ObjectStorageService2 } = await Promise.resolve().then(() => (init_objectStorage(), objectStorage_exports));
      const objectStorageService = new ObjectStorageService2();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ message: "Error getting upload URL" });
    }
  });
  app2.put("/api/attachments", requireAuth, async (req, res) => {
    try {
      const { ObjectStorageService: ObjectStorageService2 } = await Promise.resolve().then(() => (init_objectStorage(), objectStorage_exports));
      const objectStorageService = new ObjectStorageService2();
      if (!req.body.attachmentURL) {
        return res.status(400).json({ error: "attachmentURL is required" });
      }
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.attachmentURL,
        {
          owner: req.user.id,
          visibility: "public"
          // Make attachments public for easy sharing between users
        }
      );
      res.status(200).json({ objectPath });
    } catch (error) {
      console.error("Error setting attachment ACL:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.post("/api/attachments/update-acl", requireAuth, async (req, res) => {
    try {
      const { ObjectStorageService: ObjectStorageService2 } = await Promise.resolve().then(() => (init_objectStorage(), objectStorage_exports));
      const objectStorageService = new ObjectStorageService2();
      const { objectPath } = req.body;
      if (!objectPath) {
        return res.status(400).json({ error: "objectPath is required" });
      }
      const objectFile = await objectStorageService.getObjectEntityFile(objectPath);
      const { setObjectAclPolicy: setObjectAclPolicy2 } = await Promise.resolve().then(() => (init_objectAcl(), objectAcl_exports));
      await setObjectAclPolicy2(objectFile, {
        owner: req.user.id,
        visibility: "public"
        // Make public for sharing
      });
      res.status(200).json({ message: "ACL updated successfully" });
    } catch (error) {
      console.error("Error updating attachment ACL:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.get("/api/attachments/download/*", requireAuth, async (req, res) => {
    try {
      const { ObjectStorageService: ObjectStorageService2, ObjectNotFoundError: ObjectNotFoundError2 } = await Promise.resolve().then(() => (init_objectStorage(), objectStorage_exports));
      const objectStorageService = new ObjectStorageService2();
      const pathParts = req.url.split("/api/attachments/download");
      const objectPath = "/objects" + pathParts[1];
      console.log("Download attempt by user:", req.user.id, "for path:", objectPath);
      const objectFile = await objectStorageService.getObjectEntityFile(objectPath);
      console.log("File found, downloading...");
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error downloading attachment:", error);
      if (error && error.name === "ObjectNotFoundError") {
        return res.status(404).json({ message: "File tidak ditemukan" });
      }
      return res.status(500).json({ message: "Error mengunduh file" });
    }
  });
  app2.get("/objects/:objectPath(*)", requireAuth, async (req, res) => {
    try {
      const { ObjectStorageService: ObjectStorageService2, ObjectNotFoundError: ObjectNotFoundError2 } = await Promise.resolve().then(() => (init_objectStorage(), objectStorage_exports));
      const { ObjectPermission: ObjectPermission2 } = await Promise.resolve().then(() => (init_objectAcl(), objectAcl_exports));
      const objectStorageService = new ObjectStorageService2();
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: req.user.id,
        requestedPermission: ObjectPermission2.READ
      });
      if (!canAccess) {
        return res.sendStatus(401);
      }
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof Error && error.constructor.name === "ObjectNotFoundError") {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });
  app2.get("/api/notifications", requireAuth, async (req, res) => {
    try {
      const notifications2 = await storage.getNotificationsByUser(req.user.id);
      res.json(notifications2);
    } catch (error) {
      res.status(500).json({ message: "Error fetching notifications" });
    }
  });
  app2.post("/api/notifications", requireAuth, async (req, res) => {
    try {
      console.log("Notification API called:", { body: req.body, user: req.user.id });
      const notificationData = insertNotificationSchema.parse({
        ...req.body,
        senderId: req.user.id
      });
      console.log("Parsed notification data:", notificationData);
      const notification = await storage.createNotification(notificationData);
      console.log("Notification created:", notification);
      res.status(201).json(notification);
    } catch (error) {
      console.error("Error in notification API:", error);
      res.status(500).json({ message: "Error creating notification" });
    }
  });
  app2.patch("/api/notifications/:id/read", requireAuth, async (req, res) => {
    try {
      await storage.markNotificationAsRead(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Error marking notification as read" });
    }
  });
  app2.post("/api/asn-permits", requireAuth, upload.array("files", 10), async (req, res) => {
    try {
      const files = req.files;
      const permitData = insertAsnPermitSchema.parse(req.body);
      const fileData = files?.map((file) => ({
        name: file.originalname,
        path: file.path,
        type: file.mimetype,
        size: file.size,
        category: file.fieldname
      })) || [];
      const permit = await storage.createAsnPermit({
        ...permitData,
        uploaderId: req.user.id,
        files: fileData
      });
      res.status(201).json(permit);
    } catch (error) {
      res.status(500).json({ message: "Error creating ASN permit" });
    }
  });
  app2.get("/api/asn-permits", requireAuth, async (req, res) => {
    try {
      const permits = await storage.getAsnPermits();
      res.json(permits);
    } catch (error) {
      res.status(500).json({ message: "Error fetching ASN permits" });
    }
  });
  app2.post("/api/ptsp-meetings", requireAuth, async (req, res) => {
    try {
      const meetingData = insertPtspMeetingSchema.parse(req.body);
      const meeting = await storage.createPtspMeeting({
        ...meetingData,
        createdById: req.user.id
      });
      res.status(201).json(meeting);
    } catch (error) {
      res.status(500).json({ message: "Error creating PTSP meeting" });
    }
  });
  app2.get("/api/ptsp-meetings", requireAuth, async (req, res) => {
    try {
      const meetings = await storage.getPtspMeetings();
      res.json(meetings);
    } catch (error) {
      res.status(500).json({ message: "Error fetching PTSP meetings" });
    }
  });
  app2.get("/api/chat/:userId", requireAuth, async (req, res) => {
    try {
      const messages = await storage.getChatMessages(req.user.id, req.params.userId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Error fetching chat messages" });
    }
  });
  app2.post("/api/chat", requireAuth, async (req, res) => {
    try {
      const { recipientId, message } = req.body;
      console.log("Chat API called:", { senderId: req.user.id, recipientId, message });
      if (!recipientId || !message?.trim()) {
        return res.status(400).json({ message: "Recipient ID and message are required" });
      }
      const chatMessage = await storage.createChatMessage({
        senderId: req.user.id,
        recipientId,
        message: message.trim()
      });
      console.log("Chat message created:", chatMessage);
      res.status(201).json(chatMessage);
    } catch (error) {
      console.error("Error in chat API:", error);
      res.status(500).json({ message: "Error sending chat message" });
    }
  });
  app2.get("/api/captcha/:key", (req, res) => {
    const captcha = Math.random().toString(36).substring(2, 7).toUpperCase();
    if (!req.session.captchaData) {
      req.session.captchaData = {};
    }
    req.session.captchaData[req.params.key] = captcha;
    res.json({ captcha });
  });
  app2.post("/api/verify-captcha", (req, res) => {
    const { captcha, key } = req.body;
    const sessionCaptcha = req.session.captchaData?.[key];
    if (sessionCaptcha && sessionCaptcha.toLowerCase() === captcha.toLowerCase()) {
      delete req.session.captchaData[key];
      res.json({ valid: true });
    } else {
      res.json({ valid: false });
    }
  });
  app2.post("/api/asn-documents", requireAuth, asnDocUpload.fields([
    { name: "file", maxCount: 1 },
    { name: "pernyataanFile", maxCount: 1 },
    { name: "slipGajiFile", maxCount: 1 }
  ]), async (req, res) => {
    try {
      const { type } = req.body;
      if (!type || type !== "surat_keterangan" && type !== "izin_cerai") {
        return res.status(400).json({ message: "Invalid document type" });
      }
      const files = req.files;
      let documentData = {
        type,
        uploaderId: req.user?.id
      };
      if (type === "surat_keterangan") {
        documentData = {
          ...documentData,
          asnName: req.body.asnName,
          nipAsn: req.body.nipAsn,
          keterangan: req.body.keterangan,
          filePath: files?.file?.[0]?.path || null
        };
      } else if (type === "izin_cerai") {
        documentData = {
          ...documentData,
          namaLengkap: req.body.namaLengkap,
          nip: req.body.nip,
          tempatLahir: req.body.tempatLahir,
          tanggalLahir: req.body.tanggalLahir,
          satuanKerja: req.body.satuanKerja,
          jabatan: req.body.jabatan,
          tanggalBht: req.body.tanggalBht,
          pernyataanFilePath: files?.pernyataanFile?.[0]?.path || null,
          slipGajiFilePath: files?.slipGajiFile?.[0]?.path || null
        };
      }
      const parsedData = insertAsnDocumentSchema.parse(documentData);
      const document = await storage.createAsnDocument({
        ...parsedData,
        uploaderId: req.user?.id || ""
      });
      const paUser = await storage.getUserByUsername("patutuyan");
      if (paUser) {
        const notifTitle = type === "surat_keterangan" ? "Surat Keterangan ASN Diterima" : "Permohonan Izin Cerai ASN Diterima";
        const notifContent = type === "surat_keterangan" ? `Surat keterangan untuk ASN ${documentData.asnName} (${documentData.nipAsn}) telah dikirim oleh Pemda Boltim` : `Permohonan izin cerai untuk ASN ${documentData.namaLengkap} (${documentData.nip}) telah dikirim oleh Pemda Boltim`;
        await storage.createNotification({
          senderId: req.user?.id || "",
          recipientId: paUser.id,
          type: "document",
          title: notifTitle,
          content: notifContent,
          documentId: null
          // Set null for ASN documents, we'll use content to identify
        });
      }
      res.status(201).json(document);
    } catch (error) {
      console.error("Error creating ASN document:", error);
      res.status(500).json({ message: "Internal server error", error: error.message });
    }
  });
  app2.get("/api/asn-documents", requireAuth, async (req, res) => {
    try {
      const documents2 = await storage.getAsnDocuments();
      res.json(documents2);
    } catch (error) {
      console.error("Error fetching ASN documents:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.get("/api/asn-documents/:id", requireAuth, async (req, res) => {
    try {
      const document = await storage.getAsnDocumentById(req.params.id);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }
      res.json(document);
    } catch (error) {
      console.error("Error fetching ASN document:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.put("/api/asn-documents/:id/status", requireAuth, async (req, res) => {
    try {
      const { status } = req.body;
      if (!status || !["pending", "approved", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      await storage.updateAsnDocumentStatus(req.params.id, status);
      res.json({ message: "Status updated successfully" });
    } catch (error) {
      console.error("Error updating ASN document status:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  const httpServer = createServer(app2);
  app2.use("/api/admin/*", (req, res, next) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }
    next();
  });
  app2.get("/api/admin/users", async (req, res) => {
    try {
      const users2 = await storage.getAllUsers();
      res.json(users2.map((user) => ({ ...user, password: void 0 })));
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });
  app2.post("/api/admin/users", async (req, res) => {
    try {
      const userData = req.body;
      const { hashPassword: hashPassword3 } = await Promise.resolve().then(() => (init_auth(), auth_exports));
      const hashedPassword = await hashPassword3(userData.password);
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword
      });
      try {
        await storage.createAuditLog({
          userId: req.user?.id,
          userName: req.user?.username || "System",
          action: "CREATE_USER",
          details: `Created user: ${user.username} with role: ${user.role}`,
          ipAddress: req.ip
        });
      } catch (auditError) {
        console.log("Audit logging not available:", auditError);
      }
      res.status(201).json({ ...user, password: void 0 });
    } catch (error) {
      console.error("Error creating user:", error);
      res.status(500).json({ error: "Failed to create user" });
    }
  });
  app2.put("/api/admin/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const userData = req.body;
      if (userData.password) {
        const { hashPassword: hashPassword3 } = await Promise.resolve().then(() => (init_auth(), auth_exports));
        userData.password = await hashPassword3(userData.password);
      }
      const user = await storage.updateUser(id, userData);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      await storage.createAuditLog({
        userId: req.user?.id,
        userName: req.user?.username || "System",
        action: "UPDATE_USER",
        details: `Updated user: ${user.username}`,
        ipAddress: req.ip
      });
      res.json({ ...user, password: void 0 });
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ error: "Failed to update user" });
    }
  });
  app2.delete("/api/admin/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteUser(id);
      if (!success) {
        return res.status(404).json({ error: "User not found" });
      }
      await storage.createAuditLog({
        userId: req.user?.id,
        userName: req.user?.username || "System",
        action: "DELETE_USER",
        details: `Deleted user with ID: ${id}`,
        ipAddress: req.ip
      });
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ error: "Failed to delete user" });
    }
  });
  app2.get("/api/admin/settings", async (req, res) => {
    try {
      const settings = await storage.getSystemSettings();
      const settingsMap = settings.reduce((acc, setting) => {
        acc[setting.key] = setting.value;
        return acc;
      }, {});
      const response = {
        systemName: settingsMap.systemName || "SIMPERA",
        caseClassifications: settingsMap.caseClassifications || [
          "Cerai Talak",
          "Cerai Gugat",
          "Harta Bersama",
          "Waris",
          "Wakaf"
        ],
        archiveRetentionYears: settingsMap.archiveRetentionYears || 10
      };
      res.json(response);
    } catch (error) {
      console.error("Error fetching system settings:", error);
      res.status(500).json({ error: "Failed to fetch system settings" });
    }
  });
  app2.put("/api/admin/settings", async (req, res) => {
    try {
      const { systemName, caseClassifications, archiveRetentionYears } = req.body;
      const settings = [
        { key: "systemName", value: systemName },
        { key: "caseClassifications", value: caseClassifications },
        { key: "archiveRetentionYears", value: archiveRetentionYears }
      ];
      await storage.updateSystemSettings(settings);
      await storage.createAuditLog({
        userId: req.user?.id,
        userName: req.user?.username || "System",
        action: "UPDATE_SYSTEM_SETTINGS",
        details: `Updated system settings: systemName=${systemName}, archiveRetention=${archiveRetentionYears} years`,
        ipAddress: req.ip
      });
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating system settings:", error);
      res.status(500).json({ error: "Failed to update system settings" });
    }
  });
  app2.get("/api/admin/audit-logs", async (req, res) => {
    try {
      const logs = await storage.getAuditLogs();
      res.json(logs);
    } catch (error) {
      console.error("Error fetching audit logs:", error);
      res.status(500).json({ error: "Failed to fetch audit logs" });
    }
  });
  app2.post("/api/documents/:id/mark-read", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Authentication required" });
      }
      const { id } = req.params;
      const document = await storage.getDocumentById(id);
      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }
      if (req.user?.role === "pemda_boltim" && document.status === "sent") {
        await storage.updateDocumentStatus(id, "received");
        try {
          await storage.createAuditLog({
            userId: req.user.id,
            userName: req.user.username || "System",
            action: "DOCUMENT_READ",
            details: `Document with ${document.files.length} file(s) marked as received`,
            ipAddress: req.ip
          });
        } catch (auditError) {
          console.log("Audit logging not available:", auditError);
        }
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking document as read:", error);
      res.status(500).json({ error: "Failed to mark document as read" });
    }
  });
  app2.put("/api/documents/:id/status", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      if (!status || !["pending", "sent", "received", "processed"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      const document = await storage.getDocumentById(id);
      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }
      if (req.user?.role !== "pemda_boltim") {
        return res.status(403).json({ error: "Only Pemda Boltim can update document status" });
      }
      await storage.updateDocumentStatus(id, status);
      try {
        await storage.createAuditLog({
          userId: req.user.id,
          userName: req.user.username || "System",
          action: "DOCUMENT_STATUS_UPDATE",
          details: `Document with ${document.files.length} file(s) status updated to ${status}`,
          ipAddress: req.ip
        });
      } catch (auditError) {
        console.log("Audit logging not available:", auditError);
      }
      res.json({ success: true, status });
    } catch (error) {
      console.error("Error updating document status:", error);
      res.status(500).json({ error: "Failed to update document status" });
    }
  });
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path3 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path2 from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path2.resolve(import.meta.dirname, "client", "src"),
      "@shared": path2.resolve(import.meta.dirname, "shared"),
      "@assets": path2.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path2.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path2.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path3.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path3.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path3.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path4 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path4.startsWith("/api")) {
      let logLine = `${req.method} ${path4} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  try {
    const { seedDatabase: seedDatabase2 } = await Promise.resolve().then(() => (init_seed(), seed_exports));
    await seedDatabase2();
  } catch (error) {
    console.log("Database seeding skipped:", error);
  }
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
