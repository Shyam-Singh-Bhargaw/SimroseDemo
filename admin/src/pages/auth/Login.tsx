import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";

export default function Login() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError("Invalid credentials. Please try again.");
    } else {
      navigate("/reception/dashboard");
    }
    setLoading(false);
  };

  const handleSendOtp = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({ phone: `+91${phone}` });
    if (!error) setOtpSent(true);
    else setError("Failed to send OTP. Check phone number.");
    setLoading(false);
  };

  const handleVerifyOtp = async () => {
    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({
      phone: `+91${phone}`,
      token: otp,
      type: "sms",
    });
    if (error) setError("Invalid OTP. Please try again.");
    else navigate("/reception/dashboard");
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/reception/dashboard` },
    });
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      background: "#0F1117",
      fontFamily: '"DM Sans", sans-serif',
    }}>
      <div style={{
        flex: 1,
        background: "linear-gradient(135deg, #0F1117 0%, #1a0508 50%, #2d0a10 100%)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "60px",
        position: "relative",
        overflow: "hidden",
      }}>
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "48px",
          }}>
            <div style={{
              width: "48px", height: "48px",
              background: "linear-gradient(135deg, #CB202D, #A0151F)",
              borderRadius: "12px",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "24px",
            }}>🏨</div>
            <span style={{
              fontFamily: '"Playfair Display", serif',
              fontSize: "28px",
              fontWeight: "700",
              color: "#C9A84C",
              letterSpacing: "1px",
            }}>SIMROSE</span>
          </div>

          <h1 style={{
            fontFamily: '"Playfair Display", serif',
            fontSize: "48px",
            fontWeight: "700",
            color: "#F8FAFC",
            lineHeight: "1.2",
            marginBottom: "20px",
          }}>
            Staff<br />
            <span style={{ color: "#C9A84C" }}>Command</span><br />
            Centre
          </h1>

          <p style={{
            color: "#94A3B8",
            fontSize: "16px",
            lineHeight: "1.6",
            maxWidth: "360px",
            marginBottom: "48px",
          }}>
            Manage bookings, restaurant orders, and revenue across all
            Simrose properties from one unified dashboard.
          </p>
        </div>
      </div>

      <div style={{
        width: "480px",
        minWidth: "480px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px",
        background: "#1E2130",
        borderLeft: "1px solid #2D3148",
      }}>
        <div style={{ width: "100%", maxWidth: "380px" }}>
          <div style={{ marginBottom: "40px" }}>
            <h2 style={{
              fontFamily: '"Playfair Display", serif',
              fontSize: "28px",
              fontWeight: "700",
              color: "#F8FAFC",
              marginBottom: "8px",
            }}>Welcome back</h2>
            <p style={{ color: "#64748B", fontSize: "14px" }}>
              Sign in to your staff account
            </p>
          </div>

          <div style={{
            display: "flex",
            background: "#252840",
            borderRadius: "12px",
            padding: "4px",
            marginBottom: "28px",
          }}>
            {(["email", "phone"] as const).map((t) => (
              <button key={t}
                onClick={() => { setTab(t); setError(""); }}
                style={{
                  flex: 1,
                  padding: "10px",
                  borderRadius: "10px",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600",
                  transition: "all 0.2s",
                  background: tab === t ? "#CB202D" : "transparent",
                  color: tab === t ? "white" : "#64748B",
                }}>
                {t === "email" ? "📧 Email" : "📱 Phone OTP"}
              </button>
            ))}
          </div>

          {error && (
            <div style={{
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.3)",
              borderRadius: "10px",
              padding: "12px 16px",
              marginBottom: "20px",
              color: "#EF4444",
              fontSize: "14px",
            }}>{error}</div>
          )}

          {tab === "email" ? (
            <form onSubmit={handleEmailLogin}>
              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", fontSize: "13px", color: "#94A3B8", marginBottom: "8px", fontWeight: "500" }}>
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="staff@simrose.in"
                  required
                  style={{
                    width: "100%",
                    background: "#252840",
                    border: "1px solid #2D3148",
                    borderRadius: "10px",
                    padding: "12px 14px",
                    color: "#F8FAFC",
                    fontSize: "14px",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>
              <div style={{ marginBottom: "8px" }}>
                <label style={{ display: "block", fontSize: "13px", color: "#94A3B8", marginBottom: "8px", fontWeight: "500" }}>
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  style={{
                    width: "100%",
                    background: "#252840",
                    border: "1px solid #2D3148",
                    borderRadius: "10px",
                    padding: "12px 14px",
                    color: "#F8FAFC",
                    fontSize: "14px",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>
              <div style={{ textAlign: "right", marginBottom: "24px" }}>
                <a href="#" style={{ color: "#CB202D", fontSize: "13px", textDecoration: "none" }}>
                  Forgot password?
                </a>
              </div>
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "14px",
                  background: loading ? "#2D3148" : "linear-gradient(135deg, #CB202D, #A0151F)",
                  color: "white",
                  border: "none",
                  borderRadius: "12px",
                  fontSize: "15px",
                  fontWeight: "600",
                  cursor: loading ? "not-allowed" : "pointer",
                  transition: "all 0.2s",
                }}>
                {loading ? "Signing in..." : "Sign In →"}
              </button>
            </form>
          ) : (
            <div>
              {!otpSent ? (
                <>
                  <label style={{ display: "block", fontSize: "13px", color: "#94A3B8", marginBottom: "8px", fontWeight: "500" }}>
                    Phone Number
                  </label>
                  <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
                    <div style={{
                      background: "#252840",
                      border: "1px solid #2D3148",
                      borderRadius: "10px",
                      padding: "12px 14px",
                      color: "#94A3B8",
                      fontSize: "14px",
                      whiteSpace: "nowrap",
                    }}>🇮🇳 +91</div>
                    <input
                      type="tel"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="98765 43210"
                      style={{
                        flex: 1,
                        background: "#252840",
                        border: "1px solid #2D3148",
                        borderRadius: "10px",
                        padding: "12px 14px",
                        color: "#F8FAFC",
                        fontSize: "14px",
                        outline: "none",
                      }}
                    />
                  </div>
                  <button
                    onClick={handleSendOtp}
                    disabled={loading}
                    style={{
                      width: "100%",
                      padding: "14px",
                      background: "linear-gradient(135deg, #CB202D, #A0151F)",
                      color: "white",
                      border: "none",
                      borderRadius: "12px",
                      fontSize: "15px",
                      fontWeight: "600",
                      cursor: "pointer",
                    }}>
                    Send OTP →
                  </button>
                </>
              ) : (
                <>
                  <p style={{ color: "#94A3B8", fontSize: "14px", marginBottom: "16px" }}>
                    OTP sent to +91 {phone}
                  </p>
                  <input
                    type="text"
                    value={otp}
                    onChange={e => setOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    maxLength={6}
                    style={{
                      width: "100%",
                      background: "#252840",
                      border: "1px solid #2D3148",
                      borderRadius: "10px",
                      padding: "16px",
                      color: "#F8FAFC",
                      fontSize: "20px",
                      letterSpacing: "8px",
                      textAlign: "center",
                      outline: "none",
                      marginBottom: "20px",
                      boxSizing: "border-box",
                    }}
                  />
                  <button
                    onClick={handleVerifyOtp}
                    style={{
                      width: "100%",
                      padding: "14px",
                      background: "linear-gradient(135deg, #CB202D, #A0151F)",
                      color: "white",
                      border: "none",
                      borderRadius: "12px",
                      fontSize: "15px",
                      fontWeight: "600",
                      cursor: "pointer",
                    }}>
                    Verify & Sign In →
                  </button>
                </>
              )}
            </div>
          )}

          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            margin: "24px 0",
          }}>
            <div style={{ flex: 1, height: "1px", background: "#2D3148" }} />
            <span style={{ color: "#64748B", fontSize: "13px" }}>or</span>
            <div style={{ flex: 1, height: "1px", background: "#2D3148" }} />
          </div>

          <button
            onClick={handleGoogleLogin}
            style={{
              width: "100%",
              padding: "13px",
              background: "#252840",
              border: "1px solid #2D3148",
              borderRadius: "12px",
              color: "#F8FAFC",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              transition: "all 0.2s",
            }}>
            <span style={{ fontSize: "18px" }}>G</span>
            Continue with Google
          </button>

          <p style={{ textAlign: "center", marginTop: "28px", color: "#475569", fontSize: "12px" }}>
            Simrose Resort & Spa — Staff Portal<br />
            Unauthorized access is prohibited
          </p>
        </div>
      </div>
    </div>
  );
}
