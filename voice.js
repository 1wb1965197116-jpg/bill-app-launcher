(() => {
  'use strict';
  const tiles = [...document.querySelectorAll('.tile')];
  const aliases = [
    ['job dispatcher','jobs','job dispatch','job dispatching'],
    ['owner finance','finance max','finance ai pro max','owner finance max','deals app'],
    ['owner finance calculator','finance calculator','calculator','property calculator'],
    ['road guardian','road guard','gps'],
    ['travel hunter','ai travel hunter','travel app'],
    ['bajan phrases','bajan','barbados phrases'],
    ['control dashboard','ai control dashboard'],
    ['translation dashboard','ai translation dashboard'],
    ['movie translator','universal movie translator'],
    ['screen and browser assistant','screen browser assistant','browser assistant'],
    ['global offline map','offline map','global map'],
    ['property dashboard','properties dashboard']
  ];
  const normalize = s => s.toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9 ]/g,' ').replace(/\b(open|launch|start|show|go|to|please|the|app|for|me)\b/g,' ').replace(/\s+/g,' ').trim();
  function distance(a,b) {
    let prev=Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){let row=[i];for(let j=1;j<=b.length;j++)row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=row;}return prev[b.length];
  }
  function match(input) {
    const q=normalize(input); if(q.length<3)return [];
    const words=q.split(' ').filter(w=>w.length>=3);
    const generic=new Set(['ai','pro','max','plus','owner','dashboard','global','universal','assistant']);
    const scored=tiles.map((tile,i)=>{
      const names=[tile.querySelector('.title').textContent,...(aliases[i]||[])].map(normalize);
      let score=0;
      for(const n of names){
        if(n===q) score=Math.max(score,1);
        else score=Math.max(score,Math.max(0,1-distance(q,n)/Math.max(q.length,n.length))*.9);
        const targets=n.split(' ').filter(w=>w.length>=3&&!generic.has(w));
        const hits=words.filter(w=>targets.some(t=>w===t || (w.length>=4&&t.length>=4&&(w.startsWith(t.slice(0,Math.max(4,t.length-2)))||t.startsWith(w.slice(0,Math.max(4,w.length-2))))) || (w.length>=5&&t.length>=5&&distance(w,t)<=Math.max(1,Math.floor(t.length*.2))))).length;
        if(hits)score=Math.max(score,.70+Math.min(.24,(hits-1)*.08));
      }
      return {tile,score};
    }).sort((a,b)=>b.score-a.score);
    if(scored[0].score<.68)return [];
    return scored.filter(x=>x.score>=.68 && scored[0].score-x.score<.025);
  }
  const status=document.getElementById('voice-status'), choices=document.getElementById('choices'), button=document.getElementById('voice');
  function select(text) {
    const found=match(text); choices.replaceChildren();
    if(found.length===1){status.textContent='Opening '+found[0].tile.querySelector('.title').textContent+'...';window.location.assign(found[0].tile.href);return;}
    if(found.length>1){status.textContent='Which app did you mean? Tap one:';found.forEach(({tile})=>{const a=document.createElement('a');a.href=tile.href;a.textContent=tile.querySelector('.title').textContent;a.style.display='block';a.style.padding='10px 0';choices.append(a);});return;}
    status.textContent='I could not match that name. Try again, type a name, or tap an app below.';
  }
  document.getElementById('manual-form').addEventListener('submit',e=>{e.preventDefault();select(document.getElementById('manual').value);});
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
  const support=document.getElementById('voice-support');
  const permission=document.getElementById('mic-permission');
  const fallback=' Type the app name below and tap Find app.';
  support.textContent=Speech?'Speech recognition: available in this browser.':'Speech recognition: not available in this browser.';
  function showPermission(state) {
    const label={granted:'allowed',denied:'denied',prompt:'not yet decided'}[state] || 'unknown';
    permission.textContent='Microphone permission: '+label+'.'+(state==='denied'?fallback:'');
  }
  if(navigator.permissions && navigator.permissions.query){
    navigator.permissions.query({name:'microphone'}).then(p=>{showPermission(p.state);p.onchange=()=>showPermission(p.state);}).catch(()=>showPermission('unknown'));
  }
  if(!Speech){button.disabled=true;status.textContent='Voice cannot start here.'+fallback;return;}
  button.addEventListener('click',()=>{
    button.disabled=true;status.textContent='Starting speech recognition...';choices.replaceChildren();
    let recognition, timer;
    let gotResult=false, gotError=false, timedOut=false;
    try {
      recognition=new Speech();recognition.lang='en-US';recognition.interimResults=false;recognition.maxAlternatives=1;
      recognition.onstart=()=>{status.textContent='Speech recognition started. Listening...';};
      recognition.onresult=e=>{gotResult=true;clearTimeout(timer);const heard=e.results[0][0].transcript;document.getElementById('heard').textContent='Heard: '+heard;select(heard);};
      recognition.onerror=e=>{
        gotError=true;clearTimeout(timer);
        const code=e.error || 'unknown';
        if(code==='not-allowed')permission.textContent='Microphone or speech permission was denied or blocked by the browser.';
        status.textContent='Speech recognition error: '+code+'.'+fallback;
      };
      recognition.onend=()=>{clearTimeout(timer);button.disabled=false;if(!gotResult&&!gotError&&!timedOut)status.textContent='Speech recognition ended without a result. The browser did not report a reason.'+fallback;};
      recognition.start();
      timer=setTimeout(()=>{
        if(!gotResult&&!gotError){timedOut=true;status.textContent='No speech result or error was received. The browser did not report why.'+fallback;button.disabled=false;try{recognition.abort();}catch(e){}}
      },15000);
    } catch(e){
      clearTimeout(timer);button.disabled=false;
      status.textContent='Speech recognition could not start. Error: '+(e.name||'unknown')+'.'+fallback;
    }
  });
})();
