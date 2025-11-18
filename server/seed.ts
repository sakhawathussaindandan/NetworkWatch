import { db } from "./db";
import { users, devices } from "@shared/schema";
import bcrypt from "bcrypt";

async function seed() {
  console.log("Starting database seed...");

  try {
    // Create admin user
    const hashedPassword = await bcrypt.hash("admin123", 10);
    await db.insert(users).values({
      username: "admin",
      email: "admin@network-monitor.local",
      password: hashedPassword,
      role: "admin",
    }).onConflictDoNothing();
    console.log("✓ Admin user created (username: admin, password: admin123)");

    // Sample devices around the office location (27.654034671975257, 68.84119354661267)
    const sampleDevices = [
      {
        name: "Main Office Router",
        ip: "192.168.1.1",
        mac: "00:11:22:33:44:55",
        type: "router",
        model: "Cisco ISR 4331",
        manufacturer: "Cisco",
        latitude: 27.654034671975257,
        longitude: 68.84119354661267,
        status: "online",
        notes: "Primary gateway for office network",
      },
      {
        name: "Core Switch - Building A",
        ip: "192.168.1.10",
        mac: "00:11:22:33:44:56",
        type: "switch",
        model: "Cisco Catalyst 2960",
        manufacturer: "Cisco",
        latitude: 27.654134671975257,
        longitude: 68.84109354661267,
        status: "online",
        notes: "Main distribution switch",
      },
      {
        name: "PoE Switch - Floor 1",
        ip: "192.168.1.20",
        mac: "00:11:22:33:44:57",
        type: "poe-switch",
        model: "UniFi Switch 24 PoE",
        manufacturer: "Ubiquiti",
        latitude: 27.654234671975257,
        longitude: 68.84129354661267,
        status: "online",
        notes: "Powers IP cameras and APs",
      },
      {
        name: "Entrance Camera",
        ip: "192.168.1.100",
        mac: "00:11:22:33:44:58",
        type: "camera",
        model: "Hikvision DS-2CD2385G1",
        manufacturer: "Hikvision",
        latitude: 27.653934671975257,
        longitude: 68.84099354661267,
        status: "online",
        notes: "4K dome camera monitoring main entrance",
      },
      {
        name: "Parking Camera",
        ip: "192.168.1.101",
        mac: "00:11:22:33:44:59",
        type: "camera",
        model: "Hikvision DS-2CD2385G1",
        manufacturer: "Hikvision",
        latitude: 27.654334671975257,
        longitude: 68.84139354661267,
        status: "online",
        notes: "Covers parking area",
      },
      {
        name: "WiFi AP - Reception",
        ip: "192.168.1.50",
        mac: "00:11:22:33:44:60",
        type: "wifi-ap",
        model: "UniFi AC Pro",
        manufacturer: "Ubiquiti",
        latitude: 27.654034671975257,
        longitude: 68.84089354661267,
        status: "online",
        notes: "Main reception area WiFi",
      },
      {
        name: "WiFi AP - Office Area",
        ip: "192.168.1.51",
        mac: "00:11:22:33:44:61",
        type: "wifi-ap",
        model: "UniFi AC Pro",
        manufacturer: "Ubiquiti",
        latitude: 27.654134671975257,
        longitude: 68.84149354661267,
        status: "online",
        notes: "Office workspace coverage",
      },
      {
        name: "File Server",
        ip: "192.168.1.200",
        mac: "00:11:22:33:44:62",
        type: "server",
        model: "Dell PowerEdge R740",
        manufacturer: "Dell",
        latitude: 27.653834671975257,
        longitude: 68.84119354661267,
        status: "online",
        notes: "Network attached storage and file sharing",
      },
      {
        name: "Application Server",
        ip: "192.168.1.201",
        mac: "00:11:22:33:44:63",
        type: "server",
        model: "HP ProLiant DL380",
        manufacturer: "HP",
        latitude: 27.653734671975257,
        longitude: 68.84109354661267,
        status: "online",
        notes: "Hosts internal web applications",
      },
      {
        name: "Backup NAS",
        ip: "192.168.1.202",
        mac: "00:11:22:33:44:64",
        type: "custom",
        model: "Synology DS1621+",
        manufacturer: "Synology",
        latitude: 27.653634671975257,
        longitude: 68.84099354661267,
        status: "online",
        notes: "Automated backup storage",
      },
      {
        name: "Conference Room Camera",
        ip: "192.168.1.102",
        mac: "00:11:22:33:44:65",
        type: "camera",
        model: "Hikvision DS-2CD2385G1",
        manufacturer: "Hikvision",
        latitude: 27.654234671975257,
        longitude: 68.84079354661267,
        status: "offline",
        notes: "Conference room monitoring - needs attention",
      },
      {
        name: "WiFi AP - Conference Room",
        ip: "192.168.1.52",
        mac: "00:11:22:33:44:66",
        type: "wifi-ap",
        model: "UniFi AC Lite",
        manufacturer: "Ubiquiti",
        latitude: 27.654284671975257,
        longitude: 68.84069354661267,
        status: "online",
        notes: "Conference room WiFi",
      },
    ];

    // Insert devices
    for (const device of sampleDevices) {
      await db.insert(devices).values(device).onConflictDoNothing();
    }
    console.log(`✓ ${sampleDevices.length} sample devices created`);

    console.log("\n✅ Database seeding completed successfully!");
    console.log("\n📝 Login credentials:");
    console.log("   Username: admin");
    console.log("   Password: admin123");
    console.log("\n🗺️  Office coordinates: 27.654034671975257, 68.84119354661267");
    
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
