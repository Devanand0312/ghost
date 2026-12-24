"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Nav from "../components/Nav";
import { call, CATEGORIES } from "../api";

const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"];

export default function AddExpense() {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  function press(k: string) {
    if (k === "⌫") return setAmount(amount.slice(0, -1));
    if (k === "." && amount.includes(".")) return;
    setAmount(amount + k);
  }

  async function save() {
    if (!(Number(amount) > 0) || !title.trim()) {
      return setError("Enter an amount and a merchant or note");
    }
    try {
      await call("/expenses", "POST", {
        title,
        amount: Number(amount),
        category,
      });
      router.push("/budgets");
    } catch {
      setError("Could not save. Try again.");
    }
  }

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-4xl p-4 md:p-8">
        <div className="card grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <p className="label">[Amount]</p>
            <p className="font-serif text-5xl font-bold">₹{amount || "0"}</p>
            <div className="flex gap-2">
              {[10, 20, 50, 100].map((n) => (
                <button key={n} className="chip" onClick={() => setAmount(String(n))}>
                  ₹{n}
                </button>
              ))}
            </div>
            <p className="label">[Category]</p>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  className={category === c ? "chip chip-on" : "chip"}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <p className="label">[Merchant or note]</p>
            <input
              className="input"
              placeholder="e.g. Canteen"
              value={title}
              maxLength={60}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {keys.map((k) => (
                <button key={k} className="chip py-3 font-mono" onClick={() => press(k)}>
                  {k}
                </button>
              ))}
            </div>
            {error && <p className="text-rust">{error}</p>}
            <button className="btn w-full" onClick={save}>
              Log ₹{amount || "0"} Expense
            </button>
          </div>
        </div>
      </main>
    </>
  );
}
