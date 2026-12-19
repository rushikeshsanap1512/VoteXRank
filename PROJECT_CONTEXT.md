# VoteXRank — Project Context

## Vision
Build a community-powered voting and dynamic ranking platform where people can create topics, submit options, vote, and discover community preferences.

## Tagline
Your Voice. Their Ranking.

## Problem
People need a simple way to collect community opinions and see options ranked according to votes.

## Target Users
- People who want to discover community preferences.
- Communities and groups that want to compare options.
- Users who want to create polls and participate in voting.

## MVP User Journey
1. Browse and discover voting topics.
2. Open a topic and view its options.
3. Create a voting topic with multiple options.
4. Vote on an available option.
5. View updated results and rankings.

## MVP Features
1. Topic discovery and homepage.
2. Topic detail pages.
3. Topic creation with validation.
4. Option selection and demo voting.
5. Updated demo results and leaderboard.
6. Submit options to existing topics (pending).

## Technology
- Frontend: Next.js App Router, React, TypeScript, Tailwind CSS.
- Backend: Separate Node.js API application (not implemented).
- Database: To be selected after backend requirements are finalized.

## Non-negotiable Requirements
- Responsive and accessible UI.
- Secure authentication and authorization when introduced.
- Server-side validation of voting operations.
- Reliable vote counting and ranking.
- Maintainable architecture and automated checks.
- Never trust client-submitted vote totals.

## Constraints
- Build a practical MVP before adding advanced features.
- Prefer simple architecture over premature complexity.
- Use demo data until backend integration is ready.
- Do not represent browser storage or client state as secure, shared persistence.

## Definition of Success
A user can discover topics, create a topic, submit options, vote, and see rankings update reliably.

## Current Implementation Status
- GitHub repository initialized.
- Next.js frontend scaffold created.
- Responsive homepage and topic discovery UI implemented.
- Static demo topics and dynamic topic detail routes implemented.
- Demo voting and leaderboard interaction implemented.
- Create Topic form with validation implemented.
- New topics are shared through a React-based client-side topics store.
- New topics persist in sessionStorage for the current browser tab.
- Dynamic topic route uses Suspense around asynchronous route params.
- Lint and production build verified after the latest route change.

## Current Limitations
- No backend API or database.
- Topics created in the demo are not shared with other users.
- sessionStorage is tab-scoped and is not server persistence.
- Demo votes are client-side and are not persistent.
- Authentication and authorization are not implemented.
- Duplicate-vote prevention and authoritative ranking are not implemented.
- Invalid topic handling is currently client-side for topics not found in the shared demo store; server-side 404 behavior needs reconsideration during backend integration.

## Next Priorities
1. Finish frontend MVP option-submission flow.
2. Review responsive behavior and accessibility.
3. Add appropriate automated tests.
4. Finalize backend and database architecture.
5. Implement server-authoritative topics, options, votes, and rankings.
