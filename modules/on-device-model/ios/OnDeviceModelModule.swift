import ExpoModulesCore
import Foundation

#if canImport(FoundationModels)
import FoundationModels
#endif

struct GenerateRequest: Record {
  @Field var text: String = ""
  @Field var imageUri: String?
  @Field var imageBytes: Data?
}

public class OnDeviceModelModule: Module {
  private static let instructions = """
  You help with a skin photo that stays on this phone. This is not a diagnosis or treatment advice. \
  If the person has severe pain, a spreading infection, trouble breathing, or a rapidly changing lesion, tell them to seek urgent care.
  """

  public func definition() -> ModuleDefinition {
    Name("OnDeviceModel")

    AsyncFunction("availability") { () -> [String: Any] in
      OnDeviceModelModule.availability()
    }

    AsyncFunction("generate") { (request: GenerateRequest, promise: Promise) in
      Task {
        let result = await OnDeviceModelModule.generate(request)
        promise.resolve(result)
      }
    }
  }

  private static func availability() -> [String: Any] {
    #if canImport(FoundationModels)
    if #available(iOS 26.0, *) {
      switch SystemLanguageModel.default.availability {
      case .available:
        return ["available": true, "reason": "available"]
      case .unavailable(.deviceNotEligible):
        return ["available": false, "reason": "deviceNotEligible"]
      case .unavailable(.appleIntelligenceNotEnabled):
        return ["available": false, "reason": "appleIntelligenceNotEnabled"]
      case .unavailable(.modelNotReady):
        return ["available": false, "reason": "modelNotReady"]
      @unknown default:
        return ["available": false, "reason": "unavailable"]
      }
    }
    #endif
    return ["available": false, "reason": "unavailable"]
  }

  private static func generate(_ request: GenerateRequest) async -> [String: Any] {
    let status = availability()
    guard status["available"] as? Bool == true else {
      return ["ok": false, "reason": status["reason"] as? String ?? "unavailable"]
    }
    #if canImport(FoundationModels)
    if #available(iOS 26.0, *) {
      return await generateOnDevice(request)
    }
    #endif
    return ["ok": false, "reason": "unavailable"]
  }

  #if canImport(FoundationModels)
  @available(iOS 26.0, *)
  private static func generateOnDevice(_ request: GenerateRequest) async -> [String: Any] {
    let hasImage = !(request.imageUri ?? "").isEmpty || request.imageBytes != nil
    if hasImage {
      #if ON_DEVICE_IMAGE_ATTACHMENT
      return await generateWithImage(request)
      #else
      return ["ok": false, "reason": "imageUnsupported"]
      #endif
    }
    return await generateText(request.text)
  }

  @available(iOS 26.0, *)
  private static func generateText(_ text: String) async -> [String: Any] {
    do {
      let session = LanguageModelSession(
        model: SystemLanguageModel.default,
        instructions: instructions
      )
      let response = try await session.respond(to: promptText(text))
      return ["ok": true, "text": response.content]
    } catch let error as LanguageModelSession.GenerationError {
      return ["ok": false, "reason": failureReason(error)]
    } catch {
      return ["ok": false, "reason": "error"]
    }
  }

  #if ON_DEVICE_IMAGE_ATTACHMENT
  @available(iOS 26.0, *)
  private static func generateWithImage(_ request: GenerateRequest) async -> [String: Any] {
    if #available(iOS 27.0, *) {
      var temporary: URL?
      do {
        let imageURL = try localImageURL(request, temporary: &temporary)
        let session = LanguageModelSession(
          model: SystemLanguageModel.default,
          instructions: instructions
        )
        let prompt = promptText(request.text)
        let response = try await session.respond {
          prompt
          Attachment(imageURL: imageURL)
        }
        if let temporary {
          try? FileManager.default.removeItem(at: temporary)
        }
        return ["ok": true, "text": response.content]
      } catch let error as LanguageModelSession.GenerationError {
        if let temporary {
          try? FileManager.default.removeItem(at: temporary)
        }
        return ["ok": false, "reason": failureReason(error)]
      } catch {
        if let temporary {
          try? FileManager.default.removeItem(at: temporary)
        }
        return ["ok": false, "reason": "error"]
      }
    }
    return ["ok": false, "reason": "imageUnsupported"]
  }

  private static func localImageURL(_ request: GenerateRequest, temporary: inout URL?) throws -> URL {
    if let bytes = request.imageBytes {
      let url = FileManager.default.temporaryDirectory
        .appendingPathComponent(UUID().uuidString)
        .appendingPathExtension("jpg")
      try bytes.write(to: url, options: .atomic)
      temporary = url
      return url
    }
    guard let raw = request.imageUri, !raw.isEmpty else {
      throw URLError(.badURL)
    }
    guard let url = URL(string: raw), url.isFileURL else {
      throw URLError(.badURL)
    }
    guard FileManager.default.fileExists(atPath: url.path) else {
      throw URLError(.fileDoesNotExist)
    }
    return url
  }
  #endif

  @available(iOS 26.0, *)
  private static func promptText(_ text: String) -> String {
    let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
    if trimmed.isEmpty {
      return "Describe this skin photo. This is not a diagnosis or treatment advice."
    }
    return trimmed
  }

  @available(iOS 26.0, *)
  private static func failureReason(_ error: LanguageModelSession.GenerationError) -> String {
    switch error {
    case .guardrailViolation(_):
      return "guardrail"
    case .refusal(_, _):
      return "guardrail"
    default:
      return "error"
    }
  }
  #endif
}
