"use server";

import { signIn } from "@/lib/auth";
import { adminMi } from "@/lib/admin-utils";
import { AuthError } from "next-auth";

export async function girisYap(formData: FormData) {
  const email = String(formData.get("email") || "");
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: adminMi(email) ? "/admin" : "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { hata: "E-posta veya şifre hatalı." };
        default:
          return { hata: "Giriş sırasında bir hata oluştu." };
      }
    }
    throw error; // redirect throws, re-throw it
  }
}
