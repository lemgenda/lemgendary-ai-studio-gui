// Linux per-window frame source supporting both Wayland (`grim`) and X11
// (`import` from ImageMagick or `ffmpeg -f x11grab`), capturing only the app
// window's bounding rectangle.

use std::process::Command;
use std::sync::Arc;

use tauri::{Runtime, WebviewWindow};

use super::image_decode::{decode_bmp_to_frame, decode_ppm_to_frame};
use super::{Frame, FrameSource};

#[derive(Debug, Clone, Copy)]
enum LinuxBackend {
    GrimWayland,
    ImageMagickX11,
    FfmpegX11,
}

fn has_binary(name: &str) -> bool {
    Command::new("which")
        .arg(name)
        .output()
        .map(|o| o.status.success())
        .unwrap_or(false)
}

fn detect_backend() -> Result<LinuxBackend, String> {
    let is_wayland = std::env::var_os("WAYLAND_DISPLAY").is_some();
    if is_wayland && has_binary("grim") {
        return Ok(LinuxBackend::GrimWayland);
    }
    if has_binary("import") {
        return Ok(LinuxBackend::ImageMagickX11);
    }
    if has_binary("ffmpeg") {
        return Ok(LinuxBackend::FfmpegX11);
    }
    if has_binary("grim") {
        return Ok(LinuxBackend::GrimWayland);
    }
    Err(
        "No Linux screen-capture tool found (install `grim` on Wayland, or `imagemagick` / `ffmpeg` on X11)."
            .to_string(),
    )
}

pub struct LinuxWindowSource<R: Runtime> {
    window: WebviewWindow<R>,
    backend: LinuxBackend,
}

impl<R: Runtime> LinuxWindowSource<R> {
    pub fn open(window: WebviewWindow<R>) -> Result<Self, String> {
        let backend = detect_backend()?;
        Ok(Self { window, backend })
    }
}

impl<R: Runtime> FrameSource for LinuxWindowSource<R> {
    fn latest(&mut self) -> Result<Option<Arc<Frame>>, String> {
        let pos = self
            .window
            .outer_position()
            .map_err(|e| format!("Could not read Linux window position: {e}"))?;
        let size = self
            .window
            .outer_size()
            .map_err(|e| format!("Could not read Linux window size: {e}"))?;
        let x = pos.x.max(0);
        let y = pos.y.max(0);
        let w = size.width.max(2);
        let h = size.height.max(2);

        let output = match self.backend {
            LinuxBackend::GrimWayland => Command::new("grim")
                .args(["-g", &format!("{x},{y} {w}x{h}"), "-t", "ppm", "-"])
                .output()
                .map_err(|e| format!("Failed to invoke grim: {e}"))?,
            LinuxBackend::ImageMagickX11 => Command::new("import")
                .args([
                    "-window",
                    "root",
                    "-crop",
                    &format!("{w}x{h}+{x}+{y}"),
                    "+repage",
                    "bmp:-",
                ])
                .output()
                .map_err(|e| format!("Failed to invoke ImageMagick import: {e}"))?,
            LinuxBackend::FfmpegX11 => {
                let display = std::env::var("DISPLAY").unwrap_or_else(|_| ":0.0".to_string());
                Command::new("ffmpeg")
                    .args([
                        "-loglevel",
                        "error",
                        "-f",
                        "x11grab",
                        "-video_size",
                        &format!("{w}x{h}"),
                        "-i",
                        &format!("{display}+{x},{y}"),
                        "-vframes",
                        "1",
                        "-f",
                        "image2pipe",
                        "-vcodec",
                        "bmp",
                        "-",
                    ])
                    .output()
                    .map_err(|e| format!("Failed to invoke ffmpeg x11grab: {e}"))?
            }
        };

        if !output.status.success() {
            let err = String::from_utf8_lossy(&output.stderr);
            return Err(format!("Linux screen capture failed: {}", err.trim()));
        }

        let frame = match self.backend {
            LinuxBackend::GrimWayland => decode_ppm_to_frame(&output.stdout)?,
            LinuxBackend::ImageMagickX11 | LinuxBackend::FfmpegX11 => {
                decode_bmp_to_frame(&output.stdout)?
            }
        };
        Ok(Some(Arc::new(frame)))
    }

    fn close(self: Box<Self>) -> Result<(), String> {
        Ok(())
    }
}
