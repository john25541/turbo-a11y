require_relative "lib/turbo/a11y/version"

Gem::Specification.new do |spec|
  spec.name = "turbo-a11y"
  spec.version = Turbo::A11y::VERSION
  spec.authors = ["Nguyễn Văn Lộc"]
  spec.summary = "Screen reader announcements and focus management for Turbo Drive, Frames and Streams"
  spec.description = "Announces Turbo page changes to screen readers, moves and restores focus like a full page load, and adds a turbo_stream.announce action."
  spec.license = "MIT"
  spec.required_ruby_version = ">= 3.2"
  spec.files = Dir["{app,config,lib}/**/*", "LICENSE", "README.md"]
  spec.add_dependency "railties", ">= 7.1"
  spec.add_dependency "turbo-rails", ">= 2.0"
end
