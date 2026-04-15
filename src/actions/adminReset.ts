"use server";

import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import Expense from "@/models/Expense";
import Payment from "@/models/Payment";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { verifyAdmin } from "./admin";

export async function resetTransactionsData(formData: FormData) {
  await dbConnect();

  // Protect route
  const adminCookie = await verifyAdmin();
  if (!adminCookie) return { success: false, error: "Unauthorized" };

  const password = formData.get("password") as string;
  const confirmText = formData.get("confirmText") as string;

  if (confirmText !== "XOA DU LIEU") {
    return { success: false, error: "Chữ xác nhận không khớp. Vui lòng nhập đúng 'XOA DU LIEU'." };
  }

  if (!password) {
    return { success: false, error: "Vui lòng nhập mật khẩu Admin." };
  }

  try {
    const adminUser = await User.findOne({ role: "ADMIN" });
    if (!adminUser) return { success: false, error: "Lỗi hệ thống: Không tìm thấy Admin." };

    const isMatch = await bcrypt.compare(password, adminUser.password);
    if (!isMatch) return { success: false, error: "Mật khẩu Admin không chính xác." };

    // Vượt qua 2 vòng test => Thực hiện trảm data
    await Expense.deleteMany({});
    await Payment.deleteMany({});

    revalidatePath("/");
    revalidatePath("/history");
    revalidatePath("/pay");
    revalidatePath("/admin");

    return { success: true };
  } catch (err: any) {
    console.error("Reset Data Error:", err);
    return { success: false, error: "Lỗi nội bộ: " + err.message };
  }
}
