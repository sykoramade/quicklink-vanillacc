"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatDate, truncateUrl } from "@/lib/utils";

interface LinkItem {
  id: string;
  slug: string;
  originalUrl: string;
  createdAt: Date;
  clickCount: number;
}

interface LinkListProps {
  initialLinks: LinkItem[];
}

export function LinkList({ initialLinks }: LinkListProps) {
  const [links, setLinks] = useState(initialLinks);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const router = useRouter();

  const baseUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "";

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this link? This cannot be undone.")) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(`/api/links/${id}`, { method: "DELETE" });
      if (res.ok) {
        setLinks((prev) => prev.filter((l) => l.id !== id));
        router.refresh();
      } else {
        const data = await res.json();
        alert(data.error ?? "Failed to delete link");
      }
    } catch {
      alert("Failed to delete link");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleCopy(slug: string, id: string) {
    const shortUrl = `${baseUrl}/${slug}`;
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // fallback
      const el = document.createElement("input");
      el.value = shortUrl;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  }

  if (links.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center">
        <div className="text-4xl mb-3">🔗</div>
        <p className="text-slate-600 font-medium mb-1">No links yet</p>
        <p className="text-slate-400 text-sm">
          Create your first short link using the form above.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {links.map((link) => (
        <div
          key={link.id}
          className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center gap-3"
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-blue-600 font-semibold text-sm">
                {baseUrl}/{link.slug}
              </span>
              <span className="text-xs text-slate-400">
                {link.clickCount} click{link.clickCount !== 1 ? "s" : ""}
              </span>
            </div>
            <p className="text-slate-500 text-sm truncate">
              {truncateUrl(link.originalUrl)}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Created {formatDate(link.createdAt)}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => handleCopy(link.slug, link.id)}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
            >
              {copiedId === link.id ? "Copied!" : "Copy"}
            </button>
            <Link
              href={`/dashboard/${link.id}`}
              className="px-3 py-1.5 text-xs border border-blue-200 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
            >
              Analytics
            </Link>
            <button
              onClick={() => handleDelete(link.id)}
              disabled={deletingId === link.id}
              className="px-3 py-1.5 text-xs border border-red-200 rounded-lg text-red-600 hover:bg-red-50 disabled:opacity-50 transition-colors"
            >
              {deletingId === link.id ? "..." : "Delete"}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
