"""Force-align a known script in overlapping Whisper windows using only local weights."""
import json, sys, wave
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel
from faster_whisper.tokenizer import Tokenizer

wav, script, destination = sys.argv[1:]
with wave.open(wav) as w:
    audio = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype('float32') / 32768
words = Path(script).read_text().split()
model = WhisperModel('.voice-cache/model', device='cpu', compute_type='int8',cpu_threads=4,local_files_only=True)
tok = Tokenizer(model.hf_tokenizer,True,task='transcribe',language='hi')
parts = [tok.encode(' '+word) for word in words]
length=len(audio)/16000
timings=[]
cursor=0
start=0
# Align extra context at the end of each window, then resume at a measured word.
while cursor<len(words):
    n=cursor
    count=0
    while n<len(words) and count+len(parts[n])<375 and n-cursor<max(12,int(24*len(words)/length)):
        count+=len(parts[n])
        n+=1
    if n==cursor: raise ValueError('No alignable text')
    end=min(length,start+28) if n<len(words) else length
    if end-start>29.9: raise ValueError('Window exceeds Whisper context')
    section=audio[round(start*16000):round(end*16000)]
    encoded=model.encode(model.feature_extractor(section)[:,:3000])
    result=model.model.align(encoded,tok.sot_sequence,[sum(parts[cursor:n],[])],num_frames=round(len(section)/160),median_filter_width=7)[0]
    boundaries={}
    for k,t in result.alignments:
        boundaries.setdefault(k,start+t*.02)
    stop=n if n==len(words) else cursor+int((n-cursor)*.65)
    k=0
    for i in range(cursor,stop):
        j=k+len(parts[i])
        a,b=boundaries[k],boundaries.get(j,end)
        if b-a<.025 or b-a>2.6: raise ValueError('Weak boundary near word '+str(i+1))
        timings.append(dict(text=words[i],fromSec=round(a,3),toSec=round(b,3)))
        k=j
    cursor=stop
    start=timings[-1]['toSec']
if start<length-2: raise ValueError('Unaligned end of recording')
# Whisper may assign a long silence to the preceding or following word.
# Snap the adjacent edges only when a quiet run straddles a token boundary.
rms = np.sqrt(np.mean(audio[:len(audio)//160*160].reshape(-1,160)**2,axis=1))
quiet = rms < max(.0004, np.percentile(rms,90)*.024)
edges = np.diff(np.r_[0,quiet,0].astype(int))
for a,b in zip(np.where(edges==1)[0], np.where(edges==-1)[0]):
    if b-a < 21: continue
    for left,right in zip(timings,timings[1:]):
        if a/100-.04 <= left['toSec'] <= b/100+.04 and left['fromSec']+.05<a/100 and b/100+.05<right['toSec']:
            left['toSec'],right['fromSec']=a/100,b/100
            break
Path(destination).write_text(json.dumps(timings,ensure_ascii=False))
