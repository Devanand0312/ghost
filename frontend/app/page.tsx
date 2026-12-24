"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "./components/Nav";
import { call } from "./api";

type Day = { day: string; total: number };
type Entry = { id: number; title: string; amount: number; category: string };

const big = "font-serif text-5xl font-bold";

export default function Overview() {
  const [week, setWeek] = useState({ cap: 650, spent: 0, days: [] as Day[] });
  const [entries, setEntries] = useState<Entry[]>([]);
  const [cap, setCap] = useState("");

  function load() {
    call("/reports/overview").then((r) => r.json()).then(setWeek);
    call("/expenses").then((r) => r.json()).then(setEntries);
  }

  useEffect(load, []);

  async function repeat(e: Entry) {
    await call("/expenses", "POST", {
      title: e.title,
      amount: e.amount,
      category: e.category,
    });
    load();
  }

  async function saveCap() {
    if (!(Number(cap) > 0)) return;
    await call("/reports/cap", "PUT", { cap: Number(cap) });
    setCap("");
    load();
  }

  const over = week.spent > week.cap;
  const left = Math.max(0, week.cap - week.spent);
  const percent = Math.min(100, (week.spent / week.cap) * 100);
  const max = Math.max(...week.days.map((d) => d.total), 1);

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-5xl space-y-4 p-4 md:p-8">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="card md:col-span-2">
            <p className="label">[Safe to spend this week]</p>
            <p className={over ? `${big} text-rust` : big}>
              ₹{left.toFixed(2)}
            </p>
            <p>
              {over ? "Over your weekly cap" : `of ₹${week.cap} weekly cap`}
            </p>
            <div className="mt-3 h-2 rounded-full bg-forest/10">
              <div
                className={over ? "h-2 rounded-full bg-rust" : "h-2 rounded-full bg-forest"}
                style={{ width: `${percent}%` }}
              />
            </div>
            <p className="label mt-2">₹{week.spent.toFixed(2)} spent</p>
            <div className="mt-4 flex gap-2">
              <input
                className="input p-2"
                type="number"
                placeholder="Change weekly cap"
                value={cap}
                onChange={(e) => setCap(e.target.value)}
              />
              <button className="chip" onClick={saveCap}>
                Save
              </button>
            </div>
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
            {entries.length === 0 && (
              <p className="text-sm">Log an expense to see it here.</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="card">
            <p className="font-semibold">7-Day Pace</p>
            <div className="mt-4 flex h-32 items-end gap-2">
              {week.days.map((d) => (
                <div key={d.day} className="flex-1 text-center">
                  <div
                    className="mx-auto w-6 rounded bg-forest"
                    style={{ height: `${Math.max(4, (d.total / max) * 100)}px` }}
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
            {entries.length === 0 && <p className="mt-2 text-sm">No entries yet.</p>}
          </div>
        </div>

        <Link href="/add" className="btn inline-block bg-rust">
          + Log expense
        </Link>
      </main>
    </>
  );
}