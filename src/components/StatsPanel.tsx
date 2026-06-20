import React from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  DollarSign, 
  CheckCircle2, 
  XCircle, 
  PhoneCall, 
  Truck, 
  RefreshCw, 
  Package 
} from 'lucide-react';
import { CODMetrics } from '../types';

interface StatsPanelProps {
  metrics: CODMetrics;
}

export default function StatsPanel({ metrics }: StatsPanelProps) {
  // SVG circular path calculations
  const radius = 50;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;

  // Animation values for current stats
  const confirmationOffset = circumference - (metrics.confirmationRate / 100) * circumference;
  const deliveryOffset = circumference - (metrics.deliveryRate / 100) * circumference;

  return (
    <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl border border-slate-800 flex flex-col gap-6" id="stats-panel">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-white mb-1 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-400" />
          Tableau de Bord & Stats
        </h2>
        <p className="text-xs text-slate-400">Statistiques en temps réel calculées sur 100%</p>
      </div>

      {/* Circle Gauges Section */}
      <div className="grid grid-cols-2 gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
        {/* Confirmation Circle */}
        <div className="flex flex-col items-center text-center gap-2" id="gauge-confirmation">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Confirmation</span>
          <div className="relative w-32 h-32 flex items-center justify-center">
            {/* Background Circle */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r={radius}
                className="stroke-slate-800 fill-none"
                strokeWidth={strokeWidth}
              />
              {/* Foreground Circle */}
              <motion.circle
                cx="64"
                cy="64"
                r={radius}
                className="stroke-emerald-400 fill-none"
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: confirmationOffset }}
                transition={{ duration: 1, ease: 'easeOut' }}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold tracking-tight text-white">
                {Math.round(metrics.confirmationRate)}%
              </span>
              <span className="text-[10px] text-slate-400 uppercase font-medium">Validé</span>
            </div>
          </div>
          <p className="text-[10px] text-slate-400 mt-1">
            {metrics.confirmedCount} sur {metrics.totalOrders} Commandes
          </p>
        </div>

        {/* Delivery Circle */}
        <div className="flex flex-col items-center text-center gap-2" id="gauge-delivery">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Livraison</span>
          <div className="relative w-32 h-32 flex items-center justify-center">
            {/* Background Circle */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r={radius}
                className="stroke-slate-800 fill-none"
                strokeWidth={strokeWidth}
              />
              {/* Foreground Circle */}
              <motion.circle
                cx="64"
                cy="64"
                r={radius}
                className="stroke-sky-400 fill-none"
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: deliveryOffset }}
                transition={{ duration: 1, ease: 'easeOut' }}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold tracking-tight text-white">
                {Math.round(metrics.deliveryRate)}%
              </span>
              <span className="text-[10px] text-slate-400 uppercase font-medium">Livré</span>
            </div>
          </div>
          <p className="text-[10px] text-slate-400 mt-1">
            {metrics.deliveredCount} sur {metrics.confirmedCount} Confirmées
          </p>
        </div>
      </div>

      {/* Revenue Widget */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-emerald-950/40 border border-emerald-900/60 p-3 rounded-xl flex flex-col">
          <span className="text-[10px] text-emerald-400 uppercase font-bold tracking-wider mb-1 flex items-center gap-1">
            <DollarSign className="w-3.5 h-3.5" /> Chiﬀre Livré
          </span>
          <span className="text-lg font-bold text-emerald-300">
            {metrics.totalRevenue.toLocaleString()} DH
          </span>
          <span className="text-[9px] text-slate-400 mt-0.5">CA Réel encaissé</span>
        </div>
        <div className="bg-slate-800/50 border border-slate-700/60 p-3 rounded-xl flex flex-col">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1 flex items-center gap-1">
            <DollarSign className="w-3.5 h-3.5 text-slate-400" /> Potentiel CA
          </span>
          <span className="text-lg font-bold text-slate-300">
            {metrics.potentialRevenue.toLocaleString()} DH
          </span>
          <span className="text-[9px] text-slate-400 mt-0.5">CA des confirmés</span>
        </div>
      </div>

      {/* Summary Stats Table */}
      <div className="flex flex-col gap-2.5">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Détails des Commandes</h3>
        
        {/* Total Orders */}
        <div className="flex justify-between items-center text-sm border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2 text-slate-300">
            <Package className="w-4 h-4 text-slate-400" />
            <span>Total Commandes</span>
          </div>
          <span className="font-semibold bg-slate-800 px-2.5 py-0.5 rounded-full text-xs">
            {metrics.totalOrders}
          </span>
        </div>

        {/* Confirmed Count */}
        <div className="flex justify-between items-center text-sm border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2 text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Confirmées</span>
          </div>
          <span className="font-semibold text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded-full text-xs">
            {metrics.confirmedCount}
          </span>
        </div>

        {/* Call status breakdown */}
        <div className="pl-6 flex flex-col gap-1 text-slate-400 text-xs mt-0.5">
          <div className="flex justify-between">
            <span>Appel 1 (Premier appel)</span>
            <span>{metrics.appel1Count}</span>
          </div>
          <div className="flex justify-between">
            <span>Appel 2 (Suivi)</span>
            <span>{metrics.appel2Count}</span>
          </div>
          <div className="flex justify-between">
            <span>Appel 3 (A rappeler)</span>
            <span>{metrics.appel3Count}</span>
          </div>
        </div>

        {/* Canceled Count (Confirmation) */}
        <div className="flex justify-between items-center text-sm border-b border-slate-800 pb-2 mt-1">
          <div className="flex items-center gap-2 text-slate-300">
            <XCircle className="w-4 h-4 text-rose-500" />
            <span>Annulées (Confirmation)</span>
          </div>
          <span className="font-semibold text-rose-400 bg-rose-950/60 px-2.5 py-0.5 rounded-full text-xs">
            {metrics.canceledCount}
          </span>
        </div>

        {/* Livrées */}
        <div className="flex justify-between items-center text-sm border-b border-slate-800 pb-2 mt-1">
          <div className="flex items-center gap-2 text-slate-300">
            <Truck className="w-4 h-4 text-sky-400" />
            <span>Livrées</span>
          </div>
          <span className="font-semibold text-sky-400 bg-sky-950/60 px-2.5 py-0.5 rounded-full text-xs">
            {metrics.deliveredCount}
          </span>
        </div>

        {/* Retours */}
        <div className="flex justify-between items-center text-sm border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2 text-slate-300">
            <RefreshCw className="w-4 h-4 text-amber-500" />
            <span>Retours / Retournées</span>
          </div>
          <span className="font-semibold text-amber-500 bg-amber-950/60 px-2.5 py-0.5 rounded-full text-xs">
            {metrics.retourCount}
          </span>
        </div>

        {/* Canceled (Delivery) */}
        <div className="flex justify-between items-center text-sm border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2 text-slate-300">
            <XCircle className="w-4 h-4 text-red-500" />
            <span>Refusées à la livraison</span>
          </div>
          <span className="font-semibold text-red-400 bg-red-950/60 px-2.5 py-0.5 rounded-full text-xs">
            {metrics.deliveryCanceledCount}
          </span>
        </div>

        {/* En cours de livraison */}
        <div className="flex justify-between items-center text-sm border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2 text-slate-300">
            <PhoneCall className="w-4 h-4 text-purple-400" />
            <span>En attente / En cours</span>
          </div>
          <span className="font-semibold text-purple-400 bg-purple-950/60 px-2.5 py-0.5 rounded-full text-xs">
            {metrics.pendingCount}
          </span>
        </div>

      </div>
    </div>
  );
}
