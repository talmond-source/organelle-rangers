from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math, sys, os
HEAD = '/usr/share/fonts/truetype/archivo-black/ArchivoBlack-Regular.ttf'
SUB = None
import glob
for f in glob.glob('/usr/share/fonts/**/*.ttf', recursive=True):
    if 'ArchivoBlack' in f: HEAD = f
    if 'DMSans[' in f: SUB = f
def bg(w, h):
    small = Image.new('RGB', (w // 8, h // 8)); px = small.load()
    for y in range(small.height):
        for x in range(small.width):
            d = math.hypot((x - small.width / 2) / small.width, (y - small.height * 0.15) / small.height) * 1.6
            t = max(0.0, 1 - d)
            px[x, y] = (int(10 + 60 * t * t), int(6 + 16 * t * t), int(22 + 86 * t * t))
    return small.resize((w, h), Image.BICUBIC)
SETS = {'iphone': ((2868, 1320), 300, 0.78), 'ipad': ((2752, 2064), 400, 0.80)}
SHOTS = [
  ('mega-mito', 'SUMMON YOUR MEGAFORM', 'Every Megaform is a real structure of the cell'),
  ('versus', 'NEW: MULTIPLAYER', 'Two controllers on one screen, or two devices side by side'),
  ('fight', '14 RANGERS. ONE CELL TO SAVE.', 'Arcade fighting where every move is real biology'),
  ('story', 'A 15-CHAPTER STORY MODE', 'The Phage has hijacked the cell. Illustrated cutscenes all the way.'),
  ('mission', 'MISSIONS INSIDE THE CELL', "Pilot CRISPR's exosuit, sort cargo at the nuclear pores and more"),
  ('question', 'KNOW IT TO UNLEASH IT', 'Answer a science question to fire your Megaform'),
  ('mega-ribosome', 'SEE THE SCIENCE IN ACTION', 'Ribosome Ranger reads mRNA codon by codon into a protein'),
  ('mega-rna', 'SILENCE THE VIRUS', "RNA Ranger's RNA interference slices the virus's messages"),
  ('select', 'CHOOSE YOUR RANGER', 'Nucleus, Mitochondria, Golgi, CRISPR, DNA and nine more'),
]
SRC = os.environ.get('SHOTS', '/tmp/final')   # raw captures from tools/store-shots.js, one file per key: SRC/<device>/<key>.png
for dev, ((W, H), band, frac) in SETS.items():
    for n, (key, head, sub) in enumerate(SHOTS, 1):
        if not os.path.exists(f'{SRC}/{dev}/{key}.png'): print(dev, n, key, 'kept (no new capture)'); continue
        im = bg(W, H); d = ImageDraw.Draw(im)
        shot = Image.open(f'{SRC}/{dev}/{key}.png').convert('RGB')
        sh = int((H - band) * 0.93); sw = int(shot.width * sh / shot.height)
        if sw > W * 0.92: sw = int(W * 0.92); sh = int(shot.height * sw / shot.width)
        shot = shot.resize((sw, sh), Image.LANCZOS)
        x = (W - sw) // 2; y = band + (H - band - sh) // 2 - int(H * 0.01)
        r = int(W * 0.012)
        glow = Image.new('L', (W, H), 0); ImageDraw.Draw(glow).rounded_rectangle([x - 6, y - 6, x + sw + 6, y + sh + 6], r + 6, fill=255)
        glow = glow.filter(ImageFilter.GaussianBlur(28)); im.paste(Image.new('RGB', (W, H), (120, 70, 220)), (0, 0), glow.point(lambda v: int(v * 0.55)))
        mask = Image.new('L', (sw, sh), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, sw - 1, sh - 1], r, fill=255)
        im.paste(shot, (x, y), mask)
        d = ImageDraw.Draw(im)
        hs = int(band * 0.34); fh = ImageFont.truetype(HEAD, hs); fs = ImageFont.truetype(SUB, int(band * 0.17)); fs.set_variation_by_axes([14, 500])
        tw = d.textlength(head, font=fh); d.text(((W - tw) / 2, band * 0.16), head, font=fh, fill=(255, 210, 31))
        tw = d.textlength(sub, font=fs); d.text(((W - tw) / 2, band * 0.16 + hs * 1.28), sub, font=fs, fill=(238, 236, 248))
        im.save(f'store/screenshots/{dev}-{n}-{key}.png'); print(dev, n, key, im.size)
