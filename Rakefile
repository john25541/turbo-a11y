require "rake/testtask"

Rake::TestTask.new(:test) do |t|
  t.libs << "test/ruby"
  t.test_files = FileList["test/ruby/**/*_test.rb"]
end

task default: :test
