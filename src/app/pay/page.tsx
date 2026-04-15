import { getDashboardStats } from "@/actions/dashboard";
import PayForm from "@/components/PayForm";

export const dynamic = "force-dynamic";
import { Suspense } from "react";

export default async function PayPage() {
  const { users, balances } = await getDashboardStats();

  return (
    <div style={{ maxWidth: "600px", margin: "0 auto" }}>
      <h1 className="heading-1">Thanh toán nợ</h1>
      <div className="card">
        <Suspense fallback={<div>Đang tải...</div>}>
          <PayForm users={users} balances={balances} />
        </Suspense>
      </div>
    </div>
  );
}
