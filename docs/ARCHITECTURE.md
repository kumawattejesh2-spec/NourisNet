# Architecture Notes

The codebase is a modular monolith: a React SPA calls a single Express API. Backend layers are routes → controllers → services → repositories. The recommendation engine is a pure TypeScript module and receives data as input; it must not import Express, database or React code.

See the root `PROJECT_STRUCTURE.md` for the full architecture, file responsibilities, data flows and endpoint map.
