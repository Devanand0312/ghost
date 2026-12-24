"use client";
import { useEffect, useState } from "react";
import Nav from "../components/Nav";
import { call } from "../api";

type Data = {
  total: number;
  dailyAvg: number;
  categories: { category: string; total: number }[];
  topMerchant: { title: string; visits: number; total: number } | null;
};

export default function Insights() {
  const [data, setData] = useState<Data | null>(null);

  useEffect(() => {
    call("/reports/insights").then((r) => r.json()).then(setData);
  }, []);

  if (!data) return <Nav />;

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-5xl space-y-4 p-4 md:p-8">
        <p className="label">[Total spent this month]</p>
        <p className="font-serif text-5xl font-bold">₹{data.total.toFixed(2)}</p>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="card space-y-3 md:col-span-2">
            <p className="font-semibold">Spending by Category</p>
            {data.categories.length === 0 && <p>No spending this month yet.</p>}
            {data.categories.map((c) => {
              const percent = (c.total / data.total) * 100;
              return (
                <div key={c.category}>
                  <div className="flex justify-between text-sm">
                    <span>{c.category}</span>
                    <span className="font-mono">
                      ₹{c.total.toFixed(2)} · {percent.toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-forest/10">
                    <div
                      className="h-2 rounded-full bg-forest"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-4">
            <div className="card">
              <p className="label">[Daily avg]</p>
              <p className="font-serif text-3xl font-bold">
                ₹{data.dailyAvg.toFixed(2)}
              </p>
            </div>
            <div className="card">
              <p className="label">[Top merchant]</p>
              {data.topMerchant ? (
                <>
                  <p className="font-serif text-2xl font-bold">
                    {data.topMerchant.title}
                  </p>
                  <p className="text-sm">
                    {data.topMerchant.visits} visits · ₹{data.topMerchant.total}
                  </p>
                </>
              ) : (
                <p className="text-sm">Nothing yet.</p>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}