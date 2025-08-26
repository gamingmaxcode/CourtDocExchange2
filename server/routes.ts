import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import multer from "multer";
import path from "path";
import { insertDocumentSchema, insertNotificationSchema, insertAsnPermitSchema, insertPtspMeetingSchema } from "@shared/schema";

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
      });

      const document = await storage.createDocument({
        ...documentData,
        uploaderId: req.user!.id,
        fileName: req.file.originalname,
        filePath: req.file.path,
        fileType: req.file.mimetype,
      });

      // Create notification for Pemda officers
      if (req.user!.role === 'pa_tutuyan') {
        // Find Pemda users to notify
        // This is simplified - in real implementation, you might have specific targeting
        await storage.createNotification({
          senderId: req.user!.id,
          recipientId: 'pemda-user-id', // This should be dynamic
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
      const notificationData = insertNotificationSchema.parse(req.body);
      const notification = await storage.createNotification({
        ...notificationData,
        senderId: req.user!.id,
      });
      res.status(201).json(notification);
    } catch (error) {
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

  // CAPTCHA endpoint
  app.get("/api/captcha/:key", (req, res) => {
    const captcha = Math.random().toString(36).substring(2, 7).toUpperCase();
    // Store captcha with the key for validation
    if (!req.session.captchaData) {
      req.session.captchaData = {};
    }
    req.session.captchaData[req.params.key] = captcha;
    res.json({ captcha });
  });

  app.post("/api/verify-captcha", (req, res) => {
    const { captcha, key } = req.body;
    const sessionCaptcha = req.session.captchaData?.[key];
    if (sessionCaptcha && sessionCaptcha.toLowerCase() === captcha.toLowerCase()) {
      delete req.session.captchaData[key];
      res.json({ valid: true });
    } else {
      res.json({ valid: false });
    }
  });

  const httpServer = createServer(app);

  // WebSocket setup for real-time chat
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket, req) => {
    console.log('New WebSocket connection');

    ws.on('message', async (data: string) => {
      try {
        const message = JSON.parse(data);
        
        if (message.type === 'chat') {
          // Save message to database
          const chatMessage = await storage.createChatMessage({
            senderId: message.senderId,
            recipientId: message.recipientId,
            message: message.content,
          });

          // Broadcast to all connected clients
          wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
              client.send(JSON.stringify({
                type: 'chat',
                ...chatMessage,
              }));
            }
          });
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      console.log('WebSocket connection closed');
    });
  });

  return httpServer;
}
