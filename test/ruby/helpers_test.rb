require_relative "test_helper"

class HelpersTest < Minitest::Test
  def setup
    @view = ActionController::Base.new.view_context
  end

  def test_meta_tags_name_the_focus_target_and_the_message
    html = @view.turbo_a11y_meta_tags(focus: "#results", announce: "12 results found")

    assert_includes html, %(<meta name="turbo-a11y-focus" content="#results">)
    assert_includes html, %(<meta name="turbo-a11y-announce" content="12 results found">)
  end

  def test_meta_tags_skip_blank_values
    assert_equal "", @view.turbo_a11y_meta_tags(focus: nil, announce: "")
  end

  def test_meta_tags_escape_the_message
    assert_includes @view.turbo_a11y_meta_tags(announce: %(<b>"hi"</b>)), "&lt;b&gt;&quot;hi&quot;&lt;/b&gt;"
  end

  def test_stream_announce_renders_a_polite_announce_action
    html = @view.turbo_stream.announce("Saved")

    assert_equal %(<turbo-stream politeness="polite" action="announce"><template>Saved</template></turbo-stream>), html
  end

  def test_stream_announce_can_be_assertive
    assert_includes @view.turbo_stream.announce("Failed", politeness: :assertive), %(politeness="assertive")
  end

  def test_stream_announce_escapes_the_message
    assert_includes @view.turbo_stream.announce("<script>x</script>"), "&lt;script&gt;x&lt;/script&gt;"
  end

  def test_stream_announce_rejects_unknown_politeness
    assert_raises(ArgumentError) { @view.turbo_stream.announce("Hi", politeness: :rude) }
  end
end
