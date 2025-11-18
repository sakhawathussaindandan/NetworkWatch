import type { Device } from "@shared/schema";
import { Activity, Wifi } from "lucide-react";

interface DeviceTooltipProps {
  device: Device;
  position: { x: number; y: number };
}

export function DeviceTooltip({ device, position }: DeviceTooltipProps) {
  const isOnline = device.status === "online";

  return (
    <div
      className="fixed z-50 pointer-events-none"
      style={{
        left: position.x + 15,
        top: position.y + 15,
      }}
    >
      <div className="backdrop-blur-xl bg-slate-900/90 border border-white/10 rounded-lg p-3 shadow-2xl shadow-glow-purple min-w-[240px]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex-1">
            <h4 className="text-sm font-semibold text-white truncate">
              {device.name}
            </h4>
            <p className="text-xs text-gray-400 font-mono">{device.ip}</p>
          </div>
          <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
            isOnline 
              ? "bg-green-500/20 text-green-400" 
              : "bg-red-500/20 text-red-400"
          }`}>
            <div className={`w-1.5 h-1.5 rounded-full ${isOnline ? "bg-green-400" : "bg-red-400"}`} />
            {isOnline ? "Online" : "Offline"}
          </div>
        </div>

        {/* Details */}
        <div className="space-y-1 text-xs">
          {device.mac && (
            <div className="flex items-center gap-2 text-gray-400">
              <Wifi className="w-3 h-3" />
              <span className="font-mono">{device.mac}</span>
            </div>
          )}
          
          {device.model && (
            <div className="text-gray-400">
              <span className="text-gray-500">Model:</span> {device.model}
            </div>
          )}

          {device.manufacturer && (
            <div className="text-gray-400">
              <span className="text-gray-500">Manufacturer:</span> {device.manufacturer}
            </div>
          )}

          <div className="flex items-center gap-2 text-gray-400 pt-1 border-t border-white/5">
            <Activity className="w-3 h-3" />
            <span>
              {device.lastSeen 
                ? `Last seen ${new Date(device.lastSeen).toLocaleTimeString()}`
                : "Never seen"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
