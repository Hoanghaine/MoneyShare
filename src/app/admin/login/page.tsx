import AdminLoginForm from "@/components/AdminLoginForm";

export default function AdminLoginPage() {
  return (
    <div style={{ maxWidth: "400px", margin: "4rem auto 0" }}>
      <div className="card">
        <h1 className="heading-2 text-center">Quản Trị Viên</h1>
        <p className="text-muted text-center" style={{ marginBottom: "1.5rem" }}>
          Đăng nhập để vào trang Admin
        </p>
        <AdminLoginForm />
      </div>
    </div>
  );
}
