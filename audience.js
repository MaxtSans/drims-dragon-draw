(() => {
  const KEY='drims-dragon-draw-stage1-v1', $=id=>document.getElementById(id);
  let spinTimer=null, spinInterval=null, shownState='', revealState='', revealTimer=null, revealDone=false;
  let audienceBackgroundUrl='', loadedBackgroundVersion='', backgroundRequest=0;
  const audienceStage=$('stage');
  const stage=$('stageContent');
  const modeScene=document.createElement('section');
  modeScene.className='mode-scene';
  modeScene.hidden=true;
  modeScene.innerHTML='<div class="mode-object"><span class="mode-rune">✧</span><span class="mode-core"></span><span class="mode-rune">ᚱ</span></div><div class="mode-caption"></div><p class="mode-detail"></p>';
  stage.prepend(modeScene);
  const wheel=document.createElement('div');
  wheel.className='roulette-box';
  wheel.innerHTML='<span class="roulette-pointer">▼</span><div class="roulette-caption">A RODA DO DESTINO</div><div class="roulette-name">PREPARE-SE</div><div class="roulette-track"></div>';
  wheel.hidden=true;
  stage.insertBefore(wheel,modeScene.nextSibling);
  const revealVisual=document.createElement('section');
  revealVisual.className='reveal-visual';
  revealVisual.hidden=true;
  revealVisual.innerHTML='<div class="reveal-portal"><div class="reveal-dragon-art"><span>♢</span></div></div><div class="reveal-player"><small>O JOGADOR ESCOLHIDO</small><b></b></div>';
  wheel.after(revealVisual);
  function stopTimers(){clearTimeout(spinTimer);clearInterval(spinInterval);clearTimeout(revealTimer);spinTimer=spinInterval=revealTimer=null;}
  async function applyTheme(s){
    const themes=['runes','romantic','christmas'];
    audienceStage.dataset.theme=themes.includes(s.theme)?s.theme:'runes';
    if(s.backgroundId!=='custom'){
      backgroundRequest++;loadedBackgroundVersion='';audienceStage.classList.remove('has-custom-background');audienceStage.style.removeProperty('--audience-background');
      if(audienceBackgroundUrl)URL.revokeObjectURL(audienceBackgroundUrl);audienceBackgroundUrl='';return;
    }
    if(loadedBackgroundVersion===(s.backgroundVersion||'custom')||!window.DrimsDB)return;
    const request=++backgroundRequest;
    try{const background=await window.DrimsDB.getBackground('custom');if(request!==backgroundRequest||!background?.media)return;if(audienceBackgroundUrl)URL.revokeObjectURL(audienceBackgroundUrl);audienceBackgroundUrl=URL.createObjectURL(background.media);loadedBackgroundVersion=background.version||s.backgroundVersion||'custom';audienceStage.style.setProperty('--audience-background',`url("${audienceBackgroundUrl}")`);audienceStage.classList.add('has-custom-background');}catch{}
  }
  function showMode(style,phase){
    modeScene.dataset.style=style;
    modeScene.classList.toggle('is-revealing',phase==='revealing');
    const labels={egg:['O OVO ANCESTRAL','Algo está despertando...'],portal:['O PORTAL DO DRAGÃO','As runas estão respondendo...'],prophecy:['A PROFECIA SELADA','Uma antiga mensagem está sendo revelada...'],bond:['LAÇO DAS ESTRELAS','Uma nova jornada está prestes a começar...']};
    const copy=labels[style]||labels.portal;
    modeScene.querySelector('.mode-caption').textContent=phase==='revealing'?'A ÚLTIMA MARCA SE ROMPE':copy[0];
    modeScene.querySelector('.mode-detail').textContent=phase==='revealing'?'O dragão já escolheu.':copy[1];
    modeScene.hidden=false;
  }
  function startRoulette(names){
    stopTimers();modeScene.hidden=true;wheel.hidden=false;wheel.classList.remove('roulette-won');
    const label=wheel.querySelector('.roulette-name'),track=wheel.querySelector('.roulette-track');
    wheel.querySelector('.roulette-caption').textContent='A RODA DO DESTINO';track.textContent='A sorte está girando';
    let i=0;spinInterval=setInterval(()=>{label.textContent=names[i++%names.length];label.animate([{transform:'translateY(-9px)',opacity:.25},{transform:'translateY(0)',opacity:1}],{duration:130});},95);
    spinTimer=setTimeout(()=>{clearInterval(spinInterval);spinInterval=null;label.textContent='AGUARDANDO O MOMENTO';track.textContent='O destino já foi decidido';},4700);
  }
  async function showDragon(s,current){
    const art=revealVisual.querySelector('.reveal-dragon-art');
    art.replaceChildren();const placeholder=document.createElement('span');placeholder.textContent='♢';art.append(placeholder);
    if(!s.dragonId||!window.DrimsDB)return;
    try{const dragons=await window.DrimsDB.getDragons();if(revealState!==current)return;const dragon=dragons.find(d=>d.id===s.dragonId);if(!dragon?.media)return;art.replaceChildren();const url=URL.createObjectURL(dragon.media);const media=document.createElement(dragon.mediaType?.startsWith('video/')?'video':'img');media.src=url;if(media.tagName==='VIDEO'){media.autoplay=true;media.muted=true;media.loop=true;media.playsInline=true;}else media.alt=dragon.name;art.append(media);}catch{}
  }
  function finishReveal(s,winner,current,style){
    if(revealState!==current)return;
    modeScene.hidden=true;
    if(style==='roulette'){
      const label=wheel.querySelector('.roulette-name');label.textContent=winner;wheel.classList.add('roulette-won');
      wheel.querySelector('.roulette-caption').textContent='O DRAGÃO ESCOLHEU';wheel.querySelector('.roulette-track').textContent='✦ VENCEDOR ✦';
    }
    revealVisual.dataset.style=style;revealVisual.hidden=false;revealVisual.classList.remove('reveal-impact');void revealVisual.offsetWidth;revealVisual.classList.add('reveal-impact');
    revealVisual.querySelector('.reveal-player b').textContent=winner;
    $('stageWinner').hidden=true;revealDone=true;
  }
  function revealWithSuspense(names,winner,current,s){
    if(revealState===current)return;
    revealState=current;revealDone=false;stopTimers();
    const style=['roulette','egg','portal','prophecy','bond'].includes(s.revealStyle)?s.revealStyle:'roulette';
    wheel.classList.remove('roulette-won');$('stageWinner').hidden=true;revealVisual.hidden=true;
    revealVisual.classList.remove('reveal-impact');revealVisual.querySelector('.reveal-player b').textContent='';
    showDragon(s,current);
    const durations={roulette:3500,egg:3600,portal:3000,prophecy:4100,bond:3900};
    if(style!=='roulette')showMode(style,'revealing');
    if(style==='roulette'){
      wheel.hidden=false;const caption=wheel.querySelector('.roulette-caption'),label=wheel.querySelector('.roulette-name'),track=wheel.querySelector('.roulette-track');
      caption.textContent='A ESCOLHA FINAL';track.textContent='O destino está prestes a se revelar...';
      let i=0,delay=75,elapsed=0;
      function tick(){if(revealState!==current)return;label.textContent=names[i++%names.length];label.animate([{transform:'translateY(-10px)',filter:'blur(3px)',opacity:.25},{transform:'translateY(0)',filter:'blur(0)',opacity:1}],{duration:180});elapsed+=delay;if(elapsed>=durations[style]){finishReveal(s,winner,current,style);return;}delay=Math.min(520,delay*1.13);revealTimer=setTimeout(tick,delay);}tick();
    }else{
      wheel.hidden=true;revealTimer=setTimeout(()=>finishReveal(s,winner,current,style),durations[style]);
    }
  }
  function update(){
    let s;try{s=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{s={}}
    const active=s.status==='drawing',won=s.status==='revealed',style=['roulette','egg','portal','prophecy','bond'].includes(s.revealStyle)?s.revealStyle:'roulette';
    applyTheme(s);
    const current=(s.startedAt||'')+':'+s.status;
    const names=s.participants?.length?s.participants:['Aventureiro'];
    stage.dataset.style=style;
    if(active&&current!==shownState){shownState=current;revealState='';revealDone=false;if(style==='roulette')startRoulette(names);else{stopTimers();wheel.hidden=true;showMode(style,'drawing');}}
    else if(won){shownState=current;revealWithSuspense(names,s.winner||'Vencedor',current,s);}
    else if(!active&&!won){if(shownState!==current){stopTimers();wheel.hidden=true;modeScene.hidden=true;wheel.classList.remove('roulette-won');revealVisual.hidden=true;revealState='';revealDone=false;}$('stageWinner').hidden=true;}
    $('stagePrize').textContent=s.prize||'A próxima lenda pode ser sua.';
    $('stageLabel').textContent=won?(revealDone?'SORTEIO CONCLUÍDO':'A ESCOLHA FINAL'):active?'O DESTINO ESTÁ DECIDINDO':s.prize?'PRÊMIO DA RODADA':'PREPARE-SE';
    $('stageMessage').textContent=won?(revealDone?'Uma nova lenda começa agora.':'O destino está prestes a se revelar...'):active?'Quem será escolhido pelo dragão?':'O destino está sendo escrito...';
    $('stageCount').textContent=(s.participants||[]).length;
    $('stageWinner').querySelector('b').textContent=s.winner||'';
  }
  update();window.addEventListener('storage',e=>{if(e.key===KEY)update()});
  if('BroadcastChannel'in window){const c=new BroadcastChannel(KEY);c.onmessage=update;}
})();
