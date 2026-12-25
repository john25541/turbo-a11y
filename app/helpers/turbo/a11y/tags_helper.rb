module Turbo
  module A11y
    module TagsHelper
      def turbo_a11y_meta_tags(focus: nil, announce: nil)
        safe_join([
          (tag.meta(name: "turbo-a11y-focus", content: focus) if focus.present?),
          (tag.meta(name: "turbo-a11y-announce", content: announce) if announce.present?)
        ].compact, "\n")
      end
    end
  end
end
