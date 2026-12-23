# kontaktark: python tools/omr-ark.py ut.png skala bild bild …   (heltalsskala, sida vid sida)
import sys
from PIL import Image
ut, sk, bilder = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
im = [Image.open(b).convert('RGB') for b in bilder]
im = [i.resize((i.width*sk, i.height*sk), 0) for i in im]
W = sum(i.width+8 for i in im); H = max(i.height for i in im)
k = Image.new('RGB', (W, H), '#fff'); x = 0
for i in im: k.paste(i, (x, 0)); x += i.width+8
k.save(ut)
