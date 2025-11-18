import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface AddDeviceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeviceAdded: () => void;
}

export function AddDeviceDialog({ open, onOpenChange, onDeviceAdded }: AddDeviceDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    ip: "",
    mac: "",
    type: "custom",
    model: "",
    manufacturer: "",
    latitude: "27.654034671975257",
    longitude: "68.84119354661267",
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await apiRequest("POST", "/api/devices", {
        ...formData,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        status: "unknown",
      });

      toast({
        title: "Device added",
        description: "The device has been added successfully.",
      });

      onDeviceAdded();
      onOpenChange(false);
      
      // Reset form
      setFormData({
        name: "",
        ip: "",
        mac: "",
        type: "custom",
        model: "",
        manufacturer: "",
        latitude: "27.654034671975257",
        longitude: "68.84119354661267",
        notes: "",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to add device",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl backdrop-blur-xl bg-slate-900/95 border-white/10 text-white">
        <DialogHeader>
          <DialogTitle className="text-xl">Add New Device</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Device Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                data-testid="input-device-name"
                className="bg-slate-800/50 border-white/10 text-white"
                placeholder="e.g., Office Router"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ip">IP Address *</Label>
              <Input
                id="ip"
                value={formData.ip}
                onChange={(e) => setFormData({ ...formData, ip: e.target.value })}
                required
                data-testid="input-device-ip"
                className="bg-slate-800/50 border-white/10 text-white font-mono"
                placeholder="192.168.1.1"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="mac">MAC Address</Label>
              <Input
                id="mac"
                value={formData.mac}
                onChange={(e) => setFormData({ ...formData, mac: e.target.value })}
                data-testid="input-device-mac"
                className="bg-slate-800/50 border-white/10 text-white font-mono"
                placeholder="00:11:22:33:44:55"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Device Type *</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value })}
              >
                <SelectTrigger
                  data-testid="select-device-type"
                  className="bg-slate-800/50 border-white/10 text-white"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/10 text-white">
                  <SelectItem value="router">Router</SelectItem>
                  <SelectItem value="switch">Switch</SelectItem>
                  <SelectItem value="poe-switch">PoE Switch</SelectItem>
                  <SelectItem value="camera">IP Camera</SelectItem>
                  <SelectItem value="wifi-ap">Wi-Fi Access Point</SelectItem>
                  <SelectItem value="server">Server</SelectItem>
                  <SelectItem value="custom">Custom Device</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="model">Model</Label>
              <Input
                id="model"
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                data-testid="input-device-model"
                className="bg-slate-800/50 border-white/10 text-white"
                placeholder="e.g., Cisco 2960"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="manufacturer">Manufacturer</Label>
              <Input
                id="manufacturer"
                value={formData.manufacturer}
                onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                data-testid="input-device-manufacturer"
                className="bg-slate-800/50 border-white/10 text-white"
                placeholder="e.g., Cisco"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="latitude">Latitude *</Label>
              <Input
                id="latitude"
                value={formData.latitude}
                onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                required
                data-testid="input-device-latitude"
                className="bg-slate-800/50 border-white/10 text-white font-mono"
                placeholder="27.654034671975257"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="longitude">Longitude *</Label>
              <Input
                id="longitude"
                value={formData.longitude}
                onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                required
                data-testid="input-device-longitude"
                className="bg-slate-800/50 border-white/10 text-white font-mono"
                placeholder="68.84119354661267"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              data-testid="input-device-notes"
              className="bg-slate-800/50 border-white/10 text-white resize-none"
              placeholder="Additional information about this device..."
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel"
              className="border-white/10 text-gray-300 hover:text-white hover:bg-white/5"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              data-testid="button-save-device"
              className="bg-proton-gradient hover:opacity-90 text-white"
            >
              {isLoading ? "Adding..." : "Add Device"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
