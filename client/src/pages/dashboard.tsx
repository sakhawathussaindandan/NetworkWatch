import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Device, Alert } from "@shared/schema";
import { NetworkMap } from "@/components/NetworkMap";
import { LeftSidebar } from "@/components/LeftSidebar";
import { RightSidebar } from "@/components/RightSidebar";
import { AddDeviceDialog } from "@/components/AddDeviceDialog";
import { ScanNetworkDialog } from "@/components/ScanNetworkDialog";
import { AlertNotification } from "@/components/AlertNotification";
import { Shield, Bell, Settings, Search, Menu, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { io, Socket } from "socket.io-client";
import { apiRequest } from "@/lib/queryClient";

export default function Dashboard() {
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [showAddDevice, setShowAddDevice] = useState(false);
  const [showScanNetwork, setShowScanNetwork] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [recentAlerts, setRecentAlerts] = useState<Alert[]>([]);

  // Fetch devices
  const { data: devices = [], refetch: refetchDevices } = useQuery<Device[]>({
    queryKey: ["/api/devices"],
  });

  // Fetch alerts
  const { data: alerts = [] } = useQuery<Alert[]>({
    queryKey: ["/api/alerts"],
  });

  // WebSocket connection for real-time updates
  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const newSocket = io(wsUrl, {
      transports: ["websocket"],
    });

    newSocket.on("connect", () => {
      console.log("WebSocket connected");
    });

    newSocket.on("device-status-update", (data: { deviceId: string; status: string; latency?: number }) => {
      console.log("Device status update:", data);
      refetchDevices();
    });

    newSocket.on("new-alert", (alert: Alert) => {
      console.log("New alert:", alert);
      setRecentAlerts((prev) => [alert, ...prev].slice(0, 5));
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [refetchDevices]);

  const handleRefreshDevice = async (deviceId: string) => {
    try {
      await apiRequest("POST", `/api/devices/${deviceId}/ping`, {});
      refetchDevices();
    } catch (error) {
      console.error("Failed to refresh device:", error);
    }
  };

  const deviceAlerts = selectedDevice
    ? alerts.filter((a) => a.deviceId === selectedDevice.id)
    : [];

  const onlineCount = devices.filter((d) => d.status === "online").length;
  const offlineCount = devices.filter((d) => d.status === "offline").length;

  return (
    <div className="h-screen w-full flex flex-col bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900">
      {/* Header */}
      <header className="h-14 backdrop-blur-xl bg-slate-900/60 border-b border-white/10 flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-proton-gradient flex items-center justify-center shadow-glow-purple">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-lg font-semibold text-white">Network Monitoring</h1>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-3 ml-8">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20">
              <div className="w-2 h-2 rounded-full bg-green-400 shadow-glow-green" />
              <span className="text-sm text-green-400 font-medium">{onlineCount}</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20">
              <div className="w-2 h-2 rounded-full bg-red-400 shadow-glow-red" />
              <span className="text-sm text-red-400 font-medium">{offlineCount}</span>
            </div>
            <Badge variant="outline" className="border-white/10 text-gray-300">
              {devices.length} Total
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              placeholder="Search devices..."
              data-testid="input-search"
              className="w-64 pl-9 bg-slate-800/50 border-white/10 text-white placeholder:text-gray-500 focus:border-purple-500"
            />
          </div>

          {/* Alerts */}
          <Button
            size="icon"
            variant="ghost"
            data-testid="button-alerts"
            className="relative text-gray-400 hover:text-white"
          >
            <Bell className="w-5 h-5" />
            {alerts.filter((a) => !a.acknowledged).length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            )}
          </Button>

          {/* Settings */}
          <Button
            size="icon"
            variant="ghost"
            data-testid="button-settings"
            className="text-gray-400 hover:text-white"
          >
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left sidebar */}
        <LeftSidebar
          devices={devices}
          onAddDevice={() => setShowAddDevice(true)}
          onDeviceSelect={setSelectedDevice}
          selectedDeviceId={selectedDevice?.id}
        />

        {/* Map */}
        <div className="flex-1 relative">
          {/* Map background gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-purple-500/5 via-transparent to-transparent pointer-events-none z-10" />
          
          <NetworkMap
            devices={devices}
            selectedDevice={selectedDevice}
            onDeviceSelect={setSelectedDevice}
            centerLat={27.654034671975257}
            centerLng={68.84119354661267}
          />

          {/* Floating connect button (Proton VPN style) */}
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20">
            <Button
              data-testid="button-scan-network"
              onClick={() => setShowScanNetwork(true)}
              className="bg-proton-gradient hover:opacity-90 text-white font-medium shadow-glow-purple px-8 h-12"
            >
              <Activity className="w-5 h-5 mr-2" />
              Scan Network
            </Button>
          </div>

          {/* Map info */}
          <div className="absolute bottom-6 left-6 backdrop-blur-xl bg-slate-900/40 border border-white/10 rounded-lg px-4 py-2 text-xs text-gray-400">
            <div className="flex items-center gap-4">
              <div>
                <span className="text-gray-500">Center:</span>{" "}
                <span className="font-mono">27.6540, 68.8412</span>
              </div>
              <div className="w-px h-4 bg-white/10" />
              <div>
                <span className="text-gray-500">Office Map</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        {selectedDevice && (
          <RightSidebar
            device={selectedDevice}
            alerts={deviceAlerts}
            onClose={() => setSelectedDevice(null)}
            onRefresh={handleRefreshDevice}
          />
        )}
      </div>

      {/* Add device dialog */}
      <AddDeviceDialog
        open={showAddDevice}
        onOpenChange={setShowAddDevice}
        onDeviceAdded={refetchDevices}
      />

      {/* Scan network dialog */}
      <ScanNetworkDialog
        open={showScanNetwork}
        onOpenChange={setShowScanNetwork}
        onDevicesAdded={refetchDevices}
        centerLat={27.654034671975257}
        centerLng={68.84119354661267}
      />

      {/* Alert notifications */}
      <div className="fixed bottom-6 right-6 z-50 space-y-2">
        {recentAlerts.map((alert) => (
          <AlertNotification
            key={alert.id}
            alert={alert}
            onDismiss={() => {
              setRecentAlerts((prev) => prev.filter((a) => a.id !== alert.id));
            }}
          />
        ))}
      </div>
    </div>
  );
}
