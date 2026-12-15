import React, { useMemo, useState } from "react";
import {
  TrendingUp,
  Wallet,
  CalendarCheck,
  MapPin,
  Layers,
  CheckSquare,
  Square,
  RotateCcw,
  Users,
  Building2,
  ShieldCheck,
} from "lucide-react";

const PRESETS = {
  lean: {
    label: "Lean Year 1",
    dailyBookings: 33,
    aov: 750,
    commissionRate: 15,
    monthlyAds: 20000,
    monthlyOffice: 15000,
    monthlyEmployee: 15000,
    monthlyFounderSalaryEach: 20000,
    monthlyGatewayAndOps: 4500,
  },
  base: {
    label: "Base Year 1",
    dailyBookings: 49,
    aov: 750,
    commissionRate: 15,
    monthlyAds: 30000,
    monthlyOffice: 15000,
    monthlyEmployee: 15000,
    monthlyFounderSalaryEach: 25000,
    monthlyGatewayAndOps: 6500,
  },
  scale: {
    label: "Scale Run-Rate",
    dailyBookings: 197,
    aov: 750,
    commissionRate: 15,
    monthlyAds: 80000,
    monthlyOffice: 20000,
    monthlyEmployee: 22500,
    monthlyFounderSalaryEach: 60000,
    monthlyGatewayAndOps: 18000,
  },
};

const INITIAL_ROADMAP = [
  {
    phase: "Month 1: Foundation, Supply Seeding & PIN Setup",
    focus: "Developer + Marketer",
    items: [
      {
        id: "m1-1",
        text: "Finalize Supabase schema/RPCs (PIN/radius matching, Start/End & daily attendance OTPs, 15% commission & 2nd/16th payout ledger, 1% Sec 194-O TDS & SAC 9987/9985 invoices)",
      },
      {
        id: "m1-2",
        text: "Seed verified partner supply in Salt Lake (700091, 700064) & New Town (700156) across Just Help, Daily Help & General Helper",
      },
      {
        id: "m1-3",
        text: "Configure 100% Prepaid Digital checkout, 100% Payment Protection & PIN Waitlist for unlaunched PINs",
      },
      {
        id: "m1-4",
        text: "Complete Private Limited / GST / TDS setup, Razorpay, MSG91 & NSDL PAN verification wiring",
      },
    ],
  },
  {
    phase: "Months 2–3: Local Density & First Bookings",
    focus: "New Town & Salt Lake",
    items: [
      {
        id: "m2-1",
        text: "Run focused paid ads (creatives made in-house) targeting apartments, societies & offices in Salt Lake, Sector V & New Town",
      },
      {
        id: "m2-2",
        text: "Monitor booking-to-OTP completion, acceptance speed, radius matching & 2nd / 16th bank payout accuracy",
      },
      {
        id: "m2-3",
        text: "Convert initial Daily Help 3-day trials into recurring monthly plans and repeat General Helper shifts",
      },
    ],
  },
  {
    phase: "Months 4–6: Retention, Repeat Shifts & Cost Discipline",
    focus: "Unit Economics & SLA",
    items: [
      {
        id: "m3-1",
        text: "Scale spend on highest-converting PINs/pockets across New Town & Salt Lake; keep unready PINs on waitlist",
      },
      {
        id: "m3-2",
        text: "Track monthly net profit after ₹15k office, ₹15k employee, gateway/API/compliance costs & founder survival salaries",
      },
      {
        id: "m3-3",
        text: "Keep Year-1 partner membership fee at ₹0 while logging eligibility signals for Year-2+ automated renewal",
      },
    ],
  },
  {
    phase: "Months 7–12: Compounding Density & Year-2 Readiness",
    focus: "Scale & Renewal Prep",
    items: [
      {
        id: "m4-1",
        text: "Expand density across high-performing pockets in Kolkata, North 24 Parganas & South 24 Parganas",
      },
      {
        id: "m4-2",
        text: "Review 50/50 profit split after founder survival salaries and prepare Year-2 automated annual renewal rules for qualifying partners",
      },
    ],
  },
];

const ZONES = [
  {
    name: "Salt Lake & Sector V (700091 / 700064)",
    role: "Core Launch Hub",
    share: "45%",
    notes: "High residential & commercial density; strong Just Help, Daily Help & General Helper demand.",
  },
  {
    name: "New Town Action Area I & II (700156)",
    role: "Core Launch Hub",
    share: "35%",
    notes: "Apartment complexes & tech/office pockets suited for recurring Daily Help & shift bookings.",
  },
  {
    name: "Kolkata & North / South 24 Parganas",
    role: "Phased Expansion",
    share: "20%",
    notes: "Roll out PIN-by-PIN as verified partner supply and repeat demand build; use PIN Waitlist elsewhere.",
  },
];

function formatINR(amount) {
  const num = Number.isFinite(amount) ? amount : 0;
  const sign = num < 0 ? "-" : "";
  return (
    sign +
    "₹" +
    Math.abs(Math.round(num)).toLocaleString("en-IN")
  );
}

function formatLakhs(amount) {
  const lakhs = (Number.isFinite(amount) ? amount : 0) / 100000;
  const sign = lakhs < 0 ? "-" : "";
  return `${sign}₹${Math.abs(lakhs).toFixed(2)} L`;
}

export default function BooqedPartnerPlanner() {
  const [activePreset, setActivePreset] = useState("base");
  const [dailyBookings, setDailyBookings] = useState(PRESETS.base.dailyBookings);
  const [aov, setAov] = useState(PRESETS.base.aov);
  const [commissionRate, setCommissionRate] = useState(PRESETS.base.commissionRate);
  const [monthlyAds, setMonthlyAds] = useState(PRESETS.base.monthlyAds);
  const [monthlyOffice, setMonthlyOffice] = useState(PRESETS.base.monthlyOffice);
  const [monthlyEmployee, setMonthlyEmployee] = useState(PRESETS.base.monthlyEmployee);
  const [monthlyFounderSalaryEach, setMonthlyFounderSalaryEach] = useState(
    PRESETS.base.monthlyFounderSalaryEach
  );
  const [monthlyGatewayAndOps, setMonthlyGatewayAndOps] = useState(
    PRESETS.base.monthlyGatewayAndOps
  );
  const [checkedIds, setCheckedIds] = useState(() => new Set());

  const applyPreset = (key) => {
    const p = PRESETS[key];
    if (!p) return;
    setActivePreset(key);
    setDailyBookings(p.dailyBookings);
    setAov(p.aov);
    setCommissionRate(p.commissionRate);
    setMonthlyAds(p.monthlyAds);
    setMonthlyOffice(p.monthlyOffice);
    setMonthlyEmployee(p.monthlyEmployee);
    setMonthlyFounderSalaryEach(p.monthlyFounderSalaryEach);
    setMonthlyGatewayAndOps(p.monthlyGatewayAndOps);
  };

  const toggleTask = (id) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const totalTasks = useMemo(
    () => INITIAL_ROADMAP.reduce((sum, grp) => sum + grp.items.length, 0),
    []
  );

  const metrics = useMemo(() => {
    const monthlyBookings = dailyBookings * 30;
    const annualBookings = dailyBookings * 365;
    const monthlyGmv = monthlyBookings * aov;
    const annualGmv = annualBookings * aov;

    const monthlyCommission = monthlyGmv * (commissionRate / 100);
    const annualCommission = annualGmv * (commissionRate / 100);

    const monthlyFounderSalaries = monthlyFounderSalaryEach * 2;
    const annualFounderSalaries = monthlyFounderSalaries * 12;

    const monthlyFixedAndOps =
      monthlyAds + monthlyOffice + monthlyEmployee + monthlyGatewayAndOps;
    const annualFixedAndOps = monthlyFixedAndOps * 12;

    const monthlyTotalCost = monthlyFixedAndOps + monthlyFounderSalaries;
    const annualTotalCost = annualFixedAndOps + annualFounderSalaries;

    const monthlyNetProfit = monthlyCommission - monthlyTotalCost;
    const annualNetProfit = annualCommission - annualTotalCost;

    const perFounderMonthlyShare = monthlyNetProfit / 2;
    const perFounderAnnualShare = annualNetProfit / 2;

    const monthlyCommissionPerBooking = monthlyBookings
      ? monthlyCommission / monthlyBookings
      : 0;
    const monthlyCostPerBooking = monthlyBookings
      ? monthlyTotalCost / monthlyBookings
      : 0;
    const breakEvenDailyBookings =
      monthlyCommissionPerBooking > monthlyCostPerBooking / Math.max(monthlyBookings, 1)
        ? Math.ceil(annualTotalCost / Math.max(aov * (commissionRate / 100) * 365, 1))
        : 0;

    return {
      monthlyBookings,
      annualBookings,
      monthlyGmv,
      annualGmv,
      monthlyCommission,
      annualCommission,
      monthlyFounderSalaries,
      annualFounderSalaries,
      monthlyFixedAndOps,
      annualFixedAndOps,
      monthlyTotalCost,
      annualTotalCost,
      monthlyNetProfit,
      annualNetProfit,
      perFounderMonthlyShare,
      perFounderAnnualShare,
      breakEvenDailyBookings,
    };
  }, [
    dailyBookings,
    aov,
    commissionRate,
    monthlyAds,
    monthlyOffice,
    monthlyEmployee,
    monthlyFounderSalaryEach,
    monthlyGatewayAndOps,
  ]);

  const yearRows = useMemo(() => {
    const y1Bookings = dailyBookings * 365;
    const y2Bookings = y1Bookings * 4;
    const y3Bookings = y1Bookings * 12;

    return [
      {
        label: "Year 1 (Launch & Density)",
        bookings: y1Bookings,
        gmv: y1Bookings * aov,
        commission: y1Bookings * aov * (commissionRate / 100),
        costs: metrics.annualTotalCost,
        net: y1Bookings * aov * (commissionRate / 100) - metrics.annualTotalCost,
      },
      {
        label: "Year 2 (4x Scale + Renewals)",
        bookings: y2Bookings,
        gmv: y2Bookings * aov,
        commission: y2Bookings * aov * (commissionRate / 100),
        costs: metrics.annualTotalCost * 2.1,
        net:
          y2Bookings * aov * (commissionRate / 100) -
          metrics.annualTotalCost * 2.1,
      },
      {
        label: "Year 3 (12x Scale + Renewals)",
        bookings: y3Bookings,
        gmv: y3Bookings * aov,
        commission: y3Bookings * aov * (commissionRate / 100),
        costs: metrics.annualTotalCost * 4.4,
        net:
          y3Bookings * aov * (commissionRate / 100) -
          metrics.annualTotalCost * 4.4,
      },
    ];
  }, [dailyBookings, aov, commissionRate, metrics.annualTotalCost]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-20 border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#2563EB]" />
                Booqed • Partner Planner
              </span>
              <span className="rounded-full bg-[#ECFDF5] px-2.5 py-1 text-xs font-semibold text-[#059669] tabular-nums">
                {commissionRate}% Commission • ₹0 Yr-1 Membership
              </span>
            </div>
            <h1 className="mt-1.5 text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
              Partner Profit, Volume & Launch Planner
            </h1>
          </div>

          {/* Scenario Presets */}
          <div className="flex flex-wrap items-center gap-2">
            {Object.entries(PRESETS).map(([key, item]) => {
              const active = activePreset === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => applyPreset(key)}
                  className={`rounded-full px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? "bg-[#2563EB] text-white"
                      : "border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#BFDBFE] hover:text-[#0F172A]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Jump Links */}
        <nav className="mx-auto flex max-w-7xl gap-2 overflow-x-auto border-t border-[#F1F5F9] px-4 py-2.5 sm:px-6">
          <a
            href="#simulator"
            className="rounded-lg bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
          >
            1. Profit Simulator
          </a>
          <a
            href="#projections"
            className="rounded-lg bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
          >
            2. 3-Year Projections
          </a>
          <a
            href="#zones"
            className="rounded-lg bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
          >
            3. Kolkata & 24 Parganas Zones
          </a>
          <a
            href="#roadmap"
            className="rounded-lg bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
          >
            4. 12-Month Checklist ({checkedIds.size}/{totalTasks})
          </a>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* Top KPI Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                Est. Annual GMV
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB]">
                <TrendingUp className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold text-[#0F172A] tabular-nums">
              {formatLakhs(metrics.annualGmv)}
            </p>
            <p className="mt-1 text-xs text-[#64748B] tabular-nums">
              {metrics.annualBookings.toLocaleString("en-IN")} bookings/yr ({dailyBookings}/day)
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                Commission Revenue
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ECFDF5] text-[#059669]">
                <Wallet className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold text-[#059669] tabular-nums">
              {formatLakhs(metrics.annualCommission)}
            </p>
            <p className="mt-1 text-xs text-[#64748B] tabular-nums">
              {formatINR(metrics.monthlyCommission)}/mo at {commissionRate}% commission
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                Annual Net Profit
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB]">
                <Building2 className="h-4 w-4" />
              </span>
            </div>
            <p
              className={`mt-2 text-2xl font-bold tabular-nums ${
                metrics.annualNetProfit >= 0 ? "text-[#0F172A]" : "text-[#DC2626]"
              }`}
            >
              {formatLakhs(metrics.annualNetProfit)}
            </p>
            <p className="mt-1 text-xs text-[#64748B] tabular-nums">
              After salaries, office, hire, ads & gateways
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                50/50 Partner Split (Each)
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ECFDF5] text-[#059669]">
                <Users className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold text-[#2563EB] tabular-nums">
              {formatLakhs(metrics.perFounderAnnualShare)}
            </p>
            <p className="mt-1 text-xs text-[#64748B] tabular-nums">
              + {formatINR(monthlyFounderSalaryEach * 12)}/yr survival salary each
            </p>
          </div>
        </section>

        {/* 1. Interactive Profit & Cost Simulator */}
        <section
          id="simulator"
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">
                  Interactive Volume & Cost Assumptions
                </h2>
                <p className="text-xs text-[#64748B]">
                  Illustrative inputs for Developer + Marketer co-founders
                </p>
              </div>
              <button
                type="button"
                onClick={() => applyPreset("base")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:border-[#BFDBFE] hover:text-[#0F172A]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Base
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-[#475569]">Daily Bookings</span>
                  <span className="text-[#2563EB] tabular-nums">{dailyBookings} / day</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={400}
                  step={1}
                  value={dailyBookings}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setDailyBookings(Number(e.target.value));
                  }}
                  className="w-full accent-[#2563EB]"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-[#475569]">Avg. Booking Value (AOV)</span>
                  <span className="text-[#2563EB] tabular-nums">{formatINR(aov)}</span>
                </div>
                <input
                  type="range"
                  min={350}
                  max={2500}
                  step={25}
                  value={aov}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setAov(Number(e.target.value));
                  }}
                  className="w-full accent-[#2563EB]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#475569]">
                  Monthly Paid Ads (₹ / mo)
                </span>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={monthlyAds}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setMonthlyAds(Number(e.target.value) || 0);
                  }}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm font-semibold text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#475569]">
                  Gateway, MSG91, Supabase, Vercel & KYC (₹ / mo)
                </span>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={monthlyGatewayAndOps}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setMonthlyGatewayAndOps(Number(e.target.value) || 0);
                  }}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm font-semibold text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#475569]">
                  Small Office + 1 Employee (₹ / mo total)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    aria-label="Monthly Office Rent"
                    value={monthlyOffice}
                    onChange={(e) => {
                      setActivePreset("custom");
                      setMonthlyOffice(Number(e.target.value) || 0);
                    }}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm font-semibold text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    aria-label="Monthly Permanent Employee Salary"
                    value={monthlyEmployee}
                    onChange={(e) => {
                      setActivePreset("custom");
                      setMonthlyEmployee(Number(e.target.value) || 0);
                    }}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm font-semibold text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#475569]">
                  Founder Survival Salary Each (₹ / mo)
                </span>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={monthlyFounderSalaryEach}
                  onChange={(e) => {
                    setActivePreset("custom");
                    setMonthlyFounderSalaryEach(Number(e.target.value) || 0);
                  }}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm font-semibold text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Monthly Breakdown Card */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5">
            <h2 className="text-lg font-bold text-[#0F172A]">Monthly Run-Rate Summary</h2>
            <p className="text-xs text-[#64748B]">
              100% Prepaid Digital • 2nd & 16th Payout Cycle
            </p>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between py-1">
                <span className="text-[#475569]">Monthly GMV ({metrics.monthlyBookings.toLocaleString("en-IN")} bookings)</span>
                <span className="font-semibold text-[#0F172A] tabular-nums">
                  {formatINR(metrics.monthlyGmv)}
                </span>
              </div>
              <div className="flex justify-between rounded-xl bg-[#ECFDF5] px-3 py-2">
                <span className="font-semibold text-[#059669]">15% Commission Revenue</span>
                <span className="font-bold text-[#059669] tabular-nums">
                  {formatINR(metrics.monthlyCommission)}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#475569]">Paid Ads + Office + 1 Hire + Tech/Ops</span>
                <span className="font-medium text-[#0F172A] tabular-nums">
                  -{formatINR(metrics.monthlyFixedAndOps)}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#475569]">2 Founder Survival Salaries</span>
                <span className="font-medium text-[#0F172A] tabular-nums">
                  -{formatINR(metrics.monthlyFounderSalaries)}
                </span>
              </div>
              <div className="border-t border-[#E2E8F0] pt-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0F172A]">Monthly Net Profit</span>
                  <span
                    className={`text-lg font-bold tabular-nums ${
                      metrics.monthlyNetProfit >= 0 ? "text-[#059669]" : "text-[#DC2626]"
                    }`}
                  >
                    {formatINR(metrics.monthlyNetProfit)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                  Est. break-even volume: ~{metrics.breakEvenDailyBookings} bookings/day • 50/50 split:{" "}
                  {formatINR(metrics.perFounderMonthlyShare)}/mo each
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. 3-Year Projections Table */}
        <section
          id="projections"
          className="rounded-2xl border border-[#E2E8F0] bg-white p-6"
        >
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#2563EB]" />
            <h2 className="text-lg font-bold text-[#0F172A]">
              3-Year Illustrative Profit Trajectory
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#64748B]">
            Illustrative scaling model (Year 2+ excludes variable partner renewal upside until fee/threshold is set)
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                  <th className="py-3 pr-4">Horizon</th>
                  <th className="px-4 py-3">Bookings / Yr</th>
                  <th className="px-4 py-3">Gross GMV</th>
                  <th className="px-4 py-3">15% Commission</th>
                  <th className="px-4 py-3">Est. Costs & Salaries</th>
                  <th className="py-3 pl-4 text-right">Pre-Tax Net Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] tabular-nums">
                {yearRows.map((row) => (
                  <tr key={row.label} className="hover:bg-[#F8FAFC]">
                    <td className="py-3.5 pr-4 font-semibold text-[#0F172A]">
                      {row.label}
                    </td>
                    <td className="px-4 py-3.5 text-[#475569]">
                      {row.bookings.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3.5 text-[#0F172A]">
                      {formatLakhs(row.gmv)}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#059669]">
                      {formatLakhs(row.commission)}
                    </td>
                    <td className="px-4 py-3.5 text-[#475569]">
                      {formatLakhs(row.costs)}
                    </td>
                    <td
                      className={`py-3.5 pl-4 text-right font-bold ${
                        row.net >= 0 ? "text-[#2563EB]" : "text-[#DC2626]"
                      }`}
                    >
                      {formatLakhs(row.net)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 3. Geography & Focus Areas */}
        <section
          id="zones"
          className="rounded-2xl border border-[#E2E8F0] bg-white p-6"
        >
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-[#2563EB]" />
            <h2 className="text-lg font-bold text-[#0F172A]">
              Focus Areas: New Town, Salt Lake & Wider 24 Parganas
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#64748B]">
            Open marketplace routed by City, 6-digit PIN code & travel radius — zero physical hubs or employed workers
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {ZONES.map((z) => (
              <div
                key={z.name}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#1D4ED8]">
                    {z.role}
                  </span>
                  <span className="text-xs font-bold text-[#059669] tabular-nums">
                    {z.share} share
                  </span>
                </div>
                <h3 className="mt-2.5 text-sm font-bold text-[#0F172A]">
                  {z.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                  {z.notes}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Interactive 12-Month Launch Roadmap */}
        <section
          id="roadmap"
          className="rounded-2xl border border-[#E2E8F0] bg-white p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-[#2563EB]" />
              <h2 className="text-lg font-bold text-[#0F172A]">
                12-Month Launch Checklist
              </h2>
            </div>
            <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#1D4ED8] tabular-nums">
              Completed: {checkedIds.size} / {totalTasks}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {INITIAL_ROADMAP.map((group) => (
              <div
                key={group.phase}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#0F172A]">
                    {group.phase}
                  </h3>
                  <span className="shrink-0 text-[11px] font-semibold text-[#64748B]">
                    {group.focus}
                  </span>
                </div>

                <ul className="mt-3 space-y-2">
                  {group.items.map((item) => {
                    const isDone = checkedIds.has(item.id);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => toggleTask(item.id)}
                          className="flex w-full items-start gap-2.5 rounded-lg p-1.5 text-left transition hover:bg-white"
                        >
                          {isDone ? (
                            <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                          ) : (
                            <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
                          )}
                          <span
                            className={`text-xs leading-relaxed ${
                              isDone
                                ? "text-[#64748B] line-through"
                                : "text-[#0F172A]"
                            }`}
                          >
                            {item.text}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
