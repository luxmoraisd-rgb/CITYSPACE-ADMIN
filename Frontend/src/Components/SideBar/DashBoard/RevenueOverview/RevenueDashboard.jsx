import { useState } from "react";
import Navbar from "../../../NavBar/Navbar/navbar.jsx";
import { dashboardCategories } from "../managementData.js";
import "./RevenueDashboard.css";

const revenueByPeriod = {
  "7 days": {
    total: 89245,
    average: 12749,
    growth: "3.6%",
    commission: "₹10,709",
    refunded: "₹1,245",
    chart: [60, 75, 85, 68, 92, 80, 100],
  },
  "30 days": {
    total: 382756,
    average: 12759,
    growth: "8.6%",
    commission: "₹45,931",
    refunded: "₹5,358",
    chart: [65, 64, 73, 75, 75, 91, 63, 79, 89, 71, 89, 73, 66, 68, 88, 74, 86, 86],
  },
  "90 days": {
    total: 1021560,
    average: 11351,
    growth: "12.3%",
    commission: "₹1,22,587",
    refunded: "₹14,302",
    chart: [50, 60, 65, 70, 80, 75, 85, 90, 75, 80, 88, 70, 85, 95, 82, 90, 100, 88],
  },
};

const paymentMethods = [
  { name: "UPI", amount: "₹1,83,723", share: 48 },
  { name: "Cards", amount: "₹1,41,619", share: 37 },
  { name: "Net banking", amount: "₹42,103", share: 11 },
  { name: "Wallets", amount: "₹15,311", share: 4 },
];

const transactions = [
  { name: "Successful", count: 43, share: 86 },
  { name: "Pending", count: 5, share: 10 },
  { name: "Failed", count: 2, share: 4 },
];

function getRecentMonthlyRevenue() {
  const date = new Date();
  const amounts = [21000, 24600, 29200, 31800, 35600, 382756];

  return amounts.map((amount, index) => {
    const month = new Date(date.getFullYear(), date.getMonth() - 5 + index, 1);
    return {
      month: new Intl.DateTimeFormat("en", { month: "short" }).format(month),
      amount: `₹${(amount / 1000).toFixed(1)}K`,
      height: Math.round((amount / amounts[amounts.length - 1]) * 100),
    };
  });
}

const monthlyRevenue = getRecentMonthlyRevenue();

function PeriodFilter({ period, onChange }) {
  return (
    <div className="revenue-period-filter" aria-label="Select report period">
      {Object.keys(revenueByPeriod).map((item) => (
        <button
          type="button"
          key={item}
          className={period === item ? "selected" : ""}
          aria-pressed={period === item}
          onClick={() => onChange(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

function RevenueChart({ period, data }) {
  return (
    <section className="revenue-card" aria-label="Revenue chart">
      <div className="revenue-header">
        <div>
          <h3>Total Revenue</h3>
          <strong>{data.total.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })}</strong>
        </div>
        <span className="revenue-growth">▲ {data.growth} vs previous {period}</span>
      </div>

      <div className="revenue-chart-area">
        <div className="revenue-grid-lines" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((line) => <span key={line} />)}
        </div>
        <span className="revenue-average">
          Average {data.average.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })}
        </span>
        <div className="revenue-bars">
          {data.chart.map((value, index) => (
            <div className="revenue-bar-column" key={`${period}-${index}`}>
              <span
                className="revenue-bar"
                style={{ height: `${value}%`, "--bar-index": index }}
                title={`Revenue activity: ${value}%`}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="revenue-chart-labels">
        <span>Start of {period}</span>
        <span>Today</span>
      </div>
    </section>
  );
}

function SummaryCards({ period, data }) {
  const summaries = [
    { title: "Average transaction", value: "₹8,901", description: "Revenue per successful transaction" },
    { title: "Daily average", value: data.average.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }), description: `Average daily earnings · ${period}` },
    { title: "Platform commission", value: data.commission, description: "12% of total revenue" },
    { title: "Refunded", value: data.refunded, description: "Refunds during this period" },
  ];

  return (
    <section className="revenue-summary-grid" aria-label="Revenue summary">
      {summaries.map((item) => (
        <article className="revenue-summary-card" key={item.title}>
          <h3>{item.title}</h3>
          <strong>{item.value}</strong>
          <p>{item.description}</p>
        </article>
      ))}
    </section>
  );
}

function ProgressPanel({ title, items, valueKey, label }) {
  return (
    <section className="revenue-bottom-card">
      <h3>{title}</h3>
      <div className="revenue-progress-list">
        {items.map((item, index) => (
          <div className="revenue-progress-row" key={item.name}>
            <span>{item.name}</span>
            <div
              className="revenue-progress-track"
              role="progressbar"
              aria-label={`${item.name} ${label}`}
              aria-valuenow={item.share}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span
                style={{ width: `${item.share}%`, "--chart-index": index }}
              />
            </div>
            <small>{item[valueKey]}</small>
          </div>
        ))}
      </div>
    </section>
  );
}

function MonthlyRevenue() {
  return (
    <section className="revenue-bottom-card monthly-card">
      <h3>Monthly revenue · last 6 months</h3>
      <div className="monthly-chart">
        {monthlyRevenue.map((item, index) => (
          <div className="month-column" key={item.month}>
            <small>{item.amount}</small>
            <span
              className="month-bar"
              style={{ height: `${item.height}%`, "--bar-index": index }}
            />
            <span>{item.month}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function RevenueDashboard({ email = "", onSelectCategory, onLogout }) {
  const [period, setPeriod] = useState("30 days");
  const [search, setSearch] = useState("");
  const data = revenueByPeriod[period];

  return (
    <div className="revenue-dashboard">
      <Navbar
        email={email}
        categories={dashboardCategories}
        activeCategory="Total Revenue"
        searchValue={search}
        suggestions={dashboardCategories}
        onSearchChange={setSearch}
        onSelectCategory={onSelectCategory}
        onLogout={onLogout}
      />
      <main className="revenue-main">
        <header className="revenue-heading">
          <div>
            <h1>Revenue Overview</h1>
            <p>Revenue summaries and payment activity · Sample data</p>
          </div>
          <PeriodFilter period={period} onChange={setPeriod} />
        </header>
        <RevenueChart period={period} data={data} />
        <SummaryCards period={period} data={data} />
        <div className="revenue-bottom-grid">
          <ProgressPanel title="Revenue by payment method" items={paymentMethods} valueKey="amount" label="share" />
          <ProgressPanel title="Transactions by status" items={transactions} valueKey="count" label="share" />
          <MonthlyRevenue />
        </div>
      </main>
    </div>
  );
}
