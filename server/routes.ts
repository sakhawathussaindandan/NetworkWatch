import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import { Server as SocketIOServer } from "socket.io";
import cron from "node-cron";
import ping from "ping";
import {
  insertUserSchema,
  insertDeviceSchema,
  insertAlertSchema,
} from "@shared/schema";

// Store for connected WebSocket clients
let io: SocketIOServer;

// Ping a device and return latency
async function pingDevice(ip: string): Promise<{ alive: boolean; latency?: number }> {
  try {
    const result = await ping.promise.probe(ip, {
      timeout: 5,
      min_reply: 1,
    });
    return {
      alive: result.alive,
      latency: result.alive ? parseFloat(result.time) : undefined,
    };
  } catch (error) {
    console.error(`Ping error for ${ip}:`, error);
    return { alive: false };
  }
}

// Check for IP conflicts
async function checkIpConflicts() {
  const devices = await storage.getAllDevices();
  const ipMap = new Map<string, string[]>();

  devices.forEach((device) => {
    if (!ipMap.has(device.ip)) {
      ipMap.set(device.ip, []);
    }
    ipMap.get(device.ip)!.push(device.id);
  });

  for (const [ip, deviceIds] of ipMap.entries()) {
    if (deviceIds.length > 1) {
      // Create alert for IP conflict
      await storage.createAlert({
        deviceId: deviceIds[0],
        type: "ip-conflict",
        message: `IP conflict detected: ${deviceIds.length} devices share IP ${ip}`,
        severity: "critical",
      });

      // Emit WebSocket event
      if (io) {
        const alert = await storage.getDeviceAlerts(deviceIds[0]);
        io.emit("new-alert", alert[0]);
      }
    }
  }
}

// Monitor all devices
async function monitorDevices() {
  const devices = await storage.getAllDevices();
  console.log(`Monitoring ${devices.length} devices...`);

  for (const device of devices) {
    const result = await pingDevice(device.ip);
    const newStatus = result.alive ? "online" : "offline";
    const oldStatus = device.status;

    // Update device status
    if (newStatus !== oldStatus || result.alive) {
      await storage.updateDeviceStatus(device.id, newStatus, new Date());
      
      // Create status history
      await storage.createStatusHistory({
        deviceId: device.id,
        status: newStatus,
        latency: result.latency,
        packetLoss: result.alive ? 0 : 100,
      });

      // Emit WebSocket event
      if (io) {
        io.emit("device-status-update", {
          deviceId: device.id,
          status: newStatus,
          latency: result.latency,
        });
      }

      // Create alert if device went offline
      if (newStatus === "offline" && oldStatus === "online") {
        const alert = await storage.createAlert({
          deviceId: device.id,
          type: "offline",
          message: `Device ${device.name} (${device.ip}) is offline`,
          severity: "critical",
        });

        if (io) {
          io.emit("new-alert", alert);
        }
      }

      // Create alert if device came back online
      if (newStatus === "online" && oldStatus === "offline") {
        const alert = await storage.createAlert({
          deviceId: device.id,
          type: "offline",
          message: `Device ${device.name} (${device.ip}) is back online`,
          severity: "info",
        });

        if (io) {
          io.emit("new-alert", alert);
        }
      }
    }
  }

  // Check for IP conflicts
  await checkIpConflicts();
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Set up WebSocket server
  io = new SocketIOServer(httpServer, {
    path: "/ws",
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("WebSocket client connected:", socket.id);

    socket.on("disconnect", () => {
      console.log("WebSocket client disconnected:", socket.id);
    });
  });

  // Start monitoring cron job (every 30 seconds)
  cron.schedule("*/30 * * * * *", () => {
    monitorDevices().catch((error) => {
      console.error("Monitoring error:", error);
    });
  });

  // Also run monitoring immediately on startup
  setTimeout(() => {
    monitorDevices().catch((error) => {
      console.error("Initial monitoring error:", error);
    });
  }, 2000);

  // ============= AUTH ROUTES =============
  
  app.post("/api/auth/register", async (req, res) => {
    try {
      const data = insertUserSchema.parse(req.body);
      
      // Check if user exists
      const existing = await storage.getUserByUsername(data.username);
      if (existing) {
        return res.status(400).json({ message: "Username already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(data.password, 10);
      
      // Create user
      const user = await storage.createUser({
        ...data,
        password: hashedPassword,
      });

      res.json({ id: user.id, username: user.username });
    } catch (error: any) {
      console.error("Register error:", error);
      res.status(400).json({ message: error.message || "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      res.json({ id: user.id, username: user.username });
    } catch (error: any) {
      console.error("Login error:", error);
      res.status(400).json({ message: error.message || "Login failed" });
    }
  });

  // ============= DEVICE ROUTES =============

  app.get("/api/devices", async (req, res) => {
    try {
      const devices = await storage.getAllDevices();
      res.json(devices);
    } catch (error: any) {
      console.error("Get devices error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/devices/:id", async (req, res) => {
    try {
      const device = await storage.getDevice(req.params.id);
      if (!device) {
        return res.status(404).json({ message: "Device not found" });
      }
      res.json(device);
    } catch (error: any) {
      console.error("Get device error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/devices", async (req, res) => {
    try {
      const data = insertDeviceSchema.parse(req.body);
      const device = await storage.createDevice(data);
      
      // Ping the device immediately
      const result = await pingDevice(device.ip);
      await storage.updateDeviceStatus(device.id, result.alive ? "online" : "offline", new Date());
      
      // Emit WebSocket event
      io.emit("device-status-update", {
        deviceId: device.id,
        status: result.alive ? "online" : "offline",
        latency: result.latency,
      });

      res.json(device);
    } catch (error: any) {
      console.error("Create device error:", error);
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/devices/:id", async (req, res) => {
    try {
      const device = await storage.updateDevice(req.params.id, req.body);
      res.json(device);
    } catch (error: any) {
      console.error("Update device error:", error);
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/devices/:id", async (req, res) => {
    try {
      await storage.deleteDevice(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Delete device error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/devices/:id/ping", async (req, res) => {
    try {
      const device = await storage.getDevice(req.params.id);
      if (!device) {
        return res.status(404).json({ message: "Device not found" });
      }

      const result = await pingDevice(device.ip);
      const status = result.alive ? "online" : "offline";
      
      await storage.updateDeviceStatus(device.id, status, new Date());
      await storage.createStatusHistory({
        deviceId: device.id,
        status,
        latency: result.latency,
        packetLoss: result.alive ? 0 : 100,
      });

      // Emit WebSocket event
      io.emit("device-status-update", {
        deviceId: device.id,
        status,
        latency: result.latency,
      });

      res.json({ alive: result.alive, latency: result.latency, status });
    } catch (error: any) {
      console.error("Ping device error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Network scanning endpoint
  app.post("/api/devices/scan", async (req, res) => {
    try {
      const { target, type } = req.body;
      
      if (type !== "cidr") {
        return res.status(400).json({ message: "Only CIDR notation is currently supported" });
      }

      // Parse CIDR notation
      const ipLib = await import("ip");
      const [baseIp, maskBits] = target.split("/");
      const mask = parseInt(maskBits);
      
      if (!baseIp || isNaN(mask) || mask < 8 || mask > 32) {
        return res.status(400).json({ message: "Invalid CIDR notation. Example: 192.168.1.0/24" });
      }

      // Limit scan size for performance (max /24 network = 254 hosts)
      if (mask < 24) {
        return res.status(400).json({ 
          message: "Network too large. Please use /24 or smaller (e.g., 192.168.1.0/24)" 
        });
      }

      // Calculate IP range
      const subnet = ipLib.subnet(baseIp, ipLib.fromPrefixLen(mask));
      const firstHost = ipLib.toLong(subnet.firstAddress);
      const lastHost = ipLib.toLong(subnet.lastAddress);
      
      // Scan network (ping sweep)
      const discovered: Array<{
        ip: string;
        mac?: string;
        hostname?: string;
        latency?: number;
      }> = [];

      const scanPromises: Promise<void>[] = [];
      const maxHosts = Math.min(lastHost - firstHost + 1, 254); // Safety limit
      
      for (let i = 0; i < maxHosts; i++) {
        const hostLong = firstHost + i;
        const hostIp = ipLib.fromLong(hostLong);
        
        // Skip network and broadcast addresses
        if (hostIp === subnet.networkAddress || hostIp === subnet.broadcastAddress) {
          continue;
        }

        // Ping each host
        scanPromises.push(
          (async () => {
            try {
              const result = await pingDevice(hostIp);
              if (result.alive) {
                discovered.push({
                  ip: hostIp,
                  latency: result.latency,
                  hostname: hostIp, // Could enhance with DNS lookup
                });
              }
            } catch (error) {
              // Silently skip unreachable hosts
            }
          })()
        );
      }

      // Wait for all pings to complete (with timeout)
      await Promise.all(scanPromises);

      res.json({
        devices: discovered,
        scanned: maxHosts,
        found: discovered.length,
      });
    } catch (error: any) {
      console.error("Network scan error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // ============= ALERT ROUTES =============

  app.get("/api/alerts", async (req, res) => {
    try {
      const alerts = await storage.getAllAlerts();
      res.json(alerts);
    } catch (error: any) {
      console.error("Get alerts error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/devices/:id/alerts", async (req, res) => {
    try {
      const alerts = await storage.getDeviceAlerts(req.params.id);
      res.json(alerts);
    } catch (error: any) {
      console.error("Get device alerts error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/alerts", async (req, res) => {
    try {
      const data = insertAlertSchema.parse(req.body);
      const alert = await storage.createAlert(data);
      
      // Emit WebSocket event
      io.emit("new-alert", alert);
      
      res.json(alert);
    } catch (error: any) {
      console.error("Create alert error:", error);
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/alerts/:id/acknowledge", async (req, res) => {
    try {
      await storage.acknowledgeAlert(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Acknowledge alert error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // ============= STATUS HISTORY ROUTES =============

  app.get("/api/devices/:id/history", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
      const history = await storage.getDeviceStatusHistory(req.params.id, limit);
      res.json(history);
    } catch (error: any) {
      console.error("Get device history error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  return httpServer;
}
