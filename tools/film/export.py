import base64,os,subprocess,numpy as np,wave
from playwright.sync_api import sync_playwright
sr=44100
audio=np.zeros(sr*18)
def note(start,delay,waveform):
    x=int(sr*start);t=np.arange(int(delay*sr))/sr
    stop=min(len(audio),x+len(t))
    audio[x:stop]+=waveform(t)[:stop-x]
sin=lambda x:np.sin(2*np.pi*x)
rng=np.random.default_rng(124)
for k in range(35):
    at=k*.5
    base=[55,41.203,49,36.708,55,41.203,49,36.708,55][k//4]
    if k%4==0:
        for r in (4,5.99,7.12,8.98):
            note(at,2.7,lambda t:.052*sin(base*r*t+0.14*sin(t*.18))*np.exp(-t*1.35)*(1-np.exp(-t*10)))
        note(at,1.95,lambda t:.17*sin(base*t)*np.exp(-t*1.5)*(1-np.exp(-t*36)))
    if k%4!=3 or k in [7,15,23]:
        note(at,.42,lambda t:.24*sin(48*t-1.41*np.exp(-t*38))*np.exp(-t*14))
    if k%2==1:
        note(at,.24,lambda t:.058*rng.normal(size=len(t))*np.exp(-t*27))
    for j in (0,1):
        note(at+j*.25,.12,lambda t: .03*np.diff(rng.normal(size=len(t)+1))*np.exp(-t*73))
        if k>2:
            f=base*[8,12,16,18,12,16,24,18][(k*2+j)%8]
            note(at+j*.25,.45,lambda t:.066*sin(f*t+.11*sin(f*2*t))*np.exp(-t*12)*(1-np.exp(-t*140)))
audio*=np.clip((18-np.arange(len(audio))/sr)*1.25,0,1)
with wave.open('tools/film/score.wav','wb') as w:
    w.setparams((1,2,sr,len(audio),'NONE','none'));w.writeframes((audio*30000).astype('int16').tobytes())
import http.server,threading
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page()
 page.goto(f'http://127.0.0.1:{server.server_port}/tools/film/reel.html')
 page.evaluate('load()')
 ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate','24','-i','-','-i','tools/film/score.wav','-c:v','libx264','-threads','3','-crf','19','-g','24','-profile:v','high','-pix_fmt','yuv420p','-preset','medium','-movflags','+faststart','-c:a','aac','-b:a','96k','public/studio/at-the-bench.mp4'],stdin=subprocess.PIPE)
 for i in range(432):
    a=page.evaluate('(i)=>{draw(i);return reel.toDataURL("image/jpeg",.98)}',i)
    ff.stdin.write(base64.b64decode(a.split(',')[1]))
 ff.stdin.close()
 if ff.wait(): raise RuntimeError('ffmpeg failed')
 b.close()
 os.remove('tools/film/score.wav')
subprocess.run(['bash','tools/film/encode.sh'],check=True)
