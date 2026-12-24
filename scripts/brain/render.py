"""Shaded picture of the average brain (ICBM 152, 2009a symmetric), in the same millimeters as the study points.
python render.py <view> <px per mm> <out.png>   view: side | top. Orthographic; the page uses the same numbers (src/lib/view.ts)."""
import sys, numpy as np, nibabel as nib
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image
D = sys.argv[4] if len(sys.argv) > 4 else "x/nilearn/datasets/data/"
view, S, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
g = nib.load(D + "mni_icbm152_gm_tal_nlin_sym_09a_converted.nii.gz"); w = nib.load(D + "mni_icbm152_wm_tal_nlin_sym_09a_converted.nii.gz")
v = g.get_fdata() + w.get_fdata(); v = v / v.max(); inv = np.linalg.inv(g.affine)
fine = gaussian_filter(v, .55)
VIEWS = {"side": (0.42, 0.10), "top": (0.0, 1.5708)}   # yaw, tilt
yaw, tilt = VIEWS[view]; W, H = {"side": (196, 160), "top": (160, 196)}[view]
cy, sy, ct, st = np.cos(yaw), np.sin(yaw), np.cos(tilt), np.sin(tilt)
# rows: across, up, toward the viewer; in mm around the middle of the brain (0,-17,9)
if view == "side":
    R = np.array([[-sy, cy, 0], [0, 0, 1], [cy, sy, 0]])          # seen from the right side
    T = np.array([[1, 0, 0], [0, ct, -st], [0, st, ct]]); M = T @ R
else:
    M = np.array([[1, 0, 0], [0, 1, 0], [0, 0, 1.0]])
mid = np.array([0, -17, 9.0])
nx, ny = int(W * S), int(H * S)
U, V = np.meshgrid((np.arange(nx) + .5) / S - W / 2, H / 2 - (np.arange(ny) + .5) / S)
def at(vol, u, vv, d):
    p = np.stack([u, vv, d]); m = np.tensordot(M.T, p, 1) + mid.reshape(3, *([1] * (p.ndim - 1)))
    q = np.tensordot(inv[:3, :3], m, 1) + inv[:3, 3].reshape(3, *([1] * (p.ndim - 1)))
    return map_coordinates(vol, q, order=1, mode="constant")
dep = np.full(U.shape, np.nan); TH = .42; prev = np.zeros(U.shape)
for d in np.arange(100, -100, -1.0):
    todo = np.isnan(dep)
    c = np.zeros(U.shape); c[todo] = at(fine, U[todo], V[todo], np.full(todo.sum(), d))
    hit = todo & (c > TH); f = (TH - prev[hit]) / np.maximum(c[hit] - prev[hit], 1e-6)
    dep[hit] = d + 1 - f; prev = c
ok = ~np.isnan(dep); z = np.where(ok, dep, -100)
def shade(vol, e=.8):
    a = [at(vol, U[ok] + dx * e, V[ok] + dy * e, z[ok] + dz * e) - at(vol, U[ok] - dx * e, V[ok] - dy * e, z[ok] - dz * e) for dx, dy, dz in np.eye(3)]
    n = -np.stack(a); return n / (np.linalg.norm(n, axis=0) + 1e-6)
n = shade(gaussian_filter(v, .9))
def lit(L): L = np.array(L, float); L /= np.linalg.norm(L); return np.clip((n * L[:, None]).sum(0), 0, 1)
key, fill, rim = lit([-.45, .75, .6]), lit([.8, .1, .5]), (1 - np.clip(n[2], 0, 1)) ** 2.2
# folds: how far a pixel sits below its neighborhood
def low(s): m = gaussian_filter(ok.astype(float), s * S); b = gaussian_filter(np.where(ok, z, 0), s * S) / np.maximum(m, 1e-3); return np.clip((b - z)[ok], 0, 9)
ao = np.exp(-(low(1.6) * .42 + low(4) * .13))
L = (.30 + .72 * key + .16 * fill) * ao
ramp = np.array([[52, 8, 24], [122, 34, 52], [205, 98, 100], [244, 160, 150], [255, 214, 204], [255, 244, 238]], float)
t = np.clip(L * 1.02, 0, 1) * 5; i = np.minimum(t.astype(int), 4); rgb = ramp[i] + (ramp[i + 1] - ramp[i]) * (t - i)[:, None]
rgb = rgb * (1 - .35 * rim[:, None]) + np.array([150, 40, 60]) * .35 * rim[:, None]
img = np.zeros((ny, nx, 4)); img[ok, :3] = rgb; img[..., 3] = ok * 255
im = Image.fromarray(np.uint8(np.clip(img, 0, 255))); a = Image.fromarray(np.uint8(gaussian_filter(ok * 255.0, .7))); im.putalpha(a); im.save(out)
print(view, im.size, M.round(4).tolist())
