require "bundler/setup"
require "rails"
require "action_controller/railtie"
require "propshaft"
require "importmap-rails"
require "turbo-a11y"

class DemoApp < Rails::Application
  config.root = __dir__
  config.eager_load = false
  config.secret_key_base = "demo"
  config.hosts.clear
end

DemoApp.initialize!

DemoApp.routes.draw do
  root "demo#show", defaults: { page: "home" }
  get "pages/:page", to: "demo#show", as: :page, constraints: { page: /about|contact/ }
  get "results", to: "demo#results"
  get "list/:number", to: "demo#list", as: :list_page, constraints: { number: /\d+/ }
  post "save", to: "demo#save"
end

class DemoController < ActionController::Base
  layout "application"

  PAGES = { "home" => "Home", "about" => "About", "contact" => "Contact" }.freeze

  def show
    @title = PAGES.fetch(params[:page])
  end

  def results
  end

  def list
    @number = params[:number].to_i
  end

  def save
    render turbo_stream: turbo_stream.announce("Saved at #{Time.current.strftime("%H:%M:%S")}")
  end
end
