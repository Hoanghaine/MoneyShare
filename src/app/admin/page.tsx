import { verifyAdmin, adminLogout } from "@/actions/admin";
import { getDashboardStats } from "@/actions/dashboard";
import { redirect } from "next/navigation";
import Link from "next/link";

import BankConfigForm from "@/components/BankConfigForm";
import ResetDataForm from "@/components/ResetDataForm";
import UserManager from "@/components/UserManager";

export default async function AdminDashboardPage() {
  const admin = await verifyAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const { success, users, balances } = await getDashboardStats();
  
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <h1 className="heading-1" style={{ marginBottom: 0 }}>Quản Trị Hệ Thống</h1>
        <form action={adminLogout}>
          <button type="submit" className="btn btn-secondary">Đăng xuất</button>
        </form>
      </div>

      <div className="card" style={{ marginBottom: "2rem" }}>
        <h2 className="heading-2">Quản lý Thành Viên</h2>
        <UserManager users={users} />
      </div>

      <div className="card" style={{ marginBottom: "2rem" }}>
        <h2 className="heading-2">Cấu hình Ngân Hàng nhận tiền</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
          {users?.map((u: any) => (
            <div key={u._id} style={{ padding: "1rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)" }}>
              <div style={{ fontWeight: "bold" }}>{u.name}</div>
              <BankConfigForm 
                userId={u._id} 
                currentBankId={u.bankId}
                currentAccountNo={u.bankAccountNo}
                currentAccountName={u.bankAccountName}
              />
            </div>
          ))}
        </div>
        <p className="text-muted" style={{ marginTop: "1rem", fontSize: "0.875rem" }}>
          Hệ thống sẽ tự động tạo mã VietQR dựa trên thông tin ngân hàng. Nhập chính xác số tài khoản và ngân hàng.
        </p>
      </div>
      <div className="card" style={{ marginBottom: "2rem", border: "2px solid var(--danger)", backgroundColor: "rgba(239, 68, 68, 0.05)" }}>
        <h2 className="heading-2" style={{ color: "var(--danger)", margin: 0, paddingBottom: "1rem", borderBottom: "1px solid rgba(239, 68, 68, 0.2)" }}>⚠️ CẢNH BÁO: XOÁ TOÀN BỘ DU LIEU NỢ VÀ CHI TIÊU</h2>
        <div style={{ marginTop: "1rem" }}>
          <ResetDataForm />
        </div>
      </div>
      <div className="card text-center" style={{ backgroundColor: "var(--danger)", color: "white" }}>
        <h2 className="heading-2" style={{ color: "white" }}>Khôi phục Dữ liệu Căn bản</h2>
        <p style={{ marginBottom: "1rem", opacity: 0.9 }}>Nếu database lỗi, bạn có thể Seed lại Dữ liệu Người Dùng.</p>
        <Link href="/api/seed" className="btn" style={{ backgroundColor: "white", color: "var(--danger)" }} target="_blank">
          Chạy công cụ Seed
        </Link>
      </div>
    </div>
  );
}
