require_relative "test_helper"
require "turbo/a11y/capybara"

class CapybaraTest < Minitest::Test
  include Turbo::A11y::Capybara

  REGIONS = <<~HTML
    <html><body><main><h1>Home</h1></main></body>
    <div data-turbo-a11y-region="polite" aria-live="polite" style="position:absolute;clip-path:inset(50%)">About - Demo</div>
    <div data-turbo-a11y-region="assertive" aria-live="assertive"></div></html>
  HTML

  FakeSession = Struct.new(:focused) do
    def document = self
    def synchronize = yield
    def evaluate_script(script, *args) = args.any? ? args.first == focused : "h1"
  end

  def test_have_announced_finds_text_in_any_region
    assert have_announced("About - Demo").matches?(Capybara.string(REGIONS))
  end

  def test_have_announced_can_require_a_politeness
    refute have_announced("About - Demo", politeness: :assertive).matches?(Capybara.string(REGIONS))
  end

  def test_have_focus_on_matches_the_active_element
    assert have_focus_on("h1").matches?(FakeSession.new("h1"))
  end

  def test_have_focus_on_explains_a_miss
    matcher = have_focus_on("#results")

    refute matcher.matches?(FakeSession.new("h1"))
    assert_equal %(expected focus on "#results", but it was on h1), matcher.failure_message
  end
end
