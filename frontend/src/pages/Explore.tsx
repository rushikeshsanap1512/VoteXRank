import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import Navbar from "../components/Navbar";
import { CATEGORIES, formatTimeRemaining, voteModeLabel } from "../types";
import type { ListSummary, User } from "../types";

export default function Explore() {
  const [user, setUser] = useState<User | null>(null);
  const [lists, setLists] = useState<ListSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [slowLoad, setSlowLoad] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<"trending" | "votes" | "newest">("trending");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    api<User>("/auth/me")
      .then(setUser)
      .catch(() => {
        localStorage.removeItem("token");
        setUser(null);
      });
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setSlowLoad(false);

    const timer = window.setTimeout(() => {
      if (active) setSlowLoad(true);
    }, 3000);

    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (category !== "All") params.set("category", category);
    params.set("sort", sort);

    api<ListSummary[]>(`/lists?${params.toString()}`)
      .then((data) => {
        if (active) setLists(data);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load polls");
        }
      })
      .finally(() => {
        window.clearTimeout(timer);
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search, category, sort]);

  function handleLogout() {
    localStorage.removeItem("token");
    setUser(null);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6]">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="w-full flex-1 px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Clean Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E7E5E4] pb-6">
          <div className="space-y-1">
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#18181B]">
              Explore Live Polls
            </h1>
            <p className="text-sm text-[#57534E]">
              Vote instantly with no account required. Every leaderboard updates in real time.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search polls or room code..."
              className="w-full sm:w-64 h-9 px-3 text-sm bg-white border border-[#E7E5E4] rounded-lg text-[#18181B] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#18181B]"
            />
            <select
              value={sort}
              onChange={(e) =>
                setSort(e.target.value as "trending" | "votes" | "newest")
              }
              aria-label="Sort polls"
              className="h-9 px-3 text-sm bg-white border border-[#E7E5E4] rounded-lg text-[#18181B] focus:outline-none focus:border-[#18181B]"
            >
              <option value="trending">Trending</option>
              <option value="votes">Most Voted</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {["All", ...CATEGORIES].map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`h-8 px-3.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#18181B] text-white border-[#18181B]"
                    : "bg-white text-[#57534E] border-[#E7E5E4] hover:border-[#D6D3D1] hover:text-[#18181B]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Polls Grid */}
        {loading ? (
          <div className="bg-white border border-[#E7E5E4] rounded-xl p-10 text-center space-y-2">
            <p className="text-sm font-medium text-[#18181B]">Loading polls...</p>
            {slowLoad && (
              <p className="text-xs text-[#78716C]">
                Render free-tier backend is waking up. This can take 20-40 seconds on the first visit.
              </p>
            )}
          </div>
        ) : error ? (
          <div className="bg-white border border-red-200 rounded-xl p-6 text-sm text-red-700">
            {error}
          </div>
        ) : lists.length === 0 ? (
          <div className="bg-white border border-[#E7E5E4] rounded-xl p-12 text-center space-y-4">
            <div className="space-y-1">
              <p className="text-base font-semibold text-[#18181B]">
                No polls found
              </p>
              <p className="text-sm text-[#57534E]">
                {search || category !== "All"
                  ? "Try clearing your search query or choosing All categories."
                  : "Be the first to start a live ranked poll."}
              </p>
            </div>
            <Link
              to="/create"
              className="inline-flex h-9 px-4 items-center text-sm font-medium text-white bg-[#18181B] rounded-lg hover:bg-[#27272A]"
            >
              + Create Poll
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {lists.map((poll) => {
              const expiryLabel = formatTimeRemaining(poll.expiresAt);
              return (
                <Link
                  key={poll.id}
                  to={`/r/${poll.code}`}
                  className="group bg-white border border-[#E7E5E4] rounded-xl p-5 hover:border-[#0F766E] transition-colors flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 font-medium bg-[#F5F5F4] text-[#57534E] rounded">
                          {poll.category}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[#57534E]">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              poll.isClosed ? "bg-[#A8A29E]" : "bg-[#0F766E]"
                            }`}
                          />
                          {poll.isClosed ? "Closed" : "Live"}
                        </span>
                      </div>
                      <span className="font-code text-[#78716C] group-hover:text-[#0F766E] transition-colors">
                        {poll.code}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-[17px] font-semibold leading-snug text-[#18181B] group-hover:text-[#0F766E] transition-colors">
                        {poll.title}
                      </h2>
                      {poll.description && (
                        <p className="text-sm text-[#57534E] mt-1 line-clamp-2">
                          {poll.description}
                        </p>
                      )}
                    </div>

                    {poll.topItem && !poll.hideResultsUntilVoted ? (
                      <div className="bg-[#FAF9F6] border border-[#E7E5E4] rounded-lg px-3 py-2 flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#18181B] truncate">
                          <span className="font-semibold text-[#0F766E] mr-1.5">
                            #1
                          </span>
                          {poll.topItem.name}
                        </span>
                        <span className="font-code text-[#57534E] shrink-0">
                          {poll.topItem.score}{" "}
                          {poll.voteMode === "RANKED" ? "pts" : poll.topItem.score === 1 ? "vote" : "votes"}
                        </span>
                      </div>
                    ) : (
                      <div className="bg-[#FAF9F6] border border-[#E7E5E4] rounded-lg px-3 py-2 text-xs text-[#78716C]">
                        {poll.hideResultsUntilVoted
                          ? "Results hidden until you vote"
                          : `${poll.itemCount} options · Be the first to vote`}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#F5F5F4] flex items-center justify-between text-xs text-[#78716C]">
                    <span>
                      {poll.uniqueVoters}{" "}
                      {poll.uniqueVoters === 1 ? "voter" : "voters"} ·{" "}
                      {voteModeLabel(poll.voteMode, poll.maxChoices)}
                    </span>
                    <span>{expiryLabel || `by ${poll.owner.name}`}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
