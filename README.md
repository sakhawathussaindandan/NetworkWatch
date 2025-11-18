# Network Monitoring System

🚀 **A stunning network monitoring dashboard with Proton VPN-styled UI**

Monitor your network devices in real-time with a beautiful, modern interface featuring live status updates, interactive maps, and intelligent alerting.

![Network Monitoring System](https://img.shields.io/badge/Status-Production%20Ready-success)
![Tech Stack](https://img.shields.io/badge/Stack-React%20%7C%20Node%20%7C%20PostgreSQL-blue)

## ✨ Features

### Core Functionality
- 📍 **Interactive Office Map** - Visual device placement at GPS coordinates
- 🔴 **Real-time Monitoring** - Live device status with WebSocket updates
- 🚨 **Smart Alerts** - Automatic notifications for offline devices and IP conflicts
- 📊 **Status History** - Track device uptime and latency over time
- 🎯 **Device Management** - Easy CRUD operations with beautiful forms
- 🔍 **Network Discovery** - Scan networks to auto-detect devices (extensible)

### Beautiful Design
- 💜 **Proton VPN Aesthetic** - Purple gradients, translucent panels, glow effects
- 🌙 **Dark Theme** - Professional dark UI with perfect contrast
- ✨ **Smooth Animations** - Buttery smooth transitions and interactions
- 📱 **Responsive Layout** - Works beautifully on all screen sizes

## 🎨 Visual Highlights

### Login Screen
- Translucent form panel with backdrop blur
- Purple gradient buttons with glow effects
- Matching Proton VPN's exact visual language

### Dashboard
- Semi-transparent left/right sidebars
- Interactive map with green (online) and red (offline) device nodes
- Real-time status badges and live metrics
- Floating action buttons in Proton VPN style

## 🚀 Quick Start

### On Replit (Easiest)
1. Fork or open this Repl
2. Click "Run" - dependencies install automatically
3. Login with default credentials:
   - **Username:** `admin`
   - **Password:** `admin123`

### Local Setup

#### Prerequisites
- Node.js 18+ and npm
- PostgreSQL database
- (Optional) Network access for ping functionality

#### Installation Steps

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd network-monitoring-system

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env and add your DATABASE_URL

# 4. Push database schema
npm run db:push

# 5. Seed the database
npx tsx server/seed.ts

# 6. Start the development server
npm run dev
```

The application will be available at `http://localhost:5000`

## 📦 Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling with custom design system
- **Socket.IO Client** - Real-time updates
- **TanStack Query** - Data fetching and caching
- **Wouter** - Lightweight routing
- **Shadcn UI** - Base component library

### Backend
- **Node.js + Express** - API server
- **TypeScript** - Type safety
- **Socket.IO** - WebSocket server
- **Drizzle ORM** - Type-safe database queries
- **PostgreSQL** - Primary database (Neon)
- **bcrypt** - Password hashing
- **node-cron** - Scheduled monitoring tasks
- **ping** - Device availability checks

## 🗺️ Office Map Configuration

The system is pre-configured for an office location at:
- **Latitude:** 27.654034671975257
- **Longitude:** 68.84119354661267

To change the office location:
1. Update the coordinates in `client/src/pages/dashboard.tsx` (lines 160-161)
2. Update seed data coordinates in `server/seed.ts`
3. Re-seed the database

## 📊 Database Schema

### Tables
- `users` - Admin accounts
- `devices` - Network device inventory
- `device_status_history` - Historical ping/latency data
- `alerts` - System alerts and notifications

See `shared/schema.ts` for detailed schema definitions.

## 🔌 API Documentation

### Authentication
```
POST /api/auth/register   # Create account
POST /api/auth/login      # Login
```

### Devices
```
GET    /api/devices            # List all devices
POST   /api/devices            # Add device
GET    /api/devices/:id        # Get device details
PATCH  /api/devices/:id        # Update device
DELETE /api/devices/:id        # Delete device
POST   /api/devices/:id/ping   # Ping device manually
```

### Alerts
```
GET   /api/alerts                      # List all alerts
GET   /api/devices/:id/alerts          # Get device alerts
PATCH /api/alerts/:id/acknowledge      # Acknowledge alert
```

## ⚙️ Configuration

### Environment Variables
```env
DATABASE_URL=your_postgresql_connection_string
NODE_ENV=development
```

### Monitoring Settings
Edit `server/routes.ts` to adjust:
- Monitoring interval (default: 30 seconds)
- Ping timeout (default: 5 seconds)
- Alert thresholds

## 🎯 Usage Guide

### Adding a Device
1. Click "+ Add" in the left sidebar
2. Fill in device details:
   - Name (e.g., "Office Router")
   - IP Address (e.g., "192.168.1.1")
   - Device Type (Router, Switch, Camera, etc.)
   - GPS Coordinates for map placement
3. Click "Add Device"

### Viewing Device Details
- **Click** any device node on the map
- **Hover** over nodes for quick info tooltip
- View live metrics, status history, and alerts in the right sidebar

### Managing Alerts
- New alerts appear as notifications in bottom-right
- View all alerts via the bell icon in header
- Click alerts to navigate to affected device

## 🌟 Design System

### Colors
```css
Primary Purple: #8b5cf6 (rgb(139, 92, 246))
Success Green: #22c55e (rgb(34, 197, 94))
Error Red: #ef4444 (rgb(239, 68, 68))
Background: #0f172a (slate-900)
```

### Typography
- **Font Family:** Inter (Google Fonts)
- **Headings:** 600-700 weight
- **Body:** 400-500 weight
- **Code/IP:** Monospace

## ⚠️ Known Limitations

### Ping in Replit
The `ping` module requires ICMP permissions not available in Replit's containers. Devices will show as offline in Replit but the UI is fully functional. For actual ping monitoring, deploy to:
- Local machine with admin/root privileges
- Cloud VM (AWS EC2, DigitalOcean, etc.)
- Docker container with `NET_RAW` capability

### Network Scanning
The network scan feature is a placeholder. For production use, integrate tools like:
- `nmap` for comprehensive scanning
- `arp-scan` for local network discovery
- SNMP for managed device detection

## 🛣️ Roadmap

- [ ] SNMP polling integration
- [ ] Historical charts (D3.js/Recharts)
- [ ] Drag-and-drop device positioning
- [ ] Floorplan image upload
- [ ] Role-based access control
- [ ] Email/SMS alert notifications
- [ ] Multi-site support
- [ ] API key authentication
- [ ] Backup/restore functionality
- [ ] Advanced filtering and search

## 📝 License

MIT License - Feel free to use this project however you'd like!

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 💬 Support

For issues or questions:
1. Check the documentation in `replit.md`
2. Review existing issues
3. Open a new issue with details

---

**Built with ❤️ using React, Node.js, and PostgreSQL**

*Designed to match the beautiful Proton VPN desktop app interface*
