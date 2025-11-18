import type { Device, Alert } from "@shared/schema";
import { X, RefreshCw, Power, Edit, Download, Activity, Clock, AlertTriangle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

interface RightSidebarProps {
  device: Device;
  alerts?: Alert[];
  onClose: () => void;
  onRefresh: (deviceId: string) => void;
}

export function RightSidebar({ device, alerts = [], onClose, onRefresh }: RightSidebarProps) {
  const isOnline = device.status === "online";

  return (
    <div className="w-80 h-full backdrop-blur-xl bg-slate-900/40 border-l border-white/10 flex flex-col animate-slide-in-right">
      {/* Header */}
      <div className="p-4 border-b border-white/10">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-semibold text-white truncate">{device.name}</h2>
            <p className="text-sm text-gray-400 font-mono">{device.ip}</p>
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={onClose}
            data-testid="button-close-sidebar"
            className="h-8 w-8 text-gray-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Status badge */}
        <div className="flex items-center gap-2">
          <Badge
            variant={isOnline ? "default" : "destructive"}
            data-testid="badge-status"
            className={`${
              isOnline
                ? "bg-green-500/20 text-green-400 border-green-500/30"
                : "bg-red-500/20 text-red-400 border-red-500/30"
            }`}
          >
            <div className={`w-2 h-2 rounded-full mr-1.5 ${isOnline ? "bg-green-400" : "bg-red-400"}`} />
            {isOnline ? "Online" : "Offline"}
          </Badge>
          <span className="text-xs text-gray-500">
            {device.type.replace("-", " ").toUpperCase()}
          </span>
        </div>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {/* Device info */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Device Information
            </h3>
            <div className="space-y-1.5 text-sm">
              {device.mac && (
                <div className="flex justify-between">
                  <span className="text-gray-500">MAC Address:</span>
                  <span className="text-gray-300 font-mono text-xs">{device.mac}</span>
                </div>
              )}
              {device.model && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Model:</span>
                  <span className="text-gray-300">{device.model}</span>
                </div>
              )}
              {device.manufacturer && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Manufacturer:</span>
                  <span className="text-gray-300">{device.manufacturer}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Coordinates:</span>
                <span className="text-gray-300 font-mono text-xs">
                  {device.latitude.toFixed(4)}, {device.longitude.toFixed(4)}
                </span>
              </div>
            </div>
          </div>

          {/* Live metrics */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Live Metrics
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white/5 rounded-lg p-3 border border-white/5">
                <div className="flex items-center gap-2 mb-1">
                  <Activity className="w-3.5 h-3.5 text-blue-400" />
                  <span className="text-xs text-gray-500">Latency</span>
                </div>
                <span className="text-lg font-semibold text-white">
                  {isOnline ? "12ms" : "—"}
                </span>
              </div>
              <div className="bg-white/5 rounded-lg p-3 border border-white/5">
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="w-3.5 h-3.5 text-green-400" />
                  <span className="text-xs text-gray-500">Uptime</span>
                </div>
                <span className="text-lg font-semibold text-white">
                  {isOnline ? "99.9%" : "0%"}
                </span>
              </div>
            </div>
          </div>

          {/* Last seen */}
          {device.lastSeen && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Activity
              </h3>
              <div className="text-sm text-gray-300">
                Last seen: {new Date(device.lastSeen).toLocaleString()}
              </div>
            </div>
          )}

          {/* Alerts */}
          {alerts.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Recent Alerts
              </h3>
              <div className="space-y-2">
                {alerts.slice(0, 3).map((alert) => (
                  <div
                    key={alert.id}
                    className={`p-3 rounded-lg border ${
                      alert.severity === "critical"
                        ? "bg-red-500/10 border-red-500/30"
                        : alert.severity === "warning"
                        ? "bg-yellow-500/10 border-yellow-500/30"
                        : "bg-blue-500/10 border-blue-500/30"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <AlertTriangle className={`w-4 h-4 mt-0.5 ${
                        alert.severity === "critical"
                          ? "text-red-400"
                          : alert.severity === "warning"
                          ? "text-yellow-400"
                          : "text-blue-400"
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white">{alert.message}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(alert.createdAt).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {device.notes && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Notes
              </h3>
              <p className="text-sm text-gray-300">{device.notes}</p>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Action buttons */}
      <div className="p-4 border-t border-white/10 space-y-2">
        <Button
          onClick={() => onRefresh(device.id)}
          data-testid="button-refresh"
          className="w-full bg-proton-gradient hover:opacity-90 text-white"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh Status
        </Button>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            data-testid="button-reboot"
            className="border-white/10 text-gray-300 hover:text-white hover:bg-white/5"
          >
            <Power className="w-4 h-4 mr-1" />
            Reboot
          </Button>
          <Button
            variant="outline"
            data-testid="button-edit"
            className="border-white/10 text-gray-300 hover:text-white hover:bg-white/5"
          >
            <Edit className="w-4 h-4 mr-1" />
            Edit
          </Button>
        </div>
      </div>
    </div>
  );
}
