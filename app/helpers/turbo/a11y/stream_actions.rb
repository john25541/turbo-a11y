module Turbo
  module A11y
    module StreamActions
      POLITENESS = %w[polite assertive].freeze

      def announce(message, politeness: :polite)
        politeness = politeness.to_s
        raise ArgumentError, "politeness must be one of #{POLITENESS.join(", ")}" unless politeness.in?(POLITENESS)

        turbo_stream_action_tag :announce, template: ERB::Util.html_escape(message), politeness: politeness
      end
    end
  end
end
