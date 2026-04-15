"use client";

import { useState } from "react";
import { uploadQRCode } from "@/actions/adminUploadQR";

export default function QRUploadForm({ userId, currentQr }: { userId: string, currentQr?: string }) {
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    
    const formData = new FormData(e.currentTarget);
    formData.append("userId", userId);
    
    const result = await uploadQRCode(formData);
    setLoading(false);
    
    if (result.success) {
      alert("Đã lưu QR code thành công!");
    } else {
      alert("Lỗi: " + result.error);
    }
  };

  return (
    <form onSubmit={handleUpload} style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
      {currentQr && (
        <img src={currentQr} alt="QR" style={{ width: "40px", height: "40px", objectFit: "cover", borderRadius: "4px" }} />
      )}
      <input type="file" name="qrImage" accept="image/*" style={{ fontSize: "0.75rem", flex: 1, minWidth: "150px" }} required />
      <button type="submit" className="btn btn-primary" style={{ padding: "0.25rem 0.5rem", fontSize: "0.75rem" }} disabled={loading}>
        {loading ? "..." : "Lưu QR"}
      </button>
    </form>
  );
}
