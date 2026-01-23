---
name: typescript-software-authoring-requirements
description: Enforce robust React + TypeScript UI engineering principles, including separation of concerns, DRY, maintainable commenting, accessibility, and modern UX practices. Use when building, refactoring, reviewing, or specifying a React/TypeScript user interface, component architecture, frontend code standards, or UI maintainability requirements.
---

# Typescript Software Authoring Requirements

## Overview

Apply concise, non-prescriptive requirements that keep React/TypeScript UIs readable, scalable, and easy to maintain while preserving design and implementation flexibility.

## Core Requirements (Always)

### Architecture and Separation of Concerns
- Define clear boundaries between presentation, state, side effects, and data access.
- Keep components focused on a single responsibility; extract reusable primitives when a pattern repeats.
- Isolate business logic into hooks, services, or state modules, not JSX bodies.

### DRY Without Over-Abstracting
- Deduplicate patterns only after repeated usage is clear; avoid premature generalization.
- Prefer small utilities and shared components over deep inheritance or wrapper pyramids.
- Keep shared abstractions easy to remove or replace.

### TypeScript Discipline
- Type all props, state, and function boundaries; avoid `any` and unsafe casts.
- Prefer `unknown` + narrowing, discriminated unions, and readonly/immutable patterns when helpful.
- Keep types close to usage; export shared types only when reused across modules.

### Component Design
- Keep render logic shallow; split long JSX into named subcomponents or render helpers.
- Avoid prop drilling beyond two levels; use context or state containers intentionally.
- Keep state minimal and derived values computed on-demand.

### Accessibility and UX
- Ensure keyboard navigation, focus states, and semantic markup are present by default.
- Validate color contrast and avoid motion that harms usability; provide reduced motion options.
- Favor responsive layouts and progressive enhancement over device-specific hacks.

### Comments and Documentation
- Comment only where intent is non-obvious or tradeoffs exist; avoid narrating code.
- Document public components, hooks, and complex props with short JSDoc-style summaries.
- Keep comments current; update or delete when behavior changes.

## Preferred Workflow (Lightweight)

1. Confirm the feature scope, UX expectations, and key user flows.
2. Sketch component boundaries and state ownership before coding.
3. Implement UI with typed props, separated logic, and accessible markup.
4. Refactor for clarity and reuse only after behavior is stable.
5. Add or update tests for critical flows and edge cases.

## Review Checklist (Minimal)

- Do components have single, clear responsibilities with named boundaries?
- Are shared utilities/components justified by repeated use?
- Are props and state fully typed without `any` or unsafe casts?
- Are accessibility and responsive behaviors validated?
- Are comments limited to intent/tradeoffs and kept current?
