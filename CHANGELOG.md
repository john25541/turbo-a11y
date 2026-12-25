# Changelog

## 0.1.1 (2026-12-25)

- Released from GitHub Actions with trusted publishing to npm and RubyGems. No library changes.

## 0.1.0 (2026-12-25)

- Announce Turbo Drive visits in a polite live region (page title, or a `turbo-a11y-announce` meta tag).
- Move focus to the main heading after a visit, to an `#anchor` target, or leave `autofocus` alone.
- Restore focus to the link you used when going *Back* or *Forward*, and after a page refresh or morph.
- Keep focus inside a Turbo Frame that reloads, and announce frames marked with `data-turbo-a11y-announce`.
- Focus the first invalid field after a failed form submission.
- `turbo_stream.announce` action with polite and assertive politeness.
- `turbo_a11y_meta_tags` helper and Capybara matchers `have_announced` and `have_focus_on`.
- Rails engine with an importmap pin, and an npm package with no dependencies.
