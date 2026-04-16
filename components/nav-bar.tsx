"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";

interface NavBarProps {
  user: {
    name?: string | null;
    email?: string | null;
  };
}

export function NavBar({ user }: NavBarProps) {
  return (
    <nav className="bg-white border-b border-slate-200">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/dashboard" className="text-xl font-bold text-slate-900">
          Quick<span className="text-blue-600">Link</span>
        </Link>

        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-500 hidden sm:block">
            {user.name ?? user.email}
          </span>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="text-sm text-slate-600 hover:text-slate-900 font-medium"
          >
            Sign Out
          </button>
        </div>
      </div>
    </nav>
  );
}
