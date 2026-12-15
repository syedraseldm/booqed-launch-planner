import React, { useState, useMemo, useEffect, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";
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
  RefreshCw,
  AlertTriangle,
  ClipboardList,
  Server,
} from "lucide-react";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

const EMPTY_BUG_FORM = {
  id: "",
  dateReported: new Date().toISOString().slice(0, 10),
  reporter: "",
  serviceType: "All",
  module: "",
  platform: "Web (All)",
  summary: "",
  stepsToReproduce: "",
  expectedResult: "",
  actualResult: "",
  severity: "Medium",
  priority: "P2 - Medium",
  status: "Open",
  assignedDev: "",
  notes: "",
};

const EMPTY_INFRA_FORM = {
  serviceName: "",
  entryDate: new Date().toISOString().slice(0, 10),
  category: "Other",
  consoleUrl: "",
  environment: "Both",
  credentialReference: "",
  accountEmail: "",
  billingCycle: "Monthly",
  inputCurrency: "USD",
  enteredCost: "",
  monthlyCostUsd: "",
  monthlyCostInr: "",
  annualCostInr: "",
  nextRenewalDate: "",
  renewalStatus: "Active",
  notes: "",
  paidBy: "",
};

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

const COST_LINE_ITEMS = [
  { key: "razorpayAndPayouts", label: "Razorpay Gateway & Payouts" },
  { key: "infraStoreSmsKyc", label: "Supabase, Vercel, Stores, MSG91 & PAN" },
  { key: "pvtLtdCompliance", label: "Pvt Ltd / GST / Sec 194-O Compliance" },
  { key: "paidAdsCost", label: "Paid Ads (In-House Creatives)" },
  { key: "fixedOfficeAndStaffCost", label: "Office Rent + Expenses" },
  { key: "founderSalariesTotal", label: "Founder Survival Salaries (2 Partners)" },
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
  const [costOverrides, setCostOverrides] = useState({});

  // Interactive UI state
  const [activeTab, setActiveTab] = useState("simulator"); // "simulator" | "projections" | "geography" | "roadmap" | "bugs" | "infrastructure"
  const [selectedZoneId, setSelectedZoneId] = useState("salt-lake");
  const [roadmapFilter, setRoadmapFilter] = useState("All"); // "All" | "Developer" | "Marketer" | "Ops & Compliance"
  const [milestones, setMilestones] = useState(INITIAL_ROADMAP);
  const [bugRows, setBugRows] = useState([]);
  const [bugQuery, setBugQuery] = useState("");
  const [bugStatus, setBugStatus] = useState(supabase ? "loading" : "error");
  const [bugError, setBugError] = useState(
    supabase ? "" : "Supabase environment variables are not configured"
  );
  const [bugUpdatedAt, setBugUpdatedAt] = useState(null);
  const [session, setSession] = useState(null);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authMode, setAuthMode] = useState("signin");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const [showBugForm, setShowBugForm] = useState(false);
  const [bugForm, setBugForm] = useState(EMPTY_BUG_FORM);
  const [bugFormBusy, setBugFormBusy] = useState(false);
  const [bugFormError, setBugFormError] = useState("");
  const [infraRows, setInfraRows] = useState([]);
  const [infraQuery, setInfraQuery] = useState("");
  const [infraStatus, setInfraStatus] = useState("loading");
  const [infraError, setInfraError] = useState("");
  const [showInfraForm, setShowInfraForm] = useState(false);
  const [infraForm, setInfraForm] = useState(EMPTY_INFRA_FORM);
  const [infraFormBusy, setInfraFormBusy] = useState(false);
  const [infraFormError, setInfraFormError] = useState("");
  const [today] = useState(() => new Date().toISOString().slice(0, 10));

  const loadBugTracker = useCallback(async () => {
    if (!supabase) {
      setBugStatus("error");
      setBugError("Supabase environment variables are not configured");
      return;
    }

    try {
      const { data, error } = await supabase
        .from("admin_bugs")
        .select("*")
        .order("date_reported", { ascending: false });

      if (error) throw error;

      const rows = (data || []).map((bug) => ({
        id: bug.id,
        date: bug.date_reported,
        reporter: bug.reporter,
        serviceType: bug.service_type,
        module: bug.module,
        platform: bug.platform,
        summary: bug.summary,
        stepsToReproduce: bug.steps_to_reproduce,
        expectedResult: bug.expected_result,
        actualResult: bug.actual_result,
        severity: bug.severity,
        priority: bug.priority,
        status: bug.status,
        assignedDev: bug.assigned_dev,
        notes: bug.notes,
      }));

      setBugRows(rows);
      setBugUpdatedAt(new Date());
      setBugStatus("ready");
    } catch (error) {
      setBugStatus("error");
      setBugError(error instanceof Error ? error.message : "Unable to load the bug tracker");
    }
  }, []);

  const loadInfrastructure = useCallback(async () => {
    if (!supabase) {
      setInfraStatus("error");
      setInfraError("Supabase environment variables are not configured");
      return;
    }

    try {
      const { data, error } = await supabase
        .from("api_infrastructure")
        .select("*")
        .order("next_renewal_date", { ascending: true });

      if (error) throw error;

      setInfraRows(
        (data || []).map((item) => ({
          id: item.id,
          entryDate: item.entry_date,
          serviceName: item.service_name,
          category: item.category,
          consoleUrl: item.console_url,
          environment: item.environment,
          credentialReference: item.credential_reference,
          accountEmail: item.account_email,
          billingCycle: item.billing_cycle,
          inputCurrency: item.input_currency,
          enteredCost: item.entered_cost,
          monthlyCostUsd: item.monthly_cost_usd,
          monthlyCostInr: item.monthly_cost_inr,
          annualCostInr: item.annual_cost_inr,
          nextRenewalDate: item.next_renewal_date,
          renewalStatus: item.renewal_status,
          notes: item.notes,
          paidBy: item.paid_by,
        }))
      );
      setInfraStatus("ready");
    } catch (error) {
      setInfraStatus("error");
      setInfraError(error instanceof Error ? error.message : "Unable to load infrastructure");
    }
  }, []);

  const refreshBugTracker = () => {
    setBugStatus("loading");
    setBugError("");
    loadBugTracker();
  };

  useEffect(() => {
    if (!supabase) return undefined;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session) {
        loadBugTracker();
        loadInfrastructure();
      } else setBugStatus("auth");
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) {
        loadBugTracker();
        loadInfrastructure();
      }
      else {
        setBugRows([]);
        setInfraRows([]);
        setBugStatus("auth");
        setInfraStatus("auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [loadBugTracker, loadInfrastructure]);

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
    setCostOverrides({});
  };

  // Toggle milestone completion safely
  const toggleMilestone = (id) => {
    setMilestones((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const handleAuth = async (event) => {
    event.preventDefault();
    if (!supabase) return;

    setAuthBusy(true);
    setAuthError("");
    setAuthNotice("");

    const action =
      authMode === "signup"
        ? supabase.auth.signUp({
            email: authEmail,
            password: authPassword,
            options: {
              emailRedirectTo: `${window.location.origin}/`,
            },
          })
        : supabase.auth.signInWithPassword({ email: authEmail, password: authPassword });
    const { error } = await action;

    if (error) setAuthError(error.message);
    else if (authMode === "signup") {
      setAuthNotice("Account created. You can sign in now.");
    }
    setAuthBusy(false);
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  const handleCreateBug = async (event) => {
    event.preventDefault();
    if (!supabase) return;

    setBugFormBusy(true);
    setBugFormError("");

    const { error } = await supabase.from("admin_bugs").insert({
      id: bugForm.id.trim(),
      date_reported: bugForm.dateReported,
      reporter: bugForm.reporter.trim(),
      service_type: bugForm.serviceType,
      module: bugForm.module.trim(),
      platform: bugForm.platform,
      summary: bugForm.summary.trim(),
      steps_to_reproduce: bugForm.stepsToReproduce.trim(),
      expected_result: bugForm.expectedResult.trim(),
      actual_result: bugForm.actualResult.trim(),
      severity: bugForm.severity,
      priority: bugForm.priority,
      status: bugForm.status,
      assigned_dev: bugForm.assignedDev.trim(),
      notes: bugForm.notes.trim(),
    });

    if (error) {
      setBugFormError(error.message);
    } else {
      setBugForm({ ...EMPTY_BUG_FORM, dateReported: new Date().toISOString().slice(0, 10) });
      setShowBugForm(false);
      await loadBugTracker();
    }

    setBugFormBusy(false);
  };

  const handleBugStatusChange = async (bugId, status) => {
    if (!supabase) return;

    setBugRows((previous) =>
      previous.map((bug) => (bug.id === bugId ? { ...bug, status } : bug))
    );

    const { error } = await supabase
      .from("admin_bugs")
      .update({ status })
      .eq("id", bugId);

    if (error) {
      setBugError(error.message);
      setBugStatus("error");
      await loadBugTracker();
    }
  };

  const handleCreateInfrastructure = async (event) => {
    event.preventDefault();
    if (!supabase) return;

    setInfraFormBusy(true);
    setInfraFormError("");

    const enteredCost = Number(infraForm.enteredCost) || 0;
    const monthlyCostUsd =
      infraForm.billingCycle === "Annual"
        ? enteredCost / 12
        : enteredCost;
    const usdToInr = 92;
    const monthlyCostInr =
      infraForm.inputCurrency === "USD"
        ? monthlyCostUsd * usdToInr
        : monthlyCostUsd;

    const { error } = await supabase.from("api_infrastructure").insert({
      entry_date: infraForm.entryDate,
      service_name: infraForm.serviceName.trim(),
      category: infraForm.category,
      console_url: infraForm.consoleUrl.trim(),
      environment: infraForm.environment,
      credential_reference: infraForm.credentialReference.trim(),
      account_email: infraForm.accountEmail.trim(),
      billing_cycle: infraForm.billingCycle,
      input_currency: infraForm.inputCurrency,
      entered_cost: enteredCost,
      monthly_cost_usd: monthlyCostUsd,
      monthly_cost_inr: monthlyCostInr,
      annual_cost_inr: monthlyCostInr * 12,
      next_renewal_date: infraForm.nextRenewalDate || null,
      renewal_status: infraForm.renewalStatus,
      notes: infraForm.notes.trim(),
      paid_by: infraForm.paidBy.trim(),
    });

    if (error) {
      setInfraFormError(error.message);
    } else {
      setInfraForm({
        ...EMPTY_INFRA_FORM,
        entryDate: new Date().toISOString().slice(0, 10),
      });
      setShowInfraForm(false);
      await loadInfrastructure();
    }

    setInfraFormBusy(false);
  };

  const handleInfrastructureStatusChange = async (id, renewalStatus) => {
    if (!supabase) return;

    setInfraRows((previous) =>
      previous.map((item) => (item.id === id ? { ...item, renewalStatus } : item))
    );

    const { error } = await supabase
      .from("api_infrastructure")
      .update({ renewal_status: renewalStatus })
      .eq("id", id);

    if (error) {
      setInfraError(error.message);
      setInfraStatus("error");
      await loadInfrastructure();
    }
  };

  const handleDeleteInfrastructure = async (id) => {
    if (!supabase || !window.confirm("Delete this infrastructure entry?")) return;

    const { error } = await supabase.from("api_infrastructure").delete().eq("id", id);
    if (error) {
      setInfraError(error.message);
      setInfraStatus("error");
      return;
    }

    await loadInfrastructure();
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
      const applyCostOverride = (key, calculatedCost) => {
        const override = costOverrides[`${idx}-${key}`];
        if (override === undefined) return calculatedCost;
        const lakhs = Number(override);
        return Number.isFinite(lakhs) ? Math.max(0, lakhs) * 100000 : 0;
      };

      // Stack & Gateway estimates scaled with booking/GMV volume:
      // Razorpay gateway (~2.36% incl. GST illustrative) + RazorpayX payouts + Supabase/Vercel/Stores + MSG91 OTP/WhatsApp + NSDL PAN + Pvt Ltd compliance
      const calculatedRazorpayAndPayouts =
        gmv * 0.0236 + Math.max(25000, (annualBookings / 18000) * 35000);
      const razorpayAndPayouts = applyCostOverride(
        "razorpayAndPayouts",
        calculatedRazorpayAndPayouts
      );
      const calculatedInfraStoreSmsKyc =
        57000 * (idx === 0 ? 1 : idx === 1 ? 1.45 : 3.2) +
        29000 * (idx === 0 ? 1 : idx === 1 ? 1.86 : 4.24);
      const infraStoreSmsKyc = applyCostOverride(
        "infraStoreSmsKyc",
        calculatedInfraStoreSmsKyc
      );
      const calculatedPvtLtdCompliance =
        idx === 0 ? 60000 : idx === 1 ? 90000 : 120000;
      const pvtLtdCompliance = applyCostOverride(
        "pvtLtdCompliance",
        calculatedPvtLtdCompliance
      );

      const techAndComplianceCost =
        razorpayAndPayouts + infraStoreSmsKyc + pvtLtdCompliance;

      // Paid ads only (creatives generated in-house)
      const calculatedPaidAdsCost = y1MonthlyAds * 12 * adMultipliers[idx];
      const paidAdsCost = applyCostOverride("paidAdsCost", calculatedPaidAdsCost);

      // Office rent and expenses (each default to ₹15k/mo)
      const baseFixedMonthly = officeMonthly + officeExpensesMonthly;
      const calculatedFixedOfficeAndStaffCost =
        idx === 0 && !includeFixedOpsY1
          ? 0
          : baseFixedMonthly * 12 * fixedOpsMultipliers[idx];
      const fixedOfficeAndStaffCost = applyCostOverride(
        "fixedOfficeAndStaffCost",
        calculatedFixedOfficeAndStaffCost
      );

      // Founder survival salaries (Developer + Marketer = 2 partners)
      const calculatedMonthlySalaryPerFounder = Math.round(
        y1FounderSalaryEach * salaryMultipliers[idx]
      );
      const calculatedFounderSalariesTotal = calculatedMonthlySalaryPerFounder * 2 * 12;
      const founderSalariesTotal = applyCostOverride(
        "founderSalariesTotal",
        calculatedFounderSalariesTotal
      );
      const monthlySalaryPerFounder = Math.round(founderSalariesTotal / 24);

      const totalExpenses =
        techAndComplianceCost +
        paidAdsCost +
        fixedOfficeAndStaffCost +
        founderSalariesTotal;

      const preTaxNetProfit = totalRevenue - totalExpenses;
      const corporateTaxRate = 0.25;
      const postTaxNetProfit =
        preTaxNetProfit > 0
          ? preTaxNetProfit * (1 - corporateTaxRate)
          : preTaxNetProfit;
      const profitSharePerPartner = preTaxNetProfit / 2;
      const annualSalaryPerPartner = founderSalariesTotal / 2;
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
        postTaxNetProfit,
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
    costOverrides,
  ]);

  const y1 = projections[0];
  const y2 = projections[1];
  const y3 = projections[2];

  // Break-even daily bookings in Year 1 (given current cost & pricing sliders)
  const grossCommissionPerBooking = avgBookingValue * (commissionPct / 100);
  const variableCostPerBooking = y1.razorpayAndPayouts / y1.annualBookings;
  const contributionMarginPerBooking = Math.max(
    1,
    grossCommissionPerBooking - variableCostPerBooking
  );
  const y1FixedAnnualCosts =
    y1.fixedOfficeAndStaffCost +
    y1.paidAdsCost +
    y1.founderSalariesTotal +
    y1.infraStoreSmsKyc +
    y1.pvtLtdCompliance;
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

  const bugMetrics = useMemo(() => {
    const openBugs = bugRows.filter((bug) => !["Fixed", "Verified", "Closed"].includes(bug.status));
    const criticalOrHigh = openBugs.filter((bug) =>
      ["Critical", "High"].includes(bug.severity)
    );
    const resolvedBugs = bugRows.filter((bug) =>
      ["Resolved", "Fixed", "Ready for QA", "Verified", "Closed"].includes(bug.status)
    );

    return {
      total: bugRows.length,
      open: openBugs.length,
      criticalOrHigh: criticalOrHigh.length,
      resolved: resolvedBugs.length,
      resolutionRate: bugRows.length
        ? Math.round((resolvedBugs.length / bugRows.length) * 1000) / 10
        : 0,
    };
  }, [bugRows]);

  const filteredBugs = useMemo(() => {
    const query = bugQuery.trim().toLowerCase();
    if (!query) return bugRows;

    return bugRows.filter((bug) =>
      [
        bug.id,
        bug.module,
        bug.summary,
        bug.severity,
        bug.priority,
        bug.status,
        bug.assignedDev,
      ].some((value) => value?.toLowerCase().includes(query))
    );
  }, [bugQuery, bugRows]);

  const infrastructureMetrics = useMemo(() => {
    const activeRows = infraRows.filter((item) => item.renewalStatus === "Active");
    const monthlyUsd = activeRows.reduce(
      (total, item) => total + Number(item.monthlyCostUsd || 0),
      0
    );
    const monthlyInr = activeRows.reduce(
      (total, totalItem) => total + Number(totalItem.monthlyCostInr || 0),
      0
    );
    const renewalSoon = activeRows.filter((item) => {
      if (!item.nextRenewalDate) return false;
      const renewalDate = new Date(`${item.nextRenewalDate}T00:00:00`);
      const todayDate = new Date(`${today}T00:00:00`);
      const days = Math.ceil((renewalDate.getTime() - todayDate.getTime()) / 86400000);
      return days >= 0 && days <= 30;
    }).length;

    return {
      active: activeRows.length,
      monthlyUsd,
      monthlyInr,
      renewalSoon,
    };
  }, [infraRows, today]);

  const filteredInfrastructure = useMemo(() => {
    const query = infraQuery.trim().toLowerCase();
    if (!query) return infraRows;

    return infraRows.filter((item) =>
      [
        item.serviceName,
        item.category,
        item.environment,
        item.accountEmail,
        item.renewalStatus,
        item.paidBy,
      ].some((value) => value?.toLowerCase().includes(query))
    );
  }, [infraQuery, infraRows]);

  const selectedZone =
    ZONE_PROFILES.find((z) => z.id === selectedZoneId) || ZONE_PROFILES[0];
  const renderCostInput = (projection, item) => {
    const overrideKey = `${projection.idx}-${item.key}`;
    const override = costOverrides[overrideKey];
    const value = override === undefined
      ? (projection[item.key] / 100000).toFixed(2)
      : override;

    return (
      <div className="inline-flex items-center gap-1">
        <span className="text-xs text-[#64748B]" aria-hidden="true">₹</span>
        <input
          type="number"
          min={0}
          step={0.01}
          value={value}
          onChange={(e) =>
            setCostOverrides((previous) => ({
              ...previous,
              [overrideKey]: e.target.value,
            }))
          }
          onBlur={(e) => {
            const amount = Math.max(0, Number(e.target.value) || 0);
            setCostOverrides((previous) => ({
              ...previous,
              [overrideKey]: amount.toFixed(2),
            }));
          }}
          aria-label={`${item.label}, ${projection.year}, amount in lakhs`}
          className="w-20 rounded-md border border-[#CBD5E1] bg-white px-2 py-1 text-right text-xs font-semibold tabular-nums text-[#0F172A] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
        />
        <span className="text-xs text-[#64748B]">L</span>
      </div>
    );
  };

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
            { id: "bugs", label: "5. Admin Bug Tracker", icon: ClipboardList },
            { id: "infrastructure", label: "6. API & Infrastructure", icon: Server },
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
                      Uncheck to zero the default; an edited Year 1 office value still applies.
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
                    Edit annual expense assumptions below; values are in lakhs.
                  </p>
                </div>

                <div className="space-y-2.5 text-sm tabular-nums">
                  <div className="flex justify-between py-1.5 border-b border-[#F1F5F9]">
                    <span className="text-[#475569]">15% Commission Revenue</span>
                    <span className="font-bold text-[#059669]">
                      {formatLakhs(y1.commissionRevenue)}
                    </span>
                  </div>
                  {COST_LINE_ITEMS.map((item) => (
                    <div
                      key={item.key}
                      className="flex flex-wrap items-center justify-between gap-2 py-1.5 border-b border-[#F1F5F9]"
                    >
                      <span className="text-[#475569]">{item.label}</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A]">
                        <span aria-hidden="true">−</span>
                        {renderCostInput(y1, item)}
                      </span>
                    </div>
                  ))}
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
                    Edit annual expense assumptions by year; values are in lakhs.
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
                    {COST_LINE_ITEMS.map((item) => (
                      <tr key={item.key}>
                        <td className="py-3 px-4 text-[#475569]">{item.label}</td>
                        {projections.map((projection) => (
                          <td key={projection.year} className="py-3 px-4 text-right">
                            {renderCostInput(projection, item)}
                          </td>
                        ))}
                      </tr>
                    ))}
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
                        {formatLakhs(y2.preTaxNetProfit)}
                      </td>
                      <td className="py-3.5 px-4 text-right text-[#059669]">
                        {formatLakhs(y3.preTaxNetProfit)}
                      </td>
                    </tr>
                    <tr className="bg-emerald-50/40 font-bold">
                      <td className="py-3.5 px-4 text-[#0F172A]">
                        Post-Tax Net Profit (25% Illustrative Tax)
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right ${
                          y1.postTaxNetProfit >= 0 ? "text-[#059669]" : "text-amber-700"
                        }`}
                      >
                        {formatLakhs(y1.postTaxNetProfit)}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right ${
                          y2.postTaxNetProfit >= 0 ? "text-[#059669]" : "text-amber-700"
                        }`}
                      >
                        {formatLakhs(y2.postTaxNetProfit)}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right ${
                          y3.postTaxNetProfit >= 0 ? "text-[#059669]" : "text-amber-700"
                        }`}
                      >
                        {formatLakhs(y3.postTaxNetProfit)}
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
                        {formatLakhs(y2.profitSharePerPartner)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {formatLakhs(y3.profitSharePerPartner)}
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

        {/* TAB 5: LIVE SUPABASE BUG TRACKER */}
        {activeTab === "bugs" && (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-[#2563EB]" />
                  <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
                    Booqed Admin Portal Bug Tracker
                  </h2>
                </div>
                <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
                  Secure issue tracking with live Supabase updates.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {bugUpdatedAt && (
                  <span className="text-[11px] text-[#64748B] tabular-nums">
                    Updated {bugUpdatedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                )}
                <button
                  type="button"
                  onClick={refreshBugTracker}
                  disabled={bugStatus === "loading" || !session}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#475569] transition hover:bg-slate-50 disabled:cursor-wait disabled:opacity-60"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${bugStatus === "loading" ? "animate-spin" : ""}`}
                  />
                  Refresh
                </button>
                {session && (
                  <button
                    type="button"
                    onClick={() => setShowBugForm((visible) => !visible)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                  >
                    {showBugForm ? "Cancel" : "+ Add Issue"}
                  </button>
                )}
              </div>
            </div>

            {!session && (
              <div className="mx-auto max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6">
                <h3 className="text-base font-bold text-[#0F172A]">
                  {authMode === "signup" ? "Create tracker account" : "Sign in to manage issues"}
                </h3>
                <p className="mt-1 text-xs text-[#64748B]">
                  Authentication protects issue creation and updates.
                </p>
                <form onSubmit={handleAuth} className="mt-4 space-y-3">
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(event) => setAuthEmail(event.target.value)}
                    placeholder="Email"
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={authPassword}
                    onChange={(event) => setAuthPassword(event.target.value)}
                    placeholder="Password"
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                  />
                  {authError && <p className="text-xs text-red-600">{authError}</p>}
                  {authNotice && <p className="text-xs text-[#059669]">{authNotice}</p>}
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full rounded-lg bg-[#2563EB] px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {authBusy ? "Please wait..." : authMode === "signup" ? "Create account" : "Sign in"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode((mode) => (mode === "signup" ? "signin" : "signup"));
                      setAuthError("");
                    }}
                    className="w-full text-xs font-semibold text-[#2563EB]"
                  >
                    {authMode === "signup" ? "Already have an account? Sign in" : "New here? Create an account"}
                  </button>
                </form>
              </div>
            )}

            {session && (
              <>
                <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-xs">
                  <span className="text-[#64748B]">
                    Signed in as <strong className="text-[#0F172A]">{session.user.email}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="font-semibold text-[#2563EB]"
                  >
                    Sign out
                  </button>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: "Total Bugs", value: bugMetrics.total, accent: "text-[#0F172A]" },
                    { label: "Open Bugs", value: bugMetrics.open, accent: "text-[#2563EB]" },
                    {
                      label: "Critical / High",
                      value: bugMetrics.criticalOrHigh,
                      accent: "text-red-600",
                    },
                    {
                      label: "Resolution Rate",
                      value: `${bugMetrics.resolutionRate.toFixed(1)}%`,
                      accent: "text-[#059669]",
                    },
                  ].map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5"
                    >
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                        {metric.label}
                      </span>
                      <div className={`mt-2 text-2xl font-bold tabular-nums ${metric.accent}`}>
                        {bugStatus === "loading" && bugRows.length === 0 ? "—" : metric.value}
                      </div>
                    </div>
                  ))}
                </div>

                {showBugForm && (
                  <form
                    onSubmit={handleCreateBug}
                    className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-[#0F172A]">Add New Issue</h3>
                      <p className="text-xs text-[#64748B]">Create a bug in the shared Supabase tracker.</p>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {[
                        ["id", "Bug ID", "ADMN-012", "text"],
                        ["dateReported", "Date Reported", "", "date"],
                        ["reporter", "Reporter", "Your name", "text"],
                        ["module", "Module", "System Settings", "text"],
                        ["assignedDev", "Assigned Developer", "Unassigned", "text"],
                      ].map(([key, label, placeholder, type]) => (
                        <label key={key} className="text-xs font-semibold text-[#475569]">
                          {label}
                          <input
                            type={type}
                            required={key !== "assignedDev"}
                            value={bugForm[key]}
                            onChange={(event) =>
                              setBugForm((form) => ({ ...form, [key]: event.target.value }))
                            }
                            placeholder={placeholder}
                            className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-normal outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                          />
                        </label>
                      ))}
                      <label className="text-xs font-semibold text-[#475569]">
                        Severity
                        <select
                          value={bugForm.severity}
                          onChange={(event) =>
                            setBugForm((form) => ({ ...form, severity: event.target.value }))
                          }
                          className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-normal"
                        >
                          {["Low", "Medium", "High", "Critical"].map((value) => (
                            <option key={value}>{value}</option>
                          ))}
                        </select>
                      </label>
                      <label className="text-xs font-semibold text-[#475569]">
                        Status
                        <select
                          value={bugForm.status}
                          onChange={(event) =>
                            setBugForm((form) => ({ ...form, status: event.target.value }))
                          }
                          className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-normal"
                        >
                          {["Open", "In Progress", "Pending", "Resolved", "Ready for QA", "Closed"].map(
                            (value) => (
                              <option key={value}>{value}</option>
                            )
                          )}
                        </select>
                      </label>
                      <label className="text-xs font-semibold text-[#475569]">
                        Priority
                        <select
                          value={bugForm.priority}
                          onChange={(event) =>
                            setBugForm((form) => ({ ...form, priority: event.target.value }))
                          }
                          className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-normal"
                        >
                          {["P0 - Immediate", "P1 - High", "P2 - Medium", "P3 - Low"].map(
                            (value) => (
                              <option key={value}>{value}</option>
                            )
                          )}
                        </select>
                      </label>
                    </div>
                    <label className="block text-xs font-semibold text-[#475569]">
                      Summary
                      <textarea
                        required
                        rows={3}
                        value={bugForm.summary}
                        onChange={(event) =>
                          setBugForm((form) => ({ ...form, summary: event.target.value }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-normal outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                      />
                    </label>
                    {bugFormError && <p className="text-xs text-red-600">{bugFormError}</p>}
                    <button
                      type="submit"
                      disabled={bugFormBusy}
                      className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                    >
                      {bugFormBusy ? "Saving..." : "Save Issue"}
                    </button>
                  </form>
                )}
              </>
            )}

            {bugStatus === "error" && (
              <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <div className="text-xs text-red-800">
                  <strong className="block">Supabase tracker error</strong>
                  {bugError}
                </div>
              </div>
            )}

            {session && <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
              <div className="flex flex-col gap-3 border-b border-[#E2E8F0] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#0F172A]">Current Issues</h3>
                  <p className="text-xs text-[#64748B]">
                    {filteredBugs.length} of {bugRows.length} issues shown
                  </p>
                </div>
                <input
                  type="search"
                  value={bugQuery}
                  onChange={(event) => setBugQuery(event.target.value)}
                  placeholder="Search bug ID, module, severity..."
                  aria-label="Search bug tracker"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0F172A] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 sm:w-72"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]">
                      <th className="px-4 py-3 font-semibold">Bug</th>
                      <th className="px-4 py-3 font-semibold">Module</th>
                      <th className="min-w-72 px-4 py-3 font-semibold">Summary</th>
                      <th className="px-4 py-3 font-semibold">Severity</th>
                      <th className="px-4 py-3 font-semibold">Priority</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Owner</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {bugStatus === "loading" && bugRows.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-10 text-center text-[#64748B]">
                          Loading live bug data...
                        </td>
                      </tr>
                    ) : filteredBugs.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-10 text-center text-[#64748B]">
                          No issues match this search.
                        </td>
                      </tr>
                    ) : (
                      filteredBugs.map((bug) => (
                        <tr key={bug.id} className="hover:bg-slate-50/70">
                          <td className="whitespace-nowrap px-4 py-3">
                            <div className="font-bold text-[#0F172A]">{bug.id}</div>
                            <div className="mt-0.5 text-[11px] text-[#64748B]">{bug.date}</div>
                          </td>
                          <td className="px-4 py-3 text-[#475569]">{bug.module}</td>
                          <td className="px-4 py-3 text-[#334155]">{bug.summary}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full px-2 py-1 font-semibold ${
                                bug.severity === "Critical"
                                  ? "bg-red-100 text-red-700"
                                  : bug.severity === "High"
                                  ? "bg-orange-100 text-orange-700"
                                  : bug.severity === "Medium"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {bug.severity}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-[#475569]">
                            {bug.priority}
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={bug.status}
                              onChange={(event) => handleBugStatusChange(bug.id, event.target.value)}
                              aria-label={`Update status for ${bug.id}`}
                              className="rounded-lg border border-[#CBD5E1] bg-white px-2 py-1.5 font-semibold text-[#2563EB] outline-none focus:border-[#2563EB]"
                            >
                              {["Open", "In Progress", "Pending", "Resolved", "Ready for QA", "Closed"].map(
                                (value) => (
                                  <option key={value}>{value}</option>
                                )
                              )}
                            </select>
                          </td>
                          <td className="px-4 py-3 text-[#475569]">
                            {bug.assignedDev || "Unassigned"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>}
          </section>
        )}

        {/* TAB 6: LIVE SUPABASE API & INFRASTRUCTURE TRACKER */}
        {activeTab === "infrastructure" && (
          <section className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Server className="h-5 w-5 text-[#2563EB]" />
                  <h2 className="text-lg font-bold text-[#0F172A] sm:text-xl">
                    API &amp; Infrastructure Tracker
                  </h2>
                </div>
                <p className="mt-1 text-xs text-[#64748B] sm:text-sm">
                  Live service costs and renewal inventory. Passwords and tokens are intentionally excluded.
                </p>
              </div>
              {session && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={loadInfrastructure}
                    disabled={infraStatus === "loading"}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#475569] disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${infraStatus === "loading" ? "animate-spin" : ""}`}
                    />
                    Refresh
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowInfraForm((visible) => !visible)}
                    className="rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white"
                  >
                    {showInfraForm ? "Cancel" : "+ Add Service"}
                  </button>
                </div>
              )}
            </div>

            {!session && (
              <div className="mx-auto max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6">
                <h3 className="text-base font-bold text-[#0F172A]">Sign in to manage infrastructure</h3>
                <p className="mt-1 text-xs text-[#64748B]">
                  Use the same account as the bug tracker.
                </p>
                <form onSubmit={handleAuth} className="mt-4 space-y-3">
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(event) => setAuthEmail(event.target.value)}
                    placeholder="Email"
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={authPassword}
                    onChange={(event) => setAuthPassword(event.target.value)}
                    placeholder="Password"
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                  />
                  {authError && <p className="text-xs text-red-600">{authError}</p>}
                  {authNotice && <p className="text-xs text-[#059669]">{authNotice}</p>}
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full rounded-lg bg-[#2563EB] px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {authBusy ? "Please wait..." : authMode === "signup" ? "Create account" : "Sign in"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode((mode) => (mode === "signup" ? "signin" : "signup"));
                      setAuthError("");
                      setAuthNotice("");
                    }}
                    className="w-full text-xs font-semibold text-[#2563EB]"
                  >
                    {authMode === "signup"
                      ? "Already have an account? Sign in"
                      : "New here? Create an account"}
                  </button>
                </form>
              </div>
            )}

            {session && (
              <>
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  {[
                    { label: "Active Services", value: infrastructureMetrics.active },
                    {
                      label: "Monthly Burn (USD)",
                      value: `$${infrastructureMetrics.monthlyUsd.toFixed(2)}`,
                    },
                    {
                      label: "Monthly Burn (INR)",
                      value: `₹${infrastructureMetrics.monthlyInr.toLocaleString("en-IN", {
                        maximumFractionDigits: 2,
                      })}`,
                    },
                    { label: "Renewals in 30 Days", value: infrastructureMetrics.renewalSoon },
                  ].map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5"
                    >
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                        {metric.label}
                      </span>
                      <div className="mt-2 text-2xl font-bold tabular-nums text-[#0F172A]">
                        {infraStatus === "loading" && infraRows.length === 0 ? "—" : metric.value}
                      </div>
                    </div>
                  ))}
                </div>

                {showInfraForm && (
                  <form
                    onSubmit={handleCreateInfrastructure}
                    className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-[#0F172A]">Add Infrastructure Service</h3>
                      <p className="text-xs text-[#64748B]">
                        Store a credential reference only—never paste passwords or API keys.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {[
                        ["serviceName", "Service / Provider", "Figma Make AI", "text"],
                        ["entryDate", "Entry Date", "", "date"],
                        ["category", "Category", "Other", "text"],
                        ["consoleUrl", "Console URL", "https://...", "url"],
                        ["credentialReference", "Credential Reference", "Password Manager / Vault", "text"],
                        ["accountEmail", "Account Email", "account@example.com", "text"],
                        ["enteredCost", "Entered Cost", "20", "number"],
                        ["nextRenewalDate", "Next Renewal", "", "date"],
                        ["paidBy", "Paid By", "Your name", "text"],
                      ].map(([key, label, placeholder, type]) => (
                        <label key={key} className="text-xs font-semibold text-[#475569]">
                          {label}
                          <input
                            type={type}
                            required={["serviceName", "category", "enteredCost"].includes(key)}
                            value={infraForm[key]}
                            onChange={(event) =>
                              setInfraForm((form) => ({ ...form, [key]: event.target.value }))
                            }
                            placeholder={placeholder}
                            className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-normal outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                          />
                        </label>
                      ))}
                      {[
                        ["environment", "Environment", ["Development", "Production", "Both"]],
                        ["billingCycle", "Billing Cycle", ["Monthly", "Annual"]],
                        ["inputCurrency", "Currency", ["USD", "INR"]],
                        [
                          "renewalStatus",
                          "Renewal Status",
                          ["Active", "Pending", "Expiring Soon", "Renewed", "Cancelled"],
                        ],
                      ].map(([key, label, options]) => (
                        <label key={key} className="text-xs font-semibold text-[#475569]">
                          {label}
                          <select
                            value={infraForm[key]}
                            onChange={(event) =>
                              setInfraForm((form) => ({ ...form, [key]: event.target.value }))
                            }
                            className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-normal"
                          >
                            {options.map((option) => (
                              <option key={option}>{option}</option>
                            ))}
                          </select>
                        </label>
                      ))}
                    </div>
                    <label className="block text-xs font-semibold text-[#475569]">
                      Notes
                      <textarea
                        rows={2}
                        value={infraForm.notes}
                        onChange={(event) =>
                          setInfraForm((form) => ({ ...form, notes: event.target.value }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-normal outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                      />
                    </label>
                    {infraFormError && <p className="text-xs text-red-600">{infraFormError}</p>}
                    <button
                      type="submit"
                      disabled={infraFormBusy}
                      className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                    >
                      {infraFormBusy ? "Saving..." : "Save Service"}
                    </button>
                  </form>
                )}

                <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
                  <div className="flex flex-col gap-3 border-b border-[#E2E8F0] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-[#0F172A]">Current Services</h3>
                      <p className="text-xs text-[#64748B]">
                        {filteredInfrastructure.length} of {infraRows.length} services shown
                      </p>
                    </div>
                    <input
                      type="search"
                      value={infraQuery}
                      onChange={(event) => setInfraQuery(event.target.value)}
                      placeholder="Search service, category, owner..."
                      aria-label="Search infrastructure tracker"
                      className="w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-xs outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 sm:w-72"
                    />
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs tabular-nums">
                      <thead>
                        <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]">
                          <th className="px-4 py-3 font-semibold">Service</th>
                          <th className="px-4 py-3 font-semibold">Category</th>
                          <th className="px-4 py-3 font-semibold">Monthly Cost</th>
                          <th className="px-4 py-3 font-semibold">Renewal</th>
                          <th className="px-4 py-3 font-semibold">Status</th>
                          <th className="px-4 py-3 font-semibold">Owner</th>
                          <th className="px-4 py-3 font-semibold">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F1F5F9]">
                        {infraStatus === "loading" && infraRows.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="px-4 py-10 text-center text-[#64748B]">
                              Loading infrastructure...
                            </td>
                          </tr>
                        ) : filteredInfrastructure.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="px-4 py-10 text-center text-[#64748B]">
                              No services match this search.
                            </td>
                          </tr>
                        ) : (
                          filteredInfrastructure.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50/70">
                              <td className="min-w-52 px-4 py-3">
                                {item.consoleUrl ? (
                                  <a
                                    href={item.consoleUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-bold text-[#2563EB] hover:underline"
                                  >
                                    {item.serviceName}
                                  </a>
                                ) : (
                                  <span className="font-bold text-[#0F172A]">{item.serviceName}</span>
                                )}
                                <div className="mt-0.5 text-[11px] text-[#64748B]">
                                  {item.environment} • {item.accountEmail || "No account email"}
                                </div>
                              </td>
                              <td className="px-4 py-3 text-[#475569]">{item.category}</td>
                              <td className="whitespace-nowrap px-4 py-3">
                                <div className="font-semibold text-[#0F172A]">
                                  ${Number(item.monthlyCostUsd).toFixed(2)}
                                </div>
                                <div className="text-[11px] text-[#64748B]">
                                  ₹{Number(item.monthlyCostInr).toLocaleString("en-IN", {
                                    maximumFractionDigits: 2,
                                  })}
                                </div>
                              </td>
                              <td className="whitespace-nowrap px-4 py-3 text-[#475569]">
                                {item.nextRenewalDate || "Not set"}
                              </td>
                              <td className="px-4 py-3">
                                <select
                                  value={item.renewalStatus}
                                  onChange={(event) =>
                                    handleInfrastructureStatusChange(item.id, event.target.value)
                                  }
                                  aria-label={`Update renewal status for ${item.serviceName}`}
                                  className="rounded-lg border border-[#CBD5E1] bg-white px-2 py-1.5 font-semibold text-[#2563EB]"
                                >
                                  {["Active", "Pending", "Expiring Soon", "Renewed", "Cancelled"].map(
                                    (value) => (
                                      <option key={value}>{value}</option>
                                    )
                                  )}
                                </select>
                              </td>
                              <td className="px-4 py-3 text-[#475569]">{item.paidBy || "—"}</td>
                              <td className="px-4 py-3">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteInfrastructure(item.id)}
                                  className="font-semibold text-red-600"
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {infraStatus === "error" && (
              <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <div className="text-xs text-red-800">
                  <strong className="block">Infrastructure tracker error</strong>
                  {infraError}
                </div>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}