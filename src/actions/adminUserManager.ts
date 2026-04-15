"use server";

import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import Expense from "@/models/Expense";
import Payment from "@/models/Payment";
import { revalidatePath } from "next/cache";
import { verifyAdmin } from "./admin";

export async function addUser(formData: FormData) {
  await dbConnect();
  
  if (!(await verifyAdmin())) return { success: false, error: "Unauthorized" };

  try {
    const name = formData.get("name") as string;
    if (!name?.trim()) return { success: false, error: "Tên không được bỏ trống" };

    const newUser = await User.create({ name: name.trim(), role: "USER" });
    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/add");
    return { success: true, user: JSON.parse(JSON.stringify(newUser)) };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function updateUser(formData: FormData) {
  await dbConnect();
  if (!(await verifyAdmin())) return { success: false, error: "Unauthorized" };

  try {
    const userId = formData.get("userId") as string;
    const name = formData.get("name") as string;
    if (!userId || !name?.trim()) return { success: false, error: "Thiếu thông tin" };

    await User.findByIdAndUpdate(userId, { name: name.trim() });
    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/history");
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function deleteUser(formData: FormData) {
  await dbConnect();
  if (!(await verifyAdmin())) return { success: false, error: "Unauthorized" };

  try {
    const userId = formData.get("userId") as string;
    if (!userId) return { success: false, error: "Missing ID" };

    // BẢO VỆ CHẶN XOÁ: Kiểm tra xem user này đã từng chi tiền, nhận nợ, thanh toán, hay liên quan đến Lịch sử chưa.
    const hasExpensesPaid = await Expense.findOne({ paidBy: userId });
    const hasExpensesSplit = await Expense.findOne({ splitBetween: userId });
    const hasPaymentsFrom = await Payment.findOne({ fromUser: userId });
    const hasPaymentsTo = await Payment.findOne({ toUser: userId });

    if (hasExpensesPaid || hasExpensesSplit || hasPaymentsFrom || hasPaymentsTo) {
      return { 
        success: false, 
        error: "LỖI CHẶN: Bạn không thể xoá người này vì họ đang có giao dịch nằm trong Lịch sử Thu Chi (Nếu xoá lịch sử sẽ bị lỗi hiển thị). Vui lòng dùng nút Sửa Tên thay thế, HOẶC Xoá Dữ liệu Nợ Nần trước khi xoá thành viên." 
      };
    }

    await User.findByIdAndDelete(userId);
    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/add");
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}
