package com.aibuilt.app.data

/** Everything the viewer remembers between launches. */
data class CharacterSettings(
    val skinToneIndex: Int = 0,
    val hairVisible: Boolean = true,
    val tPose: Boolean = false,
    val autoSpin: Boolean = true,
)

/** The five skin tones offered by the skin tone button, indexed 0..4. */
object SkinTones {
    const val COUNT = 5
    val names = listOf("Porcelain", "Fair", "Olive", "Tan", "Deep")

    fun normalize(index: Int): Int = ((index % COUNT) + COUNT) % COUNT
}
