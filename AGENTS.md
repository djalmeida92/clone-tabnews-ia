# clone-tabnews-ia

Clone of [TabNews](https://tabnews.com.br), the Brazilian tech community. The project is part of the [curso.dev](https://curso.dev) course and is being implemented with AI agents.

## Project structure

The application code lives in `app/`, following the Next.js App Router conventions.

## Stack

The exact versions and installed dependencies are in @package.json.

## Commands

Script commands are in @package.json, under `scripts`.

## Commits

Commits must follow the [Conventional Commits](https://www.conventionalcommits.org) standard.

## Tests

**E2E tests for every route:** Every route (pages and API routes) must have an E2E test that hits the real running server and the real database (Postgres from `npm run services:up`). Never mock the server or the database in these tests. Shared helpers live in `tests/helpers/`, and API tests live in `tests/api/`, mirroring the route path.

## Communication & GitHub Guidelines

**GitHub CLI:** Always use `gh` CLI for GitHub operations.
**User Questions:** Always communicate questions directed to the user in Brazilian Portuguese (pt-BR), whether asked in free text or through the AskUserQuestion tool.
**Branch Naming:** Always follow Conventional Commits naming conventions for branch names.

## Open Pull Request

**Pull Requests:** Always open PRs as draft and assigned to me (`gh pr create --draft --assignee @me`).
**PR Titles:** Always follow [Conventional Commits](https://www.conventionalcommits.org/) format.
**Language:** Always use English for all written content.
