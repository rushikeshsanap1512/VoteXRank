"use client";

import { useState } from "react";
import type { Topic } from "@/lib/data/topics";

type VotingPanelProps = {
  topic: Topic;
};

export default function VotingPanel({ topic }: VotingPanelProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hasVoted, setHasVoted] = useState(false);

  const totalVotes =
    topic.totalVotes + (hasVoted ? 1 : 0);

  const results = topic.options.map((option) => {
    const votes =
      option.votes +
      (hasVoted && selectedOption === option.id ? 1 : 0);

    return {
      ...option,
      votes,
      percentage:
        totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0,
    };
  });

  const sortedResults = [...results].sort(
    (a, b) => b.votes - a.votes,
  );

  function handleVote() {
    if (!selectedOption || hasVoted) return;
    setHasVoted(true);
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-[#111322] p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-white">
          {hasVoted ? "Voting results" : "Cast your vote"}
        </h2>

        <span className="rounded-full bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-300">
          {totalVotes.toLocaleString()} votes
        </span>
      </div>

      {!hasVoted && (
        <p className="mt-2 text-sm text-slate-400">
          Select one option and submit your vote.
        </p>
      )}

      <div className="mt-7 space-y-3">
        {topic.options.map((option) => {
          const isSelected = selectedOption === option.id;
          const result = results.find((item) => item.id === option.id)!;

          return (
            <button
              key={option.id}
              type="button"
              disabled={hasVoted}
              onClick={() => setSelectedOption(option.id)}
              aria-pressed={isSelected}
              className={`w-full rounded-xl border p-4 text-left transition ${
                isSelected
                  ? "border-violet-400 bg-violet-500/10"
                  : "border-white/10 bg-white/[0.02] hover:border-white/20"
              } ${hasVoted ? "cursor-default" : "cursor-pointer"}`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-3 text-sm font-semibold text-white">
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                      isSelected
                        ? "border-violet-400 bg-violet-500"
                        : "border-slate-500"
                    }`}
                  >
                    {isSelected && (
                      <span className="h-2 w-2 rounded-full bg-white" />
                    )}
                  </span>
                  {option.label}
                </span>

                {hasVoted && (
                  <span className="text-sm font-bold text-violet-300">
                    {result.percentage}%
                  </span>
                )}
              </div>

              {hasVoted && (
                <>
                  <div
                    className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"
                    role="progressbar"
                    aria-label={`${option.label} vote share`}
                    aria-valuenow={result.percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-400 transition-all duration-500"
                      style={{ width: `${result.percentage}%` }}
                    />
                  </div>

                  <p className="mt-2 text-xs text-slate-400">
                    {result.votes.toLocaleString()} votes
                  </p>
                </>
              )}
            </button>
          );
        })}
      </div>

      {!hasVoted ? (
        <button
          type="button"
          onClick={handleVote}
          disabled={!selectedOption}
          className="mt-6 w-full rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Submit vote
        </button>
      ) : (
        <div
          className="mt-6 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-4"
          role="status"
        >
          <p className="text-sm font-semibold text-emerald-300">
            Your demo vote has been recorded!
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-400">
            This vote only updates the current page state. It is not saved to
            a server or database.
          </p>
        </div>
      )}

      {hasVoted && (
        <div className="mt-7 border-t border-white/10 pt-5">
          <h3 className="text-sm font-bold text-white">
            Current leaderboard
          </h3>

          <div className="mt-4 space-y-3">
            {sortedResults.map((option, index) => (
              <div
                key={option.id}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-slate-300">
                  <span className="mr-3 text-slate-500">
                    #{index + 1}
                  </span>
                  {option.label}
                </span>
                <span className="font-semibold text-white">
                  {option.percentage}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
