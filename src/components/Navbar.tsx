import Link from "next/link";

export default function Navbar() {
  return (
    <>
      <nav style={{ padding: "1rem", borderBottom: "1px solid var(--border)", marginBottom: "2rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Link href="/" style={{ fontSize: "1.25rem", fontWeight: "700", color: "var(--primary)" }}>
          🏡 MoneyShare
        </Link>
        <div className="desktop-only" style={{ display: "flex", gap: "1rem" }}>
          {/* We will hide this div on mobile, but for now flex wrap is fine or css class */}
          <style>{`
            @media (max-width: 639px) { .desktop-only { display: none !important; } }
          `}</style>
          <Link href="/" className="btn btn-secondary">Tổng quan</Link>
          <Link href="/history" className="btn btn-secondary">Lịch sử</Link>
          <Link href="/pay" className="btn" style={{ backgroundColor: "var(--accent)", color: "white" }}>Thanh toán</Link>
          <Link href="/add" className="btn btn-primary">+ Thêm</Link>
        </div>
      </nav>

      {/* Floating Action Button (FAB) cho Mobile */}
      <Link href="/add" className="fab-add-button">
        <span style={{ fontSize: "1.5rem", lineHeight: 1 }}>+</span> Thêm khoản chi
      </Link>

      {/* Bottom Navigation cho Mobile */}
      <div className="bottom-nav">
        <Link href="/" className="bottom-nav-item">
          <span style={{ fontSize: "1.25rem" }}>🏠</span>
          Tổng quan
        </Link>
        <Link href="/history" className="bottom-nav-item">
          <span style={{ fontSize: "1.25rem" }}>📜</span>
          Lịch sử
        </Link>
        <Link href="/pay" className="bottom-nav-item">
          <span style={{ fontSize: "1.25rem" }}>💸</span>
          Thanh toán
        </Link>
        <Link href="/admin/login" className="bottom-nav-item">
          <span style={{ fontSize: "1.25rem" }}>⚙️</span>
          Admin
        </Link>
      </div>
    </>
  );
}
