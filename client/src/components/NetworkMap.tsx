import { useEffect, useRef, useState } from "react";
import type { Device } from "@shared/schema";
import { DeviceTooltip } from "./DeviceTooltip";

interface NetworkMapProps {
  devices: Device[];
  selectedDevice: Device | null;
  onDeviceSelect: (device: Device) => void;
  centerLat?: number;
  centerLng?: number;
}

export function NetworkMap({
  devices,
  selectedDevice,
  onDeviceSelect,
  centerLat = 27.654034671975257,
  centerLng = 68.84119354661267,
}: NetworkMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredDevice, setHoveredDevice] = useState<Device | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Convert lat/lng to canvas coordinates (simplified for demo)
  const latLngToCanvas = (lat: number, lng: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    // Center the map on the office coordinates
    const latDiff = lat - centerLat;
    const lngDiff = lng - centerLng;
    
    // Scale factor (adjust for zoom level)
    const scale = 8000;
    
    const x = canvas.width / 2 + (lngDiff * scale);
    const y = canvas.height / 2 - (latDiff * scale);
    
    return { x, y };
  };

  // Draw the map and devices
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw subtle grid
    ctx.strokeStyle = "rgba(139, 92, 246, 0.05)";
    ctx.lineWidth = 1;
    const gridSize = 50;
    for (let x = 0; x < canvas.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Draw center marker
    const centerPos = latLngToCanvas(centerLat, centerLng);
    ctx.fillStyle = "rgba(139, 92, 246, 0.2)";
    ctx.beginPath();
    ctx.arc(centerPos.x, centerPos.y, 8, 0, Math.PI * 2);
    ctx.fill();

    // Draw devices
    devices.forEach((device) => {
      const pos = latLngToCanvas(device.latitude, device.longitude);
      
      const isOnline = device.status === "online";
      const isSelected = selectedDevice?.id === device.id;
      const isHovered = hoveredDevice?.id === device.id;

      // Glow effect
      if (isOnline || isSelected) {
        const gradient = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, 30);
        gradient.addColorStop(0, isOnline ? "rgba(34, 197, 94, 0.3)" : "rgba(239, 68, 68, 0.3)");
        gradient.addColorStop(1, "rgba(34, 197, 94, 0)");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 30, 0, Math.PI * 2);
        ctx.fill();
      }

      // Device node
      ctx.fillStyle = isOnline ? "#22c55e" : "#ef4444";
      ctx.shadowColor = isOnline ? "#22c55e" : "#ef4444";
      ctx.shadowBlur = isHovered ? 20 : 10;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, isSelected ? 10 : (isHovered ? 8 : 6), 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Selection ring
      if (isSelected) {
        ctx.strokeStyle = "rgba(139, 92, 246, 0.8)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 14, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
  }, [devices, selectedDevice, hoveredDevice, centerLat, centerLng]);

  // Handle mouse move for hover detection
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setMousePos({ x: e.clientX, y: e.clientY });

    // Check if hovering over a device
    let found = false;
    for (const device of devices) {
      const pos = latLngToCanvas(device.latitude, device.longitude);
      const distance = Math.sqrt(Math.pow(x - pos.x, 2) + Math.pow(y - pos.y, 2));
      
      if (distance < 15) {
        setHoveredDevice(device);
        found = true;
        break;
      }
    }

    if (!found) {
      setHoveredDevice(null);
    }
  };

  // Handle click
  const handleClick = () => {
    if (hoveredDevice) {
      onDeviceSelect(hoveredDevice);
    }
  };

  return (
    <div className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoveredDevice(null)}
        onClick={handleClick}
        className="w-full h-full cursor-pointer"
        style={{ background: "linear-gradient(180deg, rgba(139, 92, 246, 0.03) 0%, transparent 50%)" }}
      />

      {hoveredDevice && (
        <DeviceTooltip device={hoveredDevice} position={mousePos} />
      )}
    </div>
  );
}
