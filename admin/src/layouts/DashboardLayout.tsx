import { Outlet } from 'react-router-dom'
import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { supabase } from "@/lib/supabase";

type NavItem = { icon: string; label: string; path: string; badge?: number };

const navByRole: Record<string, NavItem[]> = {
  receptionist: [
    { icon: "ðŸ“Š", label: "Dashboard", path: "/reception/dashboard" },
    { icon: "âž•", label: "New Booking", path: "/reception/new-booking" },
    { icon: "ðŸ”‘", label: "Check In / Out", path: "/reception/checkin" },
  ],
  restaurant_manager: [
    { icon: "ðŸ“Š", label: "Dashboard", path: "/restaurant/dashboard" },
    { icon: "ðŸ½ï¸", label: "Menu Manager", path: "/restaurant/menu" },
  ],
  revenue_manager: [
    { icon: "ðŸ“Š", label: "Dashboard", path: "/revenue/dashboard" },
  ],
  admin: [
    { icon: "ðŸ“Š", label: "Overview", path: "/admin/dashboard" },
    { icon: "ðŸ›Žï¸", label: "Reception", path: "/reception/dashboard" },
    { icon: "ðŸ½ï¸", label: "Restaurant", path: "/restaurant/dashboard" },
    { icon: "ðŸ’°", label: "Revenue", path: "/revenue/dashboard" },
  ],
  super_admin: [
    { icon: "ðŸ“Š", label: "Overview", path: "/admin/dashboard" },
    { icon: "ðŸ›Žï¸", label: "Reception", path: "/reception/dashboard" },
    { icon: "ðŸ½ï¸", label: "Restaurant", path: "/restaurant/dashboard" },
    { icon: "ðŸ’°", label: "Revenue", path: "/revenue/dashboard" },
  ],
};

const properties = [
  { name: "Beach Resort", emoji: "ðŸ–ï¸", color: "#0EA5E9" },
  { name: "Jungle Villa", emoji: "ðŸŒ¿", color: "#22C55E" },
  { name: "Heritage", emoji: "ðŸ›ï¸", color: "#F59E0B" },
  { name: "Riverside", emoji: "ðŸŒŠ", color: "#8B5CF6" },
];

export default function DashboardLayout({ children }: { children: any }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [time, setTime] = useState(new Date());
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState(0);
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState("admin");

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUser(data.user);
    });
    return () => clearInterval(timer);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const navItems = navByRole[role] || navByRole.admin;
  const prop = properties[selectedProperty];

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: "#0F1117", fontFamily: '"DM Sans", sans-serif' }}>
      <div style={{
        width: sidebarOpen ? "260px" : "70px",
        minWidth: sidebarOpen ? "260px" : "70px",
        background: "#1E2130",
        borderRight: "1px solid #2D3148",
        display: "flex",
        flexDirection: "column",
        transition: "all 0.3s ease",
        overflow: "hidden",
      }}>
        <div style={{ padding: "20px 16px", borderBottom: "1px solid #2D3148", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "40px", height: "40px", minWidth: "40px", background: "linear-gradient(135deg, #CB202D, #A0151F)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>ðŸ¨</div>
          {sidebarOpen && (
            <div>
              <div style={{ fontFamily: '"Playfair Display", serif', color: "#C9A84C", fontWeight: "700", fontSize: "16px" }}>SIMROSE</div>
              <div style={{ color: "#64748B", fontSize: "11px" }}>Staff Portal</div>
            </div>
          )}
        </div>

        {sidebarOpen && (
          <div style={{ padding: "12px 16px", borderBottom: "1px solid #2D3148" }}>
            <div style={{ fontSize: "11px", color: "#64748B", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>Current Property</div>
            <div style={{ background: "#252840", borderRadius: "10px", padding: "10px 12px", display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", border: `1px solid ${prop.color}40` }}>
              <span>{prop.emoji}</span>
              <span style={{ color: "#F8FAFC", fontSize: "13px", fontWeight: "500", flex: 1 }}>{prop.name}</span>
              <span style={{ color: "#64748B", fontSize: "12px" }}>â–¾</span>
            </div>
          </div>
        )}

        <nav style={{ flex: 1, padding: "12px 8px", overflowY: "auto" }}>
          {navItems.map(item => {
            const active = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 12px", borderRadius: "10px", marginBottom: "2px", background: active ? "linear-gradient(135deg, #CB202D20, #CB202D10)" : "transparent", border: active ? "1px solid #CB202D30" : "1px solid transparent", color: active ? "#F8FAFC" : "#94A3B8", textDecoration: "none", fontSize: "14px", fontWeight: active ? "600" : "400", transition: "all 0.15s", position: "relative" }}>
                <span style={{ fontSize: "18px", minWidth: "22px", textAlign: "center" }}>{item.icon}</span>
                {sidebarOpen && (
                  <>
                    <span style={{ flex: 1 }}>{item.label}</span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span style={{ background: "#CB202D", color: "white", borderRadius: "100px", padding: "2px 8px", fontSize: "11px", fontWeight: "700" }}>{item.badge}</span>
                    )}
                  </>
                )}
                {active && (
                  <div style={{ position: "absolute", left: 0, width: "3px", height: "100%", background: "#CB202D", borderRadius: "0 4px 4px 0" }} />
                )}
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: "12px 8px", borderTop: "1px solid #2D3148" }}>
          <button onClick={handleLogout} style={{ width: "100%", padding: "10px 12px", background: "transparent", border: "1px solid #2D3148", borderRadius: "10px", color: "#64748B", cursor: "pointer", display: "flex", alignItems: "center", gap: "12px", fontSize: "14px", transition: "all 0.2s" }}>
            <span>ðŸšª</span>
            {sidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <header style={{ height: "64px", background: "rgba(30,33,48,0.8)", backdropFilter: "blur(12px)", borderBottom: "1px solid #2D3148", display: "flex", alignItems: "center", padding: "0 24px", gap: "16px" }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background: "transparent", border: "none", color: "#94A3B8", cursor: "pointer", fontSize: "20px", padding: "4px" }}>â˜°</button>
          <div style={{ flex: 1 }}>
            <span style={{ fontFamily: '"Playfair Display", serif', fontSize: "18px", fontWeight: "600", color: "#F8FAFC" }}>{navItems.find(n => n.path === location.pathname)?.label || "Dashboard"}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{ background: "#252840", border: "1px solid #2D3148", borderRadius: "8px", padding: "6px 12px", fontSize: "13px", color: "#94A3B8", fontFamily: "monospace" }}>ðŸ• {time.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</div>
            <button style={{ position: "relative", background: "#252840", border: "1px solid #2D3148", borderRadius: "8px", padding: "8px", cursor: "pointer", color: "#94A3B8", fontSize: "16px" }}>ðŸ””<span style={{ position: "absolute", top: "-4px", right: "-4px", background: "#CB202D", color: "white", borderRadius: "100px", padding: "1px 5px", fontSize: "10px", fontWeight: "700" }}>3</span></button>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "#252840", border: "1px solid #2D3148", borderRadius: "10px", padding: "6px 12px", cursor: "pointer" }}>
              <div style={{ width: "32px", height: "32px", background: "linear-gradient(135deg, #CB202D, #A0151F)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "700", color: "white" }}>{user?.email?.[0]?.toUpperCase() || "S"}</div>
              <div>
                <div style={{ fontSize: "13px", fontWeight: "600", color: "#F8FAFC" }}>{user?.email?.split("@")[0] || "Staff"}</div>
                <div style={{ fontSize: "11px", color: "#CB202D", background: "rgba(203,32,45,0.1)", borderRadius: "4px", padding: "1px 6px", display: "inline-block" }}>{role.replace("_", " ").toUpperCase()}</div>
              </div>
            </div>
          </div>
        </header>

        <main style={{ flex: 1, overflowY: "auto", padding: "24px" }}>{children ?? <Outlet />}</main>
      </div>
    </div>
  );
}

