import { Route } from "react-router-dom";
import { AdminLayout } from "../layouts/AdminLayout";
import { AdminOverviewPage } from "../features/admin/overview/pages/AdminOverviewPage";
import { RecommendationsPage } from "../features/admin/recommendations/pages/RecommendationsPage";
import { InventoryPage } from "../features/admin/inventory/pages/InventoryPage";
import { WastagePage } from "../features/admin/wastage/pages/WastagePage";
import { AnalyticsPage } from "../features/admin/analytics/pages/AnalyticsPage";
import { ReportsPage } from "../features/admin/reports/pages/ReportsPage";
import { SettingsPage } from "../features/admin/settings/pages/SettingsPage";
import { MenumanagementPage } from "../features/admin/menu-management/pages/MenumanagementPage";
import { StudentfeedbackPage } from "../features/admin/student-feedback/pages/StudentfeedbackPage";
import { WeatherIntelligencePage } from "../features/admin/weather/pages/WeatherIntelligencePage";

export function AdminRoutes() {
  return (
    <Route path="/admin" element={<AdminLayout />}>
      <Route index element={<AdminOverviewPage />} />
      <Route path="menu" element={<MenumanagementPage />} />
      <Route path="feedback" element={<StudentfeedbackPage />} />
      <Route path="weather" element={<WeatherIntelligencePage />} />
      <Route path="wastage" element={<WastagePage />} />
      <Route path="recommendations" element={<RecommendationsPage />} />
      <Route path="inventory" element={<InventoryPage />} />
      <Route path="analytics" element={<AnalyticsPage />} />
      <Route path="reports" element={<ReportsPage />} />
      <Route path="settings" element={<SettingsPage />} />
    </Route>
  );
}
