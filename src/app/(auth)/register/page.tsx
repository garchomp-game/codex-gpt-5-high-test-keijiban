import Link from "next/link";
import { redirect } from "next/navigation";
import RegisterForm from "@/components/auth/RegisterForm";
import { getCurrentUser } from "@/server/auth";

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/boards");
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 rounded-3xl bg-white p-8 shadow-sm">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-semibold text-slate-900">新規登録</h1>
        <p className="text-sm text-slate-600">必要事項を入力してアカウントを作成しましょう。</p>
      </div>
      <RegisterForm />
      <p className="text-center text-sm text-slate-500">
        すでにアカウントをお持ちの方は {" "}
        <Link href="/login" className="text-brand hover:text-brand-dark">
          ログイン
        </Link>
        してください。
      </p>
    </div>
  );
}
