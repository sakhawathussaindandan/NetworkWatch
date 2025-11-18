# Network Monitoring System Design Guidelines
*Modeled After Proton VPN Desktop App Interface*

## Design Approach
**Reference-Based: Proton VPN Desktop App**
Visual styling, layout, and aesthetics must precisely match the Proton VPN desktop application. All spacing, gradients, transparency effects, shadows, glows, and animations should replicate Proton VPN's design language exactly while adapting content for network monitoring purposes.

## Core Visual Identity

### Color Treatment
- **Dark theme foundation** with blurred gradient backgrounds
- **Purple gradient buttons** matching Proton VPN's signature style with subtle inner shadows
- **Device status indicators**: Green glow for online devices, red glow for offline devices
- **Semi-transparent panels** for sidebars and overlays
- **Translucent backgrounds** for form panels and detail views

### Typography
Use fonts similar to Proton VPN (system default or closest Google Font match):
- **Headings**: Bold, clear hierarchy for section titles
- **Body text**: Clean, readable sans-serif for device information and labels
- **Monospace**: For IP addresses, MAC addresses, and technical data

### Layout System
**Spacing**: Use Tailwind units consistently - primarily 2, 4, 8, 12, 16, 20, 24 for padding/margins

**Grid Structure**:
- Full-screen dashboard layout (100vh)
- Semi-transparent left sidebar (fixed width ~280px)
- Center map canvas (flexible, fills remaining space)
- Semi-transparent right sidebar (fixed width ~320px, appears on device selection)

## Component Library

### Login Screen
**Layout**: Left-aligned form panel with translucent background
- Company logo placeholder (top-left position matching Proton)
- Form container with blurred, semi-transparent background
- Title: "Network Monitoring System"
- Input fields: Email/username, Password (with same styling as Proton VPN)
- Primary button: "Sign In" (purple gradient with glow)
- Secondary button: "Create Admin Account"
- Link: "Sign in with SSO"
- Identical corner radii, field spacing, and shadows as Proton VPN

### Dashboard Map View
**Background**: Dark theme with blurred gradient overlay
**Map Canvas**: 
- Office map centered at coordinates 27.654034671975257, 68.84119354661267
- Subtle top gradient fade matching Proton's map style
- Muted color scheme for map base layer

### Device Nodes
**Online Device**:
- Green circular dot with soft outer glow
- Shadow radius effect for depth
- Smooth pulse animation on status change

**Offline Device**:
- Red circular dot with soft outer glow
- Shadow radius effect
- Smooth fade transition when going offline

**Hover State**:
- Compact tooltip with device summary
- Translucent background matching Proton's tooltip style
- Shows: Device Name, IP, Status, Latency

### Left Sidebar (Device Categories)
**Style**: Semi-transparent dark panel with blur effect
**Structure**:
- Expandable category sections matching Proton VPN's server list style
- Categories: Routers, Switches, PoE Switches, IP Cameras, Wi-Fi Access Points, Servers, Custom Devices
- Category icons with consistent sizing
- Expand/collapse animations matching Proton's behavior
- Device count badges per category

### Right Sidebar (Device Details)
**Style**: Semi-transparent dark panel appearing on device selection
**Content Sections**:
- Device status badge (online/offline) with glow effect
- Live metrics section with icons
- Action buttons styled like Proton's primary/secondary buttons
- Historical charts with dark theme styling
- Alert list with color-coded severity indicators

### Buttons & Controls
**Primary Actions**: Purple gradient fill with glow effect (matching Proton exactly)
**Secondary Actions**: Outlined style with subtle hover glow
**Icon Buttons**: Circular with translucent background on hover
**All buttons**: Same corner radii and shadow depth as Proton VPN

### Alerts & Notifications
**Alert Panel**: Translucent overlay with blur
**Alert Items**: Color-coded left border (red for critical, yellow for warnings)
**Typography**: Bold for alert title, regular for description
**Dismiss**: Subtle close button matching Proton's style

### Animations & Effects
**Glow Effects**: Soft outer glow on active elements, nodes, and buttons
**Blur Effects**: Background blur on all translucent panels
**Transitions**: Smooth fade and scale transitions (200-300ms)
**Status Changes**: Animated color transitions for device state changes
**Sidebar**: Slide-in/out animations for right detail panel
**Node Pulses**: Subtle pulse on newly detected or status-changed devices

## Interaction Patterns
- **Device Selection**: Click node to open right sidebar with details
- **Hover Tooltips**: Immediate appearance on node hover
- **Category Expansion**: Smooth accordion behavior
- **Map Navigation**: Zoom and pan controls (subtle, matching Proton's map controls)
- **Real-time Updates**: Smooth animated transitions for live status changes

## Accessibility
- Maintain WCAG 2.1 AA contrast ratios for all text on translucent backgrounds
- Keyboard navigation for all interactive elements
- Focus indicators matching the purple accent color
- Screen reader labels for all icons and status indicators

## Technical Implementation Notes
- Use SVG or Canvas for map rendering with glow effects
- WebSocket integration for smooth real-time node updates without page refresh
- CSS custom properties for consistent gradient and glow values
- Reusable Tailwind + custom CSS components for Proton VPN aesthetic

## Images
No hero images required. All visual impact comes from:
- Gradient backgrounds
- Glow effects on interactive elements
- Office map visualization (Google Maps or custom floorplan overlay)
- Device node visualizations with status indicators