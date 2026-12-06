# Puts the portrait mission controller (src/pad/mission.png) into mission/index.html.
# The Cell Rescue page is one self-contained file, so the drawing goes in as a data: URL, and the
# real buttons (L, D-pad, PAUSE, Y/X/B/A) are laid invisibly over the drawn ones.
# Safe to run again: it replaces its own block between the PADART markers.
#   python3 src/tools/pad_mission.py
import base64, io, os, re
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
PAGE = os.path.join(ROOT, 'mission', 'index.html')
im = Image.open(os.path.join(ROOT, 'src', 'pad', 'mission.png')).convert('RGB'); W, H = im.size
buf = io.BytesIO(); im.save(buf, 'WEBP', quality=90, method=6)
url = 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()

def box(x, y, w, h):  # a rectangle in the drawing's pixels -> percentages of the drawing
    return 'left:%.2f%%;top:%.2f%%;width:%.2f%%;height:%.2f%%' % (x / W * 100, y / H * 100, w / W * 100, h / H * 100)

P = 'html.embedded body.touch.playing'
css = f'''/*PADART*/
@media (orientation:portrait){{
 {P} #mobile{{height:var(--deck);display:flex;align-items:center;justify-content:center;background:#000;overflow:hidden;container-type:size}}
 {P} .gba{{flex:none;height:auto!important;width:min(100cqw,calc(100cqh * {W} / {H}));aspect-ratio:{W}/{H};margin:0;border-radius:0;box-shadow:none;background:url({url}) center/100% 100% no-repeat}}
 {P} .gba button{{color:transparent;font-size:0;background:none!important;box-shadow:none!important;border-radius:999px;filter:none;transform:none;rotate:0deg}}
 {P} .gba small{{display:none}}
 {P} .gba button.on,{P} .gba button:active{{filter:none;transform:none;background:rgba(0,0,0,.24)!important;box-shadow:inset 0 5px 12px rgba(0,0,0,.5)!important}}
 {P} .sh{{{box(47, 28, 224, 107)};padding:0;border-radius:22px 22px 14px 14px}}
 {P} #dpad{{{box(40, 588, 400, 400)};translate:none;aspect-ratio:auto;border-radius:50%}}
 {P} #dpad i,{P} #dpad b{{background:none;box-shadow:none;outline:0;border-radius:6px}}
 {P} #dpad .du,{P} #dpad .dd{{left:35.6%;width:28.8%;height:28.8%}} {P} #dpad .du{{top:7%}} {P} #dpad .dd{{bottom:7%}}
 {P} #dpad .dl,{P} #dpad .dr{{top:35.6%;height:28.8%;width:28.8%}} {P} #dpad .dl{{left:7%}} {P} #dpad .dr{{right:7%}}
 {P} #dpad i.on{{background:rgba(255,255,255,.16);box-shadow:inset 0 4px 10px rgba(0,0,0,.6)}}
 {P} .pills{{{box(210, 232, 608, 188)};translate:none;display:block}}
 {P} .pill{{width:100%;height:100%;border-radius:6px}}
 {P} .pill.on,{P} .pill:active{{background:rgba(0,0,0,.14)!important;box-shadow:none!important}}
 {P} .faces{{inset:0;width:auto!important;height:auto;aspect-ratio:auto!important;translate:none;pointer-events:none}}
 {P} .faces .face{{pointer-events:auto;right:auto!important;bottom:auto!important;border-radius:50%}}
 {P} .faces .fy{{{box(631, 532, 194, 199).replace(';', '!important;')}!important}}
 {P} .faces .fx{{{box(472, 681, 194, 199).replace(';', '!important;')}!important}}
 {P} .faces .fb{{{box(790, 681, 194, 200).replace(';', '!important;')}!important}}
 {P} .faces .fa{{{box(631, 840, 194, 199).replace(';', '!important;')}!important}}
 /* DNA mission (Base-Pair Beat): the controller becomes four big base buttons */
 {P}.bases .gba{{background:#0d0b19;border-radius:22px}}
 {P}.bases .sh,{P}.bases #dpad,{P}.bases .faces{{display:none}}
 {P}.bases .pills{{left:30%;top:3%;width:40%;height:7%}}
 {P}.bases .gba .pill{{background:#221d3d!important;color:#efeaff;font-size:11px;letter-spacing:.08em}}
 {P}.bases #basePad{{display:block;position:absolute;inset:0}}
 {P}.bases .gba .base{{position:absolute;width:34%;height:23.2%;border-radius:50%;background:var(--c)!important;color:#08101c;font-size:min(10vw,44px);box-shadow:0 7px 0 rgba(0,0,0,.5),inset 0 -6px 0 rgba(0,0,0,.2)!important;border:3px solid #ffffff55}}
 {P}.bases .gba .base.on,{P}.bases .gba .base:active{{background:var(--c)!important;filter:brightness(1.25);transform:translateY(4px);box-shadow:0 3px 0 rgba(0,0,0,.5)!important}}
 {P}.bases .bg{{--c:#4aa8ff;left:33%;top:22.9%}} {P}.bases .bt{{--c:#ff5d78;left:3%;top:43.4%}} {P}.bases .bc{{--c:#ffc83d;left:63%;top:43.4%}} {P}.bases .ba{{--c:#3ddc84;left:33%;top:63.9%}}
 {P}.bases #basePad .pairs{{position:absolute;left:0;right:0;top:90%;text-align:center;font:12px "Press Start 2P",monospace;color:#ffe9a8}}
}}
#basePad{{display:none}}
/*/PADART*/'''

s = open(PAGE, encoding='utf-8').read()
s = re.sub(r'/\*PADART\*/.*?/\*/PADART\*/\n?', '', s, flags=re.S)
anchor = 'html.embedded header,html.embedded #controls'
assert s.count(anchor) == 1, 'mission page layout changed: anchor not found'
s = s.replace(anchor, css + '\n' + anchor, 1)
open(PAGE, 'w', encoding='utf-8').write(s)
print('mission pad art: %d KB' % (len(url) // 1024))
