// Opens the per-window frame source for the current operating system.
//
// Windows: Windows Graphics Capture of the app's own HWND.
// macOS  : Built-in `screencapture` targeting the app window's rectangle.
// Linux  : Wayland (`grim`) or X11 (`import` / `ffmpeg -f x11grab`) targeting
//          the app window's rectangle.

use tauri::{Runtime, WebviewWindow};

use super::FrameSource;

#[cfg(windows)]
pub fn open_window_source<R: Runtime>(
    window: &WebviewWindow<R>,
) -> Result<Box<dyn FrameSource>, String> {
    let hwnd = window
        .hwnd()
        .map_err(|e| format!("Could not get the application window handle: {e}"))?;
    let source = super::windows_source::WgcWindowSource::open(hwnd.0)?;
    Ok(Box::new(source))
}

#[cfg(target_os = "macos")]
pub fn open_window_source<R: Runtime>(
    window: &WebviewWindow<R>,
) -> Result<Box<dyn FrameSource>, String> {
    let source = super::macos_source::MacOsWindowSource::open(window.clone())?;
    Ok(Box::new(source))
}

#[cfg(target_os = "linux")]
pub fn open_window_source<R: Runtime>(
    window: &WebviewWindow<R>,
) -> Result<Box<dyn FrameSource>, String> {
    let source = super::linux_source::LinuxWindowSource::open(window.clone())?;
    Ok(Box::new(source))
}

#[cfg(not(any(windows, target_os = "macos", target_os = "linux")))]
pub fn open_window_source<R: Runtime>(
    _window: &WebviewWindow<R>,
) -> Result<Box<dyn FrameSource>, String> {
    Err(format!(
        "Screen recording is not supported on this platform ({})",
        std::env::consts::OS
    ))
}
