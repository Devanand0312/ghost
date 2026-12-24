"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { API, APP } from "../api";

const messages: Record<number, string> = {
  400: "Use a valid email and a password of 6+ characters",
  401: "Wrong email or password",
  409: "Email already used",
};

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(path: string) {
    try {
      const res = await fetch(`${API}/auth/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        return setError(messages[res.status] ?? "Something went wrong");
      }
      const data = await res.json();
      localStorage.setItem("token", data.token);
      router.push("/");
    } catch {
      setError("Cannot reach the server. Is the backend running?");
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl items-center p-4">
      <div className="card grid w-full p-0 md:grid-cols-2">
        <div className="hidden flex-col justify-between rounded-l-2xl bg-sand p-8 md:flex">
          <p className="font-serif text-2xl font-bold">
            {APP} <span className="label text-rust">[Ledger]</span>
          </p>
          <h2 className="font-serif text-3xl font-bold">
            A calmer way to keep your daily spends.
          </h2>
          <p className="label">[Private]</p>
        </div>

        <div className="flex flex-col gap-3 p-6 md:p-8">
          <h1 className="font-serif text-3xl font-bold">Welcome to {APP}</h1>
          <p className="label">[Email address]</p>
          <input
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <p className="label">[Password]</p>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="text-rust">{error}</p>}
          <button className="btn" onClick={() => submit("login")}>
            Sign in to ledger
          </button>
          <button
            className="font-mono underline"
            onClick={() => submit("register")}
          >
            Create a ledger
          </button>
        </div>
      </div>
    </main>
  );
}