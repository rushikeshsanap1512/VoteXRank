import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import Navbar from "../components/Navbar";
import { CATEGORIES } from "../types";
import type { User, Visibility, VoteMode } from "../types";

export default function CreatePoll() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("Tech");
  const [voteMode, setVoteMode] = useState<VoteMode>("SINGLE");
  const [maxChoices, setMaxChoices] = useState(2);
  const [visibility, setVisibility] = useState<Visibility>("PUBLIC");
  const [expiresIn, setExpiresIn] = useState<"never" | "1h" | "24h" | "7d">(
    "never"
  );
  const [hideResultsUntilVoted, setHideResultsUntilVoted] = useState(false);
  const [allowOptionAdd, setAllowOptionAdd] = useState(false);
  const [options, setOptions] = useState<string[]>(["", "", ""]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setCheckingAuth(false);
      return;
    }
    api<User>("/auth/me")
      .then(setUser)
      .catch(() => {
        localStorage.removeItem("token");
        setUser(null);
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    setUser(null);
  }

  function updateOption(idx: number, value: string) {
    setOptions((prev) => prev.map((opt, i) => (i === idx ? value : opt)));
  }

  function addOption() {
    if (options.length >= 15) return;
    setOptions((prev) => [...prev, ""]);
  }

  function removeOption(idx: number) {
    if (options.length <= 2) return;
    setOptions((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const cleanedOptions = options.map((o) => o.trim()).filter(Boolean);
    if (cleanedOptions.length < 2) {
      setError("Please enter at least 2 options.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await api<{ id: number; code: string }>("/lists", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || undefined,
          category,
          voteMode,
          maxChoices: voteMode === "MULTIPLE" ? maxChoices : 1,
          visibility,
          hideResultsUntilVoted,
          allowOptionAdd,
          expiresIn,
          items: cleanedOptions,
        }),
      });
      navigate(`/r/${created.code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create poll");
    } finally {
      setSubmitting(false);
    }
  }

  const modeCards: { id: VoteMode; title: string; desc: string }[] = [
    {
      id: "SINGLE",
      title: "Single Choice",
      desc: "Each voter picks 1 option. Clicking another switches their vote.",
    },
    {
      id: "MULTIPLE",
      title: "Multiple Choice",
      desc: "Voters can select up to your chosen maximum number of options.",
    },
    {
      id: "RANKED",
      title: "Ranked Choice",
      desc: "Voters rank top 3 choices (1st = 3 pts, 2nd = 2 pts, 3rd = 1 pt).",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6]">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6 space-y-1">
          <Link
            to="/"
            className="text-xs font-medium text-[#57534E] hover:text-[#18181B]"
          >
            &larr; Back to Explore
          </Link>
          <h1 className="font-editorial text-3xl font-semibold text-[#18181B] pt-1">
            Create a New Poll
          </h1>
          <p className="text-sm text-[#57534E]">
            Configure how people vote, then share the room code or QR link.
          </p>
        </div>

        {checkingAuth ? (
          <div className="bg-white border border-[#E7E5E4] rounded-xl p-8 text-center text-sm text-[#57534E]">
            Loading...
          </div>
        ) : !user ? (
          <div className="bg-white border border-[#E7E5E4] rounded-xl p-8 text-center space-y-4">
            <h2 className="text-lg font-semibold text-[#18181B]">
              Sign in to create a poll
            </h2>
            <p className="text-sm text-[#57534E] max-w-md mx-auto">
              Voting is always open to everyone without an account. Log in to create, close, export, and manage your own polls.
            </p>
            <div className="flex items-center justify-center gap-2.5">
              <Link
                to="/signup"
                className="h-9 px-4 inline-flex items-center text-sm font-medium text-white bg-[#18181B] rounded-lg hover:bg-[#27272A]"
              >
                Create Account
              </Link>
              <Link
                to="/login"
                className="h-9 px-4 inline-flex items-center text-sm font-medium text-[#18181B] bg-white border border-[#E7E5E4] rounded-lg hover:bg-[#F5F5F4]"
              >
                Log in
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#E7E5E4] rounded-2xl p-6 sm:p-8 space-y-6"
          >
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
                {error}
              </div>
            )}

            {/* Question Details */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#18181B]">
                  Poll Question
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Best Backend Framework for Startups"
                  required
                  maxLength={120}
                  className="w-full h-11 px-3.5 text-sm bg-[#FAF9F6] border border-[#E7E5E4] rounded-lg focus:outline-none focus:bg-white focus:border-[#18181B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[1fr_180px] gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#18181B]">
                    Description (optional)
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add short context for voters"
                    maxLength={300}
                    className="w-full h-10 px-3.5 text-sm bg-[#FAF9F6] border border-[#E7E5E4] rounded-lg focus:outline-none focus:bg-white focus:border-[#18181B]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#18181B]">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-10 px-3 text-sm bg-[#FAF9F6] border border-[#E7E5E4] rounded-lg focus:outline-none focus:bg-white focus:border-[#18181B]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Options Builder */}
            <div className="space-y-2.5 pt-2 border-t border-[#F5F5F4]">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-[#18181B]">
                  Options (minimum 2)
                </label>
                {options.length < 15 && (
                  <button
                    type="button"
                    onClick={addOption}
                    className="text-xs font-medium text-[#0F766E] hover:text-[#115E59] cursor-pointer"
                  >
                    + Add option
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-7 text-xs font-code text-[#78716C] text-right shrink-0">
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => updateOption(idx, e.target.value)}
                      placeholder={`Option ${idx + 1}`}
                      maxLength={120}
                      className="flex-1 h-10 px-3.5 text-sm bg-[#FAF9F6] border border-[#E7E5E4] rounded-lg focus:outline-none focus:bg-white focus:border-[#18181B]"
                    />
                    {options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(idx)}
                        aria-label={`Remove option ${idx + 1}`}
                        className="h-10 px-3 text-xs text-[#78716C] border border-[#E7E5E4] rounded-lg hover:text-red-600 hover:border-red-200 cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Voting Mode */}
            <div className="space-y-3 pt-2 border-t border-[#F5F5F4]">
              <label className="block text-xs font-medium text-[#18181B]">
                Voting Mode
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {modeCards.map((m) => {
                  const selected = voteMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setVoteMode(m.id)}
                      className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                        selected
                          ? "bg-[#F0FDFA] border-[#0F766E]"
                          : "bg-white border-[#E7E5E4] hover:border-[#D6D3D1]"
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#18181B]">
                        {m.title}
                      </div>
                      <p className="text-xs text-[#57534E] mt-1 leading-relaxed">
                        {m.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              {voteMode === "MULTIPLE" && (
                <div className="flex items-center gap-3 pt-1">
                  <label className="text-xs text-[#57534E]">
                    Maximum selections per voter:
                  </label>
                  <select
                    value={maxChoices}
                    onChange={(e) => setMaxChoices(Number(e.target.value))}
                    className="h-8 px-2.5 text-xs bg-white border border-[#E7E5E4] rounded-md"
                  >
                    {[2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n} options
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Visibility, Timer & Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#F5F5F4]">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#18181B]">
                  Visibility
                </label>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value as Visibility)}
                  className="w-full h-10 px-3 text-sm bg-[#FAF9F6] border border-[#E7E5E4] rounded-lg"
                >
                  <option value="PUBLIC">Public (shown on Explore feed)</option>
                  <option value="UNLISTED">Unlisted (link or room code only)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#18181B]">
                  Auto-Close Timer
                </label>
                <select
                  value={expiresIn}
                  onChange={(e) =>
                    setExpiresIn(e.target.value as "never" | "1h" | "24h" | "7d")
                  }
                  className="w-full h-10 px-3 text-sm bg-[#FAF9F6] border border-[#E7E5E4] rounded-lg"
                >
                  <option value="never">No time limit</option>
                  <option value="1h">Close after 1 hour</option>
                  <option value="24h">Close after 24 hours</option>
                  <option value="7d">Close after 7 days</option>
                </select>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[#F5F5F4]">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hideResultsUntilVoted}
                  onChange={(e) => setHideResultsUntilVoted(e.target.checked)}
                  className="mt-0.5 accent-[#0F766E]"
                />
                <span>
                  <span className="block text-sm font-medium text-[#18181B]">
                    Hide results until voted
                  </span>
                  <span className="block text-xs text-[#57534E]">
                    Prevents bias by revealing percentages and rankings only after a vote is cast.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowOptionAdd}
                  onChange={(e) => setAllowOptionAdd(e.target.checked)}
                  className="mt-0.5 accent-[#0F766E]"
                />
                <span>
                  <span className="block text-sm font-medium text-[#18181B]">
                    Allow signed-in voters to add options
                  </span>
                  <span className="block text-xs text-[#57534E]">
                    Keep off if you want a fixed set of choices.
                  </span>
                </span>
              </label>
            </div>

            <div className="pt-3 flex items-center justify-end gap-3">
              <Link
                to="/"
                className="h-10 px-4 inline-flex items-center text-sm font-medium text-[#57534E] bg-white border border-[#E7E5E4] rounded-lg hover:text-[#18181B]"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="h-10 px-6 text-sm font-medium text-white bg-[#18181B] rounded-lg hover:bg-[#27272A] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? "Publishing..." : "Publish Poll"}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
