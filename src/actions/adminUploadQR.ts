"use server";

import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import cloudinary from "@/lib/cloudinary";
import { revalidatePath } from "next/cache";
import { verifyAdmin } from "./admin";

export async function uploadQRCode(formData: FormData) {
  await dbConnect();

  const admin = await verifyAdmin();
  if (!admin) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const userId = formData.get("userId") as string;
    const imageFile = formData.get("qrImage") as File | null;
    
    if (!userId || !imageFile || imageFile.size === 0) {
      return { success: false, error: "Thiếu dữ liệu" };
    }

    const arrayBuffer = await imageFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64Image = buffer.toString('base64');
    const dataURI = `data:${imageFile.type};base64,${base64Image}`;
    
    const uploadResponse = await cloudinary.uploader.upload(dataURI, {
      folder: "moneyshare_qr"
    });
    
    await User.findByIdAndUpdate(userId, { qrCodeUrl: uploadResponse.secure_url });

    revalidatePath("/admin");
    revalidatePath("/pay");
    return { success: true };
  } catch (error: any) {
    console.error("QR Upload error:", error);
    return { success: false, error: error.message };
  }
}
