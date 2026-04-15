"use client";

import { useState } from "react";
import { resetTransactionsData } from "@/actions/adminReset";

export default function ResetDataForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Lớp bảo vệ số 3: Trình duyệt cảnh báo
    const userConfirmed = window.confirm("CẢNH BÁO: Hành động này sẽ xoá toàn bộ lịch sử thu/chi, mọi người sẽ về số dư 0đ. Bạn đã chắc chắn 100% chưa?");
    if (!userConfirmed) return;

    setLoading(true);
    setError("");
    setSuccessMsg("");
    
    const formData = new FormData(e.currentTarget);
    const result = await resetTransactionsData(formData);
    
    setLoading(false);
    
    if (result.success) {
      setSuccessMsg("Xoá dữ liệu nợ/chi thành công! Ứng dụng đã trở về trạng thái trống (tháng mới).");
      // Optionally reset form
      (e.target as HTMLFormElement).reset();
    } else {
      setError(result.error || "Có lỗi xảy ra khi xoá.");
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {error && <div style={{ color: "var(--danger)", padding: "0.5rem", border: "1px solid var(--danger)", borderRadius: "4px" }}>{error}</div>}
      {successMsg && <div style={{ color: "var(--accent)", padding: "0.5rem", border: "1px solid var(--accent)", borderRadius: "4px", backgroundColor: "rgba(16, 185, 129, 0.1)" }}>{successMsg}</div>}
      
      <div className="form-group">
        <label className="form-label" style={{ color: "var(--danger)" }}>Khu vực xoá dữ liệu (Chỉ xoá khoản Chi và Nợ)</label>
        <p className="text-muted" style={{ fontSize: "0.875rem", marginBottom: "0.5rem" }}>
          Nhập cú pháp <strong>XOA DU LIEU</strong> vào ô bên dưới để mở khoá xoá:
        </p>
        <input 
          name="confirmText" 
          type="text" 
          className="input" 
          placeholder="Gõ chính xác XOA DU LIEU" 
          required 
          style={{ borderColor: "var(--danger)" }}
        />
      </div>

      <div className="form-group">
         <p className="text-muted" style={{ fontSize: "0.875rem", marginBottom: "0.5rem" }}>
          Nhập Mật khẩu quản trị (Mật khẩu đăng nhập Admin):
        </p>
        <input 
          name="password" 
          type="password" 
          className="input" 
          placeholder="Mật khẩu Admin" 
          required 
        />
      </div>

      <button 
        type="submit" 
        className="btn" 
        style={{ backgroundColor: "var(--danger)", color: "white", padding: "1rem", fontWeight: "bold" }} 
        disabled={loading}
      >
        {loading ? "Đang xử lý tiêu huỷ..." : "🧨 XÓA SẠCH LỊCH SỬ NỢ NẦN"}
      </button>
    </form>
  );
}
