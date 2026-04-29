/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  History, 
  TrendingUp, 
  AlertTriangle, 
  Wallet, 
  Receipt as ReceiptIcon,
  CheckCircle2,
  XCircle,
  Calendar,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { Receipt, ReceiptType, GameState, INITIAL_STATE, RECEIPTS_DB } from './types';

// Utility to generate a random receipt from DB
const generateReceipt = (id: string, month: number): Receipt => {
  const base = RECEIPTS_DB[Math.floor(Math.random() * RECEIPTS_DB.length)];
  return {
    ...base,
    id,
    date: `2026-${String(month).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`
  };
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const [currentReceipt, setCurrentReceipt] = useState<Receipt | null>(null);
  const [message, setMessage] = useState<{ text: string; type: 'info' | 'error' | 'success' } | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [isAudited, setIsAudited] = useState(false);

  // Initialize first receipt
  useEffect(() => {
    setCurrentReceipt(generateReceipt('1', 1));
  }, []);

  const monthLabel = useMemo(() => `${gameState.month}月`, [gameState.month]);

  const handleAction = (wasClaimed: boolean) => {
    if (!currentReceipt) return;

    let riskIncrease = 0;
    let expenseIncrease = 0;

    if (wasClaimed) {
      expenseIncrease = currentReceipt.amount;
      
      // Risk logic
      if (currentReceipt.type === ReceiptType.PRIVATE) {
        riskIncrease = 15; // Fast risk increase for clear fraud
      } else if (currentReceipt.type === ReceiptType.GRAY) {
        riskIncrease = 5;  // Moderate risk
      } else {
        riskIncrease = 0.5; // Baseline business risk
      }
    }

    setGameState(prev => {
      const nextMonth = prev.month + 1;
      const isYearEnd = nextMonth > 12;

      return {
        ...prev,
        month: isYearEnd ? 12 : nextMonth,
        expenses: prev.expenses + expenseIncrease,
        auditRisk: Math.min(100, prev.auditRisk + riskIncrease),
        history: [...prev.history, { receipt: currentReceipt, wasClaimed }],
        isGameOver: isYearEnd
      };
    });

    if (gameState.month < 12) {
      setCurrentReceipt(generateReceipt(String(gameState.month + 1), gameState.month + 1));
    } else {
      setCurrentReceipt(null);
      handleYearEnd();
    }
  };

  const handleYearEnd = () => {
    setShowSummary(true);
  };

  const finalizeTax = () => {
    const totalRevenue = gameState.revenue * 12;
    const taxableIncome = Math.max(0, totalRevenue - gameState.expenses);
    const taxRate = taxableIncome > 3000000 ? 0.2 : 0.1;
    const taxAmount = Math.floor(taxableIncome * taxRate);
    
    // Audit chance logic
    const auditThreshold = Math.random() * 100;
    const caught = gameState.auditRisk > auditThreshold;

    let penalty = 0;
    if (caught) {
      setIsAudited(true);
      // Penalty: Tax owed + additional 35% of fraud amount
      // Estimate fraud amount by looking at history
      const fraudAmount = gameState.history
        .filter(h => h.wasClaimed && (h.receipt.type === ReceiptType.PRIVATE || h.receipt.type === ReceiptType.GRAY))
        .reduce((sum, h) => sum + h.receipt.amount, 0);
      penalty = Math.floor(fraudAmount * 0.5);
    }

    const finalCash = gameState.cash + totalRevenue - gameState.expenses - taxAmount - penalty;

    setGameState(prev => ({
      ...prev,
      cash: finalCash,
      isGameOver: true
    }));
    
    setShowSummary(false);
    setMessage({
      text: caught 
        ? `税務調査が入りました！不正な計上が見つかり、${penalty.toLocaleString()}円の追徴課税が発生しました。` 
        : `無事に確定申告が完了しました。納税額は${taxAmount.toLocaleString()}円です。`,
      type: caught ? 'error' : 'success'
    });
  };

  const restart = () => {
    setGameState(INITIAL_STATE);
    setCurrentReceipt(generateReceipt('1', 1));
    setMessage(null);
    setShowSummary(false);
    setIsAudited(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
              <ReceiptIcon className="text-blue-600" />
              確定申告キング
              <span className="text-sm font-normal bg-blue-100 text-blue-700 px-2 py-1 rounded-full uppercase tracking-wider">
                個人事業主シム
              </span>
            </h1>
            <p className="text-slate-500 mt-1 italic">「節税」と「脱税」の境界線を歩め。</p>
          </div>
          
          <div className="flex gap-4">
            <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                <Wallet size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase tracking-tighter">所持金</p>
                <p className="font-bold text-lg">{gameState.cash.toLocaleString()}<span className="text-sm font-normal ml-0.5">円</span></p>
              </div>
            </div>
            
            <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-3">
              <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
                <ShieldAlert size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase tracking-tighter">調査リスク</p>
                <div className="flex items-center gap-2">
                  <p className="font-bold text-lg">{gameState.auditRisk.toFixed(1)}%</p>
                  <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${gameState.auditRisk > 30 ? 'bg-red-500' : 'bg-amber-500'}`}
                      style={{ width: `${gameState.auditRisk}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Sorting Area */}
          <section className="lg:col-span-8 flex flex-col items-center justify-center min-h-[400px]">
            {message && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mb-6 p-4 rounded-xl w-full text-center font-medium flex items-center justify-center gap-3 ${
                  message.type === 'error' ? 'bg-red-50 border border-red-200 text-red-700' :
                  message.type === 'success' ? 'bg-green-50 border border-green-200 text-green-700' :
                  'bg-blue-50 border border-blue-200 text-blue-700'
                }`}
              >
                {message.type === 'error' ? <AlertTriangle /> : <CheckCircle2 />}
                {message.text}
              </motion.div>
            )}

            {!gameState.isGameOver && currentReceipt && (
              <div className="w-full max-w-sm">
                <div className="flex justify-between items-end mb-4">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Calendar className="text-blue-500" size={20} />
                    {monthLabel}分 領収書
                  </h2>
                  <span className="text-sm font-mono text-slate-400">ID: {currentReceipt.id}</span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentReceipt.id}
                    initial={{ scale: 0.95, opacity: 0, x: -20 }}
                    animate={{ scale: 1, opacity: 1, x: 0 }}
                    exit={{ scale: 1.05, opacity: 0, x: 20 }}
                    className="bg-white border-2 border-slate-200 rounded-3xl shadow-xl overflow-hidden aspect-[3/4] p-8 flex flex-col"
                  >
                    <div className="flex-1">
                      <div className="border-b-2 border-dashed border-slate-100 pb-6 mb-6">
                        <p className="text-center text-slate-400 font-mono text-xs mb-2">RECEIPT / 領収書</p>
                        <h3 className="text-3xl font-extrabold tracking-tight text-center mb-1">{currentReceipt.title}</h3>
                        <p className="text-center text-slate-500 text-sm">{currentReceipt.date}</p>
                      </div>

                      <div className="text-center my-8">
                        <p className="text-sm text-slate-400 uppercase tracking-widest mb-1">Total Amount</p>
                        <p className="text-5xl font-black text-slate-900 tracking-tighter">
                          ¥{currentReceipt.amount.toLocaleString()}
                        </p>
                      </div>

                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 italic text-slate-600 text-center">
                        "{currentReceipt.description}"
                      </div>
                    </div>

                    <div className="mt-8 flex gap-4">
                      <button 
                        onClick={() => handleAction(false)}
                        className="flex-1 py-4 px-6 rounded-2xl font-bold bg-slate-100 hover:bg-slate-200 transition-colors flex items-center justify-center gap-2 group"
                      >
                        <XCircle size={20} className="text-slate-400 group-hover:text-red-500 transition-colors" />
                        私用
                      </button>
                      <button 
                        onClick={() => handleAction(true)}
                        className="flex-1 py-4 px-6 rounded-2xl font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all active:scale-95 flex items-center justify-center gap-2"
                      >
                        <CheckCircle2 size={20} />
                        経費にする
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            )}

            {gameState.isGameOver && !showSummary && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center space-y-6"
              >
                <div className="p-8 bg-white rounded-3xl shadow-xl border border-slate-200">
                  <h2 className="text-2xl font-bold mb-2">シミュレーション終了</h2>
                  <p className="text-slate-500">あなたの最終純資産は以下の通りです。</p>
                  <div className="my-6">
                    <p className="text-5xl font-black text-blue-600 tracking-tighter">
                      ¥{gameState.cash.toLocaleString()}
                    </p>
                  </div>
                  <button 
                    onClick={restart}
                    className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                  >
                    もう一度挑戦する
                  </button>
                </div>
              </motion.div>
            )}
          </section>

          {/* Sidebar: Stats & History */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
              <h3 className="font-bold flex items-center gap-2 mb-4">
                <TrendingUp size={18} className="text-blue-500" />
                現在の収支レポート
              </h3>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">見込売上 (12ヶ月)</span>
                  <span className="font-semibold">¥{(gameState.revenue * 12).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">計上済み経費</span>
                  <span className="font-semibold text-blue-600">¥{gameState.expenses.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">現在の利益 (暫定)</span>
                  <span className="font-semibold">¥{(Math.max(0, (gameState.revenue * 12) - gameState.expenses)).toLocaleString()}</span>
                </div>
                <hr className="border-slate-100" />
                <div className="pt-2">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium">税務調査の危険度</span>
                    <span className={`font-bold ${gameState.auditRisk > 30 ? 'text-red-600' : 'text-amber-600'}`}>
                      {gameState.auditRisk > 80 ? '極めて高い' : 
                       gameState.auditRisk > 50 ? '危険' : 
                       gameState.auditRisk > 20 ? '注意' : '極めて安全'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-tight">
                    *私用領収書を無理やり経費にしたり、グレーゾーンを攻めすぎるとリスクが上昇します。
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 overflow-hidden">
              <h3 className="font-bold flex items-center gap-2 mb-4">
                <History size={18} className="text-slate-400" />
                仕分け履歴
              </h3>
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 scrollbar-hide">
                {gameState.history.length === 0 && (
                  <p className="text-xs text-slate-400 text-center py-4">履歴はありません</p>
                )}
                {[...gameState.history].reverse().map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <div>
                      <p className="text-xs font-bold truncate max-w-[120px]">{item.receipt.title}</p>
                      <p className="text-[10px] text-slate-400">¥{item.receipt.amount.toLocaleString()}</p>
                    </div>
                    <div>
                      {item.wasClaimed ? (
                        <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">経費計上</span>
                      ) : (
                        <span className="text-[10px] bg-slate-200 text-slate-500 px-2 py-0.5 rounded-full font-medium">除外</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </main>
      </div>

      {/* Year End Modal */}
      <AnimatePresence>
        {showSummary && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden"
            >
              <div className="bg-slate-900 p-8 text-white text-center">
                <div className="inline-flex p-3 bg-blue-500/20 rounded-full mb-4">
                  <Calendar size={32} className="text-blue-400" />
                </div>
                <h2 className="text-3xl font-black">12月終了！</h2>
                <p className="text-slate-400 mt-2">1年間の記録が揃いました。<br />いよいよ確定申告のお時間です。</p>
              </div>
              
              <div className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-2xl">
                    <p className="text-xs text-slate-400 font-bold uppercase mb-1">総売上</p>
                    <p className="text-xl font-bold">¥{(gameState.revenue * 12).toLocaleString()}</p>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-2xl">
                    <p className="text-xs text-blue-400 font-bold uppercase mb-1">総経費</p>
                    <p className="text-xl font-bold text-blue-700">¥{gameState.expenses.toLocaleString()}</p>
                  </div>
                </div>

                <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 flex items-center gap-4">
                  <AlertTriangle className="text-amber-500 shrink-0" size={24} />
                  <div>
                    <p className="text-xs text-amber-600 font-bold">現在の監査リスク</p>
                    <p className="text-lg font-black text-amber-700">{gameState.auditRisk.toFixed(1)}%</p>
                  </div>
                  <div className="ml-auto text-xs text-amber-600/70 text-right">
                    申告内容によっては<br />調査が入ります
                  </div>
                </div>

                <div className="space-y-3">
                  <button 
                    onClick={finalizeTax}
                    className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all flex items-center justify-center gap-2 group"
                  >
                    税務署へオンライン提出 (e-Tax)
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                  <p className="text-center text-[10px] text-slate-400">
                    提出ボタンを押すと、自動的に税務調査の判定が行われます。
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
