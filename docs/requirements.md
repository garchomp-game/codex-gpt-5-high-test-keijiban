# 掲示板アプリ要件定義

## 1. 概要
- リアルタイムチャット機能を備えた掲示板アプリケーションを構築する。
- フロントエンドはシングルページアプリケーションを想定し、API サーバーとリアルタイム通信サービスを使用する。
- 認証済みユーザーと未認証ユーザーで表示内容を切り替える。

## 2. 利用者とユースケース
- 未ログインの訪問者: トップページでサービス概要を確認し、ログインまたはユーザー登録を実行する。
- ログイン済みユーザー: ボード一覧からボードを選択し、ボードごとのチャットをリアルタイムで閲覧・投稿する。

## 3. 画面要件
### 3.1 ウェルカムページ（未ログインユーザー向け）
- サービス概要、主要機能の紹介、利用誘導文を表示する。
- `ログイン` ボタンと `レジスター` ボタンをヘッダー右側に常時表示する。
- ボタンからログイン / ユーザー登録画面へ遷移できるようにする。

### 3.2 ボード一覧ページ（ログイン済みユーザー向け初期表示）
- ヘッダー右側に `ログアウト` ボタンを表示する。
- ユーザーがアクセス権を持つボードの一覧を表示し、各ボードの最新投稿時間・投稿数などのメタ情報を表示する。
- ボード名をクリックすると、該当ボードのチャット画面へ遷移する。
- 新規ボード作成ボタンを任意で提供し、タイトルと説明を入力させて作成できるようにする。

### 3.3 チャット画面
- ボードタイトル、説明文、参加ユーザー数を表示する。
- チャットメッセージを時系列で表示し、新着メッセージは自動で反映される。
- メッセージ入力欄と送信ボタンを配置し、Enter キーでも送信できるようにする。
- 必要に応じてメッセージの編集・削除機能を提供する（将来的な拡張として検討）。

## 4. 機能要件
### 4.1 認証
- 電子メールとパスワードを用いたユーザー登録とログインを提供する。
- ログイン状態はセッションまたはトークンベースで管理する。
- 未ログイン状態ではボード一覧やチャット画面にはアクセスできないようにする。

### 4.2 ボード管理
- ボードの作成・取得・更新・削除 API を用意する。
- 各ボードにはタイトル、説明、作成者、作成日時、更新日時を保持する。
- ボードに紐づくメッセージの取得時はページングまたは無限スクロールを実装する。

### 4.3 チャット機能
- メッセージの投稿、取得、削除 API を用意する。
- メッセージは投稿者、本文、投稿時刻を保持する。
- メッセージ送信後、他クライアントへリアルタイムで配送する。
- 既読管理や通知機能は将来的な拡張として検討する。

## 5. リアルタイム通信
- WebSocket もしくは WebRTC データチャネル等のリアルタイムプロトコルを利用する。
- サーバー側ではボード単位でメッセージチャネルを分離し、特定ボードに参加しているユーザーへイベントをブロードキャストする。
- 送受信エラー時の再接続処理や接続状態の表示を行う。

## 6. UI/UX 要件
- ヘッダーは全ページ共通。右上にはログイン状態に応じて以下を表示する。
  - 未ログイン: `ログイン` ボタン、`レジスター` ボタン
  - ログイン済み: `ログアウト` ボタン
- レスポンシブデザインを採用し、PC/タブレット/スマートフォンで操作しやすい UI を提供する。
- ボード一覧とチャット画面では最新メッセージへの自動スクロールを提供する。

## 7. 非機能要件
- パフォーマンス: 主要操作（ログイン、メッセージ送受信）のレスポンスタイムは 1 秒以内を目標とする。
- 可用性: 安定的に接続を維持し、再接続ロジックを備える。
- セキュリティ: HTTPS の利用、CSRF/XSS 対策、パスワードのハッシュ化を必須とする。
- ロギング: 認証・メッセージ送信など重要操作を監査ログとして記録する。

## 8. 今後の拡張候補
- メッセージ検索、ピン留め、ファイル共有、リアクション機能。
- 通知機能（メール・プッシュ通知）。
- 組織・チーム単位でのボードアクセス制御。

## 9. ワイヤーフレーム

### 9.1 ウェルカムページ
```mermaid
graph TB
  Header[Header\n- ロゴ/サービス名 (左)\n- ログイン/レジスターボタン (右)]
  Hero[ヒーローエリア\n- キャッチコピー\n- サブコピー\n- CTA ボタン]
  Feature[サービス概要\n- 主な機能紹介カード\n- 利用開始案内]
  Footer[フッター\n- コピーライト\n- SNS / リンク]
  Header --> Hero --> Feature --> Footer
```

### 9.2 ボード一覧ページ
```mermaid
graph TB
  HeaderBoard[Header\n- ロゴ/サービス名\n- 検索/フィルター (任意)\n- ログアウトボタン]
  Tools[ボード操作列\n- 「新規ボード作成」ボタン\n- ソート/検索入力欄]
  CardList[ボードカードグリッド\n- ボードタイトル\n- 説明文抜粋\n- 最終更新日時/投稿数タグ]
  EmptyState[空状態メッセージ\n- ボードがない場合に表示 (条件付き)]
  HeaderBoard --> Tools --> CardList
  Tools --> EmptyState
```

### 9.3 チャット画面
```mermaid
graph LR
  HeaderChat[Header\n- ロゴ/サービス名\n- ボード名 (中央)\n- ログアウトボタン (右)]
  subgraph MainLayout[ ]
    Sidebar[サイドバー\n- ボード一覧リンク\n- ボード検索]
    ChatArea[チャットパネル\n- メッセージタイムライン\n- 自動スクロール]
    Composer[メッセージ入力欄\n- テキストボックス\n- 送信ボタン]
  end
  HeaderChat --> MainLayout
  Sidebar --> ChatArea
  ChatArea --> Composer
```

## 10. UI フロー
```mermaid
stateDiagram-v2
  [*] --> Welcome
  Welcome --> Login : ログインボタン
  Welcome --> Register : レジスターボタン
  Login --> BoardList : 認証成功
  Register --> BoardList : 新規登録成功
  Welcome --> BoardList : セッション有効
  BoardList --> Chat : ボード選択
  Chat --> BoardList : 戻る/サイドバー操作
  BoardList --> Logout : ログアウト操作
  Chat --> Logout : ログアウト操作
  Logout --> Welcome : セッション破棄
```

## 11. Next.js / Next API インターフェース仕様

### 11.1 フロントエンド構成 (想定)
- `app/(public)/welcome/page.tsx`: 未ログイン向けウェルカムページ。
- `app/(auth)/login/page.tsx`, `app/(auth)/register/page.tsx`: 認証ページ。
- `app/(authenticated)/boards/page.tsx`: ボード一覧。
- `app/(authenticated)/boards/[boardId]/page.tsx`: ボードごとのチャット画面。
- 共通コンポーネント: `components/Header`, `components/BoardCard`, `components/ChatTimeline`, `components/MessageComposer`。
- 認証状態の判定にはサーバーコンポーネントおよび `cookies()` / `headers()` を活用し、保護ルートを実現する。

### 11.2 認証 API
| メソッド | パス | 説明 | リクエストボディ | レスポンス (200) |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/register` | 新規ユーザー登録 | `{ "email": string, "password": string, "displayName": string }` | `{ "user": { "id": string, "email": string, "displayName": string } }` |
| POST | `/api/auth/login` | ログイン | `{ "email": string, "password": string }` | `{ "user": { "id": string, "email": string, "displayName": string }, "token": string }` |
| POST | `/api/auth/logout` | ログアウト (セッションクリア) | `-` | `{ "ok": true }` |
| GET | `/api/session` | 現在のセッション情報取得 | `-` | `{ "authenticated": boolean, "user"?: { ... } }` |

### 11.3 ボード API
| メソッド | パス | 説明 | リクエストボディ | レスポンス (200) |
| --- | --- | --- | --- | --- |
| GET | `/api/boards` | ユーザーがアクセス可能なボード一覧 | `-` | `{ "boards": BoardSummary[] }` |
| POST | `/api/boards` | ボード新規作成 | `{ "title": string, "description"?: string }` | `{ "board": BoardDetail }` |
| GET | `/api/boards/{boardId}` | ボード詳細取得 | `-` | `{ "board": BoardDetail }` |
| PUT | `/api/boards/{boardId}` | ボード情報更新 | `{ "title"?: string, "description"?: string }` | `{ "board": BoardDetail }` |
| DELETE | `/api/boards/{boardId}` | ボード削除 | `-` | `{ "ok": true }` |

### 11.4 メッセージ API
| メソッド | パス | 説明 | リクエストボディ | レスポンス (200) |
| --- | --- | --- | --- | --- |
| GET | `/api/boards/{boardId}/messages?cursor=<id>` | メッセージ履歴取得 (ページング) | `-` | `{ "messages": Message[], "nextCursor"?: string }` |
| POST | `/api/boards/{boardId}/messages` | メッセージ投稿 | `{ "body": string }` | `{ "message": Message }` |
| DELETE | `/api/boards/{boardId}/messages/{messageId}` | メッセージ削除 (投稿者/管理者のみ) | `-` | `{ "ok": true }` |

### 11.5 リアルタイム更新
- Next.js Route Handler で WebSocket (例: `GET /api/ws/boards/{boardId}`) を提供し、Socket.IO または `ws` ライブラリでチャネルを確立する。
- クライアントはチャット画面マウント時に対象ボードのチャネルへ接続し、以下イベントを購読する。
  - `message:new`: 新規メッセージを受信。
  - `message:delete`: 削除されたメッセージ ID を受信しタイムラインから除去。
  - `user:presence` (任意): 参加ユーザー数を更新。
- 送信イベント例:
```ts
interface OutgoingMessage {
  type: "message:new";
  payload: { id: string; body: string; authorId: string; authorName: string; createdAt: string; };
}
```

### 11.6 データモデル (TypeScript 例)
```ts
interface BoardSummary {
  id: string;
  title: string;
  description?: string;
  lastMessageAt: string;
  messageCount: number;
}

interface BoardDetail extends BoardSummary {
  createdAt: string;
  updatedAt: string;
  createdBy: { id: string; displayName: string; };
}

interface Message {
  id: string;
  boardId: string;
  body: string;
  author: { id: string; displayName: string; avatarUrl?: string };
  createdAt: string;
  updatedAt?: string;
}
```

## 12. エッジケース・追加仕様

### 12.1 認証・セッション管理
- 登録時に既存メールアドレスが指定された場合は 409 を返し、フロントで重複メールエラーメッセージを表示する。
- ログイン失敗時は 401 とエラーコードを返し、連続失敗時は一定回数で CAPTCHA などの追加認証を要求することを検討する。
- セッション有効期限が切れた場合は API で 401 を返し、フロントはウェルカムページへリダイレクトしつつ再ログインモーダルを表示する。
- パスワードリセットフロー（メールによるトークン発行）はバックログに追加する。

### 12.2 アクセス制御
- ボード単位のアクセス権をサーバーで検証し、未権限ユーザーがアクセスした場合は 403 を返す。
- 削除済みまたは存在しないボード ID へアクセスした場合は 404 を返し、フロントで「ボードが見つかりませんでした」画面を表示する。
- 管理者ロールの導入を想定し、運用時にボードの凍結やメッセージ削除が可能なように API 権限を分離する。

### 12.3 チャット・リアルタイム通信
- WebSocket 接続が切断された場合は指数バックオフで自動再接続を試み、再接続成功後に `lastMessageAt` を用いて差分同期を行う。
- 同一メッセージが重複して届いた場合に備え、`messageId` でクライアント側重複排除を行う。
- ネットワークオフライン時はメッセージ送信キューに保持し、オンライン復帰時に再送する仕組みを検討する。
- 大量送信対策としてユーザーごとに短時間あたりの送信数を制限し、制限超過時は 429 を返す。

### 12.4 API エラー仕様
- すべての API は以下の共通エラーフォーマットを返す。
```json
{
  "error": {
    "code": "AUTH_INVALID",
    "message": "認証情報が正しくありません。",
    "details": { "attempts": 3 }
  }
}
```
- `code` はクライアントでのハンドリング用に短い識別子を用意し、`details` は任意で追加情報を含める。
- バリデーションエラー時は 422 を返し、どのフィールドで失敗したか `details.fields` に配列で含める。

### 12.5 UI/UX のエッジケース対応
- ローディング、エラー、空状態を各画面で明示的に表示する (例: ボード一覧が空の場合の案内文)。
- WebSocket 接続状態をヘッダーまたはチャット画面に表示し、未接続時は送信フォームを無効化する。
- メッセージ送信時は楽観的 UI を採用し、送信失敗した場合はエラートーストとリトライ操作を提供する。
- アクセシビリティ対応として、キーボード操作とスクリーンリーダー向けラベルを付与する。

### 12.6 運用・監視
- 主要メトリクス (接続数、メッセージ送信成功率、エラー率) を収集する。
- 重大エラー発生時はアラート通知 (メール/Slack) を発火させる。
- ログは PII を含まないようにマスキングし、保存期間と削除ポリシーを定義する。

## 13. プロトタイプ実装メモ
- デモユーザー: `demo@example.com` / パスワード `demo1234` を事前登録。
- Next.js App Router + Edge WebSocket Route を採用。環境変数 `NODE_ENV` に応じて `secure` クッキーを設定。
- フロントエンドは Tailwind CSS を利用し、レスポンシブでの利用を想定したカード型 UI を実装。
- API モジュールとリアルタイムモジュールはインメモリの簡易実装であり、サーバー再起動でデータはリセットされる。
