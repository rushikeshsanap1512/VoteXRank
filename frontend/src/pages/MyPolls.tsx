import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, downloadCsvExport } from "../api";
import Navbar from "../components/Navbar";
import { formatTimeRemaining, voteModeLabel } from "../types";
import type { ListSummary, User } from "../types";

export default function MyPolls() {
  const [user, setUser] = useState<User | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [polls, setPolls] = useState<ListSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    api<User>("/auth/me")
      .then((u) => {
        setUser(u);
        setLoading(true);
        return api<ListSummary[]>("/lists?mine=true");
      })
      .then((data) => {
        if (data) setPolls(data);
      })
      .catch(() => {
        localStorage.removeItem("token");
        setUser(null);
      })
      .finally(() => {
        setCheckingAuth(false);
        setLoading(false);
      });
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    setUser(null);
    setPolls([]);
  }

  async function handleToggleClose(poll: ListSummary) {
    setError("");
    try {
      const updated = await api<{ isClosed: boolean }>(`/lists/${poll.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isClosed: !poll.isClosed }),
      });
      setPolls((prev) =>
        prev.map((p) =>
          p.id === poll.id ? { ...p, isClosed: updated.isClosed } : p
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update poll");
    }
  }

  async function handleReset(poll: ListSummary) {
    if (!window.confirm(`Reset all votes on "${poll.title}" to zero?`)) return;
    setError("");
    try {
      await api(`/lists/${poll.id}/reset`, { method: "POST" });
      setPolls((prev) =>
        prev.map((p) =>
          p.id === poll.id
            ? { ...p, totalVotes: 0, uniqueVoters: 0, topItem: null }
            : p
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset votes");
    }
  }

  async function handleDelete(poll: ListSummary) {
    if (
      !window.confirm(
        `Delete "${poll.title}" permanently? This removes all options and votes.`
      )
    ) {
      return;
    }
    setError("");
    try {
      await api(`/lists/${poll.id}`, { method: "DELETE" });
      setPolls((prev) => prev.filter((p) => p.id !== poll.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete poll");
    }
  }

  async function handleCopy(poll: ListSummary) {
    const url = `${window.location.origin}/r/${poll.code}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(poll.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setError("Could not copy link");
    }
  }

  async function handleExport(poll: ListSummary) {
    try {
      await downloadCsvExport(poll.id, poll.code);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed");
    }
  }

  const totalVoters = polls.reduce((sum, p) => sum + p.uniqueVoters, 0);
  const activeCount = polls.filter((p) => !p.isClosed).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6]">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="w-full flex-1 px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E7E5E4] pb-6">
          <div>
            <h1 className="font-editorial text-3xl font-semibold text-[#18181B]">
              My Polls
            </h1>
            <p className="text-sm text-[#57534E] mt-1">
              Manage your public and unlisted polls, close voting, or export results.
            </p>
          </div>
          {user && (
            <Link
              to="/create"
              className="h-9 px-4 inline-flex items-center text-sm font-medium text-white bg-[#18181B] rounded-lg hover:bg-[#27272A] self-start"
            >
              + Create Poll
            </Link>
          )}
        </div>

        {checkingAuth || loading ? (
          <div className="bg-white border border-[#E7E5E4] rounded-xl p-10 text-center text-sm text-[#57534E]">
            Loading your dashboard...
          </div>
        ) : !user ? (
          <div className="bg-white border border-[#E7E5E4] rounded-xl p-10 text-center space-y-4 max-w-lg mx-auto">
            <h2 className="text-lg font-semibold text-[#18181B]">
              Sign in to view your polls
            </h2>
            <p className="text-sm text-[#57534E]">
              Your creator dashboard shows both public and unlisted polls with CSV export and lifecycle controls.
            </p>
            <div className="flex items-center justify-center gap-2.5">
              <Link
                to="/login"
                className="h-9 px-4 inline-flex items-center text-sm font-medium text-white bg-[#18181B] rounded-lg hover:bg-[#27272A]"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="h-9 px-4 inline-flex items-center text-sm font-medium text-[#18181B] bg-white border border-[#E7E5E4] rounded-lg hover:bg-[#F5F5F4]"
              >
                Sign up
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Compact Summary Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white border border-[#E7E5E4] rounded-xl p-4">
                <p className="text-xs text-[#78716C]">Total Polls</p>
                <p className="text-2xl font-semibold text-[#18181B] mt-1 font-code">
                  {polls.length}
                </p>
              </div>
              <div className="bg-white border border-[#E7E5E4] rounded-xl p-4">
                <p className="text-xs text-[#78716C]">Active Now</p>
                <p className="text-2xl font-semibold text-[#0F766E] mt-1 font-code">
                  {activeCount}
                </p>
              </div>
              <div className="bg-white border border-[#E7E5E4] rounded-xl p-4">
                <p className="text-xs text-[#78716C]">Total Voters Reached</p>
                <p className="text-2xl font-semibold text-[#18181B] mt-1 font-code">
                  {totalVoters}
                </p>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
                {error}
              </div>
            )}

            {polls.length === 0 ? (
              <div className="bg-white border border-[#E7E5E4] rounded-xl p-10 text-center space-y-3">
                <p className="text-base font-semibold text-[#18181B]">
                  You haven&apos;t created any polls yet
                </p>
                <Link
                  to="/create"
                  className="inline-flex h-9 px-4 items-center text-sm font-medium text-white bg-[#18181B] rounded-lg hover:bg-[#27272A]"
                >
                  Create your first poll
                </Link>
              </div>
            ) : (
              <div className="bg-white border border-[#E7E5E4] rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[760px]">
                  <thead>
                    <tr className="border-b border-[#E7E5E4] bg-[#FAF9F6] text-xs font-medium text-[#78716C]">
                      <th className="py-3 px-4">Poll</th>
                      <th className="py-3 px-4">Code</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Voters</th>
                      <th className="py-3 px-4">Visibility</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F5F4] text-sm">
                    {polls.map((poll) => {
                      const expiry = formatTimeRemaining(poll.expiresAt);
                      return (
                        <tr key={poll.id} className="hover:bg-[#FAF9F6]/60">
                          <td className="py-3.5 px-4">
                            <Link
                              to={`/r/${poll.code}`}
                              className="font-medium text-[#18181B] hover:text-[#0F766E]"
                            >
                              {poll.title}
                            </Link>
                            <div className="text-xs text-[#78716C] mt-0.5">
                              {poll.category} ·{" "}
                              {voteModeLabel(poll.voteMode, poll.maxChoices)}
                              {expiry ? ` · ${expiry}` : ""}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-code text-xs text-[#0F766E]">
                            {poll.code}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full border ${
                                poll.isClosed
                                  ? "bg-[#F5F5F4] text-[#57534E] border-[#E7E5E4]"
                                  : "bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  poll.isClosed ? "bg-[#A8A29E]" : "bg-[#0F766E]"
                                }`}
                              />
                              {poll.isClosed ? "Closed" : "Live"}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-code text-xs text-[#18181B]">
                            {poll.uniqueVoters}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#57534E]">
                            {poll.visibility === "PUBLIC" ? "Public" : "Unlisted"}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center justify-end gap-1.5 text-xs">
                              <button
                                type="button"
                                onClick={() => handleCopy(poll)}
                                className="h-7 px-2.5 border border-[#E7E5E4] rounded-md bg-white hover:bg-[#F5F5F4] cursor-pointer"
                              >
                                {copiedId === poll.id ? "Copied" : "Copy"}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleExport(poll)}
                                className="h-7 px-2.5 border border-[#E7E5E4] rounded-md bg-white hover:bg-[#F5F5F4] cursor-pointer"
                              >
                                CSV
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleClose(poll)}
                                className="h-7 px-2.5 border border-[#E7E5E4] rounded-md bg-white hover:bg-[#F5F5F4] cursor-pointer"
                              >
                                {poll.isClosed ? "Reopen" : "Close"}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleReset(poll)}
                                className="h-7 px-2.5 border border-[#E7E5E4] rounded-md bg-white hover:bg-[#F5F5F4] cursor-pointer"
                              >
                                Reset
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(poll)}
                                className="h-7 px-2.5 border border-red-200 text-red-700 rounded-md bg-white hover:bg-red-50 cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
