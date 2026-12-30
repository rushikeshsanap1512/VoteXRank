import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import LogoMark from "../components/LogoMark";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const data = await api<{ token: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem("token", data.token);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col">
      <header className="h-14 w-full bg-[#FAF9F6] border-b border-[#E7E5E4] px-6 flex items-center">
        <a
          href="/"
          className="flex items-center gap-2.5 text-[#18181B] hover:opacity-85"
        >
          <LogoMark size={26} />
          <span className="text-[15px] font-semibold tracking-tight">
            VoteXRank
          </span>
        </a>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E7E5E4] rounded-2xl p-7 w-full max-w-sm space-y-4"
        >
          <div>
            <h1 className="font-editorial text-2xl font-semibold text-[#18181B]">
              Welcome back
            </h1>
            <p className="text-xs text-[#57534E] mt-1">
              Log in to create, manage, and export your ranked polls.
            </p>
          </div>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#18181B]">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full h-10 px-3 text-sm bg-[#FAF9F6] border border-[#E7E5E4] rounded-lg focus:outline-none focus:bg-white focus:border-[#18181B]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#18181B]">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
              className="w-full h-10 px-3 text-sm bg-[#FAF9F6] border border-[#E7E5E4] rounded-lg focus:outline-none focus:bg-white focus:border-[#18181B]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-10 text-sm font-medium text-white bg-[#18181B] rounded-lg hover:bg-[#27272A] disabled:opacity-60 cursor-pointer"
          >
            {submitting ? "Logging in..." : "Log in"}
          </button>

          <p className="text-xs text-center text-[#57534E]">
            Don&apos;t have an account?{" "}
            <Link
              to="/signup"
              className="text-[#0F766E] font-medium hover:underline"
            >
              Sign up
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
