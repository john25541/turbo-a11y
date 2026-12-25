require "bundler/setup"
require "rails"
require "action_controller/railtie"
require "propshaft"
require "importmap-rails"
require "turbo-a11y"
require "minitest/autorun"

class DummyApp < Rails::Application
  config.root = File.expand_path("dummy", __dir__)
  config.eager_load = false
  config.logger = Logger.new(nil)
  config.secret_key_base = "test"
  config.hosts.clear
end

DummyApp.initialize!
