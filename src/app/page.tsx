import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { adminMi } from "@/lib/admin-utils";

export default async function Home() {
  const session = await auth();
  if (session) {
    if (adminMi(session.user?.email)) {
      redirect("/admin");
    }
    redirect("/dashboard");
  } else {
    redirect("/giris");
  }
}
