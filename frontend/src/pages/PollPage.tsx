import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { io } from "socket.io-client";
import { api, API_URL, downloadCsvExport } from "../api";
import Navbar from "../components/Navbar";
import ShareModal from "../components/ShareModal";
import { formatTimeRemaining, voteModeLabel } from "../types";
import type { ListDetail, RankedItem, User } from "../types";

interface VoteResponse {
  myVotes: number[];
  myRanks: number[];
  items: RankedItem[];
  totalVotes: number;
  totalPoints: number;
  uniqueVoters: number;
}

export default function PollPage() {
  const { code, id } = useParams();
  const idOrCode = code || id || "";
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [poll, setPoll] = useState<ListDetail | null>(null);
  const [items, setItems] = useState<RankedItem[]>([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [totalPoints, setTotalPoints] = useState(0);
  const [uniqueVoters, setUniqueVoters] = useState(0);
  const [myVotes, setMyVotes] = useState<number[]>([]);
  const [myRanks, setMyRanks] = useState<number[]>([]);
  const [draftRanks, setDraftRanks] = useState<number[]>([]);
  const [isClosed, setIsClosed] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [connected, setConnected] = useState(false);
  const [viewerCount, setViewerCount] = useState(1);
  const [shareOpen, setShareOpen] = useState(false);

  const [newOption, setNewOption] = useState("");
  const [addingOption, setAddingOption] = useState(false);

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
    if (!idOrCode) return;
    let active = true;
    setLoading(true);
    setError("");

    api<ListDetail>(`/lists/${encodeURIComponent(idOrCode)}`)
      .then((data) => {
        if (!active) return;
        setPoll(data);
        setItems(data.items);
        setTotalVotes(data.totalVotes);
        setTotalPoints(data.totalPoints);
        setUniqueVoters(data.uniqueVoters);
        setMyVotes(data.myVotes);
        setMyRanks(data.myRanks);
        setDraftRanks(data.myRanks);
        setIsClosed(data.isClosed);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Poll not found");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [idOrCode]);

  useEffect(() => {
    if (!poll) return;
    const listId = poll.id;
    const socket = io(API_URL, { transports: ["websocket", "polling"] });

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("join-list", listId);
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    socket.on(
      "list-updated",
      (payload: {
        listId: number;
        items: RankedItem[];
        totalVotes: number;
        totalPoints: number;
        uniqueVoters: number;
        isClosed: boolean;
      }) => {
        if (payload.listId !== listId) return;
        setItems(payload.items);
        setTotalVotes(payload.totalVotes);
        setTotalPoints(payload.totalPoints);
        setUniqueVoters(payload.uniqueVoters);
        setIsClosed(payload.isClosed);
      }
    );

    socket.on("viewer-count", (payload: { listId: number; count: number }) => {
      if (payload.listId === listId) {
        setViewerCount(Math.max(1, payload.count));
      }
    });

    return () => {
      socket.emit("leave-list", listId);
      socket.disconnect();
    };
  }, [poll]);

  function handleLogout() {
    localStorage.removeItem("token");
    setUser(null);
  }

  function applyVoteResponse(res: VoteResponse) {
    setMyVotes(res.myVotes);
    setMyRanks(res.myRanks);
    setDraftRanks(res.myRanks);
    setItems(res.items);
    setTotalVotes(res.totalVotes);
    setTotalPoints(res.totalPoints);
    setUniqueVoters(res.uniqueVoters);
  }

  async function handleOptionClick(itemId: number) {
    if (!poll || isClosed || busy) return;
    setError("");

    if (poll.voteMode === "RANKED") {
      setDraftRanks((prev) => {
        const exists = prev.indexOf(itemId);
        if (exists !== -1) {
          return prev.filter((x) => x !== itemId);
        }
        const limit = Math.min(3, items.length);
        if (prev.length >= limit) {
          return [...prev.slice(0, limit - 1), itemId];
        }
        return [...prev, itemId];
      });
      return;
    }

    setBusy(true);
    try {
      const res = await api<VoteResponse>(`/lists/${poll.id}/vote`, {
        method: "POST",
        body: JSON.stringify({ itemId }),
      });
      applyVoteResponse(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not record vote");
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmitRanking() {
    if (!poll || isClosed || busy) return;
    setError("");
    setBusy(true);
    try {
      const res = await api<VoteResponse>(`/lists/${poll.id}/vote`, {
        method: "POST",
        body: JSON.stringify({ itemIds: draftRanks }),
      });
      applyVoteResponse(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save ranking");
    } finally {
      setBusy(false);
    }
  }

  async function handleAddOption(e: FormEvent) {
    e.preventDefault();
    if (!poll || !newOption.trim() || addingOption) return;
    setError("");
    setAddingOption(true);
    try {
      await api(`/lists/${poll.id}/items`, {
        method: "POST",
        body: JSON.stringify({ name: newOption.trim() }),
      });
      setNewOption("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add option");
    } finally {
      setAddingOption(false);
    }
  }

  async function handleDeleteOption(itemId: number) {
    setError("");
    try {
      await api(`/items/${itemId}`, { method: "DELETE" });
      setMyVotes((prev) => prev.filter((v) => v !== itemId));
      setMyRanks((prev) => prev.filter((v) => v !== itemId));
      setDraftRanks((prev) => prev.filter((v) => v !== itemId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove option");
    }
  }

  async function handleToggleClose() {
    if (!poll) return;
    setError("");
    try {
      const updated = await api<{ isClosed: boolean }>(`/lists/${poll.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isClosed: !isClosed }),
      });
      setIsClosed(updated.isClosed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update status");
    }
  }

  async function handleResetVotes() {
    if (!poll) return;
    if (!window.confirm("Reset all votes on this poll to zero?")) return;
    setError("");
    try {
      const res = await api<VoteResponse>(`/lists/${poll.id}/reset`, {
        method: "POST",
      });
      applyVoteResponse(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset votes");
    }
  }

  async function handleDeletePoll() {
    if (!poll) return;
    if (!window.confirm(`Delete "${poll.title}" permanently?`)) return;
    try {
      await api(`/lists/${poll.id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete poll");
    }
  }

  async function handleExportCsv() {
    if (!poll) return;
    try {
      await downloadCsvExport(poll.id, poll.code);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed");
    }
  }

  const isOwner = Boolean(user && poll && user.id === poll.owner.id);
  const hasVoted = myVotes.length > 0;
  const shouldHideResults = Boolean(
    poll && poll.hideResultsUntilVoted && !hasVoted && !isClosed && !isOwner
  );
  const expiryText = poll ? formatTimeRemaining(poll.expiresAt) : null;
  const rankChanged =
    poll?.voteMode === "RANKED" &&
    JSON.stringify(draftRanks) !== JSON.stringify(myRanks);
  const canSuggestOptions = Boolean(
    poll && user && !isClosed && (isOwner || poll.allowOptionAdd)
  );
  const winnerItem =
    isClosed && items.length > 0 && (items[0].votes > 0 || items[0].points > 0)
      ? items[0]
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6]">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-5">
        {loading ? (
          <div className="bg-white border border-[#E7E5E4] rounded-2xl p-12 text-center text-sm text-[#57534E]">
            Loading poll...
          </div>
        ) : !poll ? (
          <div className="bg-white border border-[#E7E5E4] rounded-2xl p-10 text-center space-y-4">
            <p className="text-base font-semibold text-[#18181B]">
              {error || "Poll not found"}
            </p>
            <Link
              to="/"
              className="inline-flex h-9 px-4 items-center text-sm font-medium text-white bg-[#18181B] rounded-lg hover:bg-[#27272A]"
            >
              Back to Explore
            </Link>
          </div>
        ) : (
          <>
            {/* Top Utility Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                to="/"
                className="text-xs font-medium text-[#57534E] hover:text-[#18181B]"
              >
                &larr; All polls
              </Link>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShareOpen(true)}
                  className="h-8 px-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#18181B] bg-white border border-[#E7E5E4] rounded-lg hover:border-[#18181B] cursor-pointer transition-colors"
                >
                  <span>Share &amp; QR</span>
                </button>
              </div>
            </div>

            {/* Main Editorial Poll Card */}
            <article className="bg-white border border-[#E7E5E4] rounded-2xl overflow-hidden">
              {/* Header */}
              <div className="p-6 sm:p-8 pb-5 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 font-medium bg-[#F5F5F4] text-[#57534E] rounded">
                    {poll.category}
                  </span>

                  <span className="inline-flex items-center gap-1.5 text-[#57534E]">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isClosed
                          ? "bg-[#A8A29E]"
                          : connected
                          ? "bg-[#0F766E]"
                          : "bg-amber-500"
                      }`}
                    />
                    {isClosed
                      ? "Closed"
                      : connected
                      ? `Live · ${viewerCount} watching`
                      : "Connecting..."}
                  </span>

                  <span className="text-[#D6D3D1]">&middot;</span>

                  <span className="text-[#57534E]">
                    {uniqueVoters} {uniqueVoters === 1 ? "voter" : "voters"}
                  </span>

                  <span className="text-[#D6D3D1]">&middot;</span>

                  <span className="text-[#57534E]">
                    {voteModeLabel(poll.voteMode, poll.maxChoices)}
                  </span>

                  {expiryText && (
                    <>
                      <span className="text-[#D6D3D1]">&middot;</span>
                      <span className="text-[#57534E]">{expiryText}</span>
                    </>
                  )}
                </div>

                <div>
                  <h1 className="font-editorial text-3xl sm:text-[34px] font-semibold leading-tight tracking-tight text-[#18181B]">
                    {poll.title}
                  </h1>
                  {poll.description && (
                    <p className="text-sm text-[#57534E] mt-2 leading-relaxed">
                      {poll.description}
                    </p>
                  )}
                </div>

                {winnerItem && (
                  <div className="bg-[#F0FDFA] border border-[#99F6E4] rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-sm">
                    <span className="text-[#115E59]">
                      <strong className="font-semibold">Final Winner:</strong>{" "}
                      {winnerItem.name}
                    </span>
                    <span className="font-code text-xs font-semibold text-[#0F766E]">
                      {poll.voteMode === "RANKED"
                        ? `${winnerItem.points} pts`
                        : `${winnerItem.votes} votes (${winnerItem.percentage}%)`}
                    </span>
                  </div>
                )}

                {poll.voteMode === "RANKED" && !isClosed && (
                  <p className="text-xs text-[#57534E] bg-[#FAF9F6] border border-[#E7E5E4] rounded-lg px-3 py-2">
                    Click up to {Math.min(3, items.length)} options in your preferred order (1st = 3 pts, 2nd = 2 pts, 3rd = 1 pt), then click Save Ranking.
                  </p>
                )}

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg px-3.5 py-2.5">
                    {error}
                  </div>
                )}
              </div>

              {/* Click-to-Vote Rows */}
              <div className="px-6 sm:px-8 pb-6 space-y-2.5">
                {items.length === 0 ? (
                  <p className="text-sm text-[#78716C] py-6 text-center border border-dashed border-[#E7E5E4] rounded-xl">
                    No options added yet.
                  </p>
                ) : (
                  items.map((item, idx) => {
                    const isSelected =
                      poll.voteMode === "RANKED"
                        ? draftRanks.includes(item.id)
                        : myVotes.includes(item.id);
                    const rankPos =
                      poll.voteMode === "RANKED"
                        ? draftRanks.indexOf(item.id)
                        : -1;
                    const isLeader =
                      !shouldHideResults &&
                      idx === 0 &&
                      (poll.voteMode === "RANKED"
                        ? item.points > 0
                        : item.votes > 0);
                    const canDeleteItem = Boolean(
                      user && (isOwner || item.addedById === user.id)
                    );

                    return (
                      <div key={item.id} className="group relative">
                        <button
                          type="button"
                          disabled={isClosed || busy}
                          onClick={() => handleOptionClick(item.id)}
                          className={`w-full text-left rounded-xl border p-3.5 sm:p-4 transition-all cursor-pointer disabled:cursor-default ${
                            isSelected
                              ? "bg-[#F0FDFA] border-[#0F766E]"
                              : "bg-white border-[#E7E5E4] hover:border-[#A8A29E]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={`w-7 h-7 rounded-md text-xs font-code font-semibold flex items-center justify-center shrink-0 ${
                                  isLeader || isSelected
                                    ? "bg-[#0F766E] text-white"
                                    : "bg-[#F5F5F4] text-[#57534E]"
                                }`}
                              >
                                {shouldHideResults ? "?" : `#${idx + 1}`}
                              </span>
                              <span className="text-sm sm:text-[15px] font-medium text-[#18181B] truncate">
                                {item.name}
                              </span>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              {!shouldHideResults && (
                                <span className="text-xs sm:text-sm font-code">
                                  <strong className="font-semibold text-[#18181B]">
                                    {item.percentage}%
                                  </strong>{" "}
                                  <span className="text-[#78716C] text-xs hidden sm:inline">
                                    {poll.voteMode === "RANKED"
                                      ? `(${item.points} pts)`
                                      : `(${item.votes})`}
                                  </span>
                                </span>
                              )}

                              {poll.voteMode === "RANKED" ? (
                                <span
                                  className={`min-w-9 h-6 px-1.5 rounded-md text-[11px] font-semibold inline-flex items-center justify-center border ${
                                    rankPos !== -1
                                      ? "bg-[#0F766E] border-[#0F766E] text-white"
                                      : "bg-white border-[#D6D3D1] text-[#78716C]"
                                  }`}
                                >
                                  {rankPos === 0
                                    ? "1st"
                                    : rankPos === 1
                                    ? "2nd"
                                    : rankPos === 2
                                    ? "3rd"
                                    : "Rank"}
                                </span>
                              ) : (
                                <span
                                  className={`w-5 h-5 inline-flex items-center justify-center border transition-colors ${
                                    poll.voteMode === "SINGLE"
                                      ? "rounded-full"
                                      : "rounded"
                                  } ${
                                    isSelected
                                      ? "bg-[#0F766E] border-[#0F766E] text-white"
                                      : "bg-white border-[#D6D3D1]"
                                  }`}
                                >
                                  {isSelected && (
                                    <svg
                                      width="12"
                                      height="12"
                                      viewBox="0 0 12 12"
                                      fill="none"
                                      aria-hidden="true"
                                    >
                                      <path
                                        d="M2.5 6L5 8.5L9.5 3.5"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                      />
                                    </svg>
                                  )}
                                </span>
                              )}
                            </div>
                          </div>

                          {!shouldHideResults && (
                            <div className="mt-2.5 pl-10">
                              <div className="h-1.5 w-full bg-[#F5F5F4] rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    isLeader || isSelected
                                      ? "bg-[#0F766E]"
                                      : "bg-[#D6D3D1]"
                                  }`}
                                  style={{ width: `${item.percentage}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </button>

                        {canDeleteItem && (
                          <button
                            type="button"
                            onClick={() => handleDeleteOption(item.id)}
                            title="Remove option"
                            className="hidden sm:inline-flex opacity-0 group-hover:opacity-100 absolute -right-2 -top-2 w-6 h-6 items-center justify-center rounded-full bg-white border border-[#E7E5E4] text-xs text-[#78716C] hover:text-red-600 hover:border-red-200 cursor-pointer transition-opacity"
                          >
                            &times;
                          </button>
                        )}
                      </div>
                    );
                  })
                )}

                {poll.voteMode === "RANKED" && !isClosed && (
                  <div className="pt-2 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setDraftRanks([])}
                      disabled={draftRanks.length === 0 || busy}
                      className="text-xs text-[#57534E] hover:text-[#18181B] disabled:opacity-40 cursor-pointer"
                    >
                      Clear selection
                    </button>
                    <button
                      type="button"
                      onClick={handleSubmitRanking}
                      disabled={busy || (!rankChanged && draftRanks.length === 0)}
                      className="h-9 px-4 text-xs font-medium text-white bg-[#18181B] rounded-lg hover:bg-[#27272A] disabled:opacity-50 cursor-pointer"
                    >
                      {busy
                        ? "Saving..."
                        : myRanks.length > 0
                        ? "Update Ranking"
                        : "Save Ranking"}
                    </button>
                  </div>
                )}

                {canSuggestOptions && (
                  <form
                    onSubmit={handleAddOption}
                    className="pt-3 flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={newOption}
                      onChange={(e) => setNewOption(e.target.value)}
                      placeholder="Suggest a new option..."
                      maxLength={120}
                      className="flex-1 h-9 px-3 text-sm bg-[#FAF9F6] border border-[#E7E5E4] rounded-lg focus:outline-none focus:bg-white focus:border-[#18181B]"
                    />
                    <button
                      type="submit"
                      disabled={addingOption || !newOption.trim()}
                      className="h-9 px-3.5 text-xs font-medium text-[#18181B] bg-white border border-[#E7E5E4] rounded-lg hover:bg-[#F5F5F4] disabled:opacity-50 cursor-pointer"
                    >
                      {addingOption ? "Adding..." : "+ Add"}
                    </button>
                  </form>
                )}
              </div>

              {/* Footer Bar */}
              <div className="bg-[#FAF9F6] border-t border-[#E7E5E4] px-6 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
                <span>
                  {hasVoted
                    ? "Your vote is recorded"
                    : shouldHideResults
                    ? "Vote to reveal live results"
                    : isClosed
                    ? "Voting has ended"
                    : "Click any option above to vote"}
                  {" · "}
                  <span className="font-code text-[#18181B]">
                    {totalVotes} {totalVotes === 1 ? "vote" : "votes"}
                  </span>
                  {poll.voteMode === "RANKED" && (
                    <span> · {totalPoints} pts</span>
                  )}
                </span>

                <span className="font-code text-[#0F766E] font-medium">
                  Code: {poll.code}
                </span>
              </div>
            </article>

            {/* Creator Controls (Owner Only) */}
            {isOwner && (
              <div className="bg-white border border-[#E7E5E4] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#57534E]">
                  Creator Controls
                </span>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={handleToggleClose}
                    className="h-8 px-3 font-medium text-[#18181B] bg-white border border-[#E7E5E4] rounded-lg hover:bg-[#F5F5F4] cursor-pointer"
                  >
                    {isClosed ? "Reopen Poll" : "Close Poll"}
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="h-8 px-3 font-medium text-[#18181B] bg-white border border-[#E7E5E4] rounded-lg hover:bg-[#F5F5F4] cursor-pointer"
                  >
                    Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={handleResetVotes}
                    className="h-8 px-3 font-medium text-[#18181B] bg-white border border-[#E7E5E4] rounded-lg hover:bg-[#F5F5F4] cursor-pointer"
                  >
                    Reset Votes
                  </button>
                  <button
                    type="button"
                    onClick={handleDeletePoll}
                    className="h-8 px-3 font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}

            <ShareModal
              open={shareOpen}
              onClose={() => setShareOpen(false)}
              title={poll.title}
              code={poll.code}
            />
          </>
        )}
      </main>
    </div>
  );
}
