import {
  LayoutDashboard,
  Utensils,
  MessageSquareHeart,
  CloudSun,
  Trash2,
  Sparkles,
  Boxes,
  FileBarChart2,
  Settings
} from "lucide-react";

export const roleNavigation = {
  mess_admin: [
    { label: "Dashboard Overview", to: "/admin", icon: LayoutDashboard },
    { label: "Menu Management", to: "/admin/menu", icon: Utensils },
    { label: "Feedback Intelligence", to: "/admin/feedback", icon: MessageSquareHeart },
    { label: "Weather Intelligence", to: "/admin/weather", icon: CloudSun },
    { label: "Food Waste", to: "/admin/wastage", icon: Trash2 },
    { label: "AI Recommendations", to: "/admin/recommendations", icon: Sparkles },
    { label: "Inventory", to: "/admin/inventory", icon: Boxes },
    { label: "Reports & Analytics", to: "/admin/reports", icon: FileBarChart2 },
    { label: "Mess Settings", to: "/admin/settings", icon: Settings }
  ]
};
