# SPDX-License-Identifier: GPL-3.0-or-later
"""Render + finishing. shot('out.png') does haze, Cycles, denoise, bloom and grade."""
import os
import tempfile
import bpy
import numpy as np
from .lighting import add_haze, strip_haze

PREVIEW, FINAL, WIDE = (270, 585), (1080, 2340), (900, 600)


def shot(path, size=PREVIEW, samples=32, bounces=5, exposure=1.0, bloom=0.10,
         contrast=1.0, saturation=1.06, vignette=0.12, warmth=0.0, haze=True, border=None,
         transparent=False, threads=2, raw=None):
    """Render the active camera to path (PNG). raw='x.npy' also keeps linear pixels,
    so finish() can be re-run without rendering again. border=(x0,y0,x1,y1) in 0..1
    renders only a crop (y from the bottom), good for checking a face in full size."""
    sc = bpy.context.scene
    if haze:
        add_haze(sc)
    r, c = sc.render, sc.cycles
    r.engine = 'CYCLES'
    r.threads_mode, r.threads = 'FIXED', threads
    r.resolution_x, r.resolution_y, r.resolution_percentage = size[0], size[1], 100
    r.film_transparent = transparent
    r.use_border = border is not None
    r.use_crop_to_border = border is not None
    if border:
        r.border_min_x, r.border_min_y, r.border_max_x, r.border_max_y = border
    c.samples, c.use_adaptive_sampling, c.adaptive_threshold = samples, True, 0.02
    c.max_bounces = bounces
    c.diffuse_bounces, c.glossy_bounces = min(3, bounces), min(3, bounces)
    c.transmission_bounces, c.transparent_max_bounces = min(4, bounces), 12
    c.sample_clamp_indirect, c.sample_clamp_direct = 4.0, 0.0
    c.caustics_reflective = c.caustics_refractive = False
    c.use_denoising, c.denoiser = True, 'OPENIMAGEDENOISE'
    c.use_auto_tile = False
    r.image_settings.file_format = 'OPEN_EXR'
    r.image_settings.color_mode = 'RGBA'
    r.image_settings.color_depth = '16'
    tmp = tempfile.mktemp(suffix='.exr')
    r.filepath = tmp
    r.use_file_extension = False
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(tmp)
    im.colorspace_settings.name = 'Non-Color'
    w, h = im.size
    a = np.empty(w * h * 4, np.float32)
    im.pixels.foreach_get(a)
    a = a.reshape(h, w, 4)[::-1]
    bpy.data.images.remove(im)
    os.remove(tmp)
    if haze:
        strip_haze()
    if raw:
        np.save(raw, a)
    finish(a, path, exposure, bloom, contrast, saturation, vignette, warmth)
    return path


def _blur(x, s):
    """Three box blurs = soft gaussian. s in pixels."""
    k = max(1, int(s))
    for _ in range(3):
        for ax in (0, 1):
            p = np.pad(x, [(k + 1, k) if i == ax else (0, 0) for i in range(3)], 'edge')
            c = np.cumsum(p, ax, dtype=np.float64)
            n = x.shape[ax]
            hi = np.take(c, np.arange(2 * k + 1, 2 * k + 1 + n), ax)
            lo = np.take(c, np.arange(0, n), ax)
            x = ((hi - lo) / (2 * k + 1)).astype(np.float32)
    return x


def finish(a, path, exposure=1.0, bloom=0.10, contrast=1.0, saturation=1.06,
           vignette=0.12, warmth=0.0):
    """Linear RGBA array (or .npy path) -> graded PNG."""
    from PIL import Image
    if isinstance(a, str):
        a = np.load(a)
    alpha = np.clip(a[..., 3:4], 0, 1)
    x = np.maximum(a[..., :3], 0) * exposure
    h, w = x.shape[:2]
    if bloom:
        src = np.minimum(x, 12)
        b = sum(_blur(src, max(h, w) * f) * g for f, g in ((0.004, .4), (0.014, .35), (0.045, .25)))
        x = x * (1 - bloom) + b * bloom
    x = x * np.array([1 + warmth, 1.0, 1 - warmth], np.float32)
    lum = (x @ np.array([.2126, .7152, .0722], np.float32))[..., None]
    x = np.maximum(lum + (x - lum) * saturation, 0)
    if vignette:
        yy, xx = np.mgrid[-1:1:h * 1j, -1:1:w * 1j]
        x = x * (1 - vignette * np.clip((xx ** 2 * .6 + yy ** 2 * .8) - .25, 0, 1))[..., None]
    # soft shoulder: linear to 0.6, then rolls off towards white
    k = 0.6
    y = np.where(x < k, x, k + (1 - k) * (1 - np.exp(-(x - k) / (1 - k) * 0.72)))
    y = np.clip(y, 0, 1)
    s = np.where(y <= 0.0031308, y * 12.92, 1.055 * y ** (1 / 2.4) - 0.055)
    if contrast != 1.0:
        s = np.clip(0.46 + (s - 0.46) * contrast, 0, 1) if contrast < 1 else \
            s + (contrast - 1) * 1.6 * s * (1 - s) * (s - 0.46) * 2
    s = s + (np.random.default_rng(0).random(s.shape) - .5) / 255
    s = np.clip(s, 0, 1)
    if alpha.min() < 0.999:
        s = np.concatenate([s, alpha], -1)
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    Image.fromarray((s * 255 + .5).astype(np.uint8)).save(path)
    return path


def sheet(paths, out, cols=3, pad=12, bg='#FFF4E2'):
    """Contact sheet of PNG files."""
    from PIL import Image
    ims = [Image.open(p).convert('RGB') for p in paths]
    w, h = max(i.width for i in ims), max(i.height for i in ims)
    rows = -(-len(ims) // cols)
    S = Image.new('RGB', (cols * (w + pad) + pad, rows * (h + pad) + pad), bg)
    for k, i in enumerate(ims):
        S.paste(i, (pad + (k % cols) * (w + pad), pad + (k // cols) * (h + pad)))
    S.save(out)
    return out
