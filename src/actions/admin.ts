"use server";

import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const secretKey = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback-secret-money-share');

export async function adminLogin(formData: FormData) {
  await dbConnect();
  
  const password = formData.get("password") as string;
  
  if (!password) return { error: "Vui lòng nhập mật khẩu" };

  try {
    const admin = await User.findOne({ role: "ADMIN" });
    if (!admin) return { error: "Không tìm thấy Admin, vui lòng chạy /api/seed trước" };

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) return { error: "Mật khẩu không chính xác" };

    // Tạo JWT token
    const token = await new SignJWT({ adminId: admin._id, role: "ADMIN" })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("24h")
      .sign(secretKey);

    const cookieStore = await cookies();
    cookieStore.set("admin_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24, // 1 day
      path: "/",
    });

    return { success: true };
  } catch (err: any) {
    return { error: err.message };
  }
}

export async function verifyAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;

  if (!token) return null;

  try {
    const verified = await jwtVerify(token, secretKey);
    return verified.payload;
  } catch (err) {
    return null;
  }
}

export async function adminLogout() {
  const cookieStore = await cookies();
  cookieStore.delete("admin_token");
  redirect("/admin/login");
}
