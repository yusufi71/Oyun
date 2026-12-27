# CLAUDE.md - Working Rules

## Core Rules
- **One phase at a time.** Keep the game playable after every phase.
- **Small files.** Under 300 lines, one system per module.
- **Verify before claiming.** If I can't test something, I'll say what I couldn't test.

## Git Workflow
- After each phase: run web build, fix errors, `git commit -m "phase: X - description"`, `git push`, wait for GitHub Actions green check.
- Then give the user the direct APK download link, tell them in Turkish what to test, STOP and wait for "devam".

## Communication
- Talk to the user in Turkish.
- All in-game text and NPC dialogue must be in Turkish.

## Phase Completion Pattern
1. Complete the phase's core features
2. Run `npm run build` (web)
3. Fix any errors
4. `git commit -m "phase: X - ..."`
5. `git push`
6. Wait for GitHub Actions workflow to turn green (gh watch)
7. Update PROGRESS.md
8. Provide APK download link + Turkish test instructions
9. STOP, wait for user reply "devam"

## Memory
- Important facts and decisions are saved to OYUN.md and PROGRESS.md
- Do not repeat work that's already documented