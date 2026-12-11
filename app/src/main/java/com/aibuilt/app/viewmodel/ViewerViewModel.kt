package com.aibuilt.app.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.aibuilt.app.data.CharacterSettings
import com.aibuilt.app.data.SettingsRepository
import com.aibuilt.app.data.SkinTones
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class ViewerViewModel(private val repository: SettingsRepository) : ViewModel() {

    private val _settings = MutableStateFlow(CharacterSettings())
    val settings: StateFlow<CharacterSettings> = _settings.asStateFlow()

    private val _ready = MutableStateFlow(false)
    val ready: StateFlow<Boolean> = _ready.asStateFlow()

    private val _paused = MutableStateFlow(false)
    val paused: StateFlow<Boolean> = _paused.asStateFlow()

    private val _pageLoaded = MutableStateFlow(false)
    val pageLoaded: StateFlow<Boolean> = _pageLoaded.asStateFlow()

    init {
        viewModelScope.launch {
            repository.settings.collect { stored ->
                _settings.value = stored
                _ready.value = true
            }
        }
    }

    fun applyRemote(settings: CharacterSettings) {
        _settings.value = settings
        viewModelScope.launch { repository.save(settings) }
    }

    fun cycleSkin() = applyRemote(
        _settings.value.copy(skinToneIndex = SkinTones.normalize(_settings.value.skinToneIndex + 1)),
    )

    fun toggleHair() = applyRemote(_settings.value.copy(hairVisible = !_settings.value.hairVisible))

    fun togglePose() = applyRemote(_settings.value.copy(tPose = !_settings.value.tPose))

    fun toggleSpin() = applyRemote(_settings.value.copy(autoSpin = !_settings.value.autoSpin))

    fun setPageLoaded(value: Boolean) {
        _pageLoaded.value = value
    }

    fun setPaused(value: Boolean) {
        _paused.value = value
    }

    fun togglePaused() = setPaused(!_paused.value)

    class Factory(private val repository: SettingsRepository) : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST")
        override fun <T : ViewModel> create(modelClass: Class<T>): T {
            return ViewerViewModel(repository) as T
        }
    }
}
