"use client";
import { useEffect, useState } from "react";

type Expense = { id: number; title: string; amount: number; category: string };

const API = "http://localhost:3000/expenses";

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [total, setTotal] = useState(0);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");

  async function load() {
    const res = await fetch(API);
    const data = await res.json();
    setExpenses(data.expenses);
    setTotal(data.total);
  }

  useEffect(() => {
    load();
  }, []);

  async function addExpense() {
    if (!title || !amount) return;
    await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, amount: Number(amount), category }),
    });
    setTitle("");
    setAmount("");
    await load();
  }

  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-3xl font-bold underline">Expense Tracker</h1>

      <div className="mt-6 space-y-2">
        <input
          className="w-full rounded border p-2"
          placeholder="What did you spend on?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className="w-full rounded border p-2"
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <select
          className="w-full rounded border p-2"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>Food</option>
          <option>Travel</option>
          <option>Books</option>
          <option>Other</option>
        </select>
        <button
          className="w-full rounded bg-blue-600 p-2 text-white"
          onClick={addExpense}
        >
          Add expense
        </button>
      </div>

      <ul className="mt-6 space-y-2">
        {expenses.map((e) => (
          <li key={e.id} className="flex justify-between rounded border p-3">
            <span>
              {e.title} ({e.category})
            </span>
            <span>₹{e.amount}</span>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-xl font-bold">Total: ₹{total}</p>
    </main>
  );
}