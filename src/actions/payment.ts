"use server";

import dbConnect from "@/lib/mongoose";
import Payment from "@/models/Payment";
import cloudinary from "@/lib/cloudinary";
import { revalidatePath } from "next/cache";
import { roundMoney } from "@/lib/money";

export async function addPayment(formData: FormData) {
  await dbConnect();

  try {
    const fromUser = formData.get("fromUser") as string;
    const toUser = formData.get("toUser") as string;
    const amount = roundMoney(Number(formData.get("amount")));
    if (amount <= 0) {
      return { success: false, error: "Số tiền phải tối thiểu 500đ" };
    }
    const imageFile = formData.get("proofImage") as File | null;
    
    let proofImageUrl = null;

    if (imageFile && imageFile.size > 0) {
      const arrayBuffer = await imageFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const base64Image = buffer.toString('base64');
      const dataURI = `data:${imageFile.type};base64,${base64Image}`;
      
      const uploadResponse = await cloudinary.uploader.upload(dataURI, {
        folder: "moneyshare_proofs"
      });
      proofImageUrl = uploadResponse.secure_url;
    }

    await Payment.create({
      fromUser,
      toUser,
      amount,
      status: "PAID",
      proofImageUrl,
    });

    revalidatePath("/");
    revalidatePath("/history");
    return { success: true };
  } catch (error: any) {
    console.error("Add payment error:", error);
    return { success: false, error: error.message };
  }
}

export async function getPayments() {
  await dbConnect();
  try {
    const payments = await Payment.find()
      .populate("fromUser", "name")
      .populate("toUser", "name")
      .sort({ createdAt: -1 })
      .lean();
    return JSON.parse(JSON.stringify(payments));
  } catch (error) {
    console.error(error);
    return [];
  }
}
