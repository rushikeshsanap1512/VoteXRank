"use client";

import Link from "next/link";
import VotingPanel from "@/components/voting/voting-panel";
import { useTopics } from "@/components/providers/topics-provider";

export default function TopicDetails({ id }: { id: string }) {
  const { topics, isHydrated } = useTopics();
  const topic = topics.find((item) => item.id === id);

  if (!isHydrated) {
    return (
      <main className="min-h-screen bg-[#080914] px-5 py-12 text-white">
        <div className="mx-auto max-w-4xl animate-pulse">
          <div className="h-4 w-28 rounded bg-white/10" />
          <div className="mt-12 h-10 max-w-xl rounded bg-white/10" />
          <div className="mt-8 h-64 rounded-2xl bg-white/10" />
        </div>
      </main>
    );
  }

  if (!topic) {
    return (
      <main className="min-h-screen bg-[#080914] px-5 py-20 text-center text-white">
        <h1 className="text-3xl font-bold">Topic not found</h1>
        <p className="mt-3 text-sm text-slate-400">
          This topic may no longer be available in this browser session.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-500"
        >
          Back to Explore
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080914] px-5 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-white"
        >
          <span aria-hidden="true">←</span> Back to Explore
        </Link>

        <div className="mb-8 mt-10">
          <span className="rounded-full border border-violet-400/20 bg-violet-400/[0.08] px-3 py-1.5 text-xs font-semibold text-violet-300">
            {topic.category}
          </span>

          <h1 className="mt-6 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            {topic.title}
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
            {topic.description}
          </p>

          <p className="mt-5 text-xs text-slate-500">
            Community poll · Demo topic
          </p>
        </div>

        <VotingPanel topic={topic} />
      </div>
    </main>
  );
}
