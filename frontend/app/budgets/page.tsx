"use client";
import { useEffect, useState } from "react";
import Nav from "../components/Nav";
import { API, CATEGORIES } from "../api";

type Budget = { category: string; monthly_limit: number; spent: number };
type Entry = {
  id: number;
  title: string;
  amount: number;
  category: string;
  created_at: string;
};

export default function Budgets() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(`${API}/reports/budgets`).then((r) => r.json()).then(setBudgets);
    fetch(`${API}/expenses`).then((r) => r.json()).then(setEntries);
  }, []);

  const shown = entries.filter(
    (e) =>
      (filter === "All" || e.category === filter) &&
      (e.title + e.category).toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
        <h1 className="font-serif text-3xl font-bold">Monthly Envelopes</h1>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {budgets.map((b) => {
            const used = b.spent / b.monthly_limit;
            const near = used > 0.8;
            return (
              <div key={b.category} className="card">
                <p className="font-semibold">{b.category}</p>
                <p className="text-sm">
                  ₹{(b.monthly_limit - b.spent).toFixed(2)} left of ₹{b.monthly_limit}
                </p>
                <div className="mt-2 h-2 rounded-full bg-forest/10">
                  <div
                    className={near ? "h-2 rounded-full bg-rust" : "h-2 rounded-full bg-forest"}
                    style={{ width: `${Math.min(100, used * 100)}%` }}
                  />
                </div>
                <p className={near ? "label mt-2 text-rust" : "label mt-2"}>
                  {near ? "[Nearing cap]" : "[On track]"}
                </p>
              </div>
            );
          })}
        </div>

        <div className="space-y-3">
          <p className="label">[Transaction log] [{shown.length} entries]</p>
          <input
            className="input rounded-full"
            placeholder="Search merchants or categories"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            {["All", ...CATEGORIES].map((c) => (
              <button
                key={c}
                className={filter === c ? "chip chip-on" : "chip"}
                onClick={() => setFilter(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="card p-0">
            {shown.map((e) => (
              <div
                key={e.id}
                className="flex justify-between border-b border-forest/10 p-4"
              >
                <div>
                  <p>{e.title}</p>
                  <p className="label">
                    [{e.category}] {new Date(e.created_at).toLocaleDateString()}
                  </p>
                </div>
                <p className="font-mono">-₹{e.amount}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}