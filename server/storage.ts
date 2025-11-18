import {
  users,
  devices,
  alerts,
  deviceStatusHistory,
  type User,
  type InsertUser,
  type Device,
  type InsertDevice,
  type Alert,
  type InsertAlert,
  type DeviceStatusHistory,
  type InsertDeviceStatusHistory,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Devices
  getAllDevices(): Promise<Device[]>;
  getDevice(id: string): Promise<Device | undefined>;
  getDeviceByIp(ip: string): Promise<Device | undefined>;
  createDevice(device: InsertDevice): Promise<Device>;
  updateDevice(id: string, device: Partial<InsertDevice>): Promise<Device>;
  updateDeviceStatus(id: string, status: string, lastSeen: Date): Promise<void>;
  deleteDevice(id: string): Promise<void>;

  // Alerts
  getAllAlerts(): Promise<Alert[]>;
  getDeviceAlerts(deviceId: string): Promise<Alert[]>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  acknowledgeAlert(id: string): Promise<void>;

  // Status History
  createStatusHistory(history: InsertDeviceStatusHistory): Promise<DeviceStatusHistory>;
  getDeviceStatusHistory(deviceId: string, limit?: number): Promise<DeviceStatusHistory[]>;
}

export class DatabaseStorage implements IStorage {
  // Users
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

  // Devices
  async getAllDevices(): Promise<Device[]> {
    return await db.select().from(devices);
  }

  async getDevice(id: string): Promise<Device | undefined> {
    const [device] = await db.select().from(devices).where(eq(devices.id, id));
    return device || undefined;
  }

  async getDeviceByIp(ip: string): Promise<Device | undefined> {
    const [device] = await db.select().from(devices).where(eq(devices.ip, ip));
    return device || undefined;
  }

  async createDevice(insertDevice: InsertDevice): Promise<Device> {
    const [device] = await db
      .insert(devices)
      .values(insertDevice)
      .returning();
    return device;
  }

  async updateDevice(id: string, updateData: Partial<InsertDevice>): Promise<Device> {
    const [device] = await db
      .update(devices)
      .set(updateData)
      .where(eq(devices.id, id))
      .returning();
    return device;
  }

  async updateDeviceStatus(id: string, status: string, lastSeen: Date): Promise<void> {
    await db
      .update(devices)
      .set({ status, lastSeen })
      .where(eq(devices.id, id));
  }

  async deleteDevice(id: string): Promise<void> {
    await db.delete(devices).where(eq(devices.id, id));
  }

  // Alerts
  async getAllAlerts(): Promise<Alert[]> {
    return await db.select().from(alerts).orderBy(desc(alerts.createdAt));
  }

  async getDeviceAlerts(deviceId: string): Promise<Alert[]> {
    return await db
      .select()
      .from(alerts)
      .where(eq(alerts.deviceId, deviceId))
      .orderBy(desc(alerts.createdAt));
  }

  async createAlert(insertAlert: InsertAlert): Promise<Alert> {
    const [alert] = await db
      .insert(alerts)
      .values(insertAlert)
      .returning();
    return alert;
  }

  async acknowledgeAlert(id: string): Promise<void> {
    await db
      .update(alerts)
      .set({ acknowledged: true })
      .where(eq(alerts.id, id));
  }

  // Status History
  async createStatusHistory(insertHistory: InsertDeviceStatusHistory): Promise<DeviceStatusHistory> {
    const [history] = await db
      .insert(deviceStatusHistory)
      .values(insertHistory)
      .returning();
    return history;
  }

  async getDeviceStatusHistory(deviceId: string, limit: number = 100): Promise<DeviceStatusHistory[]> {
    return await db
      .select()
      .from(deviceStatusHistory)
      .where(eq(deviceStatusHistory.deviceId, deviceId))
      .orderBy(desc(deviceStatusHistory.timestamp))
      .limit(limit);
  }
}

export const storage = new DatabaseStorage();
