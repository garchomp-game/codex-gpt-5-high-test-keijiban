import Link from "next/link";

const features = [
  {
    title: "リアルタイムチャット",
    description: "WebSocket を使った高速なメッセージ更新でストレスなく会話できます。"
  },
  {
    title: "ボードでトピック管理",
    description: "複数のボードを作成して、チームやプロジェクトごとに話題を整理できます。"
  },
  {
    title: "シンプルな UI",
    description: "必要な情報だけを表示することで快適なコミュニケーションを支えます。"
  }
];

export default function WelcomePage() {
  return (
    <div className="space-y-16">
      <section className="grid gap-8 rounded-3xl bg-white p-12 shadow-sm">
        <div className="space-y-4">
          <span className="inline-flex rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
            Welcome
          </span>
          <h1 className="text-4xl font-bold text-slate-900">リアルタイムで情報共有できる掲示板</h1>
          <p className="max-w-2xl text-lg text-slate-600">
            Keijiban はチームの情報が集まる場所です。リアルタイムチャットで議論し、決定した内容をすぐに共有できます。
          </p>
        </div>
        <div className="flex flex-wrap gap-4">
          <Link
            href="/register"
            className="rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white shadow hover:bg-brand-dark"
          >
            今すぐ始める
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 hover:border-brand hover:text-brand"
          >
            ログイン
          </Link>
        </div>
      </section>
      <section className="grid gap-6 md:grid-cols-3">
        {features.map((feature) => (
          <div key={feature.title} className="rounded-2xl bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">{feature.title}</h3>
            <p className="mt-2 text-sm text-slate-600">{feature.description}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
