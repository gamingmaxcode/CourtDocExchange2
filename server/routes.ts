import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import multer from "multer";
import path from "path";
import { insertDocumentSchema, insertNotificationSchema, insertAsnPermitSchema, insertPtspMeetingSchema, insertAsnDocumentSchema } from "@shared/schema";

// Setup multer for file uploads
const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.docx', '.doc'];
    const fileExt = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error('File type not allowed'));
    }
  },
});

// Setup multer for multiple file upload for ASN documents
const asnDocUpload = multer({
  dest: "uploads/asn-documents/",
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.docx', '.doc', '.jpg', '.jpeg', '.png'];
    const fileExt = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error('File type not allowed'));
    }
  },
});

function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Authentication required" });
  }
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  setupAuth(app);

  // Document routes
  app.post("/api/documents", requireAuth, upload.array('files', 10), async (req, res) => {
    try {
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        return res.status(400).json({ message: "At least one file is required" });
      }

      const fileData = files.map(file => ({
        name: file.originalname,
        path: file.path,
        type: file.mimetype,
        size: file.size
      }));

      const documentData = insertDocumentSchema.parse({
        ...req.body,
        involvedASN: JSON.parse(req.body.involvedASN || '[]'),
        files: fileData,
        bhtDate: req.body.bhtDate || null,
      });

      const document = await storage.createDocument({
        ...documentData,
        uploaderId: req.user!.id,
      } as any);

      // Create notification for Pemda officers
      if (req.user!.role === 'pa_tutuyan') {
        // Find Pemda users to notify
        // This is simplified - in real implementation, you might have specific targeting
        await storage.createNotification({
          senderId: req.user!.id,
          recipientId: 'pemda-demo', // This should be dynamic
          type: 'document',
          title: 'Putusan Baru Diterima',
          content: `Putusan untuk perkara ${document.caseNumber} telah dikirim`,
          documentId: document.id,
        });
      }

      res.status(201).json(document);
    } catch (error) {
      console.error('Document upload error:', error);
      res.status(500).json({ message: "Error uploading document" });
    }
  });

  app.get("/api/documents", requireAuth, async (req, res) => {
    try {
      const documents = await storage.getDocuments();
      res.json(documents);
    } catch (error) {
      res.status(500).json({ message: "Error fetching documents" });
    }
  });

  // Notification routes
  // Object storage routes
  app.post("/api/objects/upload", requireAuth, async (req, res) => {
    try {
      const { ObjectStorageService } = await import("./objectStorage");
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ message: "Error getting upload URL" });
    }
  });

  app.put("/api/attachments", requireAuth, async (req, res) => {
    try {
      const { ObjectStorageService } = await import("./objectStorage");
      const objectStorageService = new ObjectStorageService();
      
      if (!req.body.attachmentURL) {
        return res.status(400).json({ error: "attachmentURL is required" });
      }

      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.attachmentURL,
        {
          owner: req.user!.id,
          visibility: "public", // Make attachments public for easy sharing between users
        }
      );

      res.status(200).json({ objectPath });
    } catch (error) {
      console.error("Error setting attachment ACL:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update existing attachment to public
  app.post("/api/attachments/update-acl", requireAuth, async (req, res) => {
    try {
      const { ObjectStorageService } = await import("./objectStorage");
      const objectStorageService = new ObjectStorageService();
      
      const { objectPath } = req.body;
      if (!objectPath) {
        return res.status(400).json({ error: "objectPath is required" });
      }

      const objectFile = await objectStorageService.getObjectEntityFile(objectPath);
      const { setObjectAclPolicy } = await import("./objectAcl");
      
      await setObjectAclPolicy(objectFile, {
        owner: req.user!.id,
        visibility: "public", // Make public for sharing
      });

      res.status(200).json({ message: "ACL updated successfully" });
    } catch (error) {
      console.error("Error updating attachment ACL:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Download attachment endpoint - requires authentication but allows all authenticated users
  app.get("/api/attachments/download/*", requireAuth, async (req, res) => {
    try {
      const { ObjectStorageService, ObjectNotFoundError } = await import("./objectStorage");
      const objectStorageService = new ObjectStorageService();
      
      // Extract object path from URL
      const pathParts = req.url.split('/api/attachments/download');
      const objectPath = "/objects" + pathParts[1];
      
      console.log("Download attempt by user:", req.user!.id, "for path:", objectPath);
      
      const objectFile = await objectStorageService.getObjectEntityFile(objectPath);
      
      // For attachments in notifications, allow all authenticated users to access
      // This is safe because attachments are shared in notifications between authorized users
      console.log("File found, downloading...");
      objectStorageService.downloadObject(objectFile, res);
      
    } catch (error) {
      console.error("Error downloading attachment:", error);
      if (error && (error as any).name === "ObjectNotFoundError") {
        return res.status(404).json({ message: "File tidak ditemukan" });
      }
      return res.status(500).json({ message: "Error mengunduh file" });
    }
  });

  app.get("/objects/:objectPath(*)", requireAuth, async (req, res) => {
    try {
      const { ObjectStorageService, ObjectNotFoundError } = await import("./objectStorage");
      const { ObjectPermission } = await import("./objectAcl");
      
      const objectStorageService = new ObjectStorageService();
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: req.user!.id,
        requestedPermission: ObjectPermission.READ,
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

  // Notifications routes
  app.get("/api/notifications", requireAuth, async (req, res) => {
    try {
      const notifications = await storage.getNotificationsByUser(req.user!.id);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ message: "Error fetching notifications" });
    }
  });

  app.post("/api/notifications", requireAuth, async (req, res) => {
    try {
      console.log("Notification API called:", { body: req.body, user: req.user!.id });
      
      const notificationData = insertNotificationSchema.parse({
        ...req.body,
        senderId: req.user!.id,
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

  app.patch("/api/notifications/:id/read", requireAuth, async (req, res) => {
    try {
      await storage.markNotificationAsRead(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Error marking notification as read" });
    }
  });

  // ASN Permit routes
  app.post("/api/asn-permits", requireAuth, upload.array('files', 10), async (req, res) => {
    try {
      const files = req.files as Express.Multer.File[];
      const permitData = insertAsnPermitSchema.parse(req.body);

      const fileData = files?.map(file => ({
        name: file.originalname,
        path: file.path,
        type: file.mimetype,
        size: file.size,
        category: file.fieldname as 'permit' | 'support_statement' | 'salary_slip'
      })) || [];

      const permit = await storage.createAsnPermit({
        ...permitData,
        uploaderId: req.user!.id,
        files: fileData,
      });

      res.status(201).json(permit);
    } catch (error) {
      res.status(500).json({ message: "Error creating ASN permit" });
    }
  });

  app.get("/api/asn-permits", requireAuth, async (req, res) => {
    try {
      const permits = await storage.getAsnPermits();
      res.json(permits);
    } catch (error) {
      res.status(500).json({ message: "Error fetching ASN permits" });
    }
  });

  // PTSP Meeting routes
  app.post("/api/ptsp-meetings", requireAuth, async (req, res) => {
    try {
      const meetingData = insertPtspMeetingSchema.parse(req.body);
      const meeting = await storage.createPtspMeeting({
        ...meetingData,
        createdById: req.user!.id,
      });
      res.status(201).json(meeting);
    } catch (error) {
      res.status(500).json({ message: "Error creating PTSP meeting" });
    }
  });

  app.get("/api/ptsp-meetings", requireAuth, async (req, res) => {
    try {
      const meetings = await storage.getPtspMeetings();
      res.json(meetings);
    } catch (error) {
      res.status(500).json({ message: "Error fetching PTSP meetings" });
    }
  });

  // Chat messages
  app.get("/api/chat/:userId", requireAuth, async (req, res) => {
    try {
      const messages = await storage.getChatMessages(req.user!.id, req.params.userId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Error fetching chat messages" });
    }
  });

  app.post("/api/chat", requireAuth, async (req, res) => {
    try {
      const { recipientId, message } = req.body;
      console.log("Chat API called:", { senderId: req.user!.id, recipientId, message });
      
      if (!recipientId || !message?.trim()) {
        return res.status(400).json({ message: "Recipient ID and message are required" });
      }

      const chatMessage = await storage.createChatMessage({
        senderId: req.user!.id,
        recipientId,
        message: message.trim(),
      });
      
      console.log("Chat message created:", chatMessage);
      res.status(201).json(chatMessage);
    } catch (error) {
      console.error("Error in chat API:", error);
      res.status(500).json({ message: "Error sending chat message" });
    }
  });

  // CAPTCHA endpoint
  app.get("/api/captcha/:key", (req, res) => {
    const captcha = Math.random().toString(36).substring(2, 7).toUpperCase();
    // Store captcha with the key for validation
    if (!(req.session as any).captchaData) {
      (req.session as any).captchaData = {};
    }
    (req.session as any).captchaData[req.params.key] = captcha;
    res.json({ captcha });
  });

  app.post("/api/verify-captcha", (req, res) => {
    const { captcha, key } = req.body;
    const sessionCaptcha = (req.session as any).captchaData?.[key];
    if (sessionCaptcha && sessionCaptcha.toLowerCase() === captcha.toLowerCase()) {
      delete (req.session as any).captchaData[key];
      res.json({ valid: true });
    } else {
      res.json({ valid: false });
    }
  });

  // ASN Document routes
  app.post("/api/asn-documents", requireAuth, asnDocUpload.fields([
    { name: 'file', maxCount: 1 },
    { name: 'pernyataanFile', maxCount: 1 },
    { name: 'slipGajiFile', maxCount: 1 }
  ]), async (req, res) => {
    try {
      const { type } = req.body;
      
      if (!type || (type !== 'surat_keterangan' && type !== 'izin_cerai')) {
        return res.status(400).json({ message: "Invalid document type" });
      }

      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      
      let documentData: any = {
        type,
        uploaderId: req.user?.id,
      };

      if (type === 'surat_keterangan') {
        documentData = {
          ...documentData,
          asnName: req.body.asnName,
          nipAsn: req.body.nipAsn,
          keterangan: req.body.keterangan,
          filePath: files?.file?.[0]?.path || null,
        };
      } else if (type === 'izin_cerai') {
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
          slipGajiFilePath: files?.slipGajiFile?.[0]?.path || null,
        };
      }

      // Validasi dengan schema
      const parsedData = insertAsnDocumentSchema.parse(documentData);
      
      const document = await storage.createAsnDocument({
        ...parsedData,
        uploaderId: req.user?.id || "",
      });

      // Buat notifikasi ke PA Tutuyan
      const paUser = await storage.getUserByUsername('patutuyan');
      if (paUser) {
        const notifTitle = type === 'surat_keterangan' 
          ? 'Surat Keterangan ASN Diterima'
          : 'Permohonan Izin Cerai ASN Diterima';
        
        const notifContent = type === 'surat_keterangan'
          ? `Surat keterangan untuk ASN ${documentData.asnName} (${documentData.nipAsn}) telah dikirim oleh Pemda Boltim`
          : `Permohonan izin cerai untuk ASN ${documentData.namaLengkap} (${documentData.nip}) telah dikirim oleh Pemda Boltim`;

        await storage.createNotification({
          senderId: req.user?.id || "",
          recipientId: paUser.id,
          type: "document",
          title: notifTitle,
          content: notifContent,
          documentId: null, // Set null for ASN documents, we'll use content to identify
        });
      }

      res.status(201).json(document);
    } catch (error) {
      console.error('Error creating ASN document:', error);
      res.status(500).json({ message: "Internal server error", error: (error as any).message });
    }
  });

  app.get("/api/asn-documents", requireAuth, async (req, res) => {
    try {
      const documents = await storage.getAsnDocuments();
      res.json(documents);
    } catch (error) {
      console.error('Error fetching ASN documents:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/asn-documents/:id", requireAuth, async (req, res) => {
    try {
      const document = await storage.getAsnDocumentById(req.params.id);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }
      res.json(document);
    } catch (error) {
      console.error('Error fetching ASN document:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/asn-documents/:id/status", requireAuth, async (req, res) => {
    try {
      const { status } = req.body;
      if (!status || !['pending', 'approved', 'rejected'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      await storage.updateAsnDocumentStatus(req.params.id, status);
      res.json({ message: "Status updated successfully" });
    } catch (error) {
      console.error('Error updating ASN document status:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket disabled in development to avoid conflicts with Vite HMR
  // TODO: Enable in production with proper path differentiation

  // Admin routes - protected by authentication middleware
  app.use("/api/admin/*", (req, res, next) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }
    next();
  });

  // Get all users for admin panel
  app.get("/api/admin/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users.map(user => ({ ...user, password: undefined })));
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // Create new user
  app.post("/api/admin/users", async (req, res) => {
    try {
      const userData = req.body;
      // Hash password before saving
      const { hashPassword } = await import("./auth");
      const hashedPassword = await hashPassword(userData.password);
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });
      
      // Log audit trail
      try {
        await storage.createAuditLog({
          userId: req.user?.id,
          userName: req.user?.username || "System",
          action: "CREATE_USER",
          details: `Created user: ${user.username} with role: ${user.role}`,
          ipAddress: req.ip,
        });
      } catch (auditError) {
        console.log("Audit logging not available:", auditError);
      }

      res.status(201).json({ ...user, password: undefined });
    } catch (error) {
      console.error("Error creating user:", error);
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  // Update user
  app.put("/api/admin/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const userData = req.body;
      
      // Hash password if provided
      if (userData.password) {
        const { hashPassword } = await import("./auth");
        userData.password = await hashPassword(userData.password);
      }
      
      const user = await storage.updateUser(id, userData);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Log audit trail
      await storage.createAuditLog({
        userId: req.user?.id,
        userName: req.user?.username || "System",
        action: "UPDATE_USER",
        details: `Updated user: ${user.username}`,
        ipAddress: req.ip,
      });

      res.json({ ...user, password: undefined });
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ error: "Failed to update user" });
    }
  });

  // Delete user
  app.delete("/api/admin/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteUser(id);
      if (!success) {
        return res.status(404).json({ error: "User not found" });
      }

      // Log audit trail
      await storage.createAuditLog({
        userId: req.user?.id,
        userName: req.user?.username || "System",
        action: "DELETE_USER",
        details: `Deleted user with ID: ${id}`,
        ipAddress: req.ip,
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ error: "Failed to delete user" });
    }
  });

  // Get system settings
  app.get("/api/admin/settings", async (req, res) => {
    try {
      const settings = await storage.getSystemSettings();
      const settingsMap = settings.reduce((acc, setting) => {
        acc[setting.key] = setting.value;
        return acc;
      }, {} as Record<string, any>);

      // Provide defaults if not set
      const response = {
        systemName: settingsMap.systemName || "SIMPERA",
        caseClassifications: settingsMap.caseClassifications || [
          "Cerai Talak",
          "Cerai Gugat", 
          "Harta Bersama",
          "Waris",
          "Wakaf"
        ],
        archiveRetentionYears: settingsMap.archiveRetentionYears || 10,
      };

      res.json(response);
    } catch (error) {
      console.error("Error fetching system settings:", error);
      res.status(500).json({ error: "Failed to fetch system settings" });
    }
  });

  // Update system settings
  app.put("/api/admin/settings", async (req, res) => {
    try {
      const { systemName, caseClassifications, archiveRetentionYears } = req.body;
      
      const settings = [
        { key: "systemName", value: systemName },
        { key: "caseClassifications", value: caseClassifications },
        { key: "archiveRetentionYears", value: archiveRetentionYears },
      ];

      await storage.updateSystemSettings(settings);

      // Log audit trail
      await storage.createAuditLog({
        userId: req.user?.id,
        userName: req.user?.username || "System",
        action: "UPDATE_SYSTEM_SETTINGS",
        details: `Updated system settings: systemName=${systemName}, archiveRetention=${archiveRetentionYears} years`,
        ipAddress: req.ip,
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Error updating system settings:", error);
      res.status(500).json({ error: "Failed to update system settings" });
    }
  });

  // Get audit logs
  app.get("/api/admin/audit-logs", async (req, res) => {
    try {
      const logs = await storage.getAuditLogs();
      res.json(logs);
    } catch (error) {
      console.error("Error fetching audit logs:", error);
      res.status(500).json({ error: "Failed to fetch audit logs" });
    }
  });

  // Mark document as read/received when previewed
  app.post("/api/documents/:id/mark-read", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const { id } = req.params;
      const document = await storage.getDocumentById(id);
      
      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }

      // Only allow marking as read if user is pemda_boltim and document is sent
      if (req.user?.role === "pemda_boltim" && document.status === "sent") {
        await storage.updateDocumentStatus(id, "received");
        
        // Create audit log (if audit logs are enabled)
        try {
          await storage.createAuditLog({
            userId: req.user.id,
            userName: req.user.username || "System",
            action: "DOCUMENT_READ",
            details: `Document with ${document.files.length} file(s) marked as received`,
            ipAddress: req.ip,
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

  // Update document status (for Pemda Boltim to mark as processed/completed)
  app.put("/api/documents/:id/status", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!status || !['pending', 'sent', 'received', 'processed'].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }

      const document = await storage.getDocumentById(id);
      
      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }

      // Only allow Pemda Boltim to update status (they are the recipients)
      if (req.user?.role !== "pemda_boltim") {
        return res.status(403).json({ error: "Only Pemda Boltim can update document status" });
      }

      await storage.updateDocumentStatus(id, status);
      
      // Create audit log (if audit logs are enabled)
      try {
        await storage.createAuditLog({
          userId: req.user.id,
          userName: req.user.username || "System",
          action: "DOCUMENT_STATUS_UPDATE",
          details: `Document with ${document.files.length} file(s) status updated to ${status}`,
          ipAddress: req.ip,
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
