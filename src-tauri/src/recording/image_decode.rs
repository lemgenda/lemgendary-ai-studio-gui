// Pure-Rust decoders for uncompressed BMP (24/32-bit) and binary PPM (P6)
// into tightly packed BGRA `Frame`s. Used by the macOS (`screencapture -t bmp`)
// and Linux (`grim -t ppm`, `import bmp:-`, `ffmpeg bmp`) frame sources without
// adding external image-decoding crates.

use super::Frame;

/// Decodes a 24-bit or 32-bit uncompressed Windows/macOS BMP into a top-down BGRA `Frame`.
pub fn decode_bmp_to_frame(bytes: &[u8]) -> Result<Frame, String> {
    if bytes.len() < 54 || &bytes[0..2] != b"BM" {
        return Err("Invalid BMP header".to_string());
    }
    let pixel_offset = u32::from_le_bytes([bytes[10], bytes[11], bytes[12], bytes[13]]) as usize;
    let width_i32 = i32::from_le_bytes([bytes[18], bytes[19], bytes[20], bytes[21]]);
    let height_i32 = i32::from_le_bytes([bytes[22], bytes[23], bytes[24], bytes[25]]);
    let bpp = u16::from_le_bytes([bytes[28], bytes[29]]);
    let compression = u32::from_le_bytes([bytes[30], bytes[31], bytes[32], bytes[33]]);

    if width_i32 <= 0 || height_i32 == 0 {
        return Err(format!("Invalid BMP dimensions ({width_i32}x{height_i32})"));
    }
    if compression != 0 && compression != 3 {
        return Err(format!("Unsupported BMP compression ({compression})"));
    }
    if bpp != 24 && bpp != 32 {
        return Err(format!("Unsupported BMP bit depth ({bpp})"));
    }

    let width = width_i32 as usize;
    let top_down = height_i32 < 0;
    let height = height_i32.unsigned_abs() as usize;
    let bytes_per_px = (bpp / 8) as usize;
    let row_stride = (width * bytes_per_px).div_ceil(4) * 4;
    let needed = pixel_offset
        .checked_add(row_stride.checked_mul(height).ok_or("BMP size overflow")?)
        .ok_or("BMP offset overflow")?;
    if bytes.len() < needed {
        return Err("Truncated BMP pixel buffer".to_string());
    }

    let mut bgra = vec![0u8; width * height * 4];
    for y in 0..height {
        let src_y = if top_down { y } else { height - 1 - y };
        let src_row = &bytes[pixel_offset + src_y * row_stride..][..width * bytes_per_px];
        let dst_row = &mut bgra[y * width * 4..(y + 1) * width * 4];
        if bytes_per_px == 4 {
            dst_row.copy_from_slice(src_row);
            for px in dst_row.chunks_exact_mut(4) {
                px[3] = 255;
            }
        } else {
            for (src_px, dst_px) in src_row.chunks_exact(3).zip(dst_row.chunks_exact_mut(4)) {
                dst_px[0] = src_px[0];
                dst_px[1] = src_px[1];
                dst_px[2] = src_px[2];
                dst_px[3] = 255;
            }
        }
    }
    Frame::new(width as u32, height as u32, bgra)
}

/// Decodes a binary PPM (`P6`) image (RGB24) into a top-down BGRA `Frame`.
pub fn decode_ppm_to_frame(bytes: &[u8]) -> Result<Frame, String> {
    let mut pos = 0usize;
    let next_token = |data: &[u8], cursor: &mut usize| -> Result<String, String> {
        while *cursor < data.len() {
            let b = data[*cursor];
            if b.is_ascii_whitespace() {
                *cursor += 1;
            } else if b == b'#' {
                while *cursor < data.len() && data[*cursor] != b'\n' {
                    *cursor += 1;
                }
            } else {
                break;
            }
        }
        let start = *cursor;
        while *cursor < data.len() && !data[*cursor].is_ascii_whitespace() && data[*cursor] != b'#'
        {
            *cursor += 1;
        }
        if *cursor == start {
            return Err("Unexpected EOF in PPM header".to_string());
        }
        String::from_utf8(data[start..*cursor].to_vec())
            .map_err(|e| format!("Invalid UTF-8 in PPM header: {e}"))
    };

    let magic = next_token(bytes, &mut pos)?;
    if magic != "P6" {
        return Err(format!("Unsupported PPM magic: {magic}"));
    }
    let width: usize = next_token(bytes, &mut pos)?
        .parse()
        .map_err(|_| "Invalid PPM width")?;
    let height: usize = next_token(bytes, &mut pos)?
        .parse()
        .map_err(|_| "Invalid PPM height")?;
    let maxval: u32 = next_token(bytes, &mut pos)?
        .parse()
        .map_err(|_| "Invalid PPM maxval")?;
    if maxval != 255 {
        return Err(format!("Unsupported PPM maxval: {maxval}"));
    }
    if pos >= bytes.len() || !bytes[pos].is_ascii_whitespace() {
        return Err("Missing whitespace after PPM maxval".to_string());
    }
    pos += 1;

    let rgb_len = width
        .checked_mul(height)
        .and_then(|n| n.checked_mul(3))
        .ok_or("PPM size overflow")?;
    if bytes.len() < pos + rgb_len {
        return Err("Truncated PPM pixel buffer".to_string());
    }
    let rgb = &bytes[pos..pos + rgb_len];
    let mut bgra = vec![0u8; width * height * 4];
    for (src_px, dst_px) in rgb.chunks_exact(3).zip(bgra.chunks_exact_mut(4)) {
        dst_px[0] = src_px[2];
        dst_px[1] = src_px[1];
        dst_px[2] = src_px[0];
        dst_px[3] = 255;
    }
    Frame::new(width as u32, height as u32, bgra)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn make_24bit_bmp(width: u32, height: u32, bgr_pixels: &[u8]) -> Vec<u8> {
        let row_stride = (width as usize * 3).div_ceil(4) * 4;
        let pixel_size = row_stride * height as usize;
        let file_size = 54 + pixel_size;
        let mut out = vec![0u8; file_size];
        out[0..2].copy_from_slice(b"BM");
        out[2..6].copy_from_slice(&(file_size as u32).to_le_bytes());
        out[10..14].copy_from_slice(&54u32.to_le_bytes());
        out[14..18].copy_from_slice(&40u32.to_le_bytes());
        out[18..22].copy_from_slice(&(width as i32).to_le_bytes());
        out[22..26].copy_from_slice(&(height as i32).to_le_bytes());
        out[26..28].copy_from_slice(&1u16.to_le_bytes());
        out[28..30].copy_from_slice(&24u16.to_le_bytes());
        for y in 0..height as usize {
            let src_y = height as usize - 1 - y;
            let src = &bgr_pixels[src_y * width as usize * 3..(src_y + 1) * width as usize * 3];
            out[54 + y * row_stride..54 + y * row_stride + src.len()].copy_from_slice(src);
        }
        out
    }

    #[test]
    fn decodes_24bit_bmp_to_top_down_bgra() {
        // 2x1: pixel (0,0) = BGR(10,20,30), pixel (1,0) = BGR(40,50,60)
        let bmp = make_24bit_bmp(2, 1, &[10, 20, 30, 40, 50, 60]);
        let frame = decode_bmp_to_frame(&bmp).expect("valid bmp");
        assert_eq!(frame.width, 2);
        assert_eq!(frame.height, 1);
        assert_eq!(frame.bgra, vec![10, 20, 30, 255, 40, 50, 60, 255]);
    }

    #[test]
    fn decodes_p6_ppm_rgb_to_bgra() {
        let mut ppm = b"P6\n# comment\n2 1\n255\n".to_vec();
        ppm.extend_from_slice(&[30, 20, 10, 60, 50, 40]); // RGB
        let frame = decode_ppm_to_frame(&ppm).expect("valid ppm");
        assert_eq!(frame.width, 2);
        assert_eq!(frame.height, 1);
        assert_eq!(frame.bgra, vec![10, 20, 30, 255, 40, 50, 60, 255]);
    }
}
