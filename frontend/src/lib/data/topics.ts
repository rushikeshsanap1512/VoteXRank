export type TopicOption = {
  id: string;
  label: string;
  votes: number;
};

export type Topic = {
  id: string;
  category: string;
  title: string;
  description: string;
  totalVotes: number;
  options: TopicOption[];
};

export const topics: Topic[] = [
  {
    id: "01",
    category: "Technology",
    title: "Which AI tool is the most useful in 2026?",
    description:
      "Choose the AI assistant that helps you the most with your everyday work, learning, and creativity.",
    totalVotes: 1000,
    options: [
      { id: "chatgpt", label: "ChatGPT", votes: 450 },
      { id: "claude", label: "Claude", votes: 350 },
      { id: "gemini", label: "Gemini", votes: 200 },
    ],
  },
  {
    id: "02",
    category: "Entertainment",
    title: "Which movie franchise is the greatest?",
    description:
      "Vote for the movie franchise that you think has made the biggest impact.",
    totalVotes: 800,
    options: [
      { id: "marvel", label: "Marvel", votes: 400 },
      { id: "harry-potter", label: "Harry Potter", votes: 250 },
      { id: "star-wars", label: "Star Wars", votes: 150 },
    ],
  },
  {
    id: "03",
    category: "Lifestyle",
    title: "What's the ultimate productivity habit?",
    description:
      "Which habit makes the biggest positive difference in your daily productivity?",
    totalVotes: 500,
    options: [
      { id: "early-mornings", label: "Early mornings", votes: 180 },
      { id: "deep-work", label: "Deep work", votes: 220 },
      { id: "daily-planning", label: "Daily planning", votes: 100 },
    ],
  },
];

export function getTopicById(id: string) {
  return topics.find((topic) => topic.id === id);
}
