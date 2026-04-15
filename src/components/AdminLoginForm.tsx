"use client";

import { useState } from "react";
import { adminLogin } from "@/actions/admin";
import { useRouter } from "next/navigation";

export default function AdminLoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    const formData = new FormData(e.currentTarget);
    const result = await adminLogin(formData);
    
    if (result?.success) {
      router.push("/admin");
    } else {
      setError(result?.error || "Đăng nhập thất bại");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex-col gap-4">
      {error && <div style={{ color: "var(--danger)", marginBottom: "1rem", fontSize: "0.875rem", textAlign: "center" }}>{error}</div>}
      
      <div className="form-group">
        <label className="form-label">Mật khẩu Admin</label>
        <input name="password" type="password" className="input" placeholder="Nhập mật khẩu..." required />
      </div>

      <button type="submit" className="btn btn-primary mt-4" style={{ width: "100%", padding: "0.75rem" }} disabled={loading}>
        {loading ? "Đang xử lý..." : "Đăng nhập"}
      </button>
    </form>
  );
}
