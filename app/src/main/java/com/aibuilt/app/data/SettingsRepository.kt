package com.aibuilt.app.data

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.viewerStore: DataStore<Preferences> by preferencesDataStore(name = "character_settings")

class SettingsRepository(private val context: Context) {

    private object Keys {
        val SKIN = intPreferencesKey("skin_tone")
        val HAIR = booleanPreferencesKey("hair")
        val TPOSE = booleanPreferencesKey("tpose")
        val SPIN = booleanPreferencesKey("auto_spin")
    }

    val settings: Flow<CharacterSettings> = context.viewerStore.data.map { prefs ->
        CharacterSettings(
            skinToneIndex = SkinTones.normalize(prefs[Keys.SKIN] ?: 0),
            hairVisible = prefs[Keys.HAIR] ?: true,
            tPose = prefs[Keys.TPOSE] ?: false,
            autoSpin = prefs[Keys.SPIN] ?: true,
        )
    }

    suspend fun save(settings: CharacterSettings) {
        context.viewerStore.edit { prefs ->
            prefs[Keys.SKIN] = SkinTones.normalize(settings.skinToneIndex)
            prefs[Keys.HAIR] = settings.hairVisible
            prefs[Keys.TPOSE] = settings.tPose
            prefs[Keys.SPIN] = settings.autoSpin
        }
    }
}
