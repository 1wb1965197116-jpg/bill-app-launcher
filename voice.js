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
  const normalize = s => s.toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9 ]/g,' ').replace(/\b(open|launch|start|please|the|app|for|me)\b/g,' ').replace(/\s+/g,' ').trim();
  function distance(a,b) {
    let prev=Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){let row=[i];for(let j=1;j<=b.length;j++)row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=row;}return prev[b.length];
  }
  function match(input) {
    const q=normalize(input); if(q.length<3)return [];
    const scored=tiles.map((tile,i)=>{
      const names=[tile.querySelector('.title').textContent,...(aliases[i]||[])].map(normalize);
      const score=Math.max(...names.map(n=>n===q?1:Math.max(0,1-distance(q,n)/Math.max(q.length,n.length))));
      return {tile,score};
    }).sort((a,b)=>b.score-a.score);
    if(scored[0].score<.68)return [];
    return scored.filter(x=>x.score>=.68 && scored[0].score-x.score<.10);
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
  if(!Speech){button.disabled=true;status.textContent='Speech recognition is not available in this browser. Type or tap an app below.';return;}
  button.addEventListener('click',()=>{
    const recognition=new Speech();recognition.lang='en-US';recognition.interimResults=false;recognition.maxAlternatives=1;
    button.disabled=true;status.textContent='Listening...';choices.replaceChildren();
    recognition.onresult=e=>select(e.results[0][0].transcript);
    recognition.onerror=e=>{status.textContent=e.error==='not-allowed'?'Microphone or speech permission was blocked. Check Safari settings, or type or tap an app.':'Could not hear you. Try again, or type or tap an app.';};
    recognition.onend=()=>{button.disabled=false;if(status.textContent==='Listening...')status.textContent='No speech heard. Try again, or type or tap an app.';};
    try{recognition.start();}catch(e){button.disabled=false;status.textContent='Speech could not start. Try again, or type or tap an app.';}
  });
})();
