# turbo-a11y

[![CI](https://github.com/john25541/turbo-a11y/actions/workflows/ci.yml/badge.svg)](https://github.com/john25541/turbo-a11y/actions/workflows/ci.yml)

Screen reader announcements and focus management for [Turbo](https://turbo.hotwired.dev) Drive, Frames and Streams.

Turbo Drive swaps the `<body>` without a full page load. That makes apps fast, but assistive technology no longer learns that the page changed:

- **No announcement.** NVDA and JAWS say nothing after a Drive visit; VoiceOver reads at most the new title.
- **Lost focus.** The link you activated is removed with the old body, so keyboard and screen reader users are dropped at the top of the document (or nowhere), and *Back* does not return them to where they were.
- **Silent updates.** Turbo Frame navigations and Turbo Stream updates are invisible to screen readers unless every app adds its own live regions.

These break [WCAG 2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order) and [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages), and are tracked upstream in [hotwired/turbo#774](https://github.com/hotwired/turbo/issues/774). Other frameworks ship a fix (Nuxt's route announcer, SvelteKit's focus reset, Gatsby's announcer); Turbo does not yet. turbo-a11y fills that gap until it does.

## What it does

| When | What happens |
| --- | --- |
| Drive visit (advance, replace) | The new page title is announced in a polite live region, and focus moves to the main `<h1>` (then `<main>`). |
| Link with `#anchor` | Focus moves to the anchor target. |
| Page with `autofocus` | Turbo's autofocus is left alone. |
| *Back* / *Forward* (restore visit) | Focus returns to the link you used on that page. |
| Same-page refresh (replace visit to the same path, morphing) | Nothing is announced; focus stays on, or returns to, the element you were on. |
| Failed form submission (422 re-render) | Focus moves to the first `[aria-invalid=true]` field. |
| Turbo Frame navigation | If focus was inside the frame, it moves to the frame's new heading. Frames with `data-turbo-a11y-announce` announce their new heading (or the attribute's value). |
| `<turbo-stream action="announce">` | The template's text is announced, politely or assertively. |

The live regions sit outside `<body>` (next to Turbo's own progress bar), so the same nodes survive every visit, which is what screen readers need to notice a change. No CSS is required. It works with Turbo 7.2+ and 8, needs no Turbo internals, and has no dependencies.

## Install

### Rails with importmap

```ruby
# Gemfile
gem "turbo-a11y"
```

```js
// app/javascript/application.js
import "@hotwired/turbo-rails"
import "turbo-a11y"
```

The gem pins `turbo-a11y` for you.

### Any bundler (esbuild, Vite, webpack)

```sh
npm install turbo-a11y
```

```js
import "@hotwired/turbo"
import "turbo-a11y"
```

## Use it

Nothing else is needed for Drive visits, *Back*, anchors, failed forms and frames.

### Announce from the server

```ruby
def update
  @post.update!(post_params)
  render turbo_stream: [
    turbo_stream.replace(@post),
    turbo_stream.announce(t(".saved"))
  ]
end
```

```ruby
turbo_stream.announce("Payment failed", politeness: :assertive)
```

The message is escaped. Use `:assertive` only for errors that need attention now.

### Choose what is focused or said on one page

```erb
<% content_for :head, turbo_a11y_meta_tags(focus: "#results", announce: t(".results", count: @results.size)) %>
```

Or mark an element: `<div data-turbo-a11y-focus>`.

### Announce a frame's update

```erb
<%= turbo_frame_tag "comments", data: { turbo_a11y_announce: "" } do %>
  <h2>Comments, page <%= @page %></h2>
<% end %>
```

An empty value announces the frame's first heading; any other value is announced as is.

### Announce from JavaScript

```js
import { announce, focus } from "turbo-a11y"

announce("Copied to clipboard")
announce("Connection lost", { politeness: "assertive" })
focus(document.getElementById("dialog-title"))
```

### Configure

```js
import { config } from "turbo-a11y"

config.announce = false
config.focus = true
config.politeness = "polite"
config.focusSelectors = ["main h1", "h1", "main"]
config.frameFocusSelectors = ["h2", "h3"]
config.message = () => document.title.replace(" - My App", "")
```

Focused elements that are not focusable get `tabindex="-1"` and, while focused, `data-turbo-a11y-focused`, so you can style them:

```css
[data-turbo-a11y-focused]:focus:not(:focus-visible) { outline: none }
```

## Test your app

```ruby
# spec/rails_helper.rb
require "turbo/a11y/capybara"
RSpec.configure { |config| config.include Turbo::A11y::Capybara, type: :system }
```

```ruby
it "tells screen reader users where they are" do
  visit root_path
  click_link "Pricing"

  expect(page).to have_announced("Pricing - Acme")
  expect(page).to have_focus_on("h1")
end
```

For WCAG rule checks, pair it with [axe-core-rspec](https://github.com/dequelabs/axe-core-gems) (`be_axe_clean`).

## Testing with real screen readers

Automated tests prove the live region text and the focused element; only a screen reader proves what is heard. Run the demo (`bundle exec puma -p 4420 demo/config.ru`, then open http://localhost:4420) and check:

**VoiceOver (macOS, Safari):** turn on with `Cmd+F5`. Tab to *About*, press `Enter`. Expect "About - turbo-a11y demo", then the heading "About, heading level 1". Press `Cmd+[` (Back): VoiceOver should land on the *About* link again. Tab to *Next page* in the frame, press `Enter`: expect "Page 2 of the list". Activate *Save*: expect "Saved at …".

**NVDA (Windows, Firefox or Chrome):** turn on with `Ctrl+Alt+N`. Repeat the steps above. Without turbo-a11y NVDA says nothing after a Drive visit; with it, it reads the title and the heading. Use NVDA's speech viewer (NVDA menu, Tools) to record what was spoken.

**JAWS / TalkBack / iOS VoiceOver:** same steps; on touch devices swipe to the link and double-tap.

Record results per browser and screen reader in [the testing log](TESTING.md).

## Development

```sh
npm install
bundle install
npm test            # Playwright: library pages and the demo Rails app
bundle exec rake    # Ruby: engine, helpers, Capybara matchers
```

## Releasing

1. Bump the version in `package.json` and `lib/turbo/a11y/version.rb`, and add it to `CHANGELOG.md`.
2. Commit, then tag and push: `git tag v0.1.1 && git push origin master v0.1.1`.
3. The *Release npm* workflow runs the tests and publishes to npm through trusted publishing (no token).
4. Publish the gem: `gem build turbo-a11y.gemspec && gem push turbo-a11y-0.1.1.gem`.

## License

MIT
