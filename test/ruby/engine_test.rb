require_relative "test_helper"

class EngineTest < Minitest::Test
  def test_pins_the_javascript_in_the_importmap
    assert_equal "turbo-a11y.js", Rails.application.importmap.packages["turbo-a11y"].path
  end

  def test_serves_the_javascript_as_an_asset
    asset = Rails.application.assets.load_path.find("turbo-a11y.js")

    assert asset
    assert_includes asset.content, "export function announce"
  end

  def test_the_npm_package_points_at_the_same_file
    package = JSON.parse(File.read(File.expand_path("../../package.json", __dir__)))

    assert_equal "./app/assets/javascripts/turbo-a11y.js", package.dig("exports", ".")
  end
end
