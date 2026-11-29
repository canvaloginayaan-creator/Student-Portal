import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wallet, ArrowDown, ArrowUp, RotateCcw } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { fetchFeeTransactions } from '../../lib/portalApi';
import type { FeeTransaction } from '../../types/portal';

export function StudentBalancePage() {
  const { student } = usePortal();
  const [transactions, setTransactions] = useState<FeeTransaction[]>([]);

  useEffect(() => {
    if (!student?.id) return;
    fetchFeeTransactions(student.id).then(setTransactions).catch(() => {});
  }, [student?.id]);

  const currentBalance = student?.balance_current ?? 3000;
  const totalPaid = student?.balance_paid ?? 3000;
  const totalRefunded = student?.balance_refunded ?? 0;
  const asOf = student?.balance_as_of || '6/1/2026';

  return (
    <div className="space-y-6">
      {/* Header (matches Screenshot 6) */}
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md">
          <Wallet className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-portal-text">Balance</h1>
          <p className="text-xs text-portal-muted">Transaction history</p>
        </div>
      </div>

      {/* Main Balance Hero Card */}
      <div className="rounded-2xl border border-portal-border bg-portal-card p-6 sm:p-7 shadow-portal space-y-5">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-portal-accentSoft text-indigo-400">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <span className="inline-block rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 ring-1 ring-emerald-500/30">
              Paid Up
            </span>
            <p className="mt-1.5 text-3xl font-extrabold tracking-tight text-portal-text">
              Rs {currentBalance.toLocaleString()}
            </p>
            <p className="text-xs text-portal-muted">Current balance</p>
          </div>
        </div>

        <p className="text-[11px] text-portal-faint">Balance as of {asOf}</p>
      </div>

      {/* Two Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-portal-border bg-portal-card p-6 space-y-4 shadow-portal">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
            <ArrowDown className="h-4 w-4" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-portal-text">
              Rs {totalPaid.toLocaleString()}
            </p>
            <p className="text-xs text-portal-muted">Total paid</p>
          </div>
        </div>

        <div className="rounded-2xl border border-portal-border bg-portal-card p-6 space-y-4 shadow-portal">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-portal-accentSoft text-indigo-400">
            <ArrowUp className="h-4 w-4" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-portal-text">
              Rs {totalRefunded.toLocaleString()}
            </p>
            <p className="text-xs text-portal-muted">Total refunded</p>
          </div>
        </div>
      </div>

      {/* Request Refund Button Bar */}
      <Link
        to="/refund"
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-portal-border bg-portal-card py-3.5 text-xs font-bold text-portal-text transition hover:border-portal-borderStrong hover:bg-portal-cardHover"
      >
        <RotateCcw className="h-4 w-4 text-indigo-400" />
        Request a Refund
      </Link>

      {/* Transaction History List */}
      <div className="space-y-3">
        {transactions.map((tx) => (
          <div
            key={tx.id}
            className="flex items-center justify-between rounded-2xl border border-portal-border bg-portal-card px-5 py-4"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                <ArrowDown className="h-4 w-4" />
              </div>
              <div>
                <p className="font-mono text-sm font-bold text-emerald-400">
                  +{tx.amount.toLocaleString()}
                </p>
                <p className="text-[11px] text-portal-faint">{tx.tx_date}</p>
              </div>
            </div>
            <span className="text-xs font-medium text-portal-muted">{tx.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
