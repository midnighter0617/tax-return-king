/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum ReceiptType {
  BUSINESS = 'BUSINESS', // 事業用
  PRIVATE = 'PRIVATE',   // 家事用（プライベート）
  GRAY = 'GRAY',         // グレーゾーン
}

export interface Receipt {
  id: string;
  title: string;
  amount: number;
  description: string;
  type: ReceiptType;
  date: string;
}

export interface GameState {
  month: number;
  cash: number;
  revenue: number;
  expenses: number;
  auditRisk: number;
  isGameOver: boolean;
  history: Array<{
    receipt: Receipt;
    wasClaimed: boolean;
  }>;
}

export const INITIAL_STATE: GameState = {
  month: 1,
  cash: 1000000, // Starting cash: 1,000,000 JPY
  revenue: 500000, // Monthly revenue
  expenses: 0,
  auditRisk: 0,
  isGameOver: false,
  history: [],
};

export const RECEIPTS_DB: Omit<Receipt, 'id' | 'date'>[] = [
  // Business
  { title: "PC用モニター", amount: 35000, description: "仕事の効率化のために購入。", type: ReceiptType.BUSINESS },
  { title: "接待交際費：ランチ", amount: 5000, description: "クライアントとの打ち合わせ。", type: ReceiptType.BUSINESS },
  { title: "オフィス用文房具", amount: 1200, description: "ペンとノートの補充。", type: ReceiptType.BUSINESS },
  { title: "レンタルサーバー代", amount: 1100, description: "ウェブサイトの維持費。", type: ReceiptType.BUSINESS },
  { title: "タクシー代", amount: 2500, description: "客先への移動に使用。", type: ReceiptType.BUSINESS },
  { title: "クラウド会計ソフト", amount: 12000, description: "確定申告の必需品。", type: ReceiptType.BUSINESS },
  { title: "専門書（プログラミング）", amount: 3800, description: "スキルのアップデート用。", type: ReceiptType.BUSINESS },
  { title: "コワーキング利用料", amount: 2000, description: "外出先での作業場所確保。", type: ReceiptType.BUSINESS },
  { title: "高性能キーボード", amount: 35000, description: "「HHKB」という最高級の入力装置。生産性の塊。", type: ReceiptType.BUSINESS },
  { title: "ブルーライトカット眼鏡", amount: 5500, description: "目を守るのも仕事のうち。", type: ReceiptType.BUSINESS },
  
  // Private
  { title: "推しのライブチケット", amount: 9800, description: "推しが尊い。完全に個人的な趣味。", type: ReceiptType.PRIVATE },
  { title: "Netflix月額料金", amount: 1490, description: "自宅での娯楽用。", type: ReceiptType.PRIVATE },
  { title: "高級寿司（友人）", amount: 15000, description: "友人とプライベートで利用。", type: ReceiptType.PRIVATE },
  { title: "自分へのご褒美（時計）", amount: 200000, description: "完全に趣味の品。見栄を張りたいだけ。", type: ReceiptType.PRIVATE },
  { title: "スーパーでの食料品", amount: 4500, description: "今日の夕飯はカレーの予定。", type: ReceiptType.PRIVATE },
  { title: "コンタクトレンズ代", amount: 6000, description: "生活必需品だが経費にはならない。", type: ReceiptType.PRIVATE },
  { title: "彼女へのプレゼント", amount: 35000, description: "誠意を見せたい。経費として見せるのは至難の業。", type: ReceiptType.PRIVATE },
  { title: "ジムの会費", amount: 9800, description: "健康維持は自己責任。", type: ReceiptType.PRIVATE },
  { title: "ソーシャルゲームの課金", amount: 10000, description: "「確率論の研究」と言い張るには無理がある。", type: ReceiptType.PRIVATE },
  { title: "婚活パーティー参加費", amount: 6500, description: "公私混同と言われても仕方ない。", type: ReceiptType.PRIVATE },
  
  // Gray
  { title: "ゲーミングチェア", amount: 45000, description: "『腰痛対策の事務用品』として計上。ほぼゲーム用。", type: ReceiptType.GRAY },
  { title: "打ち合わせ？焼肉", amount: 12000, description: "ビジネスチャンスを模索した（気がする）。", type: ReceiptType.GRAY },
  { title: "漫画全巻セット", amount: 8000, description: "『クリエイティブな発想のための資料』と言い張る。", type: ReceiptType.GRAY },
  { title: "ワーケーション（沖縄）", amount: 55000, description: "砂浜で1分だけパソコンを開いた実態。", type: ReceiptType.GRAY },
  { title: "スタバ（読書）", amount: 650, description: "勉強と言えば勉強だが、ただのトールラテ。", type: ReceiptType.GRAY },
  { title: "ブランドもののスーツ", amount: 85000, description: "『勝負服』。私用でも使い倒す気満々。", type: ReceiptType.GRAY },
  { title: "マッチングアプリ月額", amount: 4800, description: "『市場調査と人脈作り』。下心が100%。", type: ReceiptType.GRAY },
  { title: "友人への結婚祝い", amount: 30000, description: "『お付き合い費』。取引先になる可能性はゼロではない。", type: ReceiptType.GRAY },
  { title: "高級ワイン", amount: 25000, description: "『贈答用』という体。本当は自分で飲みたい。", type: ReceiptType.GRAY },
  { title: "パーソナルトレーナー", amount: 12000, description: "『経営者の健康管理費』。公私混同の極み。", type: ReceiptType.GRAY },
  { title: "高級マッサージチェア", amount: 280000, description: "「福利厚生費」として。従業員（自分）のため。", type: ReceiptType.GRAY },
  { title: "キャットタワー", amount: 18500, description: "「オフィス環境の美化」という無理やりなロジック。", type: ReceiptType.GRAY },
  { title: "占い・スピリチュアル", amount: 8000, description: "「事業方針の決定」へのコンサルティング料？", type: ReceiptType.GRAY },
  { title: "ゴルフのプレイ代", amount: 14000, description: "「接待」の名を借りたただの休日。スコアは散々。", type: ReceiptType.GRAY },
  { title: "高性能ドローン", amount: 120000, description: "「将来の空撮事業への投資」という壮大な言い訳。", type: ReceiptType.GRAY },
  { title: "UberEats（深夜）", amount: 4800, description: "「開発中の戦略的栄養補給」。ただの夜食のピザ。", type: ReceiptType.GRAY },
  { title: "eスポーツ用マウス", amount: 15000, description: "「高速なUI操作のための最先端デバイス」。", type: ReceiptType.GRAY },
];
