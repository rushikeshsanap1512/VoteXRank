"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";
import { topics as initialTopics } from "@/lib/data/topics";
import type { Topic } from "@/lib/data/topics";

const STORAGE_KEY = "votexrank:topics";

const ALLOWED_CATEGORIES = [
  "Technology",
  "Entertainment",
  "Lifestyle",
  "Education",
  "Sports",
  "Business",
  "Other",
];

type TopicsSnapshot = {
  topics: Topic[];
  isHydrated: boolean;
};

type TopicsContextValue = TopicsSnapshot & {
  addTopic: (topic: Topic) => boolean;
};

const serverSnapshot: TopicsSnapshot = {
  topics: initialTopics,
  isHydrated: false,
};

let snapshot = serverSnapshot;
let initialized = false;

const listeners = new Set<() => void>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidOption(value: unknown): boolean {
  if (!isRecord(value)) return false;

  return (
    typeof value.id === "string" &&
    value.id.trim().length > 0 &&
    value.id.length <= 100 &&
    typeof value.label === "string" &&
    value.label.trim().length >= 2 &&
    value.label.trim().length <= 40 &&
    typeof value.votes === "number" &&
    Number.isSafeInteger(value.votes) &&
    value.votes >= 0
  );
}

function isValidTopic(value: unknown): value is Topic {
  if (!isRecord(value)) return false;

  if (
    typeof value.id !== "string" ||
    value.id.trim().length === 0 ||
    value.id.length > 100 ||
    typeof value.category !== "string" ||
    !ALLOWED_CATEGORIES.includes(value.category) ||
    typeof value.title !== "string" ||
    value.title.trim().length < 10 ||
    value.title.trim().length > 100 ||
    typeof value.description !== "string" ||
    value.description.trim().length < 20 ||
    value.description.trim().length > 300 ||
    typeof value.totalVotes !== "number" ||
    !Number.isSafeInteger(value.totalVotes) ||
    value.totalVotes < 0 ||
    !Array.isArray(value.options) ||
    value.options.length < 2 ||
    value.options.length > 10 ||
    !value.options.every(isValidOption)
  ) {
    return false;
  }

  const optionIds = value.options.map(
    (option) => (option as { id: string }).id
  );

  const optionLabels = value.options.map(
    (option) => (option as { label: string }).label.trim().toLowerCase()
  );

  return (
    new Set(optionIds).size === optionIds.length &&
    new Set(optionLabels).size === optionLabels.length
  );
}

function isValidTopicList(value: unknown): value is Topic[] {
  return (
    Array.isArray(value) &&
    value.every(isValidTopic) &&
    new Set(value.map((topic) => topic.id)).size === value.length
  );
}

function emitChange() {
  listeners.forEach((listener) => listener());
}

function initializeStore() {
  if (initialized || typeof window === "undefined") return;

  initialized = true;

  try {
    const storedTopics = window.sessionStorage.getItem(STORAGE_KEY);

    if (storedTopics) {
      const parsed: unknown = JSON.parse(storedTopics);

      if (isValidTopicList(parsed)) {
        snapshot = {
          topics: parsed,
          isHydrated: true,
        };
      } else {
        window.sessionStorage.removeItem(STORAGE_KEY);
      }
    }
  } catch {
    // Continue with initial demo topics if storage is unavailable.
  }

  if (!snapshot.isHydrated) {
    snapshot = {
      topics: snapshot.topics,
      isHydrated: true,
    };
  }

  emitChange();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  initializeStore();

  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return snapshot;
}

function getServerSnapshot() {
  return serverSnapshot;
}

export function TopicsProvider({ children }: { children: ReactNode }) {
  const currentSnapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const addTopic = useCallback((topic: Topic): boolean => {
    if (!snapshot.isHydrated || !isValidTopic(topic)) {
      return false;
    }

    if (snapshot.topics.some((item) => item.id === topic.id)) {
      return false;
    }

    const updatedTopics = [topic, ...snapshot.topics];

    snapshot = {
      topics: updatedTopics,
      isHydrated: true,
    };

    try {
      window.sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedTopics)
      );
    } catch {
      // Keep the topic in memory if browser storage is unavailable.
    }

    emitChange();
    return true;
  }, []);

  const value = useMemo(
    () => ({
      ...currentSnapshot,
      addTopic,
    }),
    [currentSnapshot, addTopic]
  );

  return (
    <TopicsContext.Provider value={value}>
      {children}
    </TopicsContext.Provider>
  );
}

const TopicsContext = createContext<TopicsContextValue | null>(null);

export function useTopics() {
  const context = useContext(TopicsContext);

  if (!context) {
    throw new Error("useTopics must be used inside TopicsProvider");
  }

  return context;
}
