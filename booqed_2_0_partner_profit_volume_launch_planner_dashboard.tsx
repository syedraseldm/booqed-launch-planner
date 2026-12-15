import React, { useState, useMemo } from "react";
import {
  TrendingUp,
  Sliders,
  MapPin,
  CheckCircle2,
  Circle,
  ShieldCheck,
  Wallet,
  Building2,
  Users,
  Layers,
  Calendar,
  Sparkles,
  RotateCcw,
  Info,
  Code2,
  Megaphone,
  FileCheck2,
} from "lucide-react";

/**
 * Helper to format Indian Rupees (₹) cleanly in Lakhs/Crores or exact rupees
 * with tabular-nums alignment.
 */
function formatINR(amount, { decimals = 0, compact = false } = {}) {
  const num = Number.isFinite(amount) ? amount : 0;
  const sign = num < 0 ? "-" : "";
  const abs = Math.abs(num);

  if (compact) {
    if (abs >= 10000000) {
      return `${sign}₹${(abs / 10000000).toFixed(2)} Cr`;
    }
    if (abs >= 100000) {
      return `${sign}₹${(abs / 100000).toFixed(2)} L`;
    }
  }

  return `${sign}₹${abs.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

function formatLakhs(amountInRupees) {
  const lakhs = amountInRupees / 100000;
  const sign = lakhs < 0 ? "-" : "";
  return `${sign}₹${Math.abs(lakhs).toFixed(2)} L`;
}

// Initial 12-month launch roadmap milestones across Developer, Marketer, and Ops/Compliance
const INITIAL_ROADMAP = [
  {
    id: "m1-dev",
    phase: "Month 1",
    track: "Developer",
    title: "Finalize Supabase Schema, PIN/Radius RPCs & OTP Ledger",
    detail:
      "Set up PIN + radius matching (no physical hubs or continuous live GPS), Start/End & daily attendance OTPs, 15% commission, 1% Sec 194-O TDS, SAC 998799 invoice fields, and 2nd & 16th payout ledger.",
    done: true,
  },
  {
    id: "m1-mkt",
    phase: "Month 1",
    track: "Marketer",
    title: "Seed Verified Partners in Salt Lake & New Town PINs",
    detail:
      "Onboard initial partners around 700091, 700064 & 700156 across Just Help, Daily Help & General Helper; route unlaunched PINs to PIN Waitlist.",
    done: true,
  },
  {
    id: "m1-ops",
    phase: "Month 1",
    track: "Ops & Compliance",
    title: "Private Ltd, GST/TDS, Razorpay, MSG91 & Office Setup",
    detail:
      "Configure 100% Prepaid Digital checkout & 100% Payment Protection on Razorpay, MSG91 SMS/OTP/WhatsApp, NSDL PAN KYC, and ₹15k/mo office.",
    done: false,
  },
  {
    id: "m2-mkt",
    phase: "Months 2–3",
    track: "Marketer",
    title: "Run Hyper-Local Paid Ads (In-House Creatives)",
    detail:
      "Target residential societies, households & offices/shops in New Town, Salt Lake & Sector V with paid ads only (zero agency/creative overhead).",
    done: false,
  },
  {
    id: "m2-dev",
    phase: "Months 2–3",
    track: "Developer",
    title: "Monitor OTP Completion, Radius Fallbacks & 2nd/16th Payouts",
    detail:
      "Verify live booking-to-OTP completion rates, extra-scope approvals, and twice-monthly bank payout batches without errors.",
    done: false,
  },
  {
    id: "m4-ops",
    phase: "Months 4–6",
    track: "Ops & Compliance",
    title: "Pace Permanent Hire & Protect Cash Flow Against Volume",
    detail:
      "Keep fixed office and recurring office expenses aligned with daily booking velocity and keep Year-1 partner membership at ₹0.",
    done: false,
  },
  {
    id: "m4-mkt",
    phase: "Months 4–6",
    track: "Marketer",
    title: "Convert Daily Help Trials & Expand High-Density Pockets",
    detail:
      "Drive 3-day trial to monthly plan conversions and repeat General Helper shifts before expanding across North & South 24 Parganas.",
    done: false,
  },
  {
    id: "m7-dev",
    phase: "Months 7–12",
    track: "Developer",
    title: "Optimize Query/API Costs & Prep Year-2 Renewal Eligibility Engine",
    detail:
      "Keep Supabase/Vercel/MSG91 unit costs lean at scale and build automated partner earning-threshold checks for Year-2 renewal eligibility.",
    done: false,
  },
];

// Illustrative zone breakdown across New Town, Salt Lake & wider Kolkata / 24 Parganas
const ZONE_PROFILES = [
  {
    id: "salt-lake",
    name: "Salt Lake & Sector V",
    pins: "700091 • 700064",
    district: "North 24 Parganas / Kolkata Corridor",
    sharePct: 42,
    note: "High-density IT/commercial & residential pockets; strong Just Help, Daily Help & General Helper demand.",
  },
  {
    id: "new-town",
    name: "New Town (Action Areas I–III)",
    pins: "700156 • 700135",
    district: "North 24 Parganas",
    sharePct: 33,
    note: "Fast-growing apartment complexes & households; strong recurring Daily Help & trial conversions.",
  },
  {
    id: "wider-kolkata",
    name: "Central & South Kolkata Pockets",
    pins: "700019 • 700032 • 700084",
    district: "Kolkata & South 24 Parganas",
    sharePct: 15,
    note: "Selective PIN activation as verified partner density and radius overlap mature.",
  },
  {
    id: "24-parganas",
    name: "North & South 24 Parganas Towns",
    pins: "700124 • 700150 • 700103",
    district: "North & South 24 Parganas",
    sharePct: 10,
    note: "Phased expansion pockets (e.g., Dum Dum, Barasat, Garia/Sonarpur) once local supply is seeded.",
  },
];

// Illustrative service pillar mix
const SERVICE_PILLARS = [
  {
    name: "Just Help",
    tag: "Single Chores & Hourly Blocks",
    sharePct: 45,
    accent: "bg-blue-50 text-blue-700 border-blue-200",
    barColor: "bg-blue-600",
    summary: "Quick household chores & flexible hourly blocks with Start & End OTP verification.",
  },
  {
    name: "Daily Help",
    tag: "Maid • Cook • Babysitter / Nanny",
    sharePct: 35,
    accent: "bg-emerald-50 text-emerald-700 border-emerald-200",
    barColor: "bg-emerald-500",
    summary: "3-day paid trials & monthly plans with daily attendance OTPs and 7:00 PM pause/leave rules.",
  },
  {
    name: "General Helper",
    tag: "4h / 8h Shifts (Home & Business)",
    sharePct: 20,
    accent: "bg-slate-100 text-slate-700 border-slate-200",
    barColor: "bg-slate-700",
    summary: "Multi-hour helper shifts for households, offices, retail, and commercial tasks.",
  },
];

export default function App() {
  // Simulator controls (all illustrative assumptions, clearly labeled)
  const [y1DailyBookings, setY1DailyBookings] = useState(49);
  const [dailyBookingsDraft, setDailyBookingsDraft] = useState("49");
  const [avgBookingValue, setAvgBookingValue] = useState(750);
  const [commissionPct] = useState(15); // Fixed 15% from Day 1 per user specification
  const [y1MonthlyAds, setY1MonthlyAds] = useState(30000); // Paid ads only (creatives in-house)
  const [officeMonthly, setOfficeMonthly] = useState(15000);
  const [officeExpensesMonthly, setOfficeExpensesMonthly] = useState(15000);
  const [includeFixedOpsY1, setIncludeFixedOpsY1] = useState(true);
  const [y1FounderSalaryEach, setY1FounderSalaryEach] = useState(25000); // Dev & Marketer each
  const [enableY2Renewals, setEnableY2Renewals] = useState(true);
  const [y2RenewalUpsideLakhs, setY2RenewalUpsideLakhs] = useState(2.4); // Illustrative eligible partner renewals in Y2

  // Interactive UI state
  const [activeTab, setActiveTab] = useState("simulator"); // "simulator" | "projections" | "geography" | "roadmap"
  const [selectedZoneId, setSelectedZoneId] = useState("salt-lake");
  const [roadmapFilter, setRoadmapFilter] = useState("All"); // "All" | "Developer" | "Marketer" | "Ops & Compliance"
  const [milestones, setMilestones] = useState(INITIAL_ROADMAP);

  const updateDailyBookings = (value) => {
    const normalized = Math.min(2000, Math.max(15, Math.round(value)));
    setY1DailyBookings(normalized);
    setDailyBookingsDraft(String(normalized));
  };

  // Reset all simulator sliders to default assumptions
  const handleResetDefaults = () => {
    updateDailyBookings(49);
    setAvgBookingValue(750);
    setY1MonthlyAds(30000);
    setOfficeMonthly(15000);
    setOfficeExpensesMonthly(15000);
    setIncludeFixedOpsY1(true);
    setY1FounderSalaryEach(25000);
    setEnableY2Renewals(true);
    setY2RenewalUpsideLakhs(2.4);
  };

  // Toggle milestone completion safely
  const toggleMilestone = (id) => {
    setMilestones((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  // Compute 3-year illustrative projections from inputs
  const projections = useMemo(() => {
    const daysPerYear = 365;
    // Growth multipliers for Year 2 (4x) and Year 3 (12x) as illustrative expansion benchmarks
    const growthFactors = [1, 4, 12];
    const salaryMultipliers = [1, 2.4, 4.8]; // Y1: ₹25k/mo each, Y2: ₹60k/mo each, Y3: ₹1.20L/mo each
    const adMultipliers = [1, 2.67, 6.67]; // Y1: ₹30k/mo, Y2: ₹80k/mo, Y3: ₹2.00L/mo
    const fixedOpsMultipliers = [1, 1.42, 2.17]; // Y1: ₹30k/mo, Y2: ~₹42.5k/mo, Y3: ~₹65k/mo

    const yearLabels = [
      {
        year: "Year 1",
        subtitle: "New Town & Salt Lake Focus + Regional Pockets",
      },
      {
        year: "Year 2",
        subtitle: "Deeper Density + Eligible Partner Renewals",
      },
      {
        year: "Year 3",
        subtitle: "Multi-Pocket Scale + Recurring Plans",
      },
    ];

    return [0, 1, 2].map((idx) => {
      const dailyBookings = Math.round(y1DailyBookings * growthFactors[idx]);
      const annualBookings = dailyBookings * daysPerYear;
      const gmv = annualBookings * avgBookingValue;
      const commissionRevenue = gmv * (commissionPct / 100);

      // Year-1 partner membership is strictly ₹0; Year-2+ applies only to system-detected eligible earners
      const renewalRevenue =
        idx === 0 || !enableY2Renewals
          ? 0
          : idx === 1
          ? y2RenewalUpsideLakhs * 100000
          : y2RenewalUpsideLakhs * 100000 * 2.5;

      const totalRevenue = commissionRevenue + renewalRevenue;

      // Stack & Gateway estimates scaled with booking/GMV volume:
      // Razorpay gateway (~2.36% incl. GST illustrative) + RazorpayX payouts + Supabase/Vercel/Stores + MSG91 OTP/WhatsApp + NSDL PAN + Pvt Ltd compliance
      const razorpayAndPayouts =
        gmv * 0.0236 + Math.max(25000, (annualBookings / 18000) * 35000);
      const infraStoreSmsKyc =
        57000 * (idx === 0 ? 1 : idx === 1 ? 1.45 : 3.2) +
        29000 * (idx === 0 ? 1 : idx === 1 ? 1.86 : 4.24);
      const pvtLtdCompliance =
        idx === 0 ? 60000 : idx === 1 ? 90000 : 120000;

      const techAndComplianceCost =
        razorpayAndPayouts + infraStoreSmsKyc + pvtLtdCompliance;

      // Paid ads only (creatives generated in-house)
      const paidAdsCost = y1MonthlyAds * 12 * adMultipliers[idx];

      // Office rent and expenses (each default to ₹15k/mo)
      const baseFixedMonthly = officeMonthly + officeExpensesMonthly;
      const fixedOfficeAndStaffCost =
        idx === 0 && !includeFixedOpsY1
          ? 0
          : baseFixedMonthly * 12 * fixedOpsMultipliers[idx];

      // Founder survival salaries (Developer + Marketer = 2 partners)
      const monthlySalaryPerFounder = Math.round(
        y1FounderSalaryEach * salaryMultipliers[idx]
      );
      const founderSalariesTotal = monthlySalaryPerFounder * 2 * 12;

      const totalExpenses =
        techAndComplianceCost +
        paidAdsCost +
        fixedOfficeAndStaffCost +
        founderSalariesTotal;

      const preTaxNetProfit = totalRevenue - totalExpenses;
      const profitSharePerPartner = preTaxNetProfit / 2;
      const annualSalaryPerPartner = monthlySalaryPerFounder * 12;
      const totalValuePerPartner = annualSalaryPerPartner + profitSharePerPartner;

      return {
        idx,
        ...yearLabels[idx],
        dailyBookings,
        annualBookings,
        gmv,
        commissionRevenue,
        renewalRevenue,
        totalRevenue,
        razorpayAndPayouts,
        infraStoreSmsKyc,
        pvtLtdCompliance,
        techAndComplianceCost,
        paidAdsCost,
        fixedOfficeAndStaffCost,
        monthlySalaryPerFounder,
        founderSalariesTotal,
        totalExpenses,
        preTaxNetProfit,
        profitSharePerPartner,
        annualSalaryPerPartner,
        totalValuePerPartner,
      };
    });
  }, [
    y1DailyBookings,
    avgBookingValue,
    commissionPct,
    y1MonthlyAds,
    officeMonthly,
    officeExpensesMonthly,
    includeFixedOpsY1,
    y1FounderSalaryEach,
    enableY2Renewals,
    y2RenewalUpsideLakhs,
  ]);

  const y1 = projections[0];
  const y2 = projections[1];
  const y3 = projections[2];

  // Break-even daily bookings in Year 1 (given current cost & pricing sliders)
  const grossCommissionPerBooking = avgBookingValue * (commissionPct / 100);
  const variableCostPerBooking =
    avgBookingValue * 0.0236 + 35000 / 18000 + 29000 / 18000;
  const contributionMarginPerBooking = Math.max(
    1,
    grossCommissionPerBooking - variableCostPerBooking
  );
  const y1FixedAnnualCosts =
    y1.fixedOfficeAndStaffCost +
    y1.paidAdsCost +
    y1.founderSalariesTotal +
    57000 +
    60000;
  const breakEvenAnnualBookings = Math.ceil(
    y1FixedAnnualCosts / contributionMarginPerBooking
  );
  const breakEvenDailyBookings = Math.ceil(breakEvenAnnualBookings / 365);

  // Filtered roadmap items
  const visibleMilestones = useMemo(() => {
    if (roadmapFilter === "All") return milestones;
    return milestones.filter((m) => m.track === roadmapFilter);
  }, [milestones, roadmapFilter]);

  const completedCount = milestones.filter((m) => m.done).length;

  const selectedZone =
    ZONE_PROFILES.find((z) => z.id === selectedZoneId) || ZONE_PROFILES[0];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-20 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#0F172A]">
                  Booqed 2.0 — Partner Profit, Volume &amp; Launch Planner
                </h1>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-[#2563EB] border border-blue-200">
                  Dev + Marketer Team
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-[#059669] border border-emerald-200">
                  15% Commission • ₹0 Y1 Membership
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
                Interactive model for New Town &amp; Salt Lake focus + Kolkata &amp; North/South 24 Parganas •{" "}
                <span className="font-medium text-[#475569]">
                  All figures are illustrative estimates based on assumptions
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Quick Volume Presets */}
            <button
              type="button"
              onClick={() => updateDailyBookings(33)}
              aria-pressed={y1DailyBookings === 33}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 ${
                y1DailyBookings === 33
                  ? "bg-[#2563EB] text-white border-[#2563EB]"
                  : "bg-[#F8FAFC] text-[#334155] border-[#E2E8F0] hover:bg-slate-100"
              }`}
            >
              Lean (33/day)
            </button>
            <button
              type="button"
              onClick={() => updateDailyBookings(49)}
              aria-pressed={y1DailyBookings === 49}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 ${
                y1DailyBookings === 49
                  ? "bg-[#2563EB] text-white border-[#2563EB]"
                  : "bg-[#F8FAFC] text-[#334155] border-[#E2E8F0] hover:bg-slate-100"
              }`}
            >
              Base (49/day)
            </button>
            <button
              type="button"
              onClick={() => updateDailyBookings(100)}
              aria-pressed={y1DailyBookings === 100}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 ${
                y1DailyBookings === 100
                  ? "bg-[#2563EB] text-white border-[#2563EB]"
                  : "bg-[#F8FAFC] text-[#334155] border-[#E2E8F0] hover:bg-slate-100"
              }`}
            >
              100/day Target
            </button>
            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white text-[#475569] border border-[#E2E8F0] hover:bg-slate-50 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
              title="Reset simulator inputs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Navigation Sub-Bar */}
        <nav aria-label="Dashboard sections" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[#F1F5F9] flex items-center gap-1 overflow-x-auto">
          {[
            { id: "simulator", label: "1. Profit & Cost Simulator", icon: Sliders },
            { id: "projections", label: "2. 3-Year Projections & Split", icon: Layers },
            { id: "geography", label: "3. New Town, Salt Lake & Zones", icon: MapPin },
            { id: "roadmap", label: "4. Months 1–12 Launch Roadmap", icon: Calendar },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  isActive
                    ? "border-[#2563EB] text-[#2563EB]"
                    : "border-transparent text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Top Live Summary Strip (Always Visible Across Tabs) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
              <span>YEAR 1 GROSS GMV</span>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#2563EB] tabular-nums">
                {y1.dailyBookings}/day
              </span>
            </div>
            <div className="mt-2 text-2xl font-bold text-[#0F172A] tabular-nums">
              {formatLakhs(y1.gmv)}
            </div>
            <p className="mt-1 text-xs text-[#64748B] tabular-nums">
              {y1.annualBookings.toLocaleString("en-IN")} bookings/yr @ ₹{avgBookingValue} avg
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
              <span>YEAR 1 COMMISSION (15%)</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#059669]">
                Day-1 Active
              </span>
            </div>
            <div className="mt-2 text-2xl font-bold text-[#059669] tabular-nums">
              {formatLakhs(y1.commissionRevenue)}
            </div>
            <p className="mt-1 text-xs text-[#64748B] tabular-nums">
              Partner membership: ₹0 in Year 1
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
              <span>Y1 PRE-TAX NET PROFIT</span>
              <span
                className={`px-2 py-0.5 rounded-full tabular-nums ${
                  y1.preTaxNetProfit >= 0
                    ? "bg-emerald-50 text-[#059669]"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                Break-even ~{breakEvenDailyBookings}/day
              </span>
            </div>
            <div
              className={`mt-2 text-2xl font-bold tabular-nums ${
                y1.preTaxNetProfit >= 0 ? "text-[#0F172A]" : "text-amber-700"
              }`}
            >
              {formatLakhs(y1.preTaxNetProfit)}
            </div>
            <p className="mt-1 text-xs text-[#64748B] tabular-nums">
              After {formatLakhs(y1.founderSalariesTotal)} combined founder salaries
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
              <span>Y1 EST. TAKE-HOME / PARTNER</span>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#2563EB]">
                50/50 Split
              </span>
            </div>
            <div className="mt-2 text-2xl font-bold text-[#2563EB] tabular-nums">
              {formatLakhs(y1.totalValuePerPartner)}
            </div>
            <p className="mt-1 text-xs text-[#64748B] tabular-nums">
              {formatINR(y1.annualSalaryPerPartner)} salary + {formatLakhs(y1.profitSharePerPartner)} profit share
            </p>
          </div>
        </section>

        {/* TAB 1: INTERACTIVE PROFIT & COST SIMULATOR */}
        {activeTab === "simulator" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Sliders & Cost Inputs */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-4">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
                    Interactive Profit &amp; Cost Simulator
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Adjust Year-1 daily bookings, average ticket, paid ads, office costs, and survival salary
                  </p>
                </div>
                <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569]">
                  Illustrative Inputs
                </span>
              </div>

              {/* Year 1 Daily Bookings Slider */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <label htmlFor="daily-bookings" className="font-semibold text-[#0F172A]">
                    Year 1 Average Daily Bookings
                  </label>
                  <div className="flex items-center gap-2 text-sm font-bold text-[#2563EB] tabular-nums">
                    <input
                      type="number"
                      min={15}
                      max={2000}
                      step={1}
                      value={dailyBookingsDraft}
                      onChange={(e) => {
                        const rawValue = e.target.value;
                        setDailyBookingsDraft(rawValue);
                        const value = Number(rawValue);
                        if (rawValue !== "" && Number.isFinite(value) && value >= 15 && value <= 2000) {
                          setY1DailyBookings(Math.round(value));
                        }
                      }}
                      onBlur={() => updateDailyBookings(Number(dailyBookingsDraft) || y1DailyBookings)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") e.currentTarget.blur();
                      }}
                      aria-label="Year 1 average daily bookings"
                      className="w-24 rounded-lg border border-[#BFDBFE] bg-blue-50 px-2 py-1 text-right text-sm font-bold text-[#2563EB] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                    />
                    <span>/ day · {(y1DailyBookings * 365).toLocaleString("en-IN")}/yr</span>
                  </div>
                </div>
                <input
                  id="daily-bookings"
                  type="range"
                  min={15}
                  max={2000}
                  step={1}
                  value={y1DailyBookings}
                  onChange={(e) => updateDailyBookings(Number(e.target.value))}
                  className="w-full cursor-pointer accent-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
                />
                <div className="flex justify-between text-[11px] text-[#64748B] tabular-nums">
                  <span>15/day</span>
                  <span>49/day (Default)</span>
                  <span>1,000/day</span>
                  <span>2,000/day</span>
                </div>
              </div>

              {/* Blended Average Booking Value Slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <label htmlFor="aov-slider" className="font-semibold text-[#0F172A]">
                    Blended Average Booking Value
                  </label>
                  <span className="font-bold text-[#0F172A] tabular-nums">
                    ₹{avgBookingValue.toLocaleString("en-IN")}
                  </span>
                </div>
                <input
                  id="aov-slider"
                  type="range"
                  min={500}
                  max={1500}
                  step={50}
                  value={avgBookingValue}
                  onChange={(e) => setAvgBookingValue(Number(e.target.value))}
                  className="w-full accent-[#2563EB] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-[#64748B] tabular-nums">
                  <span>₹500</span>
                  <span>₹750 (Default)</span>
                  <span>₹1,100</span>
                  <span>₹1,500</span>
                </div>
              </div>

              {/* Paid Ads Monthly Budget (Creatives In-House) */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <label htmlFor="ads-slider" className="font-semibold text-[#0F172A]">
                    Year 1 Paid Ads Budget / Month{" "}
                    <span className="font-normal text-[#64748B]">(creatives made in-house)</span>
                  </label>
                  <span className="font-bold text-[#0F172A] tabular-nums">
                    {formatINR(y1MonthlyAds)}/mo
                  </span>
                </div>
                <input
                  id="ads-slider"
                  type="range"
                  min={5000}
                  max={100000}
                  step={5000}
                  value={y1MonthlyAds}
                  onChange={(e) => setY1MonthlyAds(Number(e.target.value))}
                  className="w-full accent-[#2563EB] cursor-pointer"
                />
              </div>

              {/* Founder Survival Salary Per Partner */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <label htmlFor="salary-slider" className="font-semibold text-[#0F172A]">
                    Year 1 Founder Survival Salary{" "}
                    <span className="font-normal text-[#64748B]">(per partner: Dev &amp; Marketer)</span>
                  </label>
                  <span className="font-bold text-[#059669] tabular-nums">
                    {formatINR(y1FounderSalaryEach)}/mo each ({formatINR(y1FounderSalaryEach * 2)}/mo total)
                  </span>
                </div>
                <input
                  id="salary-slider"
                  type="range"
                  min={10000}
                  max={60000}
                  step={5000}
                  value={y1FounderSalaryEach}
                  onChange={(e) => setY1FounderSalaryEach(Number(e.target.value))}
                  className="w-full accent-[#2563EB] cursor-pointer"
                />
              </div>

              <section className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                      <Building2 className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-[#0F172A]">Monthly Office Costs</h3>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        Estimate rent and other recurring office expenses.
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl border border-blue-100 bg-white px-3 py-2 text-right">
                    <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#64748B]">
                      Combined per month
                    </span>
                    <span className="text-sm font-bold tabular-nums text-[#2563EB]">
                      {formatINR(officeMonthly + officeExpensesMonthly)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
                    <label htmlFor="office-input" className="block text-xs font-semibold text-[#0F172A]">
                      Office Rent
                    </label>
                    <p className="mt-0.5 text-[11px] text-[#64748B]">Monthly rent or lease cost</p>
                    <div className="relative mt-2">
                      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-[#64748B]">
                        ₹
                      </span>
                      <input
                        id="office-input"
                        type="number"
                        min={0}
                        step={1000}
                        value={officeMonthly}
                        onChange={(e) => setOfficeMonthly(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-8 pr-3 text-sm font-semibold tabular-nums outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
                    <label htmlFor="emp-input" className="block text-xs font-semibold text-[#0F172A]">
                      Office Expenses
                    </label>
                    <p className="mt-0.5 text-[11px] text-[#64748B]">Utilities, internet, and supplies</p>
                    <div className="relative mt-2">
                      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-[#64748B]">
                        ₹
                      </span>
                      <input
                        id="emp-input"
                        type="number"
                        min={0}
                        step={1000}
                        value={officeExpensesMonthly}
                        onChange={(e) => setOfficeExpensesMonthly(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-8 pr-3 text-sm font-semibold tabular-nums outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Toggles for Y1 Office Costs & Y2+ Eligible Partner Renewals */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeFixedOpsY1}
                    onChange={(e) => setIncludeFixedOpsY1(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#2563EB] rounded cursor-pointer"
                  />
                  <div className="text-xs">
                    <span className="font-semibold text-[#0F172A] block">
                      Include Office Costs in Full Year 1
                    </span>
                    <span className="text-[#64748B]">
                      Uncheck to exclude these fixed costs from Year 1.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableY2Renewals}
                    onChange={(e) => setEnableY2Renewals(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#2563EB] rounded cursor-pointer"
                  />
                  <div className="text-xs">
                    <span className="font-semibold text-[#0F172A] block">
                      Year-2+ Eligible Partner Renewals
                    </span>
                    <span className="text-[#64748B]">
                      ₹0 in Year 1; auto-detected high-earning partners from Year 2 (fee TBD).
                    </span>
                  </div>
                </label>
              </div>

              {enableY2Renewals && (
                <div className="space-y-1.5 bg-blue-50/60 border border-blue-100 rounded-xl p-4">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[#0F172A]">
                      Illustrative Year-2 Eligible Partner Renewal Upside (₹ Lakhs)
                    </span>
                    <span className="text-[#2563EB] tabular-nums">
                      ₹{y2RenewalUpsideLakhs.toFixed(1)} L in Y2
                    </span>
                  </div>
                  <input
                    type="range"
                    aria-label="Illustrative Year-2 eligible partner renewal upside, in lakhs"
                    min={0.5}
                    max={10}
                    step={0.5}
                    value={y2RenewalUpsideLakhs}
                    onChange={(e) => setY2RenewalUpsideLakhs(Number(e.target.value))}
                    className="w-full accent-[#2563EB] cursor-pointer"
                  />
                </div>
              )}
            </div>

            {/* Right Column: Year 1 Stack & Cost Breakdown */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="border-b border-[#F1F5F9] pb-3">
                  <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                    Year 1 Cost &amp; Profit Snapshot
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Supabase, Vercel, App Stores, MSG91, Razorpay, NSDL PAN &amp; Pvt Ltd compliance
                  </p>
                </div>

                <div className="space-y-2.5 text-sm tabular-nums">
                  <div className="flex justify-between py-1.5 border-b border-[#F1F5F9]">
                    <span className="text-[#475569]">15% Commission Revenue</span>
                    <span className="font-bold text-[#059669]">
                      {formatLakhs(y1.commissionRevenue)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#F1F5F9]">
                    <span className="text-[#475569]">Razorpay Gateway &amp; Payouts</span>
                    <span className="font-semibold text-[#0F172A]">
                      -{formatLakhs(y1.razorpayAndPayouts)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#F1F5F9]">
                    <span className="text-[#475569]">Supabase, Vercel, Stores, MSG91 &amp; PAN</span>
                    <span className="font-semibold text-[#0F172A]">
                      -{formatLakhs(y1.infraStoreSmsKyc)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#F1F5F9]">
                    <span className="text-[#475569]">Pvt Ltd / GST / 1% Sec 194-O Compliance</span>
                    <span className="font-semibold text-[#0F172A]">
                      -{formatLakhs(y1.pvtLtdCompliance)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#F1F5F9]">
                    <span className="text-[#475569]">Paid Ads Only (In-House Creatives)</span>
                    <span className="font-semibold text-[#0F172A]">
                      -{formatLakhs(y1.paidAdsCost)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#F1F5F9]">
                    <span className="text-[#475569]">Office Rent + Expenses</span>
                    <span className="font-semibold text-[#0F172A]">
                      -{formatLakhs(y1.fixedOfficeAndStaffCost)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#F1F5F9]">
                    <span className="text-[#475569]">Founder Survival Salaries (2 Partners)</span>
                    <span className="font-semibold text-[#0F172A]">
                      -{formatLakhs(y1.founderSalariesTotal)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 text-base font-bold">
                    <span className="text-[#0F172A]">Pre-Tax Net Profit (Year 1)</span>
                    <span
                      className={
                        y1.preTaxNetProfit >= 0 ? "text-[#059669]" : "text-amber-700"
                      }
                    >
                      {formatLakhs(y1.preTaxNetProfit)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 text-xs text-[#475569] space-y-1.5">
                <div className="flex items-center gap-1.5 font-semibold text-[#0F172A]">
                  <Info className="w-4 h-4 text-[#2563EB]" />
                  <span>Quick Unit Economics Note</span>
                </div>
                <p className="tabular-nums">
                  At ₹{avgBookingValue} avg order &amp; 15% commission, Year 1 breaks even around{" "}
                  <strong className="text-[#0F172A]">~{breakEvenDailyBookings} bookings/day</strong>{" "}
                  ({breakEvenAnnualBookings.toLocaleString("en-IN")}/yr) after covering salaries, office
                  rent and expenses, paid ads, and stack/compliance costs.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: 3-YEAR PROJECTIONS & PARTNER SPLIT */}
        {activeTab === "projections" && (
          <section className="space-y-6">
            {/* 3-Year Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {projections.map((p) => (
                <div
                  key={p.year}
                  className={`bg-white rounded-2xl border p-6 space-y-4 ${
                    p.idx === 0 ? "border-[#2563EB]" : "border-[#E2E8F0]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                        {p.year}
                      </span>
                      <h3 className="text-base font-bold text-[#0F172A]">{p.subtitle}</h3>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F8FAFC] border border-[#E2E8F0] tabular-nums">
                      {p.dailyBookings}/day
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#F1F5F9] tabular-nums">
                    <div>
                      <span className="text-[11px] text-[#64748B] block">Gross GMV</span>
                      <span className="text-base font-bold text-[#0F172A]">
                        {formatLakhs(p.gmv)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-[#64748B] block">15% Commission</span>
                      <span className="text-base font-bold text-[#059669]">
                        {formatLakhs(p.commissionRevenue)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-[#64748B] block">Pre-Tax Net Profit</span>
                      <span
                        className={`text-base font-bold ${
                          p.preTaxNetProfit >= 0 ? "text-[#0F172A]" : "text-amber-700"
                        }`}
                      >
                        {formatLakhs(p.preTaxNetProfit)}
                        {p.idx > 0 && enableY2Renewals ? " + ren." : ""}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-[#64748B] block">
                        Est. / Partner (Sal + 50% Profit)
                      </span>
                      <span className="text-base font-bold text-[#2563EB]">
                        {formatLakhs(p.totalValuePerPartner)}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-[#64748B] tabular-nums">
                    Survival salary: {formatINR(p.monthlySalaryPerFounder)}/mo each (
                    {formatLakhs(p.founderSalariesTotal)}/yr combined).
                  </p>
                </div>
              ))}
            </div>

            {/* Detailed Comparison Table */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                    3-Year Annual Projection Breakdown (Illustrative, ₹ in Lakhs)
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Pre-tax net profit is after founder salaries and all operating/compliance/ad costs
                  </p>
                </div>
                <span className="text-xs font-medium text-[#64748B]">
                  1 Lakh = ₹1,00,000
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm tabular-nums">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
                      <th className="py-3 px-4 font-semibold">Line Item</th>
                      <th className="py-3 px-4 font-semibold text-right">Year 1</th>
                      <th className="py-3 px-4 font-semibold text-right">Year 2</th>
                      <th className="py-3 px-4 font-semibold text-right">Year 3</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    <tr>
                      <td className="py-3 px-4 font-medium">Completed Bookings / Year</td>
                      <td className="py-3 px-4 text-right">{y1.annualBookings.toLocaleString("en-IN")}</td>
                      <td className="py-3 px-4 text-right">{y2.annualBookings.toLocaleString("en-IN")}</td>
                      <td className="py-3 px-4 text-right">{y3.annualBookings.toLocaleString("en-IN")}</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-medium">Gross Service GMV</td>
                      <td className="py-3 px-4 text-right font-semibold">{formatLakhs(y1.gmv)}</td>
                      <td className="py-3 px-4 text-right font-semibold">{formatLakhs(y2.gmv)}</td>
                      <td className="py-3 px-4 text-right font-semibold">{formatLakhs(y3.gmv)}</td>
                    </tr>
                    <tr className="bg-emerald-50/30">
                      <td className="py-3 px-4 font-semibold text-[#059669]">
                        15% Platform Commission Revenue
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-[#059669]">
                        {formatLakhs(y1.commissionRevenue)}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-[#059669]">
                        {formatLakhs(y2.commissionRevenue)}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-[#059669]">
                        {formatLakhs(y3.commissionRevenue)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-[#475569]">
                        Eligible Partner Renewals (₹0 in Y1; Y2+ TBD)
                      </td>
                      <td className="py-3 px-4 text-right">₹0.00 L</td>
                      <td className="py-3 px-4 text-right">
                        {enableY2Renewals ? `+${formatLakhs(y2.renewalRevenue)} (est.)` : "₹0.00 L"}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {enableY2Renewals ? `+${formatLakhs(y3.renewalRevenue)} (est.)` : "₹0.00 L"}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-[#475569]">
                        Razorpay Gateway &amp; Payouts + Infra/MSG91/PAN + Pvt Ltd
                      </td>
                      <td className="py-3 px-4 text-right">{formatLakhs(y1.techAndComplianceCost)}</td>
                      <td className="py-3 px-4 text-right">{formatLakhs(y2.techAndComplianceCost)}</td>
                      <td className="py-3 px-4 text-right">{formatLakhs(y3.techAndComplianceCost)}</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-[#475569]">
                        Paid Ads Only (Creatives In-House)
                      </td>
                      <td className="py-3 px-4 text-right">{formatLakhs(y1.paidAdsCost)}</td>
                      <td className="py-3 px-4 text-right">{formatLakhs(y2.paidAdsCost)}</td>
                      <td className="py-3 px-4 text-right">{formatLakhs(y3.paidAdsCost)}</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-[#475569]">
                        Office Rent + Expenses
                      </td>
                      <td className="py-3 px-4 text-right">{formatLakhs(y1.fixedOfficeAndStaffCost)}</td>
                      <td className="py-3 px-4 text-right">{formatLakhs(y2.fixedOfficeAndStaffCost)}</td>
                      <td className="py-3 px-4 text-right">{formatLakhs(y3.fixedOfficeAndStaffCost)}</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-[#475569]">
                        Founder Survival Salaries (Dev + Marketer)
                      </td>
                      <td className="py-3 px-4 text-right">{formatLakhs(y1.founderSalariesTotal)}</td>
                      <td className="py-3 px-4 text-right">{formatLakhs(y2.founderSalariesTotal)}</td>
                      <td className="py-3 px-4 text-right">{formatLakhs(y3.founderSalariesTotal)}</td>
                    </tr>
                    <tr className="bg-[#F8FAFC] font-bold">
                      <td className="py-3.5 px-4 text-[#0F172A]">
                        Pre-Tax Net Profit (After Salaries &amp; All Costs)
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right ${
                          y1.preTaxNetProfit >= 0 ? "text-[#059669]" : "text-amber-700"
                        }`}
                      >
                        {formatLakhs(y1.preTaxNetProfit)}
                      </td>
                      <td className="py-3.5 px-4 text-right text-[#059669]">
                        {formatLakhs(y2.preTaxNetProfit + y2.renewalRevenue)}
                      </td>
                      <td className="py-3.5 px-4 text-right text-[#059669]">
                        {formatLakhs(y3.preTaxNetProfit + y3.renewalRevenue)}
                      </td>
                    </tr>
                    <tr className="bg-blue-50/40 font-semibold text-[#1D4ED8]">
                      <td className="py-3 px-4">
                        Illustrative 50/50 Share of Net Profit (Per Partner)
                      </td>
                      <td className="py-3 px-4 text-right">
                        {formatLakhs(y1.profitSharePerPartner)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {formatLakhs((y2.preTaxNetProfit + y2.renewalRevenue) / 2)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {formatLakhs((y3.preTaxNetProfit + y3.renewalRevenue) / 2)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: NEW TOWN, SALT LAKE & ZONES */}
        {activeTab === "geography" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 7 Cols: Zone Breakdown */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
                  New Town &amp; Salt Lake Focus + Kolkata &amp; 24 Parganas Zones
                </h2>
                <p className="text-xs text-[#64748B]">
                  Illustrative daily booking distribution at your current Year-1 target of{" "}
                  <strong className="text-[#0F172A] tabular-nums">{y1DailyBookings}/day</strong>
                </p>
              </div>

              <div className="space-y-3">
                {ZONE_PROFILES.map((zone) => {
                  const estDaily = Math.max(
                    1,
                    Math.round((y1DailyBookings * zone.sharePct) / 100)
                  );
                  const isSelected = zone.id === selectedZone.id;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => setSelectedZoneId(zone.id)}
                      className={`w-full text-left p-4 rounded-xl border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                        isSelected
                          ? "bg-blue-50/60 border-[#2563EB]"
                          : "bg-[#F8FAFC] border-[#E2E8F0] hover:bg-slate-100/70"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-sm font-bold text-[#0F172A]">{zone.name}</span>
                          <span className="ml-2 text-xs text-[#64748B] tabular-nums">
                            PINs: {zone.pins}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 tabular-nums">
                          <span className="text-xs font-semibold text-[#475569]">
                            {zone.sharePct}% share
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#2563EB] text-white">
                            ~{estDaily}/day
                          </span>
                        </div>
                      </div>
                      <p className="mt-1.5 text-xs text-[#475569]">{zone.note}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right 5 Cols: Selected Zone & Service Pillars */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#2563EB] uppercase">
                  <MapPin className="w-4 h-4" />
                  <span>Selected Zone Focus</span>
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">{selectedZone.name}</h3>
                <p className="text-xs text-[#64748B] tabular-nums">
                  {selectedZone.district} • Sample PINs: {selectedZone.pins}
                </p>
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs space-y-1 tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#475569]">Illustrative Year-1 Daily Bookings:</span>
                    <span className="font-bold text-[#0F172A]">
                      ~{Math.max(1, Math.round((y1DailyBookings * selectedZone.sharePct) / 100))} bookings/day
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#475569]">Routing Model:</span>
                    <span className="font-semibold text-[#059669]">
                      City + 6-Digit PIN + Travel Radius
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-4">
                <h3 className="text-base font-bold text-[#0F172A]">
                  Core Service Pillars (Illustrative Mix)
                </h3>
                <div className="space-y-3">
                  {SERVICE_PILLARS.map((pillar) => {
                    const estPillarDaily = Math.max(
                      1,
                      Math.round((y1DailyBookings * pillar.sharePct) / 100)
                    );
                    return (
                      <div key={pillar.name} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#0F172A]">
                            {pillar.name}{" "}
                            <span className="font-normal text-[#64748B]">({pillar.tag})</span>
                          </span>
                          <span className="font-bold text-[#0F172A] tabular-nums">
                            {pillar.sharePct}% (~{estPillarDaily}/day)
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${pillar.barColor}`}
                            style={{ width: `${pillar.sharePct}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-[#64748B]">{pillar.summary}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* TAB 4: INTERACTIVE LAUNCH ROADMAP & BOOQED 2.0 RULES */}
        {activeTab === "roadmap" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 7 Cols: Checkable Launch Milestones */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F5F9] pb-4">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
                    Months 1–12 Launch Checklist (Dev + Marketer)
                  </h2>
                  <p className="text-xs text-[#64748B] tabular-nums">
                    Completed: {completedCount} of {milestones.length} milestones
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {["All", "Developer", "Marketer", "Ops & Compliance"].map((track) => (
                    <button
                      key={track}
                      type="button"
                      onClick={() => setRoadmapFilter(track)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                        roadmapFilter === track
                          ? "bg-[#2563EB] text-white border-[#2563EB]"
                          : "bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:bg-slate-100"
                      }`}
                    >
                      {track}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {visibleMilestones.map((item) => {
                  const TrackIcon =
                    item.track === "Developer"
                      ? Code2
                      : item.track === "Marketer"
                      ? Megaphone
                      : FileCheck2;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleMilestone(item.id)}
                      className={`w-full text-left p-4 rounded-xl border transition flex items-start gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                        item.done
                          ? "bg-emerald-50/40 border-emerald-200"
                          : "bg-[#F8FAFC] border-[#E2E8F0] hover:bg-slate-100/70"
                      }`}
                    >
                      {item.done ? (
                        <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-5 h-5 text-[#94A3B8] shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-1 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`text-sm font-bold ${
                              item.done ? "line-through text-[#64748B]" : "text-[#0F172A]"
                            }`}
                          >
                            {item.title}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white border border-[#E2E8F0] text-[#334155]">
                            <TrackIcon className="w-3 h-3 text-[#2563EB]" />
                            {item.phase} • {item.track}
                          </span>
                        </div>
                        <p className="text-xs text-[#475569]">{item.detail}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right 5 Cols: Booqed 2.0 Operational Guardrails */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#059669]" />
                <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                  Booqed 2.0 Platform Guardrails
                </h3>
              </div>
              <p className="text-xs text-[#64748B]">
                Core operational rules baked into your product and financial model:
              </p>

              <ul className="space-y-3 text-xs text-[#334155]">
                <li className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-2.5">
                  <Wallet className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#0F172A] block">
                      15% Commission From Day 1 • ₹0 Year-1 Membership
                    </strong>
                    15% platform commission applies from launch; partner membership is ₹0 in Year 1,
                    with automated Year-2+ renewal eligibility for high-earning partners (fee TBD).
                  </div>
                </li>
                <li className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#0F172A] block">
                      100% Prepaid Digital • 100% Payment Protection • 2nd &amp; 16th Payouts
                    </strong>
                    Zero Cash on Delivery; twice-monthly payouts on the 2nd &amp; 16th with 1% Sec
                    194-O TDS and SAC 998799 compliance. Never use &ldquo;Escrow&rdquo; or &ldquo;Coins&rdquo;.
                  </div>
                </li>
                <li className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-2.5">
                  <Building2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#0F172A] block">
                      PIN &amp; Travel Radius Routing • Zero Physical Hubs or Live GPS Map
                    </strong>
                    Independent partners match via City, 6-digit PIN code, and travel radius with
                    milestone + OTP verification (no physical hubs or continuous live GPS map tracking).
                  </div>
                </li>
                <li className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#0F172A] block">
                      Developer + Marketer Co-Founder Alignment
                    </strong>
                    Separate monthly survival salaries from profit-split rules, and keep fixed office
                    costs paced with real daily booking volume.
                  </div>
                </li>
              </ul>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}