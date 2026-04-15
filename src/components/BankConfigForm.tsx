"use client";

import { useState } from "react";
import { saveBankConfig } from "@/actions/adminUserConfig";

export default function BankConfigForm({ 
  userId, 
  currentBankId, 
  currentAccountNo, 
  currentAccountName 
}: { 
  userId: string, 
  currentBankId?: string,
  currentAccountNo?: string,
  currentAccountName?: string
}) {
  const [loading, setLoading] = useState(false);

  // Danh sách một số ngân hàng phổ biến (Hỗ trợ bởi VietQR)
  const commonBanks = [
    { id: "MB", name: "MBBank" },
    { id: "VCB", name: "Vietcombank" },
    { id: "TCB", name: "Techcombank" },
    { id: "CTG", name: "VietinBank" },
    { id: "BIDV", name: "BIDV" },
    { id: "VBA", name: "Agribank" },
    { id: "VPB", name: "VPBank" },
    { id: "ACB", name: "ACB" },
    { id: "STB", name: "Sacombank" },
    { id: "SHB", name: "SHB" },
    { id: "HDB", name: "HDBank" },
    { id: "TPB", name: "TPBank" },
    { id: "VIB", name: "VIB" },
    { id: "MOMO", name: "Ví Momo" } // Not standard VietQR bank, but sometimes supported via specific BIN. Note: Momo is actually 970473 (Napas). We'll leave purely Banks for exact VietQR API.
  ];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    
    const formData = new FormData(e.currentTarget);
    formData.append("userId", userId);
    
    const result = await saveBankConfig(formData);
    setLoading(false);
    
    if (result.success) {
      alert("Đã lưu thông tin tài khoản thành công!");
    } else {
      alert("Lỗi: " + result.error);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "0.5rem" }}>
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        <select 
          name="bankId" 
          defaultValue={currentBankId || ""} 
          className="select" 
          style={{ flex: 1, minWidth: "120px", padding: "0.5rem" }} 
          required
        >
          <option value="">-- Ngân hàng --</option>
          {commonBanks.map(b => (
             <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
        
        <input 
          type="text" 
          name="bankAccountNo"
          defaultValue={currentAccountNo || ""}
          placeholder="Số tài khoản" 
          className="input" 
          style={{ flex: 1.5, minWidth: "150px", padding: "0.5rem" }} 
          required 
        />
      </div>

      <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
        <input 
          type="text" 
          name="bankAccountName"
          defaultValue={currentAccountName || ""}
          placeholder="Tên chủ thẻ (Viết không dấu)" 
          className="input" 
          style={{ flex: 1, padding: "0.5rem" }} 
          required 
        />
        
        <button type="submit" className="btn btn-primary" style={{ padding: "0.5rem 1rem", flexShrink: 0 }} disabled={loading}>
          {loading ? "..." : "Lưu"}
        </button>
      </div>
    </form>
  );
}
