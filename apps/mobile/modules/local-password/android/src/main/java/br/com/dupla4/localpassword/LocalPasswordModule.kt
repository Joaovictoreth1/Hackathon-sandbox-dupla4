package br.com.dupla4.localpassword

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.PBEKeySpec

class LocalPasswordModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("LocalPassword")

    AsyncFunction("derive") { password: String, salt: String, iterations: Int ->
      val spec = PBEKeySpec(password.toCharArray(), salt.toByteArray(Charsets.UTF_8), iterations, 256)
      try {
        SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).encoded
          .joinToString("") { "%02x".format(it) }
      } finally {
        spec.clearPassword()
      }
    }
  }
}
