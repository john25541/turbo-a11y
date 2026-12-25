require "capybara"
require "capybara/rspec/matchers"

module Turbo
  module A11y
    module Capybara
      REGION = "[data-turbo-a11y-region]".freeze

      def have_announced(text, politeness: nil)
        selector = politeness ? "[data-turbo-a11y-region=#{politeness}]" : REGION
        ::Capybara::RSpecMatchers::Matchers::HaveSelector.new(:css, selector, text: text, visible: :all)
      end

      def have_focus_on(selector)
        FocusMatcher.new(selector)
      end

      class FocusMatcher
        def initialize(selector)
          @selector = selector
        end

        def matches?(session)
          @session = session
          session.document.synchronize do
            raise ::Capybara::ExpectationNotMet unless focused?
            true
          end
        rescue ::Capybara::ExpectationNotMet
          false
        end

        def failure_message
          "expected focus on #{@selector.inspect}, but it was on #{describe_active_element}"
        end

        def failure_message_when_negated
          "expected focus not to be on #{@selector.inspect}"
        end

        def description
          "have focus on #{@selector.inspect}"
        end

        private
          def focused?
            @session.evaluate_script("document.activeElement.matches(arguments[0])", @selector)
          end

          def describe_active_element
            @session.evaluate_script(<<~JS)
              (() => { const e = document.activeElement; return e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") })()
            JS
          end
      end
    end
  end
end
