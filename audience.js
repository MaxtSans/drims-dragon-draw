(() => {
  const KEY='drims-dragon-draw-stage1-v1', $=id=>document.getElementById(id);
  let spinTimer=null, spinInterval=null, shownState='', revealState='', revealTimer=null, hatchTimer=null, revealDone=false;
  let audienceBackgroundUrl='', loadedBackgroundVersion='', backgroundRequest=0;
  let audioContext=null, analyser=null, frequencyData=null, effectsVolume=40, audioEnabled=false, latestState={}, musicIndex=-1;
  const audioPlayers={}, audioIds={}, audioTokens={}, audioLoads={}, lastEffectIndex={};
  const audioSlots=['music','spin','presentation','hatch','winner'];
  const canvas=$('ambientCanvas'), canvasContext=canvas.getContext('2d');
  let canvasWidth=0, canvasHeight=0, particles=[], lastBeatAt=0, beatPulse=0, previousEnergy=0, lastOrigin='';
  const requestedRatio=new URLSearchParams(location.search).get('proporcao');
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
  const raceScene=document.createElement('section');raceScene.className='race-scene';raceScene.hidden=true;raceScene.innerHTML='<div class="race-heading">CORRIDA DOS DRAGÕES<span>✦</span></div><div class="race-lanes"></div><div class="race-finish">CHEGADA</div>';wheel.after(raceScene);
  const raceLanes=raceScene.querySelector('.race-lanes');
  const revealVisual=document.createElement('section');
  revealVisual.className='reveal-visual';
  revealVisual.hidden=true;
  revealVisual.innerHTML='<div class="reveal-portal"><div class="reveal-dragon-art"><span>♢</span></div></div><div class="reveal-player"><small>O JOGADOR ESCOLHIDO</small><b></b></div>';
  raceScene.after(revealVisual);
  function normalizePlaylist(value){return Array.isArray(value)?value:value?.id?[value]:[];}
  function stopTimers(){clearTimeout(spinTimer);clearInterval(spinInterval);clearTimeout(revealTimer);clearTimeout(hatchTimer);spinTimer=spinInterval=revealTimer=hatchTimer=null;}
  function ensureAudioContext(){const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;try{if(!audioContext){audioContext=new Ctx();analyser=audioContext.createAnalyser();analyser.fftSize=256;analyser.smoothingTimeConstant=.82;frequencyData=new Uint8Array(analyser.frequencyBinCount);analyser.connect(audioContext.destination);}audioContext.resume().catch(()=>{});}catch{}}
  function attachMusicAnalyser(record){if(!audioContext||!analyser||record.source)return;try{record.source=audioContext.createMediaElementSource(record.player);record.source.connect(analyser);}catch{}}
  function setMusicVolume(){const tracks=audioPlayers.music||[],volume=audioEnabled?Math.max(0,Math.min(100,Number(latestState.musicVolume)||0))/100:0;for(const record of tracks)record.player.volume=volume;const current=tracks[musicIndex];if(!current)return;if(audioEnabled&&volume>0){attachMusicAnalyser(current);current.player.play().catch(()=>{});}else current.player.pause();}
  function chooseRandomIndex(length,previous=-1){if(length<2)return 0;let index=Math.floor(Math.random()*length);if(index===previous)index=(index+1+Math.floor(Math.random()*(length-1)))%length;return index;}
  function publishStageAction(action){let s;try{s=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{s={}}if(action==='start'){if(s.status!=='idle'||!s.prize?.trim()||!s.participants?.length)return;s.practice=false;s.status='drawing';s.startedAt=new Date().toISOString();s.winner=s.participants[Math.floor(Math.random()*s.participants.length)];}else if(action==='reveal'){if(s.status!=='drawing')return;s.status='revealed';if(!s.practice)window.DrimsDB?.recordDraw({id:crypto.randomUUID(),prize:s.prize,winner:s.winner,participants:[...(s.participants||[])],completedAt:new Date().toISOString()}).catch(()=>{});}else if(action==='reset'){s.status='idle';s.winner='';s.startedAt='';s.practice=false;}localStorage.setItem(KEY,JSON.stringify(s));window.DrimsDB?.write(s).catch(()=>{});if('BroadcastChannel'in window){const channel=new BroadcastChannel(KEY);channel.postMessage('update');channel.close();}update();}
  $('stageControlToggle').hidden=new URLSearchParams(location.search).get('controle')!=='1';
  $('stageControlToggle').addEventListener('click',()=>{const controls=$('stageControls'),open=controls.hidden;controls.hidden=!open;$('stageControlToggle').setAttribute('aria-expanded',String(open));});
  $('stageStartDraw').addEventListener('click',()=>publishStageAction('start'));
  $('stageRevealDraw').addEventListener('click',()=>publishStageAction('reveal'));
  $('stageResetDraw').addEventListener('click',()=>publishStageAction('reset'));
  function playMusic(index){const tracks=audioPlayers.music||[];if(!audioEnabled||!tracks.length||Number(latestState.musicVolume||0)<=0)return;musicIndex=((index%tracks.length)+tracks.length)%tracks.length;tracks.forEach((record,i)=>{if(i!==musicIndex)record.player.pause();});const record=tracks[musicIndex];record.player.currentTime=0;record.player.volume=Math.max(0,Math.min(100,Number(latestState.musicVolume)||0))/100;attachMusicAnalyser(record);record.player.play().catch(()=>{});}
  function playNextMusic(){const tracks=audioPlayers.music||[];if(!tracks.length)return;playMusic(latestState.musicShuffle?chooseRandomIndex(tracks.length,musicIndex):(musicIndex+1)%tracks.length);}
  async function loadAudioSlot(slot,assets){const list=normalizePlaylist(assets),signature=list.map(asset=>asset.id).join('|');if(audioIds[slot]===signature)return audioLoads[slot];audioIds[slot]=signature;const token=audioTokens[slot]=(audioTokens[slot]||0)+1;for(const record of audioPlayers[slot]||[]){record.player.pause();record.player.src='';if(record.url)URL.revokeObjectURL(record.url);}audioPlayers[slot]=[];if(slot==='music')musicIndex=-1;if(!list.length){audioLoads[slot]=Promise.resolve();return audioLoads[slot];}audioLoads[slot]=(async()=>{const records=[];for(const asset of list){try{const saved=await window.DrimsDB.getAudio(asset.id);if(token!==audioTokens[slot])return;if(saved?.media){const url=URL.createObjectURL(saved.media),player=new Audio(url),record={id:asset.id,player,url,source:null};player.preload='auto';if(slot==='music')player.addEventListener('ended',playNextMusic);records.push(record);}}catch{}}if(token!==audioTokens[slot]){for(const record of records){record.player.pause();URL.revokeObjectURL(record.url);}return;}audioPlayers[slot]=records;if(slot==='music'&&records.length){musicIndex=0;records.forEach(attachMusicAnalyser);setMusicVolume();}})();return audioLoads[slot];}
  async function syncAudio(s){latestState=s;await Promise.all(audioSlots.map(slot=>loadAudioSlot(slot,s.audioAssets?.[slot])));effectsVolume=Math.max(0,Math.min(100,Number(s.effectsVolume??40)));setMusicVolume();}
  function fallbackCue(kind){if(!audioContext||!effectsVolume)return;const notes=kind==='winner'?[392,523.25,659.25]:kind==='hatch'?[196,261.63,392]:[261.63,392];for(let i=0;i<notes.length;i++){const oscillator=audioContext.createOscillator(),gain=audioContext.createGain(),start=audioContext.currentTime+i*.11;oscillator.type='sine';oscillator.frequency.value=notes[i];gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(Math.max(.001,effectsVolume/100*.12),start+.035);gain.gain.exponentialRampToValueAtTime(.0001,start+.75);oscillator.connect(gain);gain.connect(audioContext.destination);oscillator.start(start);oscillator.stop(start+.78);}}
  async function playAudio(slot){if(!audioEnabled)return;await audioLoads[slot];if(slot==='music')return;const tracks=audioPlayers[slot]||[];if(!tracks.length){if(!normalizePlaylist(latestState.audioAssets?.[slot]).length)fallbackCue(slot);return;}let index=chooseRandomIndex(tracks.length,lastEffectIndex[slot]??-1);lastEffectIndex[slot]=index;const player=tracks[index].player;player.volume=effectsVolume/100;player.currentTime=0;player.play().catch(()=>{});}
  $('stageAudio').addEventListener('click',()=>{audioEnabled=!audioEnabled;if(audioEnabled){ensureAudioContext();$('stageAudio').setAttribute('aria-pressed','true');$('stageAudio').setAttribute('aria-label','Desativar áudio');$('stageAudio').innerHTML='♫ <span>ÁUDIO ATIVO</span>';syncAudio(latestState);}else{$('stageAudio').setAttribute('aria-pressed','false');$('stageAudio').setAttribute('aria-label','Ativar áudio');$('stageAudio').innerHTML='♫ <span>ÁUDIO</span>';setMusicVolume();}});
  function resizeCanvas(){const rect=audienceStage.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);if(rect.width===canvasWidth&&rect.height===canvasHeight)return;canvasWidth=rect.width;canvasHeight=rect.height;canvas.width=Math.max(1,Math.round(canvasWidth*dpr));canvas.height=Math.max(1,Math.round(canvasHeight*dpr));canvasContext.setTransform(dpr,0,0,dpr,0,0);particles=Array.from({length:46},()=>({x:Math.random()*canvasWidth,y:Math.random()*canvasHeight,vx:(Math.random()-.5)*.8,vy:.25+Math.random()*.65,speed:.25+Math.random()*.65,size:13+Math.random()*19,phase:Math.random()*Math.PI*2,alpha:.2+Math.random()*.48,glyph:['ᚱ','ᚦ','ᚨ','✧','ᛟ'][Math.floor(Math.random()*5)],color:['#e5cb91','#c8a9ff','#f5c4d6','#b7e3da'][Math.floor(Math.random()*4)]}));}
  function musicEnergy(time){const player=(audioPlayers.music||[])[musicIndex]?.player;if(audioEnabled&&analyser&&player&&!player.paused&&frequencyData){analyser.getByteFrequencyData(frequencyData);let sum=0,count=Math.min(18,frequencyData.length);for(let i=0;i<count;i++)sum+=frequencyData[i];return Math.min(1,sum/Math.max(1,count)/115);}return .16+.07*Math.sin(time/1050);}
  function animateAmbient(time){resizeCanvas();const effects=['none','runes','hearts','snow','petals','confetti'],effect=effects.includes(latestState.visualEffect)?latestState.visualEffect:'runes',origin=['cascade','point','random'].includes(latestState.visualOrigin)?latestState.visualOrigin:'cascade',motion=['beat','flow','blend'].includes(latestState.visualMotion)?latestState.visualMotion:'beat';if(origin!==lastOrigin){lastOrigin=origin;particles.forEach(particle=>{if(origin==='point'){particle.x=canvasWidth/2+(Math.random()-.5)*8;particle.y=canvasHeight/2+(Math.random()-.5)*8;}else{particle.x=Math.random()*canvasWidth;particle.y=origin==='cascade'?Math.random()*canvasHeight:Math.random()*canvasHeight;}});}canvasContext.clearRect(0,0,canvasWidth,canvasHeight);if(effect!=='none'&&canvasWidth&&canvasHeight){const energy=musicEnergy(time),reduced=!!latestState.reducedMotion;if(motion==='beat'&&energy>previousEnergy+.075&&time-lastBeatAt>220){beatPulse=1;lastBeatAt=time;}previousEnergy=energy;beatPulse*=.88;const boost=motion==='beat'?Math.max(energy,beatPulse):motion==='flow'?.28+.16*Math.sin(time/900):.2+energy*.35;canvasContext.textAlign='center';canvasContext.textBaseline='middle';for(const particle of particles){if(!reduced){if(origin==='point'){const dx=particle.x-canvasWidth/2,dy=particle.y-canvasHeight/2,len=Math.max(1,Math.hypot(dx,dy));particle.x+=(dx/len)*(.18+boost*2.2)+particle.vx*.3;particle.y+=(dy/len)*(.18+boost*2.2)+particle.vy*.3;if(particle.x<-25||particle.x>canvasWidth+25||particle.y<-25||particle.y>canvasHeight+25){particle.x=canvasWidth/2+(Math.random()-.5)*18;particle.y=canvasHeight/2+(Math.random()-.5)*18;}}else if(origin==='random'){particle.x+=particle.vx*(.5+boost*2);particle.y+=particle.vy*(.5+boost*2);if(particle.y>canvasHeight+30)particle.y=-20;if(particle.y<-30)particle.y=canvasHeight+20;if(particle.x>canvasWidth+30)particle.x=-20;if(particle.x<-30)particle.x=canvasWidth+20;}else{particle.y+=particle.speed*(.65+boost*2.1);particle.x+=Math.sin(time/1400+particle.phase)*(.18+boost*.8);if(particle.y>canvasHeight+35){particle.y=-24;particle.x=Math.random()*canvasWidth;}}}const labels={runes:particle.glyph,hearts:'♡',snow:'❄',petals:'✿'},glyph=labels[effect];canvasContext.save();canvasContext.translate(particle.x,particle.y);canvasContext.rotate(Math.sin(time/1200+particle.phase)*(effect==='hearts'?.08:.15)*(reduced?0:1));canvasContext.globalAlpha=particle.alpha*(.58+boost*.62);const hue=motion==='blend'?(time/42+energy*170+particle.phase*40)%360:null;canvasContext.fillStyle=hue===null?(effect==='hearts'?'#ffbad7':effect==='snow'?'#e5f0ff':effect==='petals'?'#ffbdd5':particle.color):`hsl(${hue} 74% 78%)`;canvasContext.shadowColor=canvasContext.fillStyle;canvasContext.shadowBlur=4+boost*22;if(effect==='confetti'){canvasContext.fillRect(-particle.size*.16,-particle.size*.46,particle.size*.32,particle.size*.92);}else{canvasContext.font=`${Math.round(particle.size*(1+boost*.13))}px ${effect==='hearts'||effect==='snow'||effect==='petals'?'serif':'Cinzel, serif'}`;canvasContext.fillText(glyph||particle.glyph,0,0);}canvasContext.restore();}}requestAnimationFrame(animateAmbient);}
  window.addEventListener('resize',resizeCanvas);requestAnimationFrame(animateAmbient);
  async function applyTheme(s){
    const themes=['runes','romantic','christmas','halloween','easter','newyear'];
    audienceStage.dataset.theme=themes.includes(s.theme)?s.theme:'runes';
    const stageBackgroundVideo=$('stageBackgroundVideo');
    if(!s.backgroundId){
      backgroundRequest++;loadedBackgroundVersion='';audienceStage.classList.remove('has-custom-background');audienceStage.style.removeProperty('--audience-background');
      if(audienceBackgroundUrl)URL.revokeObjectURL(audienceBackgroundUrl);audienceBackgroundUrl='';stageBackgroundVideo.pause();stageBackgroundVideo.removeAttribute('src');stageBackgroundVideo.hidden=true;return;
    }
    if(loadedBackgroundVersion===(s.backgroundVersion||'custom')||!window.DrimsDB)return;
    const request=++backgroundRequest;
    try{const background=await window.DrimsDB.getBackground(s.backgroundId);if(request!==backgroundRequest||!background?.media)return;if(audienceBackgroundUrl)URL.revokeObjectURL(audienceBackgroundUrl);audienceBackgroundUrl=URL.createObjectURL(background.media);loadedBackgroundVersion=background.version||s.backgroundVersion||s.backgroundId;const isVideo=(background.mediaType||s.backgroundType||'').startsWith('video/');audienceStage.style.removeProperty('--audience-background');stageBackgroundVideo.hidden=!isVideo;if(isVideo){stageBackgroundVideo.src=audienceBackgroundUrl;stageBackgroundVideo.play().catch(()=>{});audienceStage.classList.remove('has-custom-background');}else{stageBackgroundVideo.pause();stageBackgroundVideo.removeAttribute('src');audienceStage.style.setProperty('--audience-background',`url("${audienceBackgroundUrl}")`);audienceStage.classList.add('has-custom-background');}}catch{}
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
  function startRoulette(names,ritual='roulette'){
    stopTimers();modeScene.hidden=true;wheel.hidden=false;wheel.classList.remove('roulette-won');
    raceScene.hidden=true;wheel.dataset.ritual=ritual;
    const label=wheel.querySelector('.roulette-name'),track=wheel.querySelector('.roulette-track');
    wheel.querySelector('.roulette-caption').textContent=ritual==='luck'?'MÁQUINA DA FORTUNA':'A RODA DO DESTINO';track.textContent=ritual==='luck'?'TRÊS SINAIS. UMA ESCOLHA.':'A sorte está girando';
    let i=0;spinInterval=setInterval(()=>{label.textContent=names[i++%names.length];if(!document.body.classList.contains('reduce-motion'))label.animate([{transform:'translateY(-9px)',opacity:.25},{transform:'translateY(0)',opacity:1}],{duration:130});},95);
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
    raceScene.hidden=true;
    if(style==='roulette'||style==='luck'){
      const label=wheel.querySelector('.roulette-name');label.textContent=winner;wheel.classList.add('roulette-won');
      wheel.dataset.ritual=style;wheel.querySelector('.roulette-caption').textContent=style==='luck'?'A SORTE FOI SELADA':'O DRAGÃO ESCOLHEU';wheel.querySelector('.roulette-track').textContent='✦ VENCEDOR ✦';
    }
    if(style==='race'){raceLanes.querySelectorAll('.race-lane').forEach(lane=>lane.classList.toggle('is-winner',lane.dataset.name===winner));raceScene.classList.add('race-finished');}
    revealVisual.dataset.style=style;revealVisual.hidden=false;revealVisual.classList.remove('reveal-impact');void revealVisual.offsetWidth;revealVisual.classList.add('reveal-impact');
    revealVisual.querySelector('.reveal-player b').textContent=winner;
    $('stageWinner').hidden=true;revealDone=true;playAudio('winner');
  }
  function revealWithSuspense(names,winner,current,s){
    if(revealState===current)return;
    revealState=current;revealDone=false;stopTimers();
    const style=['roulette','egg','portal','prophecy','bond','luck','race'].includes(s.revealStyle)?s.revealStyle:'roulette';
    wheel.classList.remove('roulette-won');$('stageWinner').hidden=true;revealVisual.hidden=true;raceScene.classList.remove('race-finished');
    revealVisual.classList.remove('reveal-impact');revealVisual.querySelector('.reveal-player b').textContent='';
    showDragon(s,current);
    const duration=Math.max(2000,Math.min(8000,(Number(s.revealSeconds)||4)*1000));
    if(style==='egg')hatchTimer=setTimeout(()=>playAudio('hatch'),duration*.62);
    if(style==='race'){
      wheel.hidden=true;modeScene.hidden=true;raceScene.hidden=false;raceLanes.innerHTML='';names.slice(0,8).forEach((name,index)=>{const lane=document.createElement('div');lane.className='race-lane';lane.dataset.name=name;lane.innerHTML=`<span class="race-dragon">♢</span><b>${String(name).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}</b>`;lane.style.setProperty('--lane-speed',`${1.1+Math.random()*1.5}s`);raceLanes.append(lane);});revealTimer=setTimeout(()=>finishReveal(s,winner,current,style),duration);return;
    }
    if(style!=='roulette'&&style!=='luck')showMode(style,'revealing');
    if(style==='roulette'||style==='luck'){
      wheel.hidden=false;const caption=wheel.querySelector('.roulette-caption'),label=wheel.querySelector('.roulette-name'),track=wheel.querySelector('.roulette-track');
      wheel.dataset.ritual=style;caption.textContent=style==='luck'?'A MÁQUINA ESTÁ DECIDINDO':'A ESCOLHA FINAL';track.textContent=style==='luck'?'Os sinais estão quase alinhados...':'O destino está prestes a se revelar...';
      let i=0,delay=75,elapsed=0;
      function tick(){if(revealState!==current)return;label.textContent=names[i++%names.length];if(!document.body.classList.contains('reduce-motion'))label.animate([{transform:'translateY(-10px)',filter:'blur(3px)',opacity:.25},{transform:'translateY(0)',filter:'blur(0)',opacity:1}],{duration:180});elapsed+=delay;if(elapsed>=duration){finishReveal(s,winner,current,style);return;}delay=Math.min(520,delay*1.13);revealTimer=setTimeout(tick,delay);}tick();
    }else{
      wheel.hidden=true;revealTimer=setTimeout(()=>finishReveal(s,winner,current,style),duration);
    }
  }
  function update(){
    let s;try{s=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{s={}}
    const active=s.status==='drawing',won=s.status==='revealed',style=['roulette','egg','portal','prophecy','bond','luck','race'].includes(s.revealStyle)?s.revealStyle:'roulette';
    const ratioAliases={vertical:'portrait','16:9':'landscape','9:16':'portrait','1:1':'square','4:5':'feed','4:3':'classic',fullscreen:'screen'};
    const ratios=['screen','landscape','portrait','square','feed','classic'];
    const requested=requestedRatio?(ratioAliases[requestedRatio]||requestedRatio):s.displayRatio;
    const ratio=ratios.includes(requested)?requested:'landscape';
    audienceStage.dataset.ratio=ratio;
    document.body.classList.toggle('obs-vertical',ratio==='portrait');
    document.body.classList.toggle('obs-landscape',ratio==='landscape');
    document.body.classList.toggle('obs-other-ratio',['square','feed','classic'].includes(ratio));
    document.body.classList.toggle('reduce-motion',!!s.reducedMotion||window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    $('stageMode').hidden=!s.practice;
    $('mobilePresenterReturn').hidden=new URLSearchParams(location.search).get('modo')!=='mobile';
    const controlsEnabled=new URLSearchParams(location.search).get('controle')==='1';$('stageControlToggle').hidden=!controlsEnabled;$('stageStartDraw').disabled=active||won||!s.prize?.trim()||!(s.participants||[]).length;$('stageRevealDraw').disabled=!active;$('stageResetDraw').disabled=!active&&!won;$('stageControlStatus').textContent=won?'Resultado revelado':active?'Sorteio em andamento':s.prize?'Pronto para iniciar':'Defina o prêmio no painel';
    if(s.practice)$('stageTag').innerHTML='<i></i> MODO DE ENSAIO';
    else $('stageTag').innerHTML='<i></i> SORTEIO DA COMUNIDADE';
    syncAudio(s);
    applyTheme(s);
    const current=(s.startedAt||'')+':'+s.status;
    const names=s.participants?.length?s.participants:['Aventureiro'];
    stage.dataset.style=style;
    if(active&&current!==shownState){shownState=current;revealState='';revealDone=false;raceScene.classList.remove('race-finished');if(style==='roulette'||style==='luck')startRoulette(names,style);else if(style==='race'){stopTimers();wheel.hidden=true;modeScene.hidden=true;raceScene.hidden=false;raceLanes.innerHTML='';names.slice(0,8).forEach((name,index)=>{const lane=document.createElement('div');lane.className='race-lane';lane.dataset.name=name;lane.innerHTML=`<span class="race-dragon">♢</span><b>${String(name).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}</b>`;lane.style.setProperty('--lane-speed',`${1.1+Math.random()*1.5}s`);raceLanes.append(lane);});}else{stopTimers();wheel.hidden=true;raceScene.hidden=true;showMode(style,'drawing');}playAudio(style==='roulette'||style==='luck'||style==='race'?'spin':'presentation');}
    else if(won){shownState=current;if(revealState!==current)playAudio('presentation');revealWithSuspense(names,s.winner||'Vencedor',current,s);}
    else if(!active&&!won){if(shownState!==current){stopTimers();wheel.hidden=true;modeScene.hidden=true;raceScene.hidden=true;wheel.classList.remove('roulette-won');revealVisual.hidden=true;revealState='';revealDone=false;}$('stageWinner').hidden=true;}
    $('stagePrize').textContent=s.prize||'A próxima lenda pode ser sua.';
    $('stageLabel').textContent=s.practice?(won?'ENSAIO CONCLUÍDO':active?'SIMULAÇÃO EM ANDAMENTO':'MODO DE ENSAIO'):won?(revealDone?'SORTEIO CONCLUÍDO':'A ESCOLHA FINAL'):active?'O DESTINO ESTÁ DECIDINDO':s.prize?'PRÊMIO DA RODADA':'PREPARE-SE';
    $('stageMessage').textContent=s.practice?'Este resultado é apenas uma simulação; nada foi registrado.':won?(revealDone?'Uma nova lenda começa agora.':'O destino está prestes a se revelar...'):active?'Quem será escolhido pelo dragão?':'O destino está sendo escrito...';
    $('stageCount').textContent=(s.participants||[]).length;
    $('stageWinner').querySelector('b').textContent=s.winner||'';
  }
  update();window.addEventListener('storage',e=>{if(e.key===KEY)update()});
  if('BroadcastChannel'in window){const c=new BroadcastChannel(KEY);c.onmessage=update;}
})();
