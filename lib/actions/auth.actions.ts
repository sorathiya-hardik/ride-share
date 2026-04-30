"use server";

import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { UserRegisterSchema } from "@/lib/validators";

export async function registerUser(formData: FormData) {
  const raw = {
    name: formData.get("name"),
    mobile: formData.get("mobile"),
    email: formData.get("email") || undefined,
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  };

  const parsed = UserRegisterSchema.safeParse(raw);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0];
    return { error: firstError.message };
  }

  const { name, mobile, email, password } = parsed.data;

  // Check uniqueness
  const existingMobile = await db.user.findUnique({ where: { mobile } });
  if (existingMobile) return { error: "Mobile number already registered" };

  if (email) {
    const existingEmail = await db.user.findUnique({ where: { email } });
    if (existingEmail) return { error: "Email address already registered" };
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await db.user.create({
    data: {
      name,
      mobile,
      email: email || null,
      passwordHash,
      walletBalance: 1000, // Seed ₹1000 for development
    },
  });

  return { success: true };
}
