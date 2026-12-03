"use server";

import dbConnect from "@/lib/mongoose";
import Expense from "@/models/Expense";
import User from "@/models/User";
import { revalidatePath } from "next/cache";

export async function addExpense(formData: FormData) {
  await dbConnect();

  try {
    const title = formData.get("title") as string;
    const amount = Math.round(Number(formData.get("amount")));
    if (!Number.isFinite(amount) || amount <= 0) {
      return { success: false, error: "Số tiền không hợp lệ" };
    }
    const paidBy = formData.get("paidBy") as string;
    const allUsers = formData.getAll("splitBetween") as string[];
    
    // If no split is specified, assume all users using the house (Hải, Hiếu, Phát, Bảo = 4)
    let splitBetween = allUsers;
    if (splitBetween.length === 0) {
      const users = await User.find({ role: "USER" });
      splitBetween = users.map(u => u._id.toString());
    }

    const expense = await Expense.create({
      title,
      amount,
      paidBy,
      splitBetween,
    });

    revalidatePath("/");
    revalidatePath("/history");
    return { success: true };
  } catch (error: any) {
    console.error("Add expense error:", error);
    return { success: false, error: error.message };
  }
}

export async function getExpenses() {
  await dbConnect();
  try {
    const expenses = await Expense.find().populate("paidBy", "name").populate("splitBetween", "name").sort({ createdAt: -1 }).lean();
    return JSON.parse(JSON.stringify(expenses));
  } catch (error) {
    return [];
  }
}
