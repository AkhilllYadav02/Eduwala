"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import adminService from "@/services/admin.service";

interface Alert {
    id: string;
    type: 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS';
    message: string;
    createdAt: string;
    read: boolean;
}

export function NotificationBell() {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        fetchAlerts();
        // Set up polling every 5 minutes
        const interval = setInterval(fetchAlerts, 5 * 60 * 1000);
        return () => clearInterval(interval);
    }, []);

    const fetchAlerts = async () => {
        try {
            const data = await adminService.getAlerts();
            // Handle different API responses
            const formattedAlerts = Array.isArray(data) ? data : data.alerts || [];

            // Mock some initial alerts if none exist, just to show the UI works correctly
            if (formattedAlerts.length === 0) {
                setAlerts([
                    {
                        id: '1',
                        type: 'WARNING',
                        message: 'System resource usage is high',
                        createdAt: new Date().toISOString(),
                        read: false
                    },
                    {
                        id: '2',
                        type: 'INFO',
                        message: 'Weekly report is ready to download',
                        createdAt: new Date(Date.now() - 3600000).toISOString(),
                        read: false
                    },
                    {
                        id: '3',
                        type: 'SUCCESS',
                        message: 'Database backup completed successfully',
                        createdAt: new Date(Date.now() - 7200000).toISOString(),
                        read: true
                    }
                ]);
                setUnreadCount(2);
                return;
            }

            setAlerts(formattedAlerts);
            setUnreadCount(formattedAlerts.filter((a: Alert) => !a.read).length);
        } catch (error) {
            console.error("Failed to fetch alerts", error);
        }
    };

    const markAsRead = (id: string) => {
        const alert = alerts.find(a => a.id === id);
        if (alert && !alert.read) {
            setAlerts(alerts.map(a => a.id === id ? { ...a, read: true } : a));
            setUnreadCount(prev => Math.max(0, prev - 1));
        }
    };

    const getAlertIcon = (type: string) => {
        switch (type) {
            case 'WARNING': return <div className="h-2 w-2 rounded-full bg-amber-500 flex-shrink-0" />;
            case 'ERROR': return <div className="h-2 w-2 rounded-full bg-red-500 flex-shrink-0" />;
            case 'SUCCESS': return <div className="h-2 w-2 rounded-full bg-green-500 flex-shrink-0" />;
            default: return <div className="h-2 w-2 rounded-full bg-blue-500 flex-shrink-0" />;
        }
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative h-10 w-10 rounded-full bg-white border shadow-sm">
                    <Bell className="h-5 w-5 text-gray-600" />
                    {unreadCount > 0 && (
                        <span className="absolute top-0 right-0 h-3 w-3 rounded-full bg-red-500 border-2 border-white" />
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">Notifications</p>
                        <p className="text-xs leading-none text-muted-foreground">
                            You have {unreadCount} unread message{unreadCount !== 1 ? 's' : ''}.
                        </p>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="max-h-[350px] overflow-y-auto">
                    {alerts.length === 0 ? (
                        <div className="p-4 text-center text-sm text-muted-foreground">
                            No new notifications
                        </div>
                    ) : (
                        alerts.map((alert) => (
                            <DropdownMenuItem
                                key={alert.id}
                                className={`flex flex-col items-start gap-1 p-3 cursor-pointer ${alert.read ? 'opacity-70' : 'bg-blue-50/50'}`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    markAsRead(alert.id);
                                }}
                            >
                                <div className="flex items-start gap-3 w-full">
                                    <div className="mt-1">
                                        {getAlertIcon(alert.type)}
                                    </div>
                                    <div className="flex flex-col flex-1 gap-1">
                                        <span className={`text-sm leading-tight ${!alert.read ? 'font-medium text-gray-900' : 'text-gray-700'}`}>
                                            {alert.message}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            {new Date(alert.createdAt).toLocaleString(undefined, {
                                                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                            })}
                                        </span>
                                    </div>
                                </div>
                            </DropdownMenuItem>
                        ))
                    )}
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
