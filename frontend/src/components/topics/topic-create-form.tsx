"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTopics } from "@/components/providers/topics-provider";
import type { Topic } from "@/lib/data/topics";

type DraftOption = { id: string; label: string };

const categories = [
  "Technology",
  "Entertainment",
  "Lifestyle",
  "Education",
  "Sports",
  "Business",
  "Other",
];

export default function TopicCreateForm() {
  const router = useRouter();
  const { addTopic, isHydrated } = useTopics();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Technology");
  const [options, setOptions] = useState<DraftOption[]>([
    { id: "option-1", label: "" },
    { id: "option-2", label: "" },
  ]);
  const [error, setError] = useState("");

  function updateOption(index: number, value: string) {
    setOptions((current) =>
      current.map((option, i) => (i === index ? { ...option, label: value } : option))
    );
  }

  function addOption() {
    if (options.length < 10) {
      setOptions((current) => [...current, { id: crypto.randomUUID(), label: "" }]);
    }
  }

  function removeOption(index: number) {
    if (options.length > 2) {
      setOptions((current) => current.filter((_, i) => i !== index));
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const cleanTitle = title.trim();
    const cleanDescription = description.trim();
    const cleanOptions = options.map((option) => option.label.trim());

    if (!isHydrated) {
      setError("Please wait while the app finishes loading.");
      return;
    }

    if (cleanTitle.length < 10 || cleanTitle.length > 100) {
      setError("Title must contain between 10 and 100 characters.");
      return;
    }

    if (cleanDescription.length < 20 || cleanDescription.length > 300) {
      setError("Description must contain between 20 and 300 characters.");
      return;
    }

    if (cleanOptions.some((option) => option.length < 2 || option.length > 40)) {
      setError("Every option must contain between 2 and 40 characters.");
      return;
    }

    const normalizedOptions = cleanOptions.map((option) => option.toLowerCase());

    if (new Set(normalizedOptions).size !== normalizedOptions.length) {
      setError("Duplicate options are not allowed.");
      return;
    }

    const topic: Topic = {
      id: crypto.randomUUID(),
      category,
      title: cleanTitle,
      description: cleanDescription,
      totalVotes: 0,
      options: cleanOptions.map((label) => ({
        id: crypto.randomUUID(),
        label,
        votes: 0,
      })),
    };

    const added = addTopic(topic);

    if (!added) {
      setError("Could not create this topic. Please try again.");
      return;
    }

    // Reset the form after successful topic creation.
    setTitle("");
    setDescription("");
    setCategory("Technology");
    setOptions([
      { id: "option-1", label: "" },
      { id: "option-2", label: "" },
    ]);
    setError("");

    router.push(`/topics/${topic.id}`);
  }

  return (
    <main className="min-h-screen bg-[#080914] px-5 py-12 text-white sm:px-8">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="text-sm font-medium text-slate-400 transition hover:text-white"
        >
          ← Back to Explore
        </Link>

        <div className="mb-8 mt-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-400">
            Start a conversation
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Create a topic
          </h1>
          <p className="mt-3 text-sm leading-7 text-slate-400">
            Ask a clear question, add your choices, and let the community decide.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-white/10 bg-[#111322] p-6 sm:p-8"
        >
          <div>
            <label htmlFor="title" className="mb-2 block text-sm font-semibold">
              Topic question
            </label>
            <input
              id="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              minLength={10}
              maxLength={100}
              required
              placeholder="e.g. Which programming language should beginners learn?"
              className="w-full rounded-xl border border-white/10 bg-[#0b0d1a] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500"
            />
            <p className="mt-2 text-right text-xs text-slate-500">
              {title.length}/100
            </p>
          </div>

          <div>
            <label htmlFor="description" className="mb-2 block text-sm font-semibold">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              minLength={20}
              maxLength={300}
              required
              rows={4}
              placeholder="Give voters enough context to make an informed choice."
              className="w-full resize-y rounded-xl border border-white/10 bg-[#0b0d1a] px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500"
            />
            <p className="mt-2 text-right text-xs text-slate-500">
              {description.length}/300
            </p>
          </div>

          <div>
            <label htmlFor="category" className="mb-2 block text-sm font-semibold">
              Category
            </label>
            <select
              id="category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0b0d1a] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <label className="text-sm font-semibold">Voting options</label>
              <span className="text-xs text-slate-500">
                {options.length}/10 options
              </span>
            </div>

            <div className="space-y-3">
              {options.map((option, index) => (
                <div key={option.id} className="flex gap-3">
                  <input
                    value={option.label}
                    onChange={(event) => updateOption(index, event.target.value)}
                    minLength={2}
                    maxLength={40}
                    required
                    aria-label={`Voting option ${index + 1}`}
                    placeholder={`Option ${index + 1}`}
                    className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0b0d1a] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-violet-500"
                  />
                  <button
                    type="button"
                    onClick={() => removeOption(index)}
                    disabled={options.length <= 2}
                    aria-label={`Remove option ${index + 1}`}
                    className="rounded-xl border border-white/10 px-4 text-slate-400 transition hover:border-red-400/40 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addOption}
              disabled={options.length >= 10}
              className="mt-4 text-sm font-semibold text-violet-400 transition hover:text-violet-300 disabled:opacity-40"
            >
              + Add another option
            </button>
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
              {error}
            </p>
          )}

          <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-4 text-xs leading-6 text-amber-200/80">
            Demo mode: this topic is saved only in this browser tab&apos;s
            session storage. It is not published to a server or shared with other users.
          </div>

          <button
            type="submit"
            disabled={!isHydrated}
            className="w-full rounded-xl bg-violet-600 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-violet-500 disabled:cursor-wait disabled:opacity-50"
          >
            {isHydrated ? "Create topic →" : "Loading..."}
          </button>
        </form>
      </div>
    </main>
  );
}
