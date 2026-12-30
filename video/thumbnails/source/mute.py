# 흰 표지 그림의 원색을 자연스러운 점토 색으로 낮춘다. 사용: python mute.py 원본 결과
import sys, numpy as np; from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); a = np.asarray(im).astype(float)/255
mx, mn = a.max(-1), a.min(-1); s = (mx-mn)/np.maximum(mx, 1e-5)
h = np.asarray(im.convert('HSV'))[..., 0].astype(float)*360/255
# 색상별 목표: (중심, 폭, 남길 채도, 섞을 색, 섞는 양). 가중치는 부드럽게 이어 얼룩을 막는다.
T = [(3, 13, .60, 'd99a8c', .42), (22, 13, .60, 'dcb08f', .36), (46, 12, .60, 'e6cf9f', .25), (92, 26, .44, 'afc29d', .40), (165, 20, .40, '96b9ae', .42), (212, 24, .40, '9ab2c8', .42)]
w = np.stack([np.exp(-.5*(((h-c+180) % 360-180)/d)**2) for c, d, *_ in T], -1); w /= w.sum(-1, keepdims=True)+1e-6
keep = (w*np.array([t[2] for t in T])).sum(-1); mix = (w*np.array([t[4] for t in T])).sum(-1)
tgt = (w[..., None]*np.array([[int(t[3][i:i+2], 16)/255 for i in (0, 2, 4)] for t in T])).sum(-2)
st = np.clip((s-.3)/.35, 0, 1); st = st*st*(3-2*st)
Y = (a*[.299, .587, .114]).sum(-1, keepdims=True)
g = Y+(a-Y)*(1-st*(1-keep))[..., None]                       # 밝기는 두고 채도만 낮춤
o = g*(1-(st*mix)[..., None])+(tgt*(.78+.42*Y))*(st*mix)[..., None]
Image.fromarray((np.clip(o, 0, 1)*255).round().astype('uint8')).save(sys.argv[2])
