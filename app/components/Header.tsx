"use client";
import Link from "next/link";
import { useState } from "react";
import { CURRENCIES, type Code } from "@/lib/currency";
import { useCurrency } from "./CurrencyProvider";
import Image from "next/image";

export default function Header() {
  const { code, setCode, showPicker } = useCurrency();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  return (
    <header className="border-b border-slate-200 bg-white">
     <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-5 sm:py-3">
      <div className="flex items-center justify-between">
      
        <Link href="/" className="flex items-center gap-2 text-xl font-extrabold">
          <Image src="/logo.jpeg" alt="" width={38} height={28} priority />
          <span>
            Ditch<span className="text-green-700">Paid</span>
          </span>
        </Link>
        <button
          type="button"
          aria-label={menu ? "Close menu" : "Open menu"}
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg sm:hidden"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d={menu ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"}
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        </button>
        </div>
       
       
       
        <nav className={`${menu ? "flex" : "hidden"} flex-col items-stretch gap-2 pb-2 sm:flex sm:flex-row sm:flex-wrap sm:items-center sm:pb-0`}>
          <Link href="/" onClick={() => setMenu(false)}className="pill">Browse</Link>
          <Link href="/categories"onClick={() => setMenu(false)} className="pill">Categories</Link>
          <Link href="/calculator"onClick={() => setMenu(false)} className="pill">
            <span className="sm:hidden">Calculator</span>
            <span className="hidden sm:inline">Savings calculator</span>
          </Link>
          <Link href="/submit"onClick={() => setMenu(false)} className="inline-flex min-h-11 items-center justify-center rounded-lg border-[1.5px] border-slate-900 bg-transparent px-5 text-[15px] font-semibold text-slate-900 transition hover:bg-slate-900 hover:text-white active:scale-[0.98]">
            Submit a tool
          </Link>
          
          <div className={showPicker ? "relative" : "hidden"}>
            <button
              className="pill"
              onClick={() => setOpen(!open)}
              aria-haspopup="listbox"
              aria-expanded={open}
            >
              {code} ▾
            </button>
            {open && (
              <>
                <button
                  aria-label="Close currency list"
                  className="fixed inset-0 z-10 cursor-default"
                  onClick={() => setOpen(false)}
                />
                <ul className="pop absolute right-0 top-14 z-20 max-h-80 w-64 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                  {(Object.keys(CURRENCIES) as Code[]).map((c) => (
                    <li key={c}>
                      <button
                        onClick={() => {
                          setCode(c);
                          setOpen(false);
                        }}
                        className={`flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-left font-semibold ${
                          c === code ? "bg-green-100 text-green-900" : "hover:bg-slate-100"
                        }`}
                      >
                        <span>{c} · {CURRENCIES[c].name}</span>
                        <span>{CURRENCIES[c].symbol}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}