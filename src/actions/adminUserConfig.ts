"use server";

import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import { revalidatePath } from "next/cache";
import { verifyAdmin } from "./admin";

export async function saveBankConfig(formData: FormData) {
  await dbConnect();

  const admin = await verifyAdmin();
  if (!admin) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const userId = formData.get("userId") as string;
    const bankId = formData.get("bankId") as string;
    const bankAccountNo = formData.get("bankAccountNo") as string;
    const bankAccountName = formData.get("bankAccountName") as string;
    
    if (!userId || !bankId || !bankAccountNo || !bankAccountName) {
      return { success: false, error: "Vui lòng điền đủ thông tin ngân hàng." };
    }

    await User.findByIdAndUpdate(userId, { 
      bankId,
      bankAccountNo,
      // Normalize name to standard uppercase without special chars often looks better on QR, but let VietQR handle it.
      bankAccountName: bankAccountName.toUpperCase()
    });

    revalidatePath("/admin");
    revalidatePath("/pay");
    return { success: true };
  } catch (error: any) {
    console.error("Save Bank Config error:", error);
    return { success: false, error: error.message };
  }
}
