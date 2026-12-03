"use client";

import { useState, useEffect } from "react";
import { addPayment } from "@/actions/payment";
import { useRouter, useSearchParams } from "next/navigation";
import { formatMoney, roundMoney, MONEY_STEP } from "@/lib/money";

export default function PayForm({ users, balances }: { users: any[], balances: any }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [fromUser, setFromUser] = useState(searchParams.get("fromUser") || "");
  const [toUser, setToUser] = useState("");
  const [amount, setAmount] = useState(() => {
    const initial = Number(searchParams.get("amount"));
    return initial > 0 ? String(roundMoney(initial)) : "";
  });
  const roundedAmount = roundMoney(Number(amount) || 0);

  // Filter users who have positive balance (are owed money)
  const positiveUsers = users?.filter(u => balances[u._id] > 0) || [];
  
  // Auto select toUser if there's only one positive user
  useEffect(() => {
    if (positiveUsers.length === 1 && !toUser) {
      setToUser(positiveUsers[0]._id);
    }
  }, [positiveUsers]);

  const selectedToUserObj = users?.find(u => u._id === toUser);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    const formData = new FormData(e.currentTarget);
    formData.set("amount", String(roundedAmount));
    const result = await addPayment(formData);
    
    if (result?.success) {
      router.push("/");
      router.refresh();
    } else {
      setError(result?.error || "Có lỗi xảy ra khi thanh toán");
      setLoading(false);
    }
  };

  // Generate VietQR dynamically based on amount
  const vietQrUrl = selectedToUserObj?.bankId && selectedToUserObj?.bankAccountNo
    ? `https://img.vietqr.io/image/${selectedToUserObj.bankId}-${selectedToUserObj.bankAccountNo}-print.png?amount=${roundedAmount}&accountName=${encodeURIComponent(selectedToUserObj.bankAccountName || "")}&addInfo=Thanh toan no`
    : null;

  return (
    <form onSubmit={handleSubmit} className="flex-col gap-4">
      {error && <div style={{ color: "var(--danger)", marginBottom: "1rem" }}>{error}</div>}
      
      <div className="form-group">
        <label className="form-label">Ai là người trả nợ?</label>
        <select name="fromUser" className="select" required value={fromUser} onChange={(e) => setFromUser(e.target.value)}>
          <option value="">-- Chọn --</option>
          {users.map(u => (
            <option key={u._id} value={u._id}>{u.name}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Chuyển cho ai (Chủ nợ có số dư dương)?</label>
        <select name="toUser" className="select" required value={toUser} onChange={(e) => setToUser(e.target.value)}>
          <option value="">-- Chọn --</option>
          {positiveUsers.map((u: any) => (
            <option key={u._id} value={u._id}>{u.name} (Đang chờ thu: {formatMoney(balances[u._id])})</option>
          ))}
        </select>
        {positiveUsers.length === 0 && (
          <div style={{ color: "var(--danger)", fontSize: "0.875rem", marginTop: "0.5rem" }}>
            Hiện tại không có ai cần thu tiền (Không ai có số dư dương).
          </div>
        )}
      </div>

      <div className="form-group">
        <label className="form-label">
          Số tiền (VNĐ)
          {toUser && balances[toUser] > 0 && (
            <span style={{ fontSize: "0.8rem", color: "var(--accent)", marginLeft: "0.5rem" }}>
              (Tối đa: {formatMoney(balances[toUser])})
            </span>
          )}
        </label>
        <input 
          name="amount" 
          type="number" 
          min={MONEY_STEP}
          step={MONEY_STEP}
          max={toUser ? balances[toUser] : ""}
          className="input"
          placeholder="VD: 150000"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          onBlur={() => amount && setAmount(String(roundedAmount))}
        />
        {amount && roundedAmount > 0 && (
          <div className="text-muted" style={{ fontSize: "0.8rem", marginTop: "0.25rem" }}>
            Số tiền chuyển: <strong>{formatMoney(roundedAmount)}</strong> (làm tròn 500đ)
          </div>
        )}
      </div>

      {vietQrUrl && (
        <div className="form-group text-center card" style={{ padding: "1rem", backgroundColor: "var(--secondary)" }}>
          <p className="form-label" style={{ marginBottom: "0.5rem" }}>Quét mã QR để chuyển tiền nhanh</p>
            <img 
              src={vietQrUrl} 
              alt="Mã VietQR thanh toán" 
              style={{ width: "100%", maxWidth: "300px", borderRadius: "8px", objectFit: "contain", margin: "0 auto", backgroundColor: "white" }} 
            />
            <button 
              type="button"
              className="btn btn-secondary"
              style={{ padding: "0.5rem 1rem", fontSize: "0.875rem", marginTop: "1rem", display: "inline-block" }}
              onClick={async () => {
                try {
                  const res = await fetch(vietQrUrl);
                  const blob = await res.blob();
                  const url = window.URL.createObjectURL(blob);
                  const link = document.createElement("a");
                  link.href = url;
                  link.download = `VietQR_${selectedToUserObj.name}.png`;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  window.URL.revokeObjectURL(url);
                } catch (e) {
                  alert("Không thể tải ảnh tự động, vui lòng nhấn giữ vào ảnh để lưu!");
                }
              }}
            >
              📥 Tải ảnh QR xuống máy
            </button>
        </div>
      )}

      {selectedToUserObj && !vietQrUrl && (
        <div className="text-muted text-center" style={{ fontSize: "0.875rem", marginBottom: "1rem", fontStyle: "italic" }}>
           (Admin chưa cấu hình số tài khoản cho người này nên không hiện mã QR)
        </div>
      )}

      <div className="form-group mt-4">
        <label className="form-label">Ảnh minh chứng chuyển khoản</label>
        <input name="proofImage" type="file" accept="image/*" className="input" style={{ padding: "0.5rem" }} />
      </div>

      <button type="submit" className="btn btn-primary mt-4" style={{ width: "100%", padding: "1rem", backgroundColor: "var(--accent)" }} disabled={loading}>
        {loading ? "Đang xử lý..." : "Xác nhận đã chuyển khoản"}
      </button>
    </form>
  );
}
