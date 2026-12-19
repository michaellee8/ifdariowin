import os
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image
BASE=Path(__file__).resolve().parent
OUT=Path(os.environ.get('ROOM_OUT',BASE.parents[1]/'src'/'room'))
v=np.load(BASE/'atlas.npy')
# Tone-map before filtering to retain saturated accents.
x=np.sqrt(v/(.5+v))
a=gaussian_filter(x,(1.12,1.12,0))
d=np.maximum(np.mean(gaussian_filter(x*x,(1.12,1.12,0))-a*a,2),0.)[:,:,None]
x=a+(x-a)*np.clip((d-.004)/.029,.05,.87)
x=np.clip(x,0.,1.)**2
out=np.where(x<.0031308,12.92*x,1.055*x**(1/2.4)-.055)
Image.fromarray(np.uint8(np.round(out[::-1]*255))).save(OUT/'light.webp',quality=95,method=5)
