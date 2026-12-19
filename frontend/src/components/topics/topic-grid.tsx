"use client";

import Link from "next/link";
import { useTopics } from "@/components/providers/topics-provider";

const categoryIcons: Record<string, string> = {
  Technology: "⚡",
  Entertainment: "🎬",
  Lifestyle: "☕",
  Education: "📚",
  Sports: "🏆",
  Business: "💼",
  Other: "💡",
};

export default function TopicGrid() {
  const { topics } = useTopics();

  if (topics.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#111322] p-8 text-center">
        <p className="text-lg font-semibold text-white">
          No topics yet
        </p>
        <p className="mt-2 text-sm text-slate-400">
          Be the first to create a community topic.
        </p>
        <Link
          href="/topics/create"
          className="mt-5 inline-flex rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-500"
        >
          Create a topic
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {topics.map((topic) => (
        <article
          key={topic.id}
          className="group flex flex-col rounded-2xl border border-white/[0.08] bg-[#111322] p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-400/30 hover:bg-[#15172a]"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-xl">
              {categoryIcons[topic.category] ?? "💡"}
            </span>
          </div>

          <p className="mt-6 text-xs font-bold uppercase tracking-widest text-violet-400">
            {topic.category}
          </p>

          <h3 className="mt-2 min-h-[56px] text-lg font-bold leading-7 text-white">
            {topic.title}
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            {topic.description}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {topic.options.map((option) => (
              <span
                key={option.id}
                className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1.5 text-xs text-slate-300"
              >
                {option.label}
              </span>
            ))}
          </div>

          <div className="mt-auto flex items-center justify-between border-t border-white/[0.07] pt-5 mt-6">
            <span className="text-xs text-slate-500">
              {topic.totalVotes.toLocaleString()} votes
            </span>

            <Link
              href={`/topics/${topic.id}`}
              className="text-sm font-semibold text-violet-400 transition group-hover:text-violet-300"
            >
              Explore topic →
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
