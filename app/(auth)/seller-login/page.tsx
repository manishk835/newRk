"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/providers/AuthProvider";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function SellerLoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (!identifier.trim() || !password) {
      setError("Enter your registered email/phone and password");
      return;
    }

    setLoading(true);
    try {
      const csrfResponse = await fetch(`${API_URL}/api/auth/csrf`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!csrfResponse.ok) throw new Error("Could not initialize secure session");
      const csrfData = await csrfResponse.json();

      const response = await fetch(`${API_URL}/api/auth/seller-login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfData.csrfToken,
        },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Seller login failed");

      await refreshUser();
      router.replace("/seller");
    } catch (err: any) {
      setError(err?.message || "Unable to sign in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-black flex items-center justify-center px-4">
      <form onSubmit={submit} className="w-full max-w-md bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-3xl p-8 space-y-5">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-black dark:text-white">RK<span className="text-[#F5A623]">Fashion</span></h1>
          <p className="text-sm text-gray-500 mt-2">Seller portal</p>
        </div>
        <h2 className="text-2xl font-semibold text-black dark:text-white">Seller Sign In</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Only approved seller accounts can access the dashboard.</p>
        {error && <div role="alert" className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</div>}
        <label className="block text-sm font-medium text-black dark:text-white">
          Email or mobile number
          <input required value={identifier} onChange={(e) => setIdentifier(e.target.value)} autoComplete="username" className="mt-2 w-full border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-black dark:text-white px-4 py-3 rounded-xl" />
        </label>
        <label className="block text-sm font-medium text-black dark:text-white">
          Password
          <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className="mt-2 w-full border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-black dark:text-white px-4 py-3 rounded-xl" />
        </label>
        <button disabled={loading} className="w-full bg-black dark:bg-white text-white dark:text-black py-3 rounded-xl font-semibold disabled:opacity-60">
          {loading ? "Signing in..." : "Sign in to Seller Dashboard"}
        </button>
        <p className="text-center text-sm text-gray-500">
          Not a seller yet? <a href="/for-vendors" className="text-[#F5A623] hover:underline">Apply here</a>
        </p>
        <p className="text-center text-sm"><a href="/login" className="text-gray-500 hover:underline">Customer sign in</a></p>
      </form>
    </main>
  );
}
