"use server";

import dbConnect from "@/lib/mongoose";
import User from "@/models/User";

export async function getUsers() {
  await dbConnect();
  try {
    const users = await User.find({ role: "USER" }).select("_id name").lean();
    return JSON.parse(JSON.stringify(users));
  } catch (error) {
    console.error("Failed to fetch users", error);
    return [];
  }
}
