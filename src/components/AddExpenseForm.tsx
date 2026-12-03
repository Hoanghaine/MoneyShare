"use client";

import { useState } from "react";
import { addExpense } from "@/actions/expense";
import { useRouter } from "next/navigation";
import { formatMoney } from "@/lib/money";

export default function AddExpenseForm({ users }: { users: any[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [amount, setAmount] = useState("");
  const quickAmounts = [20000, 50000, 100000, 200000, 500000];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    // Tạo FormData từ event và chèn amount do mình đang control value
    const formData = new FormData(e.currentTarget);
    formData.set("amount", amount);

    const result = await addExpense(formData);
    
    if (result?.success) {
      router.push("/");
      router.refresh();
    } else {
      setError(result?.error || "Có lỗi xảy ra");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex-col gap-4">
      {error && <div style={{ color: "var(--danger)", marginBottom: "1rem" }}>{error}</div>}
      
      <div className="form-group">
        <label className="form-label">Tên khoản chi</label>
        <input name="title" className="input" placeholder="VD: Mua nước mắm, Tiền đóng rác..." required />
      </div>

      <div className="form-group">
        <label className="form-label">Số tiền (VNĐ)</label>
        <input 
          type="number" 
          min="0" 
          className="input" 
          placeholder="VD: 50000" 
          required 
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.75rem" }}>
          {quickAmounts.map((val) => (
            <button
              key={val}
              type="button"
              className="btn btn-secondary"
              style={{ padding: "0.25rem 0.75rem", fontSize: "0.8rem", borderRadius: "1rem" }}
              onClick={() => setAmount(val.toString())}
            >
              {formatMoney(val)}
            </button>
          ))}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Người trả tiền</label>
        <select name="paidBy" className="select" required>
          <option value="">-- Chọn --</option>
          {users.map(u => (
            <option key={u._id} value={u._id}>{u.name}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Chia cho ai? (Để trống nếu chia đều tất cả)</label>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
          {users.map(u => (
            <label key={u._id} style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}>
              <input type="checkbox" name="splitBetween" value={u._id} defaultChecked={true} />
              {u.name}
            </label>
          ))}
        </div>
      </div>

      <button type="submit" className="btn btn-primary mt-4" style={{ width: "100%", padding: "1rem" }} disabled={loading}>
        {loading ? "Đang lưu..." : "Thêm khoản chi"}
      </button>
    </form>
  );
}
