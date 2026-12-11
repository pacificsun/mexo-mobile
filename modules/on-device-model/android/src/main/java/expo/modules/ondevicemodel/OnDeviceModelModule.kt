package expo.modules.ondevicemodel

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

class GenerateRequest : Record {
  @Field
  val text: String = ""

  @Field
  val imageUri: String? = null

  @Field
  val imageBytes: ByteArray? = null
}

class OnDeviceModelModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("OnDeviceModel")

    AsyncFunction("availability") {
      mapOf(
        "available" to false,
        "reason" to "unavailable"
      )
    }

    AsyncFunction("generate") { _: GenerateRequest ->
      mapOf(
        "ok" to false,
        "reason" to "unavailable"
      )
    }
  }
}
