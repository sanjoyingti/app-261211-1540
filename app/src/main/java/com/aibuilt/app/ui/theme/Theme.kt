package com.aibuilt.app.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val DarkColors = darkColorScheme(
    primary = Color(0xFFE9B77C),
    onPrimary = Color(0xFF2A1B08),
    secondary = Color(0xFF9FC5E8),
    background = Color(0xFF0B0D12),
    onBackground = Color(0xFFF3EFE9),
    surface = Color(0xFF151A23),
    onSurface = Color(0xFFF3EFE9),
    surfaceVariant = Color(0xFF222A36),
    onSurfaceVariant = Color(0xFFC9CFD9),
    error = Color(0xFFFF6B6B),
)

private val LightColors = lightColorScheme(
    primary = Color(0xFF8A5A25),
    onPrimary = Color(0xFFFFFFFF),
    secondary = Color(0xFF3C6E9E),
    background = Color(0xFFF3EFE9),
    onBackground = Color(0xFF1B1A18),
    surface = Color(0xFFFFFFFF),
    onSurface = Color(0xFF1B1A18),
    surfaceVariant = Color(0xFFE6DFD5),
    onSurfaceVariant = Color(0xFF48423A),
    error = Color(0xFFB3261E),
)

@Composable
fun CharacterBaseTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit,
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        typography = AppTypography,
        content = content,
    )
}
