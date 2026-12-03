# Agent Guidelines

## Top Priority: Preserving User Notes

Preserving existing user notes is the **number one priority** in this repository.

- **Backwards compatibility is mandatory:** All changes must remain fully backwards compatible with existing user notes already stored in `localStorage`.
- **Current storage format:**
  - Each note is stored directly in `localStorage` under its `guid` key as a raw plain-text string (no wrapper or schema required).
  - Optional metadata (such as `createdAt`) is stored separately under `__notepad_meta__` so existing note keys and raw string values remain untouched and readable even without metadata.
  - Legacy notes may have no entry in `__notepad_meta__` and must continue to load, display, edit, and delete cleanly without migration or data loss.
- **Do not break existing URLs or keys:** Keep `?guid=<id>` URLs and existing `localStorage` keys working as expected, and never assume note text cannot resemble JSON or other structured formats.
- **Surface any risks explicitly:** If a proposed change introduces *any* risk of losing, overwriting, corrupting, hiding, or breaking backwards compatibility with existing user notes, stop and call out that risk explicitly to the user before proceeding.
- After making a change, review against the compability criteria, and report back results.