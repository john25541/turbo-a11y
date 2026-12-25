require "rails/engine"

module Turbo
  module A11y
    class Engine < ::Rails::Engine
      initializer "turbo_a11y.importmap", before: "importmap" do |app|
        if app.config.respond_to?(:importmap)
          app.config.importmap.paths << root.join("config/importmap.rb")
          app.config.importmap.cache_sweepers << root.join("app/assets/javascripts")
        end
      end

      initializer "turbo_a11y.helpers" do
        ActiveSupport.on_load(:action_view) { include Turbo::A11y::TagsHelper }
        ActiveSupport.on_load(:turbo_streams_tag_builder) { include Turbo::A11y::StreamActions }
      end
    end
  end
end
