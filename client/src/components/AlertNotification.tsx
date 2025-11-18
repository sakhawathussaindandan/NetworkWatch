import { useState, useEffect } from "react";
import type { Alert } from "@shared/schema";
import { X, AlertTriangle, Info, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AlertNotificationProps {
  alert: Alert;
  onDismiss: () => void;
}

export function AlertNotification({ alert, onDismiss }: AlertNotificationProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setIsVisible(true), 100);
    
    // Auto-dismiss after 10 seconds
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onDismiss, 300);
    }, 10000);

    return () => clearTimeout(timer);
  }, [onDismiss]);

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(onDismiss, 300);
  };

  const getIcon = () => {
    switch (alert.severity) {
      case "critical":
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-yellow-400" />;
      default:
        return <Info className="w-5 h-5 text-blue-400" />;
    }
  };

  const getBorderColor = () => {
    switch (alert.severity) {
      case "critical":
        return "border-red-500/30";
      case "warning":
        return "border-yellow-500/30";
      default:
        return "border-blue-500/30";
    }
  };

  const getBgColor = () => {
    switch (alert.severity) {
      case "critical":
        return "bg-red-500/10";
      case "warning":
        return "bg-yellow-500/10";
      default:
        return "bg-blue-500/10";
    }
  };

  return (
    <div
      className={`backdrop-blur-xl bg-slate-900/90 border ${getBorderColor()} ${getBgColor()} rounded-lg p-4 shadow-2xl shadow-glow-purple min-w-[320px] max-w-md transition-all duration-300 ${
        isVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-full"
      }`}
      data-testid={`alert-notification-${alert.severity}`}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">{getIcon()}</div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <p className="text-sm font-medium text-white capitalize">
                {alert.type.replace("-", " ")}
              </p>
              <p className="text-sm text-gray-300 mt-1">{alert.message}</p>
            </div>
            
            <Button
              size="icon"
              variant="ghost"
              onClick={handleDismiss}
              data-testid="button-dismiss-alert"
              className="h-6 w-6 text-gray-400 hover:text-white flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          <p className="text-xs text-gray-500 mt-2">
            {new Date(alert.createdAt).toLocaleTimeString()}
          </p>
        </div>
      </div>
    </div>
  );
}
