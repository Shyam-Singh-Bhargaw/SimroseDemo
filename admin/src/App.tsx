import React from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider, useAuth } from "./contexts/AuthContext"
import { Outlet } from "react-router-dom"
import Login from "./pages/auth/Login"
import ReceptionDashboard from "./pages/reception/ReceptionDashboard"
import NewBooking from "./pages/reception/NewBooking"
import CheckInOut from "./pages/reception/CheckInOut"
import RestaurantDashboard from "./pages/restaurant/RestaurantDashboard"
import MenuManager from "./pages/restaurant/MenuManager"
import RevenueDashboard from "./pages/revenue/RevenueDashboard"
import AdminDashboard from "./pages/admin/AdminDashboard"
import DashboardLayout from "./layouts/DashboardLayout"

const Guard: React.FC<{ roles: string[] }> = ({ roles }) => {
  const { isAuthenticated, isLoading, hasAccess } = useAuth()
  if (isLoading) return <div style={{color:"white",padding:20}}>Loading...</div>
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (!hasAccess(roles)) return <div style={{color:"white",padding:20}}>Access Denied</div>
  return <Outlet />
}

const App: React.FC = () => (
  <BrowserRouter>
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<DashboardLayout />}>
          <Route element={<Guard roles={["receptionist","property_manager","admin","super_admin"]} />}>
            <Route path="/reception/dashboard" element={<ReceptionDashboard />} />
            <Route path="/reception/new-booking" element={<NewBooking />} />
            <Route path="/reception/checkin" element={<CheckInOut />} />
          </Route>
          <Route element={<Guard roles={["restaurant_manager","property_manager","admin","super_admin"]} />}>
            <Route path="/restaurant/dashboard" element={<RestaurantDashboard />} />
            <Route path="/restaurant/menu" element={<MenuManager />} />
          </Route>
          <Route element={<Guard roles={["revenue_manager","property_manager","admin","super_admin"]} />}>
            <Route path="/revenue/dashboard" element={<RevenueDashboard />} />
          </Route>
          <Route element={<Guard roles={["admin","super_admin"]} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
          </Route>
        </Route>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  </BrowserRouter>
)

export default App
