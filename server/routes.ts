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
  app.post("/api/documents", requireAuth, upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "File is required" });
      }

      const documentData = insertDocumentSchema.parse({
        ...req.body,
        involvedASN: JSON.parse(req.body.involvedASN || '[]'),
        fileName: req.file.originalname,
        filePath: req.file.path,
        fileType: req.file.mimetype,
      });

      const document = await storage.createDocument({
        ...documentData,
        uploaderId: req.user!.id,
      });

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
  app.post("/api/asn-permits", requireAuth, upload.fields([
    { name: 'permitFile', maxCount: 1 },
    { name: 'supportStatement', maxCount: 1 },
    { name: 'salarySlip', maxCount: 1 }
  ]), async (req, res) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const permitData = insertAsnPermitSchema.parse(req.body);

      const permit = await storage.createAsnPermit({
        ...permitData,
        uploaderId: req.user!.id,
        permitFilePath: files.permitFile?.[0]?.path,
        supportStatementPath: files.supportStatement?.[0]?.path,
        salarySlipPath: files.salarySlip?.[0]?.path,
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

  return httpServer;
}
