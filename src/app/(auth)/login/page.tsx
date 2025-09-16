import Link from "next/link";
import { redirect } from "next/navigation";
import LoginForm from "@/components/auth/LoginForm";
import { getCurrentUser } from "@/server/auth";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/boards");
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 rounded-3xl bg-white p-8 shadow-sm">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-semibold text-slate-900">ログイン</h1>
        <p className="text-sm text-slate-600">登録済みのアカウントでログインしてください。</p>
      </div>
      <LoginForm />
      <p className="text-center text-sm text-slate-500">
        アカウントをお持ちでない方は {" "}
        <Link href="/register" className="text-brand hover:text-brand-dark">
          新規登録
        </Link>
        を行ってください。
      </p>
    </div>
  );
}
