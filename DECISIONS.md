# VoteXRank Architecture Decisions

## 1. Frontend Framework
Decision: Next.js App Router with React and TypeScript.

Reason: Provides a structured foundation for the MVP and supports server and client components.

## 2. Styling
Decision: Tailwind CSS.

Reason: Fast, consistent, and maintainable UI development.

## 3. Application Architecture
Decision: Keep frontend and backend as separate applications for now.

Reason: Matches the repository structure and keeps responsibilities clear without introducing unnecessary services.

## 4. Initial Homepage Data
Decision: Use static demo data for the first UI iteration.

Reason: Allows product design and frontend development before backend APIs exist.

## 5. Voting Integrity
Decision: The backend will be authoritative for vote validation, persistence, duplicate-vote prevention, and ranking calculations.

Reason: Client-side vote counts and browser storage can be manipulated.

## 6. Demo Voting State
Decision: Use React component state for the initial voting demonstration.

Reason: Validates the interaction before backend integration.

Limitation: Demo votes are not persistent or authoritative.

## 7. Shared Topic State
Decision: Use a client-side shared topics store exposed through a React provider.

Reason: Homepage, topic creation, and topic details need to access the same demo topic collection.

Limitation: This is client-side application state, not a multi-user data store.

## 8. Demo Topic Persistence
Decision: Use sessionStorage for created demo topics.

Reason: Allows topics to survive refreshes within the same browser tab without introducing a backend prematurely.

Limitations:
- Data is tab-scoped.
- Data is not shared with other users or devices.
- Browser storage is not trusted for security-sensitive operations.
- Backend persistence will replace this approach.

## 9. Dynamic Topic Route Rendering
Decision: Place the asynchronous route-param component inside a React Suspense boundary.

Reason: Supports Next.js Cache Components and Partial Prerendering while providing a loading fallback for dynamic route content.

## Future Decisions
Record database, API contracts, authentication, deployment, privacy, and other significant architecture decisions here after evaluating actual MVP requirements.
