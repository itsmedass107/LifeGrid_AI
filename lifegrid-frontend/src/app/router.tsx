import { createBrowserRouter, Navigate } from "react-router-dom";
import { ProtectedRoute } from "@/app/ProtectedRoute";
import LoginPage from "@/pages/login/LoginPage";
import DashboardPage from "@/pages/dashboard/DashboardPage";
import IncidentCenterPage from "@/pages/incidents/IncidentCenterPage";
import DeviceCenterPage from "@/pages/devices/DeviceCenterPage";
import DigitalTwinPage from "@/pages/digitalTwin/DigitalTwinPage";
import AnalyticsPage from "@/pages/analytics/AnalyticsPage";
import HistoryPage from "@/pages/history/HistoryPage";
import SettingsPage from "@/pages/settings/SettingsPage";
import AdminConsolePage from "@/pages/admin/AdminConsolePage";

export const router = createBrowserRouter([
  { path: "/", element: <Navigate to="/dashboard" replace /> },
  { path: "/login", element: <LoginPage /> },
  { path: "/dashboard", element: <ProtectedRoute><DashboardPage /></ProtectedRoute> },
  { path: "/incidents", element: <ProtectedRoute><IncidentCenterPage /></ProtectedRoute> },
  { path: "/devices", element: <ProtectedRoute><DeviceCenterPage /></ProtectedRoute> },
  { path: "/digital-twin", element: <ProtectedRoute><DigitalTwinPage /></ProtectedRoute> },
  { path: "/analytics", element: <ProtectedRoute><AnalyticsPage /></ProtectedRoute> },
  { path: "/history", element: <ProtectedRoute><HistoryPage /></ProtectedRoute> },
  { path: "/admin", element: <ProtectedRoute roles={["admin"]}><AdminConsolePage /></ProtectedRoute> },
  { path: "/settings", element: <ProtectedRoute><SettingsPage /></ProtectedRoute> },
  { path: "*", element: <Navigate to="/dashboard" replace /> },
]);
