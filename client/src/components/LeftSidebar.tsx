import { useState } from "react";
import type { Device } from "@shared/schema";
import { ChevronDown, ChevronRight, Router, Network, Camera, Wifi, Server, Box, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface LeftSidebarProps {
  devices: Device[];
  onAddDevice: () => void;
  onDeviceSelect: (device: Device) => void;
  selectedDeviceId?: string;
}

const deviceTypeConfig = {
  router: { icon: Router, label: "Routers", color: "text-blue-400" },
  switch: { icon: Network, label: "Switches", color: "text-cyan-400" },
  "poe-switch": { icon: Network, label: "PoE Switches", color: "text-teal-400" },
  camera: { icon: Camera, label: "IP Cameras", color: "text-purple-400" },
  "wifi-ap": { icon: Wifi, label: "Wi-Fi Access Points", color: "text-green-400" },
  server: { icon: Server, label: "Servers", color: "text-orange-400" },
  custom: { icon: Box, label: "Custom Devices", color: "text-gray-400" },
};

export function LeftSidebar({ devices, onAddDevice, onDeviceSelect, selectedDeviceId }: LeftSidebarProps) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(Object.keys(deviceTypeConfig))
  );

  const toggleCategory = (type: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  };

  const getDevicesByType = (type: string) => {
    return devices.filter((d) => d.type === type);
  };

  return (
    <div className="w-72 h-full backdrop-blur-xl bg-slate-900/40 border-r border-white/10 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Devices</h2>
          <Button
            size="sm"
            onClick={onAddDevice}
            data-testid="button-add-device"
            className="h-7 bg-proton-gradient hover:opacity-90 text-white shadow-glow-purple"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            Add
          </Button>
        </div>
        <p className="text-xs text-gray-400 mt-1">
          {devices.length} total devices
        </p>
      </div>

      {/* Device categories */}
      <ScrollArea className="flex-1">
        <div className="p-2">
          {Object.entries(deviceTypeConfig).map(([type, config]) => {
            const categoryDevices = getDevicesByType(type);
            const isExpanded = expandedCategories.has(type);
            const Icon = config.icon;

            return (
              <div key={type} className="mb-1">
                <button
                  onClick={() => toggleCategory(type)}
                  data-testid={`button-category-${type}`}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-md hover-elevate active-elevate-2 text-gray-300 hover:text-white transition-colors"
                >
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-500" />
                  )}
                  <Icon className={`w-4 h-4 ${config.color}`} />
                  <span className="text-sm flex-1 text-left">{config.label}</span>
                  <span className="text-xs text-gray-500 bg-white/5 px-1.5 py-0.5 rounded">
                    {categoryDevices.length}
                  </span>
                </button>

                {isExpanded && categoryDevices.length > 0 && (
                  <div className="ml-6 mt-1 space-y-0.5">
                    {categoryDevices.map((device) => {
                      const isOnline = device.status === "online";
                      const isSelected = selectedDeviceId === device.id;

                      return (
                        <button
                          key={device.id}
                          onClick={() => onDeviceSelect(device)}
                          data-testid={`button-device-${device.id}`}
                          className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-left transition-all ${
                            isSelected
                              ? "bg-purple-500/20 text-white"
                              : "text-gray-400 hover-elevate active-elevate-2 hover:text-white"
                          }`}
                        >
                          <div
                            className={`w-2 h-2 rounded-full ${
                              isOnline ? "bg-green-400" : "bg-red-400"
                            } ${isOnline ? "shadow-glow-green" : ""}`}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm truncate">{device.name}</div>
                            <div className="text-xs text-gray-500 font-mono truncate">
                              {device.ip}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {isExpanded && categoryDevices.length === 0 && (
                  <div className="ml-6 mt-1 px-3 py-2 text-xs text-gray-600">
                    No devices
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
