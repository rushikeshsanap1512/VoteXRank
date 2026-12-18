const topics = [
  {
    id: "01",
    category: "Technology",
    icon: "⚡",
    title: "Which AI tool is the most useful in 2026?",
    description: "The community is deciding which AI assistant deserves the top spot.",
    votes: "2.4k",
    options: ["ChatGPT", "Claude", "Gemini"],
    trending: true,
    color: "violet",
  },
  {
    id: "02",
    category: "Entertainment",
    icon: "🎬",
    title: "Which movie franchise is the greatest?",
    description: "Vote for the franchise that has made the biggest impact.",
    votes: "1.8k",
    options: ["Marvel", "Harry Potter", "Star Wars"],
    trending: true,
    color: "pink",
  },
  {
    id: "03",
    category: "Lifestyle",
    icon: "☕",
    title: "What's the ultimate productivity habit?",
    description: "Share the habit that makes your day more productive.",
    votes: "986",
    options: ["Early mornings", "Deep work", "Daily planning"],
    trending: false,
    color: "blue",
  },
];

const rankings = [
  { name: "ChatGPT", category: "AI Assistant", votes: "8,420", score: "94%" },
  { name: "Claude", category: "AI Assistant", votes: "7,180", score: "87%" },
  { name: "Gemini", category: "AI Assistant", votes: "5,960", score: "79%" },
];

const stats = [
  { value: "12K+", label: "Community members" },
  { value: "3.8K+", label: "Topics created" },
  { value: "86K+", label: "Votes submitted" },
];

function Logo() {
  return (
    <a href="#" className="flex items-center gap-2.5" aria-label="VoteXRank home">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-lg font-black text-white shadow-lg shadow-violet-950/40">
        V
      </span>
      <span className="text-xl font-bold tracking-tight text-white">
        Vote<span className="text-violet-400">X</span>Rank
      </span>
    </a>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-8">
      <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-violet-400">
        {eyebrow}
      </p>
      <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
    </div>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#080914] text-white">
      <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#080914]/90 backdrop-blur-xl">
        <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Logo />

          <div className="hidden items-center gap-8 text-sm font-medium text-slate-400 md:flex">
            <a href="#explore" className="transition hover:text-white">Explore</a>
            <a href="#rankings" className="transition hover:text-white">Rankings</a>
            <a href="#about" className="transition hover:text-white">About</a>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="#explore"
              className="hidden rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:text-white sm:block"
            >
              Log in
            </a>
            <a
              href="#create"
              className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-500"
            >
              Create topic <span aria-hidden="true">↗</span>
            </a>
          </div>
        </nav>
      </header>

      <section className="relative">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[480px] w-[850px] -translate-x-1/2 rounded-full bg-violet-700/[0.13] blur-[130px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-20 sm:px-8 sm:pt-28 lg:grid-cols-[1.1fr_0.9fr] lg:pb-28">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/[0.08] px-3.5 py-2 text-xs font-semibold text-violet-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              The community decides what ranks
            </div>

            <h1 className="max-w-2xl text-5xl font-black leading-[1.08] tracking-[-0.045em] sm:text-6xl lg:text-7xl">
              Your Voice.
              <br />
              Their <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">Ranking.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">
              Every opinion counts. Discover what people really think, vote on
              your favorite things, and shape the rankings that matter.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#explore"
                className="rounded-xl bg-violet-600 px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-violet-950/40 transition hover:-translate-y-0.5 hover:bg-violet-500"
              >
                Explore topics <span aria-hidden="true">→</span>
              </a>
              <a
                href="#create"
                className="rounded-xl border border-white/10 bg-white/[0.04] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/[0.08]"
              >
                Create a topic
              </a>
            </div>

            <div className="mt-12 flex flex-wrap gap-x-10 gap-y-5">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl font-extrabold text-white">{stat.value}</p>
                  <p className="mt-1 text-xs text-slate-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-6 rounded-[35px] bg-gradient-to-br from-violet-600/20 to-fuchsia-600/10 blur-2xl" />
            <div className="relative rounded-3xl border border-white/10 bg-[#111322] p-5 shadow-2xl shadow-black/40 sm:p-7">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Community leaderboard</span>
                <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-400">● Live demo</span>
              </div>

              <div className="mt-7">
                <p className="text-sm text-slate-400">Top AI assistants</p>
                <h3 className="mt-1 text-2xl font-bold">Who leads the race?</h3>
              </div>

              <div className="mt-7 space-y-5">
                {rankings.map((item, index) => (
                  <div key={item.name}>
                    <div className="mb-2 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold ${index === 0 ? "bg-amber-400/15 text-amber-300" : "bg-white/[0.06] text-slate-400"}`}>
                          {index + 1}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-white">{item.name}</p>
                          <p className="text-xs text-slate-500">{item.category}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-white">{item.score}</p>
                        <p className="text-[11px] text-slate-500">{item.votes} votes</p>
                      </div>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className={`h-full rounded-full ${index === 0 ? "bg-gradient-to-r from-violet-500 to-fuchsia-400" : index === 1 ? "bg-violet-500/60" : "bg-slate-500/60"}`}
                        style={{ width: item.score }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex items-center justify-between border-t border-white/[0.07] pt-5">
                <span className="text-xs text-slate-500">Example ranking · Demo data</span>
                <a href="#rankings" className="text-xs font-semibold text-violet-400 hover:text-violet-300">View rankings →</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="explore" className="border-y border-white/[0.06] bg-[#0c0e1b]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Discover & participate"
              title="Explore the community"
              description="Find a topic you care about. Every vote helps shape the leaderboard."
            />
            <a href="#create" className="mb-8 text-sm font-semibold text-violet-400 hover:text-violet-300">
              Have an idea? Create a topic →
            </a>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {topics.map((topic) => (
              <article
                key={topic.id}
                className="group flex flex-col rounded-2xl border border-white/[0.08] bg-[#111322] p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-400/30 hover:bg-[#15172a]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-xl">
                    {topic.icon}
                  </span>
                  {topic.trending && (
                    <span className="rounded-full border border-orange-400/20 bg-orange-400/[0.08] px-3 py-1 text-[11px] font-semibold text-orange-300">
                      ↗ Trending
                    </span>
                  )}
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
                    <span key={option} className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1.5 text-xs text-slate-300">
                      {option}
                    </span>
                  ))}
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-white/[0.07] pt-5 mt-6">
                  <span className="text-xs text-slate-500">{topic.votes} votes</span>
                  <a href={`/topics/${topic.id}`} className="text-sm font-semibold text-violet-400 transition group-hover:text-violet-300">
                    Explore topic →
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="rankings" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading
              eyebrow="Driven by people"
              title="Rankings that reflect real opinions."
              description="Not algorithms deciding what's popular. Not one person's opinion. Just people voting for what they believe deserves the top spot."
            />
            <div className="space-y-5">
              {[
                ["01", "Discover", "Explore topics across different interests."],
                ["02", "Vote", "Choose the options you believe deserve to win."],
                ["03", "See the results", "Watch community rankings take shape."],
              ].map(([number, title, description]) => (
                <div key={number} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-400/[0.08] text-sm font-bold text-violet-300">
                    {number}
                  </span>
                  <div>
                    <h3 className="font-semibold text-white">{title}</h3>
                    <p className="mt-1 text-sm text-slate-400">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#17172c] to-[#101220] p-7 sm:p-9">
            <div className="text-4xl">🏆</div>
            <p className="mt-7 text-xs font-bold uppercase tracking-[0.2em] text-violet-400">Your opinion matters</p>
            <h3 className="mt-3 text-3xl font-extrabold leading-tight">
              Every vote moves the conversation forward.
            </h3>
            <p className="mt-4 text-sm leading-7 text-slate-400">
              Join the community, share your perspective, and help decide what deserves to rank first.
            </p>
            <a href="#explore" className="mt-8 inline-flex rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#111322] transition hover:bg-violet-100">
              Find your next topic →
            </a>
          </div>
        </div>
      </section>

      <section id="create" className="px-5 pb-20 sm:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-r from-violet-950/70 via-[#21143e] to-[#17102d] px-7 py-14 text-center sm:px-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-300">Start the conversation</p>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            Got something worth ranking?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-300">
            Create a topic and let the community decide. Your next great conversation starts here.
          </p>
          <a href="#explore" className="mt-8 inline-flex rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-violet-950 transition hover:bg-violet-100">
            Get started →
          </a>
          <p className="mt-4 text-xs text-slate-400">Topic creation will be enabled in a later MVP iteration.</p>
        </div>
      </section>

      <footer id="about" className="border-t border-white/[0.07]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between">
          <Logo />
          <p className="text-xs text-slate-500">Your Voice. Their Ranking.</p>
          <p className="text-xs text-slate-500">© 2026 VoteXRank. Built for the community.</p>
        </div>
      </footer>
    </main>
  );
}
