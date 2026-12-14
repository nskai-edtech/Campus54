#!/usr/bin/env python3
"""Draws the backgrounds for the "I'll be attending" card into assets/cards/.
Each planet has a background per language and a see-through planet layer that
goes on top of the person's photo. Run from the repo root; needs Chrome."""
import os, subprocess, tempfile

PLANETS_JS = r"""
function planet(k,x,y,size){var cols=P[k][0],o=P[k][1],n=40,c=document.createElement('canvas');c.width=c.height=n;var g=c.getContext('2d'),r=o.ring?11:18,m=n/2;
function ring(front){if(!o.ring)return;for(var a=0;a<720;a++){var t=a*Math.PI/360,s=Math.sin(t);if((s>0)!==front)continue;for(var q=15;q<19;q++){g.fillStyle=q<17?o.ring:'#0A0A12';g.fillRect(Math.round(m+Math.cos(t)*q),Math.round(m+s*q*.3-Math.cos(t)*3),1,1)}}}
ring(false);
for(var j=0;j<n;j++)for(var i=0;i<n;i++){var dx=i+.5-m,dy=j+.5-m,d=Math.hypot(dx,dy);if(d>r)continue;var col=cols[0];
if(o.bands)col=cols[Math.floor((j+Math.sin(i/5))/4)%cols.length];
if(o.spots)o.spots.forEach(function(s){if(Math.hypot(dx-s[0],(dy-s[1])*(s[3]||1))<s[2])col=cols[s[4]||1]});
g.fillStyle=col;g.fillRect(i,j,1,1);if(dx+dy>r*.55){g.fillStyle='rgba(10,10,18,.28)';g.fillRect(i,j,1,1)}
if(d>r-1.3){g.fillStyle='#0A0A12';g.fillRect(i,j,1,1)}}
ring(true);c.style.cssText='position:absolute;image-rendering:pixelated;left:'+x+'px;top:'+y+'px;width:'+size+'px;height:'+size+'px';document.body.appendChild(c)}
var P={mercury:[['#b9b4ad','#8d877f'],{spots:[[-6,-4,4],[5,3,5],[-3,9,3],[8,-9,2.5]]}],
venus:[['#f2c14e','#e8933a','#ffe09a'],{bands:1}],
earth:[['#2f7de1','#3fae5a','#ffffff'],{spots:[[-7,-5,7],[-3,3,5],[8,6,6],[9,-9,4,2],[0,-15,7]]}],
mars:[['#d9542b','#a93a1c','#f4a27a'],{spots:[[-5,-2,5,2],[6,7,4],[4,-9,3],[0,-17,6,1,2]]}],
jupiter:[['#e9c9a0','#b9774b','#f7e6cc','#c9302c'],{bands:1,spots:[[6,5,4.5,1.7,3]]}],
saturn:[['#f2d28a','#d9a94f','#fbe8b8'],{bands:1,ring:'#E00000'}],
uranus:[['#7fe0df','#5cc4cc'],{ring:'#ffffff'}],
neptune:[['#3457d5','#5b86f0','#ffffff'],{spots:[[-4,4,7,3],[6,-6,5,3],[3,9,3,2,2]]}]};
"""
SETS = {
    "mars": ("#FFC400", [("mars",760,370,300),("mercury",50,430,130),("earth",70,720,170),("saturn",850,790,190),("venus",150,200,90)]),
    "earth": ("#8FD3FF", [("earth",-60,380,330),("mercury",900,420,120),("venus",850,700,180),("mars",70,790,140),("saturn",840,180,150)]),
    "jupiter": ("#FFDCA8", [("jupiter",750,600,340),("mars",70,440,150),("neptune",50,760,170),("mercury",890,390,100),("uranus",40,180,150)]),
    "saturn": ("#FFF3D0", [("saturn",-90,520,440),("venus",870,420,150),("neptune",840,760,170),("mercury",90,410,100),("mars",900,200,90)]),
    "neptune": ("#BFC9FF", [("neptune",730,390,350),("uranus",20,680,240),("venus",70,420,130),("earth",870,800,150),("jupiter",35,180,100)]),
}
TEXT = {"en": ("I'll be<br>attending", "28–30 JAN 2027 · ONLINE · FREE"),
        "fr": ("J’y<br>serai", "28–30 JANV. 2027 · EN LIGNE · GRATUIT")}

PAGE = """<!doctype html><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Urbanist:wght@600;800&display=swap" rel="stylesheet">
<style>
@font-face{font-family:A;font-weight:900;src:url(ROOT/assets/fonts/argentum-sans-latin-900-normal.woff2)}
body{margin:0;width:1080px;height:1350px;overflow:hidden;position:relative;font-family:Urbanist,sans-serif;color:#0A0A12}
div,h1,img,span{position:absolute;box-sizing:border-box;margin:0}
.px{font-family:'Press Start 2P',monospace}
</style>"""

def page(root, bg, title, date):
    return PAGE.replace("ROOT", root) + f"""
<div style="inset:0;background:{bg};border:20px solid #0A0A12"></div>
<span class="px" style="left:70px;top:86px;font-size:30px">CAMPUS 54</span>
<img src="{root}/assets/img/nsk-logo.png" style="right:70px;top:56px;height:94px;background:#fff;border:5px solid #0A0A12;padding:10px 14px">
<h1 style="left:0;width:1080px;top:168px;font:900 128px/.92 A;text-align:center;text-transform:uppercase;text-shadow:8px 8px 0 #E00000">{title}</h1>
<div style="left:280px;top:409px;width:520px;height:520px;background:#fff;border:10px solid #0A0A12;box-shadow:20px 20px 0 #E00000"></div>
<div class="px" style="left:90px;top:1063px;width:900px;height:72px;background:#0A0A12;color:#FFC400;font-size:{28 if len(date) < 32 else 22}px;display:flex;align-items:center;justify-content:center">{date}</div>
<div style="left:20px;top:1146px;width:1040px;height:184px;background:#E00000;border-top:10px solid #0A0A12;color:#fff;text-align:center;padding-top:20px">
<div style="position:static;font-size:40px;font-weight:800">campus54.nskai.org</div>
<div style="position:static;font-size:25px;font-weight:600;margin-top:8px">Instagram @nskaicommunity · X @NskAiCommunity · TikTok @nsk.ai<br>YouTube @Nskaicommunity · LinkedIn nskai</div></div>"""

def shoot(html, out, clear=False):
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False) as f:
        f.write(html)
    cmd = ["google-chrome-stable", "--headless=new", "--hide-scrollbars", "--allow-file-access-from-files",
           "--virtual-time-budget=8000", "--window-size=1080,1350", "--screenshot=" + out]
    if clear:
        cmd.append("--default-background-color=00000000")
    subprocess.run(cmd + ["file://" + f.name], check=True, capture_output=True, timeout=90)
    os.unlink(f.name)

root = os.getcwd()
for name, (bg, planets) in SETS.items():
    for lang, (title, date) in TEXT.items():
        shoot(page("file://" + root, bg, title, date), f"{root}/assets/cards/{name}-{lang}.png")
    calls = "".join("planet('%s',%d,%d,%d);" % p for p in planets)
    shoot(PAGE.replace("ROOT", "file://" + root) + f"<body><script>{PLANETS_JS}{calls}</script>", f"{root}/assets/cards/{name}-planets.png", clear=True)
