import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, real, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email"),
  role: text("role").notNull().default("admin"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Devices table
export const devices = pgTable("devices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  ip: text("ip").notNull(),
  mac: text("mac"),
  type: text("type").notNull(), // router, switch, poe-switch, camera, wifi-ap, server, custom
  model: text("model"),
  manufacturer: text("manufacturer"),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  status: text("status").notNull().default("unknown"), // online, offline, unknown
  lastSeen: timestamp("last_seen"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Device status history
export const deviceStatusHistory = pgTable("device_status_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  deviceId: varchar("device_id").notNull().references(() => devices.id, { onDelete: "cascade" }),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  status: text("status").notNull(), // online, offline
  latency: integer("latency"), // milliseconds
  packetLoss: real("packet_loss"), // percentage
});

// Alerts table
export const alerts = pgTable("alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  deviceId: varchar("device_id").references(() => devices.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // offline, high-latency, ip-conflict, snmp-error
  message: text("message").notNull(),
  severity: text("severity").notNull().default("warning"), // critical, warning, info
  acknowledged: boolean("acknowledged").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Relations
export const devicesRelations = relations(devices, ({ many }) => ({
  statusHistory: many(deviceStatusHistory),
  alerts: many(alerts),
}));

export const deviceStatusHistoryRelations = relations(deviceStatusHistory, ({ one }) => ({
  device: one(devices, {
    fields: [deviceStatusHistory.deviceId],
    references: [devices.id],
  }),
}));

export const alertsRelations = relations(alerts, ({ one }) => ({
  device: one(devices, {
    fields: [alerts.deviceId],
    references: [devices.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
});

export const insertDeviceSchema = createInsertSchema(devices).omit({
  id: true,
  createdAt: true,
  lastSeen: true,
}).extend({
  latitude: z.number(),
  longitude: z.number(),
});

export const insertAlertSchema = createInsertSchema(alerts).omit({
  id: true,
  createdAt: true,
  acknowledged: true,
});

export const insertStatusHistorySchema = createInsertSchema(deviceStatusHistory).omit({
  id: true,
  timestamp: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Device = typeof devices.$inferSelect;
export type InsertDevice = z.infer<typeof insertDeviceSchema>;

export type DeviceStatusHistory = typeof deviceStatusHistory.$inferSelect;
export type InsertDeviceStatusHistory = z.infer<typeof insertStatusHistorySchema>;

export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = z.infer<typeof insertAlertSchema>;

// Additional types for API responses
export type DeviceWithStatus = Device & {
  currentLatency?: number;
  uptime?: string;
  recentAlerts?: Alert[];
};

export type NetworkScanRequest = {
  target: string; // CIDR notation or IP range
  type: "cidr" | "range";
};
