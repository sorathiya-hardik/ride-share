import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ROUTES } from "@/lib/constants";

export const verifySession = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) {
    redirect(ROUTES.signIn);
  }
  return { userId: session.user.id, userName: session.user.name ?? "" };
});
