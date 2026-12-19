# VoteXRank Roadmap

## Phase 1 — Foundation
- [x] Initialize GitHub repository.
- [x] Create Next.js frontend.
- [x] Verify development server.
- [x] Verify production build and lint.

## Phase 2 — Frontend MVP
- [x] Build product homepage.
- [x] Build topic discovery UI.
- [x] Build topic detail and voting interface.
- [x] Build demo results and leaderboard.
- [x] Build Create Topic interface.
- [x] Validate topic title, description, category, and options.
- [x] Share created topics through client-side state.
- [x] Persist demo topics in sessionStorage for the current tab.
- [x] Add Suspense boundary around dynamic topic params.
- [ ] Build submit-option interface for existing topics.
- [ ] Complete responsive and accessibility review.
- [ ] Add frontend automated tests.

## Phase 3 — Backend
- [ ] Finalize API and database architecture.
- [ ] Implement authentication and authorization.
- [ ] Implement topic and option APIs.
- [ ] Implement secure voting and duplicate-vote prevention.
- [ ] Implement server-authoritative ranking logic.

## Phase 4 — Integration and Quality
- [ ] Connect frontend to backend.
- [ ] Replace demo storage and state with backend persistence.
- [ ] Add automated integration tests.
- [ ] Verify security and edge cases.
- [ ] Complete performance and accessibility checks.

## Phase 5 — Launch
- [ ] Production deployment.
- [ ] Monitoring and error tracking.
- [ ] Backups and recovery strategy.
- [ ] Collect user feedback.
- [ ] Prioritize improvements using real usage.

## Scope Guard
Do not introduce unnecessary features, microservices, or infrastructure before the MVP has been validated with users.
