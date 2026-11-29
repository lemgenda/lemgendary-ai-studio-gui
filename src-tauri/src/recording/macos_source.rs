// macOS per-window frame source using the built-in `screencapture` utility.
// Captures only the app window's bounding rectangle (`-R x,y,w,h`) into a
// temporary BMP file and decodes it to BGRA.

use std::fs;
use std::path::PathBuf;
use std::process::Command;
use std::sync::Arc;

use tauri::{Runtime, WebviewWindow};

use super::image_decode::decode_bmp_to_frame;
use super::{Frame, FrameSource};

pub struct MacOsWindowSource<R: Runtime> {
    window: WebviewWindow<R>,
    tmp_path: PathBuf,
}

impl<R: Runtime> MacOsWindowSource<R> {
    pub fn open(window: WebviewWindow<R>) -> Result<Self, String> {
        let tmp_path = std::env::temp_dir().join(format!(
            "lemgendary_rec_{}.bmp",
            std::process::id()
        ));
        Ok(Self { window, tmp_path })
    }
}

impl<R: Runtime> FrameSource for MacOsWindowSource<R> {
    fn latest(&mut self) -> Result<Option<Arc<Frame>>, String> {
        let pos = self
            .window
            .outer_position()
            .map_err(|e| format!("Could not read macOS window position: {e}"))?;
        let size = self
            .window
            .outer_size()
            .map_err(|e| format!("Could not read macOS window size: {e}"))?;
        let scale = self.window.scale_factor().unwrap_or(1.0);
        let x = (pos.x as f64 / scale).round() as i32;
        let y = (pos.y as f64 / scale).round() as i32;
        let w = ((size.width as f64 / scale).round() as u32).max(2);
        let h = ((size.height as f64 / scale).round() as u32).max(2);
        let rect = format!("{x},{y},{w},{h}");

        let status = Command::new("screencapture")
            .args(["-x", "-o", "-t", "bmp", "-R", &rect])
            .arg(&self.tmp_path)
            .status()
            .map_err(|e| format!("Failed to invoke macOS screencapture: {e}"))?;
        if !status.success() {
            return Err(
                "macOS screencapture failed (grant Screen Recording permission in System Settings)."
                    .to_string(),
            );
        }
        let bytes = fs::read(&self.tmp_path)
            .map_err(|e| format!("Failed to read captured macOS frame: {e}"))?;
        let frame = decode_bmp_to_frame(&bytes)?;
        Ok(Some(Arc::new(frame)))
    }

    fn close(self: Box<Self>) -> Result<(), String> {
        let _ = fs::remove_file(&self.tmp_path);
        Ok(())
    }
}
