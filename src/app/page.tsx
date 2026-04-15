import { getDashboardStats } from "@/actions/dashboard";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { success, users, balances } = await getDashboardStats();

  if (!success) {
    return (
      <div className="card text-center">
        <p>Lỗi khi tả dữ liệu. Vui lòng kiểm tra kết nối Database.</p>
        <Link href="/api/seed" className="btn btn-primary mt-4" target="_blank">Khởi tạo Database (Seed)</Link>
      </div>
    );
  }

  // format currency
  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  return (
    <div>
      <h1 className="heading-1">Tổng quan</h1>
      
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
        {users?.map((user: any) => {
          const balance = balances[user._id];
          const isPositive = balance > 0;
          const isNegative = balance < 0;
          
          return (
            <div key={user._id} className="card">
              <h2 className="heading-2">{user.name}</h2>
              <div style={{ fontSize: "1.5rem", fontWeight: "bold", color: isPositive ? "var(--accent)" : isNegative ? "var(--danger)" : "var(--foreground)"}}>
                {isPositive ? "+" : ""}{formatMoney(balance || 0)}
              </div>
              <div className="text-muted" style={{ fontSize: "0.875rem", marginTop: "0.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>{isPositive ? "Cần thu lại" : isNegative ? "Đang nợ" : "Đã thanh toán đủ"}</span>
              </div>
              {isNegative && (
                <div style={{ marginTop: "1rem" }}>
                  <Link href={`/pay?fromUser=${user._id}&amount=${Math.abs(balance)}`} className="btn" style={{ display: "block", textAlign: "center", width: "100%", padding: "0.75rem", fontSize: "1rem", backgroundColor: "var(--accent)", color: "white", fontWeight: "bold", letterSpacing: "0.5px" }}>
                    💸 TRẢ NGAY
                  </Link>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="card text-center mt-4" style={{ padding: "2rem", backgroundColor: "var(--primary)", color: "white" }}>
        <h2 className="heading-2" style={{ color: "white" }}>Thêm Chi Tiêu Mới</h2>
        <p style={{ marginBottom: "1.5rem", opacity: 0.9 }}>Báo cáo khoản chi tiêu chung của nhà trọ để cùng chia sẻ.</p>
        <Link href="/add" className="btn" style={{ backgroundColor: "white", color: "var(--primary)", fontSize: "1.1rem", padding: "0.75rem 2rem" }}>
          Nhập Khoản Chi
        </Link>
      </div>
    </div>
  );
}
