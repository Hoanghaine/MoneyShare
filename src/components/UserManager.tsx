"use client";

import { useState } from "react";
import { addUser, updateUser, deleteUser } from "@/actions/adminUserManager";

export default function UserManager({ users }: { users: any[] }) {
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const res = await addUser(formData);
    if (!res.success) alert(res.error);
    else (e.target as HTMLFormElement).reset();
    setLoading(false);
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const res = await updateUser(formData);
    if (!res.success) alert(res.error);
    else setEditingId(null);
    setLoading(false);
  };

  const handleDelete = async (userId: string, userName: string) => {
    const confirm = window.confirm(`Bạn có chắc muốn XOÁ "${userName}" không? (Sẽ bị chặn nếu người này đang dính khoản thu/chi)`);
    if (!confirm) return;
    
    setLoading(true);
    const formData = new FormData();
    formData.append("userId", userId);
    const res = await deleteUser(formData);
    
    if (!res.success) {
      alert(res.error);
    }
    setLoading(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* Thêm mới */}
      <form onSubmit={handleAdd} style={{ display: "flex", gap: "0.5rem" }}>
        <input name="name" className="input" placeholder="Tên thành viên mới..." required style={{ flex: 1 }} />
        <button type="submit" className="btn btn-primary" disabled={loading}>+ Thêm Mới</button>
      </form>

      {/* Danh sách */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        {users?.map(u => (
          <div key={u._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.5rem 1rem", backgroundColor: "var(--background)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
            
            {editingId === u._id ? (
              <form onSubmit={handleUpdate} style={{ display: "flex", gap: "0.5rem", flex: 1, marginRight: "1rem" }}>
                 <input type="hidden" name="userId" value={u._id} />
                 <input name="name" className="input" defaultValue={u.name} style={{ padding: "0.25rem 0.5rem" }} required autoFocus />
                 <button type="submit" className="btn btn-primary" style={{ padding: "0.25rem 0.5rem" }}>Lưu</button>
                 <button type="button" className="btn btn-secondary" style={{ padding: "0.25rem 0.5rem" }} onClick={() => setEditingId(null)}>Huỷ</button>
              </form>
            ) : (
              <div style={{ fontWeight: "bold" }}>{u.name}</div>
            )}

            {editingId !== u._id && (
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button className="btn btn-secondary" style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }} onClick={() => setEditingId(u._id)} disabled={loading}>
                  ✏️ Sửa Tên
                </button>
                <button className="btn btn-danger" style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }} onClick={() => handleDelete(u._id, u.name)} disabled={loading}>
                  ❌ Xoá
                </button>
              </div>
            )}
            
          </div>
        ))}
      </div>
    </div>
  );
}
