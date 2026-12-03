import { getExpenses } from "@/actions/expense";
import { getPayments } from "@/actions/payment";
import Link from "next/link";
import dayjs from "dayjs";
import { formatMoney, roundMoneyUp } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const expenses = await getExpenses();
  const payments = await getPayments();

  // Combine both feeds and sort by date descending
  const combinedFeed = [
    ...expenses.map((e: any) => ({ ...e, type: "EXPENSE", dateObj: new Date(e.createdAt) })),
    ...payments.map((p: any) => ({ ...p, type: "PAYMENT", dateObj: new Date(p.createdAt) }))
  ].sort((a, b) => b.dateObj.getTime() - a.dateObj.getTime());

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h1 className="heading-1" style={{ marginBottom: 0 }}>Lịch sử</h1>
        <Link href="/add" className="btn btn-primary">+ Thêm mới</Link>
      </div>

      {combinedFeed.length === 0 ? (
        <div className="card text-center text-muted">Chưa có giao dịch nào.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {combinedFeed.map((item: any) => {
            if (item.type === "EXPENSE") {
              return (
                <div key={`exp-${item._id}`} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
                       <span style={{ fontSize: "0.7rem", backgroundColor: "var(--primary)", color: "white", padding: "0.15rem 0.4rem", borderRadius: "10px", fontWeight: "bold" }}>
                         CHI TIÊU
                       </span>
                       <h3 className="heading-2" style={{ marginBottom: 0 }}>{item.title}</h3>
                    </div>
                    
                    <div className="text-muted" style={{ fontSize: "0.875rem" }}>
                      {dayjs(item.createdAt).format("DD/MM/YYYY HH:mm")} • Người trả: <strong style={{ color: "var(--foreground)" }}>{item.paidBy?.name}</strong>
                    </div>
                    <div className="text-muted" style={{ fontSize: "0.875rem", marginTop: "0.25rem" }}>
                      Chia cho: {item.splitBetween?.map((u: any) => u.name).join(", ")}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "1.25rem", fontWeight: "bold", color: "var(--primary)" }}>
                      {formatMoney(item.amount)}
                    </div>
                    {item.splitBetween?.length > 0 && (
                      <div className="text-muted" style={{ fontSize: "0.8rem" }}>
                        {formatMoney(roundMoneyUp(item.amount / item.splitBetween.length))}/người
                      </div>
                    )}
                  </div>
                </div>
              );
            } else {
              return (
                <div key={`pay-${item._id}`} className="card" style={{ display: "flex", flexDirection: "column", gap: "0.5rem", borderColor: "var(--accent)", backgroundColor: "rgba(16, 185, 129, 0.05)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "0.7rem", backgroundColor: "var(--accent)", color: "white", padding: "0.15rem 0.4rem", borderRadius: "10px", fontWeight: "bold", letterSpacing: "0.5px" }}>
                      TRẢ NỢ
                    </span>
                    <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                      {dayjs(item.createdAt).format("DD/MM/YYYY HH:mm")}
                    </div>
                  </div>

                  <div style={{ textAlign: "center", margin: "0.5rem 0" }}>
                    <div style={{ fontSize: "1.1rem", marginBottom: "0.25rem" }}>
                       <strong style={{ color: "var(--danger)" }}>{item.fromUser?.name}</strong> đã trả cho <strong style={{ color: "var(--accent)" }}>{item.toUser?.name}</strong>
                    </div>
                    <div style={{ fontSize: "1.6rem", fontWeight: "900", color: "var(--accent)" }}>
                      {formatMoney(item.amount)}
                    </div>
                  </div>

                  {item.proofImageUrl && (
                    <div style={{ textAlign: "center", marginTop: "0.25rem" }}>
                      <a href={item.proofImageUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: "0.8rem", color: "var(--primary)", textDecoration: "underline", padding: "0.25rem 0.5rem", borderRadius: "4px", backgroundColor: "rgba(59, 130, 246, 0.1)" }}>
                        📸 Xem ảnh minh chứng (bill)
                      </a>
                    </div>
                  )}
                </div>
              );
            }
          })}
        </div>
      )}
    </div>
  );
}
