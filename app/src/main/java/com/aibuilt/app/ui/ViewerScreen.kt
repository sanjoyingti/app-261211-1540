package com.aibuilt.app.ui

import android.annotation.SuppressLint
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.webkit.WebViewAssetLoader
import com.aibuilt.app.R
import com.aibuilt.app.viewmodel.ViewerViewModel

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun ViewerScreen(
    viewModel: ViewerViewModel,
    onExit: () -> Unit,
) {
    val context = LocalContext.current
    val ready by viewModel.ready.collectAsStateWithLifecycle()
    val paused by viewModel.paused.collectAsStateWithLifecycle()
    var webView by remember { mutableStateOf<WebView?>(null) }
    var pageLoaded by remember { mutableStateOf(false) }
    var pageError by remember { mutableStateOf(false) }

    val bridge = remember(viewModel) {
        ViewerBridge(viewModel).also { it.exitListener = onExit }
    }

    val assetLoader = remember(context) {
        WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(context))
            .build()
    }

    BackHandler(enabled = true) {
        if (!pageLoaded || paused) {
            onExit()
        } else {
            webView?.evaluateJavascript("window.arinHandleBack && window.arinHandleBack();", null)
        }
    }

    Box(Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background)) {
        AndroidView(
            modifier = Modifier.fillMaxSize(),
            factory = { ctx ->
                WebView(ctx).apply {
                    setBackgroundColor(BACKGROUND_ARGB)
                    settings.javaScriptEnabled = true
                    settings.domStorageEnabled = true
                    settings.mediaPlaybackRequiresUserGesture = false
                    settings.allowContentAccess = true
                    settings.loadsImagesAutomatically = true
                    settings.setSupportZoom(false)
                    settings.builtInZoomControls = false
                    settings.cacheMode = WebSettings.LOAD_DEFAULT
                    settings.useWideViewPort = true
                    settings.loadWithOverviewMode = true
                    isVerticalScrollBarEnabled = false
                    isHorizontalScrollBarEnabled = false
                    setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, true)
                    addJavascriptInterface(bridge, "Android")
                    webViewClient = object : WebViewClient() {
                        override fun shouldInterceptRequest(
                            view: WebView,
                            request: WebResourceRequest,
                        ): WebResourceResponse? = assetLoader.shouldInterceptRequest(request.url)

                        override fun onReceivedError(
                            view: WebView,
                            request: WebResourceRequest,
                            error: WebResourceError,
                        ) {
                            if (request.isForMainFrame) pageError = true
                        }

                        override fun onPageFinished(view: WebView, url: String?) {
                            pageError = false
                            pageLoaded = true
                            viewModel.setPageLoaded(true)
                        }
                    }
                    loadUrl(PAGE_URL)
                    webView = this
                }
            },
            update = { view -> webView = view },
        )

        if (!pageLoaded && !pageError) {
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                CircularProgressIndicator(color = MaterialTheme.colorScheme.primary)
            }
        }

        if (pageError && !pageLoaded) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .clickable {
                        pageError = false
                        webView?.reload()
                    },
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = stringResource(R.string.webview_error) + "\n" + stringResource(R.string.retry),
                    color = MaterialTheme.colorScheme.onBackground,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.padding(28.dp),
                )
            }
        }
    }

    // The page is told about the saved look only once its script is running.
    LaunchedEffect(ready, pageLoaded, webView) {
        val view = webView
        if (ready && pageLoaded && view != null) {
            view.evaluateJavascript("window.arinApplySettings && window.arinApplySettings();", null)
        }
    }

    // Pause the 3D loop when the app goes to the background, resume it when it returns.
    val owner = LocalLifecycleOwner.current
    DisposableEffect(owner, webView) {
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_PAUSE -> {
                    webView?.onPause()
                    webView?.pauseTimers()
                }
                Lifecycle.Event.ON_RESUME -> {
                    webView?.onResume()
                    webView?.resumeTimers()
                }
                else -> Unit
            }
        }
        owner.lifecycle.addObserver(observer)
        onDispose {
            owner.lifecycle.removeObserver(observer)
            webView?.onPause()
            webView?.destroy()
        }
    }
}

private const val PAGE_URL = "https://appassets.androidplatform.net/assets/game/index.html"

/** Dark studio background (#0B0D12) as an ARGB int, without depending on resource lookup. */
private val BACKGROUND_ARGB: Int = Color(0xFF0B0D12).toArgb()

private fun Color.toArgbInt(): Int = android.graphics.Color.argb(
    (alpha * 255).toInt(),
    (red * 255).toInt(),
    (green * 255).toInt(),
    (blue * 255).toInt(),
)

private fun Color.toArgb(): Int = toArgbInt()
