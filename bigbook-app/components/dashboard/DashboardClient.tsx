"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Download,
  Bell,
  LogOut,
  LayoutDashboard,
  BookOpen,
  BarChart2,
  Settings,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Users,
  Wallet,
  PlusCircle,
  MoreHorizontal,
} from "lucide-react";
import { formatRupiah } from "@/lib/utils";

// ─── Mock Data ───────────────────────────────────────────────────────────────

const dailyRevenue = [
  { tgl: "1", omzet: 1850000, tamu: 42 },
  { tgl: "2", omzet: 2100000, tamu: 48 },
  { tgl: "3", omzet: 980000, tamu: 22 },
  { tgl: "4", omzet: 1650000, tamu: 37 },
  { tgl: "5", omzet: 3200000, tamu: 72 },
  { tgl: "6", omzet: 4100000, tamu: 89 },
  { tgl: "7", omzet: 3900000, tamu: 83 },
  { tgl: "8", omzet: 1420000, tamu: 31 },
  { tgl: "9", omzet: 1680000, tamu: 38 },
  { tgl: "10", omzet: 2350000, tamu: 53 },
  { tgl: "11", omzet: 2750000, tamu: 61 },
  { tgl: "12", omzet: 3100000, tamu: 70 },
  { tgl: "13", omzet: 4200000, tamu: 91 },
  { tgl: "14", omzet: 3850000, tamu: 85 },
  { tgl: "15", omzet: 1200000, tamu: 27 },
  { tgl: "16", omzet: 1900000, tamu: 43 },
  { tgl: "17", omzet: 2600000, tamu: 58 },
  { tgl: "18", omzet: 2950000, tamu: 64 },
];

const paymentMethods = [
  { name: "Tunai", value: 18500000, color: "#b42101" },
  { name: "Mandiri QRIS", value: 12200000, color: "#22c55e" },
  { name: "BRI Debit", value: 8100000, color: "#d97706" },
  { name: "BRI Transfer", value: 5800000, color: "#3b82f6" },
  { name: "Mandiri Transfer", value: 4185000, color: "#a855f7" },
];

const totalPayment = paymentMethods.reduce((s, p) => s + p.value, 0);

const accountBalances = [
  { name: "BRI", balance: 45234500, change: 12.4, type: "bank", sparkline: [38, 40, 37, 42, 45, 43, 45] },
  { name: "Mandiri", balance: 12876000, change: 8.2, type: "bank", sparkline: [10, 11, 10, 12, 11, 12, 13] },
  { name: "Kas Kecil", balance: 3450000, change: -5.1, type: "cash", sparkline: [4.2, 3.8, 4.0, 3.6, 3.5, 3.6, 3.45] },
  { name: "Gopay Agni", balance: 890000, change: -12.3, type: "ewallet", sparkline: [1.2, 1.0, 0.9, 1.1, 0.95, 0.85, 0.89] },
];

const recentTransactions = [
  { id: 1, tgl: "18 Jun", dari: "Bagas", kpd: "Pelanggan", uraian: "Omzet Harian", jumlah: 2950000, masuk: "BRI", keluar: "Kas Outlet", type: "omzet" },
  { id: 2, tgl: "18 Jun", dari: "Novia", kpd: "Toko Bahan", uraian: "Pembelian bahan baku", jumlah: 450000, masuk: "BCA", keluar: "Kas Kecil", type: "expense" },
  { id: 3, tgl: "17 Jun", dari: "Bagas", kpd: "Pelanggan", uraian: "Omzet Harian", jumlah: 2600000, masuk: "Mandiri", keluar: "Kas Outlet", type: "omzet" },
  { id: 4, tgl: "17 Jun", dari: "Agni", kpd: "Supplier Kopi", uraian: "Restock kopi Ethiopia 1kg", jumlah: 1200000, masuk: "BCA", keluar: "Gopay Agni", type: "expense" },
  { id: 5, tgl: "16 Jun", dari: "Admin", kpd: "Vivin", uraian: "Gaji mingguan", jumlah: 800000, masuk: "Gaji", keluar: "BRI", type: "gaji" },
  { id: 6, tgl: "15 Jun", dari: "Bagas", kpd: "Pelanggan", uraian: "Omzet Harian", jumlah: 1200000, masuk: "Mandiri", keluar: "Kas Outlet", type: "omzet" },
  { id: 7, tgl: "14 Jun", dari: "Bagas", kpd: "Pelanggan", uraian: "Omzet Harian", jumlah: 3850000, masuk: "BRI", keluar: "Kas Outlet", type: "omzet" },
  { id: 8, tgl: "14 Jun", dari: "Sistem", kpd: "Mandiri Tampungan Pajak", uraian: "Auto: Pre Pajak 10% dari omzet 14 Jun", jumlah: 385000, masuk: "Mand. Pajak", keluar: "Kas Outlet", type: "pajak" },
];

const navItems = [
  { label: "Ringkasan", icon: LayoutDashboard },
  { label: "Buku Besar", icon: BookOpen },
  { label: "Laporan", icon: BarChart2 },
  { label: "Pengaturan", icon: Settings },
];

// ─── Custom Tooltip ──────────────────────────────────────────────────────────

function OmzetTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#1e0c08", border: "1px solid #3a1a14", borderRadius: 12 }} className="px-4 py-3 shadow-2xl">
      <p className="mb-1 text-xs" style={{ color: "#c9b99a" }}>Tgl {label} Juni 2026</p>
      <p className="text-sm font-semibold" style={{ color: "#f0e8c8" }}>{formatRupiah(payload[0].value)}</p>
      {payload[1] && (
        <p className="mt-0.5 text-xs" style={{ color: "#c9b99a" }}>{payload[1].value} tamu</p>
      )}
    </div>
  );
}

// ─── Sparkline SVG ───────────────────────────────────────────────────────────

function Sparkline({ data, positive }: { data: number[]; positive: boolean }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * 76;
      const y = 22 - ((v - min) / (max - min || 1)) * 18;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg width="76" height="26" viewBox="0 0 76 26" fill="none">
      <polyline
        points={points}
        fill="none"
        stroke={positive ? "#22c55e" : "#ef4444"}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ─── Main Dashboard Component ─────────────────────────────────────────────────

export default function DashboardClient() {
  const [bulan, setBulan] = useState("Juni 2026");
  const [activeNav, setActiveNav] = useState("Ringkasan");

  const totalOmzetBulan = dailyRevenue.reduce((s, d) => s + d.omzet, 0);
  const totalOmzetTahun = 312450000;
  const maxHarian = Math.max(...dailyRevenue.map((d) => d.omzet));
  const minHarian = Math.min(...dailyRevenue.map((d) => d.omzet));
  const avgHarian = Math.round(totalOmzetBulan / dailyRevenue.length);
  const totalTamu = dailyRevenue.reduce((s, d) => s + d.tamu, 0);

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#090303", color: "#f0e8c8" }}>

      {/* ── Header ────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-50"
        style={{ background: "rgba(9,3,3,0.95)", borderBottom: "1px solid rgba(42,18,16,0.7)", backdropFilter: "blur(12px)" }}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-3">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl">
              <Image
                src="/brand-assets/build-white.png"
                alt="Moja Majka"
                width={200}
                height={200}
                className="h-12 w-12 object-contain"
                priority
              />
            </div>
            <div>
              <p className="text-[10px] font-medium uppercase tracking-widest" style={{ color: "#c9b99a", lineHeight: 1 }}>
                Buku Harian Keuangan
              </p>
            </div>
          </div>

          {/* Nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => setActiveNav(item.label)}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 focus-visible:outline-none"
                style={{
                  background: activeNav === item.label ? "#b42101" : "transparent",
                  color: activeNav === item.label ? "#f0e8c8" : "#c9b99a",
                }}
                onMouseEnter={(e) => {
                  if (activeNav !== item.label) {
                    (e.currentTarget as HTMLElement).style.background = "#1e0c08";
                    (e.currentTarget as HTMLElement).style.color = "#f0e8c8";
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeNav !== item.label) {
                    (e.currentTarget as HTMLElement).style.background = "transparent";
                    (e.currentTarget as HTMLElement).style.color = "#c9b99a";
                  }
                }}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right */}
          <div className="flex items-center gap-3">
            <button
              className="cursor-pointer rounded-lg p-2 transition-colors duration-200 focus-visible:outline-none"
              style={{ color: "#c9b99a" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "#1e0c08"; (e.currentTarget as HTMLElement).style.color = "#f0e8c8"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "#c9b99a"; }}
            >
              <Bell className="h-5 w-5" />
            </button>
            <div className="h-8 w-px" style={{ background: "#2a1210" }} />
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full" style={{ background: "#611201", color: "#f0e8c8" }}>
                <span className="text-xs font-semibold">A</span>
              </div>
              <span className="hidden text-sm font-medium md:block" style={{ color: "#f0e8c8" }}>Admin</span>
            </div>
            <button
              className="cursor-pointer rounded-lg p-2 transition-colors duration-200 focus-visible:outline-none"
              style={{ color: "#c9b99a" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "#1e0c08"; (e.currentTarget as HTMLElement).style.color = "#ef4444"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "#c9b99a"; }}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-6 pb-12 pt-6">

        {/* ── Hero Banner ────────────────────────────────────────── */}
        <div
          className="relative mb-6 overflow-hidden rounded-2xl"
          style={{ background: "linear-gradient(135deg, #b42101 0%, #7a1501 45%, #3d0a01 75%, #180404 100%)" }}
        >
          {/* Noise grain */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
            <filter id="noise-hero">
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="4" stitchTiles="stitch" />
            </filter>
            <rect width="100%" height="100%" filter="url(#noise-hero)" />
          </svg>
          {/* Glow orb */}
          <div className="pointer-events-none absolute right-12 top-0 h-72 w-72 rounded-full opacity-20 blur-3xl" style={{ background: "#b42101" }} />
          <div className="pointer-events-none absolute -bottom-8 left-1/3 h-48 w-48 rounded-full opacity-10 blur-2xl" style={{ background: "#d97706" }} />

          <div className="relative flex flex-col gap-6 p-8 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em]" style={{ color: "rgba(240,232,200,0.65)" }}>
                Total Omzet — {bulan}
              </p>
              <p
                className="font-display text-5xl font-bold leading-none"
                style={{ color: "#f0e8c8", letterSpacing: "-0.025em" }}
              >
                {formatRupiah(totalOmzetBulan)}
              </p>
              <div className="mt-4 flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: "#22c55e" }}>
                  <TrendingUp className="h-4 w-4" />
                  +8.4% dari bulan lalu
                </span>
                <span style={{ color: "rgba(240,232,200,0.3)" }}>·</span>
                <span className="text-sm" style={{ color: "rgba(240,232,200,0.6)" }}>{totalTamu} tamu bulan ini</span>
              </div>

              {/* Action buttons */}
              <div className="mt-6 flex gap-3">
                <button
                  className="flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-all duration-200 focus-visible:outline-none"
                  style={{ background: "rgba(240,232,200,0.12)", color: "#f0e8c8", border: "1px solid rgba(240,232,200,0.2)" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(240,232,200,0.20)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(240,232,200,0.12)"; }}
                >
                  <PlusCircle className="h-4 w-4" />
                  Tambah Input
                </button>
                <button
                  className="flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-all duration-200 focus-visible:outline-none"
                  style={{ background: "transparent", color: "rgba(240,232,200,0.75)", border: "1px solid rgba(240,232,200,0.18)" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(240,232,200,0.36)"; (e.currentTarget as HTMLElement).style.color = "#f0e8c8"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(240,232,200,0.18)"; (e.currentTarget as HTMLElement).style.color = "rgba(240,232,200,0.75)"; }}
                >
                  <Download className="h-4 w-4" />
                  Export Excel
                </button>
              </div>
            </div>

            {/* Month selector + year total */}
            <div className="flex flex-col items-start gap-4 md:items-end">
              <div
                className="flex items-center gap-2 rounded-xl px-3 py-2"
                style={{ background: "rgba(240,232,200,0.1)", border: "1px solid rgba(240,232,200,0.18)" }}
              >
                <Calendar className="h-4 w-4" style={{ color: "rgba(240,232,200,0.55)" }} />
                <select
                  value={bulan}
                  onChange={(e) => setBulan(e.target.value)}
                  className="cursor-pointer bg-transparent py-0.5 pr-1 text-sm font-medium focus:outline-none"
                  style={{ color: "#f0e8c8" }}
                >
                  {["Jan 2026","Feb 2026","Mar 2026","Apr 2026","Mei 2026","Juni 2026"].map((m) => (
                    <option key={m} value={m} style={{ background: "#1e0c08", color: "#f0e8c8" }}>{m}</option>
                  ))}
                </select>
              </div>

              <div
                className="rounded-xl p-4"
                style={{ background: "rgba(0,0,0,0.22)", border: "1px solid rgba(240,232,200,0.1)" }}
              >
                <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "rgba(240,232,200,0.55)" }}>
                  Total Omzet Tahun 2026
                </p>
                <p className="mt-1.5 font-display text-2xl font-semibold" style={{ color: "#f0e8c8" }}>
                  {formatRupiah(totalOmzetTahun)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Summary Stat Cards ─────────────────────────────────── */}
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: "Omzet Hari Ini", value: formatRupiah(dailyRevenue[dailyRevenue.length - 1].omzet), sub: `${dailyRevenue[dailyRevenue.length - 1].tamu} tamu`, positive: true, Icon: TrendingUp },
            { label: "Omzet Tertinggi", value: formatRupiah(maxHarian), sub: "Tgl 13 Juni", positive: true, Icon: ArrowUpRight },
            { label: "Omzet Terendah", value: formatRupiah(minHarian), sub: "Tgl 3 Juni", positive: false, Icon: ArrowDownRight },
            { label: "Rata-rata Harian", value: formatRupiah(avgHarian), sub: `${Math.round(totalTamu / dailyRevenue.length)} tamu/hari`, positive: true, Icon: BarChart2 },
          ].map((stat) => (
            <div
              key={stat.label}
              className="group cursor-default rounded-xl p-4 transition-all duration-200"
              style={{ background: "#140605", border: "1px solid rgba(42,18,16,0.7)" }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = "#1e0c08";
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(180,33,1,0.35)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = "#140605";
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(42,18,16,0.7)";
              }}
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "#c9b99a" }}>{stat.label}</p>
                <div className="rounded-lg p-1.5" style={{ background: stat.positive ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)" }}>
                  <stat.Icon className="h-3.5 w-3.5" style={{ color: stat.positive ? "#22c55e" : "#ef4444" }} />
                </div>
              </div>
              <p className="text-xl font-semibold" style={{ color: "#f0e8c8" }}>{stat.value}</p>
              <p className="mt-1 text-xs" style={{ color: "rgba(201,185,154,0.65)" }}>{stat.sub}</p>
            </div>
          ))}
        </div>

        {/* ── Account Balance Cards ──────────────────────────────── */}
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {accountBalances.map((acc) => (
            <div
              key={acc.name}
              className="cursor-default rounded-xl p-5 transition-all duration-200"
              style={{ background: "#140605", border: "1px solid rgba(42,18,16,0.7)" }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = "#1e0c08";
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(180,33,1,0.35)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = "#140605";
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(42,18,16,0.7)";
              }}
            >
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "#c9b99a" }}>
                    Saldo {acc.name}
                  </p>
                  <p className="mt-0.5 text-[10px] capitalize" style={{ color: "rgba(201,185,154,0.5)" }}>
                    {acc.type === "bank" ? "Rekening Bank" : acc.type === "cash" ? "Kas" : "E-Wallet"}
                  </p>
                </div>
                <button
                  className="cursor-pointer rounded-lg p-1 transition-colors duration-200"
                  style={{ color: "rgba(201,185,154,0.4)" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "#c9b99a"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "rgba(201,185,154,0.4)"; }}
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xl font-semibold" style={{ color: "#f0e8c8" }}>{formatRupiah(acc.balance)}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="flex items-center gap-1 text-xs font-medium" style={{ color: acc.change >= 0 ? "#22c55e" : "#ef4444" }}>
                  {acc.change >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                  {acc.change >= 0 ? "+" : ""}{acc.change}%
                </span>
                <Sparkline data={acc.sparkline} positive={acc.change >= 0} />
              </div>
            </div>
          ))}
        </div>

        {/* ── Main Grid: Chart + Table | Donut + Stats ──────────── */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* Left: 2/3 column */}
          <div className="space-y-6 lg:col-span-2">

            {/* Daily Revenue Bar Chart */}
            <div className="rounded-xl p-6" style={{ background: "#140605", border: "1px solid rgba(42,18,16,0.7)" }}>
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold" style={{ color: "#f0e8c8" }}>Omzet Harian</h3>
                  <p className="text-xs" style={{ color: "rgba(201,185,154,0.65)" }}>{bulan} · {dailyRevenue.length} hari tercatat</p>
                </div>
                <span
                  className="rounded-full px-3 py-1 text-xs font-medium"
                  style={{ background: "rgba(180,33,1,0.15)", color: "#f0e8c8", border: "1px solid rgba(180,33,1,0.3)" }}
                >
                  Bar Chart
                </span>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={dailyRevenue} margin={{ top: 4, right: 4, left: -16, bottom: 0 }} barSize={14}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(42,18,16,0.9)" vertical={false} />
                  <XAxis dataKey="tgl" tick={{ fill: "#c9b99a", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#c9b99a", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}jt`} />
                  <Tooltip content={<OmzetTooltip />} cursor={{ fill: "rgba(180,33,1,0.07)" }} />
                  <Bar dataKey="omzet" fill="#b42101" radius={[4, 4, 0, 0]} opacity={0.88} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Recent Transactions Table */}
            <div className="rounded-xl p-6" style={{ background: "#140605", border: "1px solid rgba(42,18,16,0.7)" }}>
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold" style={{ color: "#f0e8c8" }}>Transaksi Terbaru</h3>
                  <p className="text-xs" style={{ color: "rgba(201,185,154,0.65)" }}>Aktivitas terakhir</p>
                </div>
                <button
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200 focus-visible:outline-none"
                  style={{ background: "#1e0c08", color: "#c9b99a", border: "1px solid rgba(42,18,16,0.9)" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(180,33,1,0.4)"; (e.currentTarget as HTMLElement).style.color = "#f0e8c8"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(42,18,16,0.9)"; (e.currentTarget as HTMLElement).style.color = "#c9b99a"; }}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Buku Besar
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ borderBottom: "1px solid rgba(42,18,16,0.9)" }}>
                      {["Tgl", "Dari", "Uraian", "Jumlah", "Masuk", "Keluar"].map((h) => (
                        <th key={h} className="pb-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: "rgba(201,185,154,0.6)" }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {recentTransactions.map((tx, i) => (
                      <tr
                        key={tx.id}
                        className="cursor-default transition-colors duration-150"
                        style={{ borderBottom: i < recentTransactions.length - 1 ? "1px solid rgba(42,18,16,0.5)" : "none" }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "#1e0c08"; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                      >
                        <td className="py-3 pr-4 text-xs" style={{ color: "rgba(201,185,154,0.65)", whiteSpace: "nowrap" }}>{tx.tgl}</td>
                        <td className="py-3 pr-4 text-sm font-medium" style={{ color: "#f0e8c8" }}>{tx.dari}</td>
                        <td className="py-3 pr-4 max-w-[180px]">
                          <span className="block truncate text-xs" style={{ color: "#c9b99a" }}>{tx.uraian}</span>
                        </td>
                        <td className="py-3 pr-4 text-sm font-semibold" style={{ color: "#f0e8c8", whiteSpace: "nowrap" }}>
                          {formatRupiah(tx.jumlah)}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="rounded-full px-2.5 py-0.5 text-xs font-medium" style={{ background: "rgba(34,197,94,0.12)", color: "#22c55e", border: "1px solid rgba(34,197,94,0.25)" }}>
                            {tx.masuk}
                          </span>
                        </td>
                        <td className="py-3">
                          <span className="rounded-full px-2.5 py-0.5 text-xs font-medium" style={{ background: "rgba(239,68,68,0.12)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.25)" }}>
                            {tx.keluar}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right: 1/3 column */}
          <div className="space-y-6">

            {/* Payment Method Donut */}
            <div className="rounded-xl p-6" style={{ background: "#140605", border: "1px solid rgba(42,18,16,0.7)" }}>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold" style={{ color: "#f0e8c8" }}>Omzet per Metode</h3>
                  <p className="text-xs" style={{ color: "rgba(201,185,154,0.65)" }}>{bulan}</p>
                </div>
              </div>

              <div style={{ height: 200 }} className="flex items-center justify-center">
                <PieChart width={200} height={200}>
                  <Pie
                    data={paymentMethods}
                    cx={100}
                    cy={100}
                    innerRadius={56}
                    outerRadius={84}
                    paddingAngle={2}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {paymentMethods.map((entry, index) => (
                      <Cell key={index} fill={entry.color} opacity={0.88} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [formatRupiah(typeof value === "number" ? value : Number(value) || 0), ""]}
                    contentStyle={{ background: "#1e0c08", border: "1px solid #3a1a14", borderRadius: 12, color: "#f0e8c8", fontSize: 12 }}
                  />
                </PieChart>
              </div>

              <div className="mt-2 space-y-2.5">
                {paymentMethods.map((method) => (
                  <div key={method.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: method.color }} />
                      <span className="text-xs" style={{ color: "#c9b99a" }}>{method.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold" style={{ color: "#f0e8c8" }}>
                        {Math.round((method.value / totalPayment) * 100)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="rounded-xl p-6" style={{ background: "#140605", border: "1px solid rgba(42,18,16,0.7)" }}>
              <h3 className="mb-4 text-base font-semibold" style={{ color: "#f0e8c8" }}>Ringkasan Akun</h3>
              <div className="space-y-3">
                {[
                  { label: "Total Saldo Semua Akun", value: formatRupiah(accountBalances.reduce((s, a) => s + a.balance, 0)), color: "#22c55e", Icon: ArrowUpRight },
                  { label: "Pre Pajak Bulan Ini", value: formatRupiah(Math.round(totalOmzetBulan * 0.1)), color: "#d97706", Icon: Wallet },
                  { label: "Total Pengeluaran", value: formatRupiah(12450000), color: "#ef4444", Icon: ArrowDownRight },
                  { label: "Total Tamu Bulan Ini", value: `${totalTamu} orang`, color: "#3b82f6", Icon: Users },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between rounded-lg px-3 py-2.5"
                    style={{ background: "#1e0c08" }}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="rounded-md p-1.5" style={{ background: `${item.color}18` }}>
                        <item.Icon className="h-3.5 w-3.5" style={{ color: item.color }} />
                      </div>
                      <span className="text-xs" style={{ color: "#c9b99a" }}>{item.label}</span>
                    </div>
                    <span className="text-xs font-semibold" style={{ color: "#f0e8c8" }}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pre Pajak note */}
            <div
              className="rounded-xl p-4"
              style={{ background: "rgba(180,33,1,0.08)", border: "1px solid rgba(180,33,1,0.25)" }}
            >
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#b42101" }}>Pre Pajak 10%</p>
              <p className="mt-1 font-display text-2xl font-semibold" style={{ color: "#f0e8c8" }}>
                {formatRupiah(Math.round(totalOmzetBulan * 0.1))}
              </p>
              <p className="mt-1 text-xs" style={{ color: "rgba(201,185,154,0.7)" }}>
                Auto-dihitung dari total omzet. Ditransfer ke Mandiri Tampungan Pajak.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
