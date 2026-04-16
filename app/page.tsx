import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const session = await getServerSession(authOptions);

  if (session) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center">
        <div className="mb-8">
          <h1 className="text-5xl font-bold text-slate-900 mb-4">
            Quick<span className="text-blue-600">Link</span>
          </h1>
          <p className="text-xl text-slate-600 mb-2">
            Shorten URLs. Track clicks. Stay in control.
          </p>
          <p className="text-slate-500">
            Create short, memorable links and see exactly how many people are clicking them.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <div className="grid grid-cols-3 gap-6 mb-8 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-1">7x</div>
              <div className="text-sm text-slate-500">Shorter URLs</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-1">Real-time</div>
              <div className="text-sm text-slate-500">Analytics</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-1">Custom</div>
              <div className="text-sm text-slate-500">Slugs</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/register"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Get Started Free
            </Link>
            <Link
              href="/login"
              className="px-6 py-3 bg-white text-blue-600 border-2 border-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="text-2xl mb-2">🔗</div>
            <h3 className="font-semibold text-slate-800 mb-1">Instant Shortening</h3>
            <p className="text-sm text-slate-500">Paste any URL and get a short link instantly.</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="text-2xl mb-2">📊</div>
            <h3 className="font-semibold text-slate-800 mb-1">Click Analytics</h3>
            <p className="text-sm text-slate-500">See daily click trends over the last 7 days.</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="text-2xl mb-2">✏️</div>
            <h3 className="font-semibold text-slate-800 mb-1">Custom Slugs</h3>
            <p className="text-sm text-slate-500">Create branded, memorable short links.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
