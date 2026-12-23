# Tornsidan med före och efter (omritningen 23 dec 2026): python tools/omr-sida.py
# Bilderna tas av tools/omr-bilder.mjs (1 bildpunkt = 1 pixel) och förstoras 3 gånger utan utjämning.
import os
from PIL import Image
UT='D:/GamesProjects/kontrolltorn/app/rapporter/jarling-pocket-critter-omritning'; IN='tools/out/omritning'
os.makedirs(UT+'/b',exist_ok=True)
G=[('hem','Burken hemma',[('agg','Ägget'),('hem-pip','Pip, det första steget'),('hem-hopp','Hopp i frostburken'),('hem-vuxen','Rosenglans, fullvuxen'),('stada','Städa burken'),('sover','Sover i stjärnnattsburken'),('natt','Kväll och natt'),('vinter','Vinterveckan')]),
('leka','Lekarna',[('lekval','Välj lek'),('lek-eldflugor','Eldflugor'),('lek-bubblor','Bubblor'),('par','Para ihop')]),
('saker','Möbler, burkteman och hattar',[('mobler','Möbler'),('niva4','Möbler på nivå 4, havsglas'),('niva7','Möbler på nivå 7, ormbunksglas'),('niva10','Möbler på nivå 10, bärglas'),('mobler-niva10','Möbelrutan på nivå 10'),('nystil','Nytt utseende'),('teman','Burkteman'),('hattar','Hattar')]),
('former','Former och minnen',[('formbok','Formboken'),('formbok-vald','En form i boken'),('formbok-skymning','Skymningsformerna'),('mal','Målen'),('forvandling','Förvandlingen'),('minnen','Minnesboken')]),
('vanner','Vänner och gåvor',[('vanner','Vänner'),('besok','Besök hos en vän'),('presenter','Presenter'),('gava','Dagens gåva')]),
('rutor','Övriga rutor',[('mata','Mata'),('butik','Butiken'),('svit','Sviten'),('vaxt','Växandet'),('gladje','Glädjen'),('installningar','Inställningar'),('sprak','Språk'),('notis','Notiser'),('namn','Namnet')])]
n=0; ut=[]
for id_,rub,sc in G:
    ut.append(f'<section id="{id_}"><h2>{rub}</h2>')
    for s,t in sc:
        for l in('fore','efter'):
            i=Image.open(f'{IN}/{s}-{l}.png').convert('RGB'); i.resize((i.width*3,i.height*3),0).save(f'{UT}/b/{s}-{l}.jpg',quality=88,subsampling=0)
        n+=1
        ut.append(f'<div class="par"><h3>{t}</h3><figure><img loading="lazy" src="b/{s}-fore.jpg" alt="{t} före"><figcaption>Före</figcaption></figure><figure><img loading="lazy" src="b/{s}-efter.jpg" alt="{t} efter"><figcaption class="e">Efter</figcaption></figure></div>')
    ut.append('</section>')
extra=''
for f,t in(('appicon','Appikonen'),('appicon2','Den andra ikonen (ikontestet)')):
    Image.open(f'assets/ui/{f}.png').convert('RGB').resize((640,640)).save(f'{UT}/b/{f}-efter.jpg',quality=90)
    if os.path.exists(f'tools/out/_fore/assets/ui/{f}.png'): Image.open(f'tools/out/_fore/assets/ui/{f}.png').convert('RGB').resize((640,640)).save(f'{UT}/b/{f}-fore.jpg',quality=90)
    extra+=f'<div class="par"><h3>{t}</h3><figure><img src="b/{f}-fore.jpg" alt="{t} före"><figcaption>Före</figcaption></figure><figure><img src="b/{f}-efter.jpg" alt="{t} efter"><figcaption class="e">Efter</figcaption></figure></div>'
SV='app/store/skarmbilder/sv'; gammal='tools/out/_fore/'+SV
for k in range(1,8):
    for l,p in(('fore',gammal),('efter',SV)):
        i=Image.open(f'{p}/iphone69-{k}.png').convert('RGB'); i.resize((660,1434),Image.LANCZOS).save(f'{UT}/b/store{k}-{l}.jpg',quality=88)
    extra+=f'<div class="par"><h3>App Store-bild {k}</h3><figure><img loading="lazy" src="b/store{k}-fore.jpg" alt="före"><figcaption>Före</figcaption></figure><figure><img loading="lazy" src="b/store{k}-efter.jpg" alt="efter"><figcaption class="e">Efter</figcaption></figure></div>'
nav=''.join(f'<a href="#{a}">{b}</a>' for a,b,_ in G)+'<a href="#store">Ikon och App Store</a>'
open(UT+'/index.html','w',encoding='utf-8').write(f'''<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Jarling – omritningen, före och efter</title>
<style>
body{{margin:0;background:#2a1f24;color:#fff4dc;font:16px/1.5 system-ui,sans-serif}}
header{{background:#4a3028;padding:18px 20px;border-bottom:3px solid #f6d050}}
h1{{margin:0 0 4px;font-size:22px}} header p{{margin:0;color:#e0c890;max-width:75ch}}
nav{{position:sticky;top:0;background:#2a1f24ee;padding:10px 12px;overflow-x:auto;white-space:nowrap;z-index:2;border-bottom:1px solid #56403a}}
nav a{{color:#f6d050;text-decoration:none;margin-right:16px;font-size:15px}}
main{{max-width:1000px;margin:0 auto;padding:12px}} section{{margin:0 0 28px;scroll-margin-top:50px}}
h2{{font-size:20px;border-bottom:2px solid #56403a;padding-bottom:4px}}
.par{{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 14px;background:#3a2a2c;padding:8px;border-radius:8px}}
.par h3{{grid-column:1/-1;margin:0;font-size:16px}}
figure{{margin:0;min-width:0}} img{{width:100%;height:auto;border-radius:4px;display:block}}
figcaption{{font-size:14px;color:#c8a468}} figcaption.e{{color:#a8d65a;font-weight:600}}
</style></head><body>
<header><h1>Jarling – all grafik omritad</h1><p>{n} skärmar, före till vänster och efter till höger, plus appikonen och App Store-bilderna. Figurerna, burken, rummet, möblerna, hattarna, ikonerna och menyerna är ritade på nytt i spelets egen stil, med samma pixelstorlek överallt. Före-bilderna är version 1.2.0.</p></header>
<nav>{nav}</nav><main>{''.join(ut)}<section id="store"><h2>Ikon och App Store</h2>{extra}</section></main></body></html>''')
print(n,'par')
