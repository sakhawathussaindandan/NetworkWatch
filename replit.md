# Network Monitoring System

A beautiful network monitoring dashboard with Proton VPN-styled UI, featuring real-time device status tracking, alerts, and interactive office map visualization.

## Project Overview

This is a full-stack network monitoring system designed to track network devices in real-time with a stunning visual interface modeled after the Proton VPN desktop application.

### Tech Stack
- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL (Neon) with Drizzle ORM
- **Real-time**: Socket.IO WebSocket
- **Monitoring**: node-cron for scheduled ping checks

### Key Features Implemented

#### MVP Features (Completed)
- ✅ Proton VPN-styled login screen with purple gradients and translucent panels
- ✅ Full-screen dashboard with dark theme and blurred backgrounds
- ✅ Interactive office map centered at coordinates 27.654034671975257, 68.84119354661267
- ✅ Left sidebar with expandable device categories (Routers, Switches, PoE Switches, IP Cameras, Wi-Fi APs, Servers, Custom)
- ✅ Right sidebar with detailed device information and live metrics
- ✅ Manual device addition with IP, type, coordinates
- ✅ Real-time WebSocket updates for device status changes
- ✅ IP conflict detection with alerts
- ✅ Device status history tracking
- ✅ Alert notification system with severity levels
- ✅ 12 sample devices pre-loaded at office coordinates

#### Design System
- Purple gradient buttons matching Proton VPN (#6366f1 → #8b5cf6 → #a855f7)
- Dark theme with slate-900 backgrounds
- Semi-transparent sidebars with backdrop blur
- Green/red glow effects for online/offline device nodes
- Smooth animations and transitions
- Custom shadow effects (glow-green, glow-red, glow-purple)

### Database Schema

#### Tables
1. **users** - Admin accounts for authentication
2. **devices** - Network device inventory with coordinates, status, and metadata
3. **device_status_history** - Historical ping results and latency data
4. **alerts** - System alerts for offline devices, IP conflicts, etc.

### API Endpoints

#### Authentication
- `POST /api/auth/register` - Create admin account
- `POST /api/auth/login` - Login with username/password

#### Devices
- `GET /api/devices` - List all devices
- `GET /api/devices/:id` - Get device details
- `POST /api/devices` - Add new device
- `PATCH /api/devices/:id` - Update device
- `DELETE /api/devices/:id` - Remove device
- `POST /api/devices/:id/ping` - Manually ping a device
- `POST /api/devices/scan` - Initiate network scan

#### Alerts
- `GET /api/alerts` - Get all alerts
- `GET /api/devices/:id/alerts` - Get device-specific alerts
- `POST /api/alerts` - Create alert
- `PATCH /api/alerts/:id/acknowledge` - Acknowledge alert

#### Status History
- `GET /api/devices/:id/history` - Get device status history

### WebSocket Events

The system uses Socket.IO for real-time updates:

**Client listens for:**
- `device-status-update` - Device online/offline state change
- `new-alert` - New alert created

**Payload examples:**
```typescript
// device-status-update
{ deviceId: string, status: "online" | "offline", latency?: number }

// new-alert
{ id: string, deviceId: string, type: string, message: string, severity: string }
```

### Background Monitoring

A cron job runs every 30 seconds to:
1. Ping all registered devices
2. Update device status (online/offline)
3. Record status history with latency
4. Detect IP conflicts
5. Generate alerts for offline devices
6. Broadcast updates via WebSocket

### Office Map Coordinates

**Center Point**: 27.654034671975257, 68.84119354661267
- All sample devices are positioned around this central coordinate
- Devices are rendered as circular nodes with glow effects
- Green glow = online, Red glow = offline
- Click nodes to view details in right sidebar
- Hover for quick tooltip information

### Seeded Data

**Default Admin User:**
- Username: `admin`
- Password: `admin123`

**Sample Devices (12 total):**
- Main Office Router (192.168.1.1)
- Core Switch - Building A (192.168.1.10)
- PoE Switch - Floor 1 (192.168.1.20)
- Various IP Cameras (Hikvision)
- WiFi Access Points (UniFi)
- Servers (Dell, HP, Synology)

### Known Limitations

**Ping Functionality in Replit:**
The `ping` package requires ICMP permissions which are restricted in Replit's containerized environment. You'll see ping permission errors in logs - this is expected. The system is fully functional; devices will show as offline in Replit but would work correctly in a local environment or server with proper network access.

**For Local Development:**
To run with actual ping functionality, deploy to a server/localhost where ICMP ping is allowed.

### Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── NetworkMap.tsx
│   │   │   ├── LeftSidebar.tsx
│   │   │   ├── RightSidebar.tsx
│   │   │   ├── DeviceTooltip.tsx
│   │   │   ├── AddDeviceDialog.tsx
│   │   │   └── AlertNotification.tsx
│   │   ├── pages/          # Route pages
│   │   │   ├── login.tsx
│   │   │   └── dashboard.tsx
│   │   └── index.css       # Tailwind + custom styles
├── server/                 # Express backend
│   ├── db.ts              # PostgreSQL connection
│   ├── storage.ts         # Data access layer
│   ├── routes.ts          # API endpoints + WebSocket
│   └── seed.ts            # Database seeding script
└── shared/
    └── schema.ts          # Drizzle ORM schemas
```

### Development Commands

- `npm run dev` - Start development server (port 5000)
- `npm run db:push` - Sync database schema
- `npx tsx server/seed.ts` - Seed database with sample data

### Color Scheme

**Primary Colors:**
- Purple gradient: `linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%)`
- Background: `slate-900` (#0f172a)
- Foreground: `white` / `gray-100`

**Status Colors:**
- Online: `green-400` with glow
- Offline: `red-400` with glow
- Warning: `yellow-400`
- Info: `blue-400`

### Next Phase Features (Future Enhancements)

- SNMP polling for advanced device metrics
- Historical charts (24-hour latency/uptime graphs)
- Drag-and-drop map editor for device positioning
- Floorplan image upload overlay
- Role-based access control (Admin/Viewer)
- CSV export for device lists and logs
- Advanced filtering and search
- Mobile responsive optimizations

### Notes

The application is fully functional in Replit with the exception of real device pinging (due to ICMP restrictions). All UI features, WebSocket real-time updates, database operations, and API endpoints work perfectly. The stunning Proton VPN-inspired design provides an excellent foundation for a production network monitoring system.
