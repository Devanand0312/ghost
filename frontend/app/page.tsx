"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "./components/Nav";
import { API } from "./api";

type Day = { day: string; total: number };
type Entry = { id: number; title: string; amount: number; category: string };

export default function Overview() {
  const [week, setWeek] = useState({ cap: 650, spent: 0, days: [] as Day[] });
  const [entries, setEntries] = useState<Entry[]>([]);

  function load() {
    fetch(`${API}/reports/overview`).then((r) => r.json()).then(setWeek);
    fetch(`${API}/expenses`).then((r) => r.json()).then(setEntries);
  }

  useEffect(load, []);

  async function repeat(e: Entry) {
    await fetch(`${API}/expenses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: e.title,
        amount: e.amount,
        category: e.category,
      }),
    });
    load();
  }

  const left = week.cap - week.spent;
  const percent = Math.min(100, (week.spent / week.cap) * 100);
  const max = Math.max(...week.days.map((d) => d.total), 1);

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-5xl space-y-4 p-4 md:p-8">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="card md:col-span-2">
            <p className="label">[Safe to spend this week]</p>
            <p className="font-serif text-5xl font-bold">₹{left.toFixed(2)}</p>
            <p>of ₹{week.cap} weekly cap</p>
            <div className="mt-3 h-2 rounded-full bg-forest/10">
              <div
                className="h-2 rounded-full bg-forest"
                style={{ width: `${percent}%` }}
              />
            </div>
            <p className="label mt-2">₹{week.spent.toFixed(2)} spent</p>
          </div>

          <div className="card">
            <p className="font-semibold">Quick Repeat</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {entries.slice(0, 3).map((e) => (
                <button key={e.id} className="chip" onClick={() => repeat(e)}>
                  {e.title} · ₹{e.amount}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="card">
            <p className="font-semibold">7-Day Pace</p>
            <div className="mt-4 flex h-32 items-end gap-2">
              {week.days.map((d) => (
                <div key={d.day} className="flex-1 text-center">
                  <div
                    className="rounded bg-forest"
                    style={{ height: `${(d.total / max) * 100}px` }}
                  />
                  <p className="label">{d.day}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <p className="label">[Recent entries]</p>
            {entries.slice(0, 4).map((e) => (
              <div key={e.id} className="flex justify-between border-b border-forest/10 py-2">
                <span>
                  {e.title} <span className="label">[{e.category}]</span>
                </span>
                <span className="font-mono">-₹{e.amount}</span>
              </div>
            ))}
          </div>
        </div>

        <Link href="/add" className="btn inline-block bg-rust">
          + Log expense
        </Link>
      </main>
    </>
  );
}