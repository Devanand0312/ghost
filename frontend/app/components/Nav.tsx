"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { APP } from "../api";

const links = [
  { href: "/", label: "Overview" },
  { href: "/budgets", label: "Budgets" },
  { href: "/insights", label: "Insights" },
  { href: "/add", label: "Add" },
];

const mobile =
  "fixed inset-x-0 bottom-0 z-10 flex justify-around border-t py-3";
const desktop =
  "md:static md:justify-end md:gap-8 md:border-b md:border-t-0 md:px-8 md:py-4";

export default function Nav() {
  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!localStorage.getItem("email")) router.push("/login");
  }, [router]);

  function logout() {
    localStorage.removeItem("email");
    router.push("/login");
  }

  return (
    <nav className={`${mobile} ${desktop} border-forest/20 bg-cream font-mono text-sm`}>
      <span className="hidden font-serif text-2xl md:mr-auto md:block">
        {APP} <span className="label text-rust">[Ledger]</span>
      </span>
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={path === l.href ? "text-rust underline" : ""}
        >
          {l.label}
        </Link>
      ))}
      <button onClick={logout}>Logout</button>
    </nav>
  );
}