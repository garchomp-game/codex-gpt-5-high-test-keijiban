import Link from "next/link";
import LogoutButton from "@/components/auth/LogoutButton";
import type { SessionUser } from "@/server/auth";

interface HeaderProps {
  user?: SessionUser;
}

export default function Header({ user }: HeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white/60 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
        <Link href={user ? "/boards" : "/welcome"} className="flex items-center gap-2 text-lg font-semibold text-slate-800">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand text-white">KB</span>
          <span>Keijiban</span>
        </Link>
        <nav className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <span className="hidden text-sm text-slate-600 sm:inline" aria-label="現在のユーザー">
                {user.displayName}
              </span>
              <LogoutButton />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-md border border-brand px-4 py-2 text-sm font-medium text-brand hover:bg-brand hover:text-white"
              >
                ログイン
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
              >
                レジスター
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
