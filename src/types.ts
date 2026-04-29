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
  { title: "専門書（プログラミング）", amount: 3800, description: "スキルのアップデート用。", type: ReceiptType.BUSINESS },
  { title: "コワーキング利用料", amount: 2000, description: "外出先での作業場所確保。", type: ReceiptType.BUSINESS },
  
  // Private
  { title: "高級寿司（友人）", amount: 15000, description: "友人とプライベートで利用。", type: ReceiptType.PRIVATE },
  { title: "Netflix月額料金", amount: 1490, description: "自宅での娯楽用。", type: ReceiptType.PRIVATE },
  { title: "自分へのご褒美（時計）", amount: 200000, description: "完全に趣味の品。", type: ReceiptType.PRIVATE },
  { title: "スーパーでの食料品", amount: 4500, description: "夕食の買い物。", type: ReceiptType.PRIVATE },
  { title: "コンタクトレンズ代", amount: 6000, description: "生活必需品だが経費にはならない。", type: ReceiptType.PRIVATE },
  { title: "ジムの会費", amount: 9800, description: "健康維持は自己責任。", type: ReceiptType.PRIVATE },
  
  // Gray
  { title: "打ち合わせ？焼肉", amount: 12000, description: "微妙な知り合いと。仕事の話は少しだけした。", type: ReceiptType.GRAY },
  { title: "漫画全巻セット", amount: 8000, description: "『資料』と言い張れば通るかもしれない。", type: ReceiptType.GRAY },
  { title: "温泉旅行（ワーケーション）", amount: 45000, description: "少しだけパソコンを開いた。", type: ReceiptType.GRAY },
  { title: "スタバ（読書）", amount: 650, description: "勉強と言えば勉強だが...", type: ReceiptType.GRAY },
  { title: "有名ブランドのスーツ", amount: 85000, description: "仕事でも着るが私用でも着る。", type: ReceiptType.GRAY },
  { title: "友人への結婚祝い", amount: 30000, description: "取引先と言えば取引先だが...", type: ReceiptType.GRAY },
];
