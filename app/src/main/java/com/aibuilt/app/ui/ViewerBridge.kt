package com.aibuilt.app.ui

import android.webkit.JavascriptInterface
import com.aibuilt.app.data.CharacterSettings
import com.aibuilt.app.data.SkinTones
import com.aibuilt.app.viewmodel.ViewerViewModel
import org.json.JSONObject

/** Exposed to the 3D page as window.Android. Called on the WebView's JavaScript thread. */
class ViewerBridge(private val viewModel: ViewerViewModel) {

    var exitListener: (() -> Unit)? = null

    @JavascriptInterface
    fun getSettings(): String {
        val s = viewModel.settings.value
        return JSONObject()
            .put("skin", SkinTones.normalize(s.skinToneIndex))
            .put("hair", s.hairVisible)
            .put("tpose", s.tPose)
            .put("spin", s.autoSpin)
            .toString()
    }

    @JavascriptInterface
    fun saveSettings(json: String) {
        runCatching {
            val o = JSONObject(json)
            val current = viewModel.settings.value
            viewModel.applyRemote(
                CharacterSettings(
                    skinToneIndex = SkinTones.normalize(o.optInt("skin", current.skinToneIndex)),
                    hairVisible = o.optBoolean("hair", current.hairVisible),
                    tPose = o.optBoolean("tpose", current.tPose),
                    autoSpin = o.optBoolean("spin", current.autoSpin),
                ),
            )
        }
    }

    @JavascriptInterface
    fun onPausedChanged(paused: Boolean) {
        viewModel.setPaused(paused)
    }

    @JavascriptInterface
    fun requestExit() {
        exitListener?.invoke()
    }
}
