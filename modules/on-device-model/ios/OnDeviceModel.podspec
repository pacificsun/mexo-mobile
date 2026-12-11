require 'json'

package = JSON.parse(File.read(File.join(__dir__, '..', 'package.json')))

def foundation_models_has_attachment?
  sdk = `xcrun --sdk iphoneos --show-sdk-path 2>/dev/null`.strip
  return false if sdk.empty?

  interface = File.join(
    sdk,
    'System/Library/Frameworks/FoundationModels.framework/Modules/FoundationModels.swiftmodule/arm64e-apple-ios.swiftinterface'
  )
  return false unless File.exist?(interface)

  File.read(interface).include?('struct Attachment')
rescue StandardError
  false
end

Pod::Spec.new do |s|
  s.name           = 'OnDeviceModel'
  s.version        = package['version']
  s.summary        = 'On-device Apple Foundation Model'
  s.description    = s.summary
  s.license        = 'MIT'
  s.author         = 'mexo'
  s.homepage       = 'https://docs.expo.dev'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.weak_frameworks = 'FoundationModels'
  s.source_files = '**/*.{h,m,swift}'

  swift_flags = '$(inherited)'
  swift_flags += ' -D ON_DEVICE_IMAGE_ATTACHMENT' if foundation_models_has_attachment?
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'OTHER_SWIFT_FLAGS' => swift_flags
  }
end
