import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2, Wifi, Plus, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Device } from "@shared/schema";

interface ScanNetworkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDevicesAdded: () => void;
  centerLat: number;
  centerLng: number;
}

interface DiscoveredDevice {
  ip: string;
  mac?: string;
  hostname?: string;
  latency?: number;
}

export function ScanNetworkDialog({ open, onOpenChange, onDevicesAdded, centerLat, centerLng }: ScanNetworkDialogProps) {
  const [cidr, setCidr] = useState("192.168.1.0/24");
  const [scanning, setScanning] = useState(false);
  const [discoveredDevices, setDiscoveredDevices] = useState<DiscoveredDevice[]>([]);
  const [addingDevices, setAddingDevices] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  const startScan = async () => {
    setScanning(true);
    setDiscoveredDevices([]);
    
    try {
      const response = await apiRequest(
        "POST",
        "/api/devices/scan",
        { target: cidr, type: "cidr" }
      );
      const data = await response.json() as { devices: DiscoveredDevice[] };

      setDiscoveredDevices(data.devices || []);
      
      if (data.devices.length === 0) {
        toast({
          title: "No devices found",
          description: "No active devices detected in the specified range",
        });
      } else {
        toast({
          title: "Scan complete",
          description: `Found ${data.devices.length} device(s)`,
        });
      }
    } catch (error) {
      console.error("Scan error:", error);
      toast({
        title: "Scan failed",
        description: error instanceof Error ? error.message : "Failed to scan network",
        variant: "destructive",
      });
    } finally {
      setScanning(false);
    }
  };

  const addDevice = async (discovered: DiscoveredDevice) => {
    setAddingDevices(prev => new Set(prev).add(discovered.ip));
    
    try {
      const offset = (Math.random() - 0.5) * 0.001;
      
      await apiRequest(
        "POST",
        "/api/devices",
        {
          name: discovered.hostname || `Device ${discovered.ip}`,
          ip: discovered.ip,
          mac: discovered.mac || null,
          type: "custom",
          manufacturer: null,
          model: null,
          latitude: centerLat + offset,
          longitude: centerLng + offset,
          status: "online",
          notes: "Discovered via network scan",
        }
      );

      toast({
        title: "Device added",
        description: `${discovered.ip} added to monitoring`,
      });

      setDiscoveredDevices(prev => prev.filter(d => d.ip !== discovered.ip));
      onDevicesAdded();
    } catch (error) {
      console.error("Add device error:", error);
      toast({
        title: "Failed to add device",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    } finally {
      setAddingDevices(prev => {
        const next = new Set(prev);
        next.delete(discovered.ip);
        return next;
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-900 border-white/10 text-white max-w-2xl" data-testid="dialog-scan-network">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Wifi className="w-5 h-5 text-purple-400" />
            Network Scanner
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Scan your network to discover devices automatically
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {/* Scan input */}
          <div className="flex gap-2">
            <div className="flex-1">
              <Label htmlFor="cidr" className="text-gray-300 text-sm mb-2 block">
                Network Range (CIDR)
              </Label>
              <Input
                id="cidr"
                data-testid="input-cidr"
                value={cidr}
                onChange={(e) => setCidr(e.target.value)}
                placeholder="192.168.1.0/24"
                className="bg-slate-800 border-white/20 text-white"
                disabled={scanning}
              />
              <p className="text-xs text-gray-500 mt-1">
                Example: 192.168.1.0/24 or 10.0.0.0/16
              </p>
            </div>
            <div className="flex items-end">
              <Button
                data-testid="button-start-scan"
                onClick={startScan}
                disabled={scanning || !cidr}
                className="bg-proton-gradient hover:opacity-90 h-10"
              >
                {scanning ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Scanning...
                  </>
                ) : (
                  <>
                    <Wifi className="w-4 h-4 mr-2" />
                    Scan
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Results */}
          {scanning && (
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-purple-400 mb-2" />
              <p className="text-sm text-gray-400">Scanning network...</p>
            </div>
          )}

          {!scanning && discoveredDevices.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="text-gray-300">Discovered Devices</Label>
                <Badge variant="secondary" data-testid="badge-device-count">
                  {discoveredDevices.length} found
                </Badge>
              </div>
              
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {discoveredDevices.map((device) => (
                  <div
                    key={device.ip}
                    data-testid={`device-discovered-${device.ip}`}
                    className="flex items-center justify-between p-3 bg-slate-800/50 border border-white/10 rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                        <span className="font-medium">{device.hostname || device.ip}</span>
                        {device.latency && (
                          <Badge variant="outline" className="text-xs">
                            {device.latency}ms
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-gray-400 mt-1 space-x-3">
                        <span className="font-mono">{device.ip}</span>
                        {device.mac && <span className="font-mono">{device.mac}</span>}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      data-testid={`button-add-device-${device.ip}`}
                      onClick={() => addDevice(device)}
                      disabled={addingDevices.has(device.ip)}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      {addingDevices.has(device.ip) ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <Plus className="w-4 h-4 mr-1" />
                          Add
                        </>
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!scanning && discoveredDevices.length === 0 && cidr && (
            <div className="text-center py-8 text-gray-500">
              <Wifi className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No devices discovered yet</p>
              <p className="text-xs mt-1">Click "Scan" to search for devices</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
