import * as XLSX from "xlsx";
import {
  ASSET_FIELDS, totalAssets, netWorth, mfProfit, stocksProfit,
  amortizedMonthly, monthlyExpenseTotal, savingsRate, n,
} from "./calc";
import { sortMonthsAsc, sortMonthsDesc } from "./months";

function monthRows(state) {
  return sortMonthsDesc(state.monthly).map((r) => ({
    Month: r.month,
    "Property (Tracked) Rs L": n(r.propertyTracked),
    "Property (Other) Rs L": n(r.propertyOther),
    "Mutual Funds Rs L": n(r.mf),
    "MF Invested Rs L": r.mfInvested ?? "",
    "MF Profit Rs L": mfProfit(r) ?? "",
    "Stocks Rs L": n(r.stocks),
    "Stocks Invested Rs L": r.stocksInvested ?? "",
    "Stocks Profit Rs L": stocksProfit(r) ?? "",
    "PPF Rs L": n(r.ppf),
    "EPF Rs L": n(r.epf),
    "Bank FD Rs L": n(r.bankFd),
    "Emergency Fund Rs L": n(r.emergencyFund),
    "Backup Salary Rs L": n(r.backupSalary),
    "Total Assets Rs L": totalAssets(r),
    "Loan Outstanding Rs L": n(r.loanOutstanding),
    "Net Worth Rs L": netWorth(r),
    "Salary Income Rs L": r.salaryIncome ?? "",
    "Other Inflow Rs L": r.otherInflow ?? "",
  }));
}

function dashboardRows(state) {
  const rows = sortMonthsAsc(state.monthly).map((r) => ({ ...r, assets: totalAssets(r), net: netWorth(r) }));
  const latest = rows[rows.length - 1];
  const prev = rows[rows.length - 2];
  if (!latest) return { summary: [], allocation: [], expenseSplit: [] };
  const momChange = prev ? latest.net - prev.net : "";
  const latestExpRec = state.expenseMonthly.find((e) => e.month === latest.month);
  const expTotal = monthlyExpenseTotal(latestExpRec, state.expenseFixed);
  const rate = savingsRate(latest, expTotal);

  const summary = [
    { Metric: "Latest month", Value: latest.month },
    { Metric: "Net Worth (Rs L)", Value: latest.net },
    { Metric: "Total Assets (Rs L)", Value: latest.assets },
    { Metric: "Loan Outstanding (Rs L)", Value: n(latest.loanOutstanding) },
    { Metric: "MoM Change (Rs L)", Value: momChange },
    { Metric: "Savings Rate", Value: rate === null ? "" : `${(rate * 100).toFixed(1)}%` },
  ];

  const allocation = ASSET_FIELDS
    .map((f) => ({ Category: f.label, "Value (Rs L)": n(latest[f.key]) }))
    .filter((d) => d["Value (Rs L)"] !== 0);

  const amortized = amortizedMonthly(state.expenseFixed);
  const expenseSplit = latestExpRec
    ? [
        { Category: "Rent", "Amount (Rs)": n(latestExpRec.rent) },
        { Category: "EMI", "Amount (Rs)": n(latestExpRec.emi) },
        { Category: "Groceries + Travel + Other", "Amount (Rs)": n(latestExpRec.groceries) },
        { Category: "Amortised annual (Car/Insurance/Education)", "Amount (Rs)": amortized },
      ]
    : [];

  return { summary, allocation, expenseSplit };
}

function sheetFromRows(rows, startRow = 0) {
  return XLSX.utils.json_to_sheet(rows, { origin: startRow });
}

export function exportWorkbook(state) {
  const wb = XLSX.utils.book_new();

  // Dashboard sheet: summary + allocation + expense split stacked with headers
  const { summary, allocation, expenseSplit } = dashboardRows(state);
  const wsDash = XLSX.utils.json_to_sheet(summary);
  XLSX.utils.sheet_add_aoa(wsDash, [[], ["Current allocation"]], { origin: -1 });
  XLSX.utils.sheet_add_json(wsDash, allocation, { origin: -1, skipHeader: false });
  XLSX.utils.sheet_add_aoa(wsDash, [[], ["Latest month expenses"]], { origin: -1 });
  XLSX.utils.sheet_add_json(wsDash, expenseSplit, { origin: -1, skipHeader: false });
  wsDash["!cols"] = [{ wch: 34 }, { wch: 16 }];
  XLSX.utils.book_append_sheet(wb, wsDash, "Dashboard");

  // Monthly Tracker sheet
  const wsTracker = XLSX.utils.json_to_sheet(monthRows(state));
  wsTracker["!cols"] = new Array(18).fill({ wch: 16 });
  XLSX.utils.book_append_sheet(wb, wsTracker, "Monthly Tracker");

  // Expenses sheet: fixed items + monthly log stacked
  const fixedRows = state.expenseFixed.map((i) => ({
    Item: i.name, "Annual Amount (Rs)": n(i.annualAmount),
    "Monthly Equivalent (Rs)": n(i.annualAmount) / 12, Notes: i.notes || "",
  }));
  const amortized = amortizedMonthly(state.expenseFixed);
  const monthlyRows = sortMonthsDesc(state.expenseMonthly).map((e) => ({
    Month: e.month, "Rent (Rs)": e.rent ?? "", "EMI (Rs)": e.emi ?? "",
    "Groceries+Travel+Other (Rs)": e.groceries ?? "",
    "Amortised Annual (Rs)": amortized,
    "Total Expenses (Rs)": monthlyExpenseTotal(e, state.expenseFixed),
  }));
  const wsExp = XLSX.utils.json_to_sheet(fixedRows);
  XLSX.utils.sheet_add_aoa(wsExp, [[], ["Monthly expense log"]], { origin: -1 });
  XLSX.utils.sheet_add_json(wsExp, monthlyRows, { origin: -1, skipHeader: false });
  wsExp["!cols"] = [{ wch: 30 }, { wch: 16 }, { wch: 18 }, { wch: 30 }, { wch: 16 }, { wch: 16 }];
  XLSX.utils.book_append_sheet(wb, wsExp, "Expenses");

  // Insurance sheet
  const insRows = state.insurance.map((p) => ({
    "Policy Type": p.type, Provider: p.provider || "",
    "Sum Assured (Rs)": p.sumAssured ?? "", "Current Value (Rs)": p.currentValue ?? "", "Premium (Rs/yr)": p.premium ?? "",
    Frequency: p.frequency || "", "Next Due": p.nextDue || "", Notes: p.notes || "",
  }));
  const wsIns = XLSX.utils.json_to_sheet(insRows);
  wsIns["!cols"] = [{ wch: 20 }, { wch: 18 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 12 }, { wch: 14 }, { wch: 34 }];
  XLSX.utils.book_append_sheet(wb, wsIns, "Insurance");

  const today = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `Ledger_Export_${today}.xlsx`);
}
