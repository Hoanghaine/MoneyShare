import { getUsers } from "@/actions/user";
import AddExpenseForm from "@/components/AddExpenseForm";

export const dynamic = "force-dynamic";

export default async function AddExpensePage() {
  const users = await getUsers();

  return (
    <div style={{ maxWidth: "600px", margin: "0 auto" }}>
      <h1 className="heading-1">Thêm Chi Tiêu</h1>
      <div className="card">
        <AddExpenseForm users={users} />
      </div>
    </div>
  );
}
