import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth";

export default async function IndexPage() {
  const user = await getCurrentUser();
  redirect(user ? "/boards" : "/welcome");
}
