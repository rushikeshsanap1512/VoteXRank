import { Suspense } from "react";
import TopicDetails from "@/components/topics/topic-details";
import { topics } from "@/lib/data/topics";

export function generateStaticParams() {
  return topics.map((topic) => ({
    id: topic.id,
  }));
}

type TopicPageProps = {
  params: Promise<{ id: string }>;
};

export default function TopicPage({ params }: TopicPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-3xl px-6 py-16 text-sm text-slate-400">
          Loading topic...
        </div>
      }
    >
      <TopicPageContent params={params} />
    </Suspense>
  );
}

async function TopicPageContent({ params }: TopicPageProps) {
  const { id } = await params;

  return <TopicDetails id={id} />;
}
