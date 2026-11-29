(() => {
  const KEY = 'drims-dragon-draw-stage1-v1';
  const defaults = { prize: '', participants: [], status: 'idle', winner: '', dragonId: '', revealStyle: 'roulette', theme: 'runes', backgroundId: '', backgroundName: '', backgroundVersion: '' };
  const revealStyles = { roulette: 'RODA DO DESTINO', egg: 'OVO ANCESTRAL', portal: 'PORTAL DO DRAGÃO', prophecy: 'PROFECIA SELADA', bond: 'LAÇO DAS ESTRELAS' };
  let state = load();
  let toastTimer;
  const $ = (id) => document.getElementById(id);
  const prizeInput = $('prizeName'), nameInput = $('nameInput'), list = $('peopleList');
  let dragons=[]; let pickedMedia=null; let previewBackgroundUrl='';
  function load() { try { return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ...defaults }; } }
  function save() {
    localStorage.setItem(KEY, JSON.stringify(state));
    window.DrimsDB.write(state).catch(() => toast('Não foi possível salvar no banco local.'));
    render();
  }
  function esc(s) { return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function toast(message) { const el=$('toast'); el.textContent=message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2200); }
  function render() {
    if (document.activeElement !== prizeInput) prizeInput.value=state.prize;
    $('countPill').textContent=state.participants.length;
    $('previewCount').textContent=state.participants.length;
    $('previewPrize').innerHTML=state.prize ? esc(state.prize) : 'Aguardando<br>o prêmio';
    const active=state.status==='drawing', revealed=state.status==='revealed';
    $('audienceState').textContent = revealed ? 'SORTEIO CONCLUÍDO' : active ? 'O DESTINO ESTÁ DECIDINDO' : state.prize ? 'PRÊMIO DA RODADA' : 'PREPARANDO A RODADA';
    $('previewSubtitle').textContent=revealed ? 'Uma nova lenda começa agora.' : active ? 'Quem será escolhido pelo dragão?' : 'A próxima lenda pode ser sua.';
    $('previewWinner').hidden=!revealed; $('previewWinner').querySelector('b').textContent=state.winner;
    const style=state.revealStyle||'roulette';
    $('previewArt').dataset.style=style;
    const theme=['runes','romantic','christmas'].includes(state.theme)?state.theme:'runes';
    $('previewArt').dataset.theme=theme;
    document.querySelectorAll('.theme-option').forEach(button=>{const selected=button.dataset.theme===theme;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));});
    $('backgroundName').textContent=state.backgroundName||'Escolha uma imagem para personalizar o fundo.';
    $('clearBackground').hidden=!state.backgroundId;
    $('previewArt').style.backgroundImage=previewBackgroundUrl?`linear-gradient(180deg,#100c18aa,#100c18bb),url("${previewBackgroundUrl}")`:'';
    $('previewStyleName').textContent=revealStyles[style]||revealStyles.roulette;
    document.querySelectorAll('.reveal-style-option').forEach(button=>{const selected=button.dataset.style===style;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));button.disabled=active||revealed;});
    const ready=!!state.prize.trim() && state.participants.length>0 && !active && !revealed;
    const readiness=$('readiness'); readiness.classList.toggle('ready',ready);
    readiness.querySelector('.readiness-icon').textContent=ready?'✓':'!';
    readiness.querySelector('b').textContent=ready?'Tudo pronto para sortear':!state.prize.trim()?'Defina o prêmio':'Adicione participantes';
    readiness.querySelector('small').textContent=ready?'Prêmio e participantes confirmados.':!state.prize.trim()?'O prêmio precisa estar definido para iniciar.':'É preciso ao menos uma pessoa para sortear.';
    readiness.querySelector('.ready-state').textContent=ready?'PRONTO':active?'EM ANDAMENTO':revealed?'CONCLUÍDO':'AGUARDANDO';
    $('startDraw').disabled=!ready; $('revealDraw').disabled=!active; $('resetDraw').disabled=state.status==='idle';
    $('startDraw').innerHTML=active?'✦ Sorteio iniciado':'<span>✦</span> Iniciar sorteio';
    list.innerHTML=state.participants.map((name,i)=>`<li><span class="person-index">${String(i+1).padStart(2,'0')}</span><span class="person-name">${esc(name)}</span><span class="person-chip">NA DISPUTA</span><button class="remove-person" type="button" aria-label="Remover ${esc(name)}" data-remove="${i}" ${active||revealed?'disabled':''}>×</button></li>`).join('');
    $('emptyList').hidden=state.participants.length>0;
    $('clearPeople').disabled=state.participants.length===0||active||revealed;
    const gallery=$('dragonGallery');
    gallery.innerHTML=dragons.map(d=>{if(d.media&&!d.previewUrl)d.previewUrl=URL.createObjectURL(d.media);return `<article class="dragon-card ${d.id===state.dragonId?'selected':''}"><button class="dragon-select" type="button" data-select-dragon="${d.id}" title="Usar ${esc(d.name)} como prêmio">${d.mediaType?.startsWith('video/')?`<video src="${d.previewUrl}" muted></video>`:d.media?`<img src="${d.previewUrl}" alt="">`:'<span class="dragon-placeholder">♢</span>'}<span class="dragon-card-name">${esc(d.name)}</span>${d.id===state.dragonId?'<span class="selected-label">PRÊMIO ATUAL</span>':''}</button><button type="button" class="dragon-delete" data-delete-dragon="${d.id}" aria-label="Excluir dragão">×</button></article>`}).join('');
    $('emptyGallery').hidden=dragons.length>0;
  }
  $('prizeName').addEventListener('input', e=>{state.prize=e.target.value;save();});
  document.querySelector('.reveal-style-options').addEventListener('click',e=>{const button=e.target.closest('[data-style]');if(!button||state.status!=='idle')return;state.revealStyle=button.dataset.style;save();toast('Ritual selecionado: '+button.querySelector('b').textContent+'.');});
  document.querySelector('.theme-options').addEventListener('click',e=>{const button=e.target.closest('[data-theme]');if(!button)return;state.theme=button.dataset.theme;save();toast('Tema '+button.querySelector('b').textContent+' selecionado.');});
  $('backgroundFile').addEventListener('change',async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;if(!file.type.startsWith('image/')){toast('Escolha um arquivo de imagem.');return;}if(file.size>20*1024*1024){toast('A imagem precisa ter até 20 MB.');return;}try{const backgroundVersion=crypto.randomUUID();await window.DrimsDB.saveBackground({id:'custom',media:file,name:file.name,mediaType:file.type,version:backgroundVersion});if(previewBackgroundUrl)URL.revokeObjectURL(previewBackgroundUrl);previewBackgroundUrl=URL.createObjectURL(file);state.backgroundId='custom';state.backgroundName=file.name;state.backgroundVersion=backgroundVersion;save();toast('Seu cenário de jogo foi salvo.');}catch{toast('Não foi possível salvar esta imagem no dispositivo.');}});
  $('clearBackground').addEventListener('click',async()=>{try{await window.DrimsDB.removeBackground('custom');}catch{}if(previewBackgroundUrl)URL.revokeObjectURL(previewBackgroundUrl);previewBackgroundUrl='';state.backgroundId='';state.backgroundName='';state.backgroundVersion='';save();toast('Imagem de fundo removida.');});
  $('addForm').addEventListener('submit',e=>{e.preventDefault();const name=nameInput.value.trim();if(!name)return;if(state.status!=='idle'){toast('Encerre a rodada antes de alterar a lista.');return;}if(state.participants.some(p=>p.toLocaleLowerCase('pt-BR')===name.toLocaleLowerCase('pt-BR'))){toast('Esse participante já está na lista.');return;}state.participants.push(name);nameInput.value='';save();nameInput.focus();});
  list.addEventListener('click',e=>{const b=e.target.closest('[data-remove]');if(!b)return;state.participants.splice(Number(b.dataset.remove),1);save();});
  $('clearPeople').addEventListener('click',()=>{if(state.status!=='idle')return;state.participants=[];save();});
  $('startDraw').addEventListener('click',()=>{if(!state.prize.trim()||!state.participants.length)return;state.status='drawing';state.startedAt=new Date().toISOString();state.winner=state.participants[Math.floor(Math.random()*state.participants.length)];save();toast('Sorteio iniciado. Revele quando estiver pronto.');});
  $('revealDraw').addEventListener('click',()=>{if(state.status!=='drawing')return;state.status='revealed';save();window.DrimsDB.recordDraw({id:crypto.randomUUID(),prize:state.prize,winner:state.winner,participants:[...state.participants],completedAt:new Date().toISOString()}).catch(()=>toast('Vencedor revelado, mas o histórico não pôde ser salvo.'));toast(`A lenda foi escolhida: ${state.winner}!`);});
  $('resetDraw').addEventListener('click',()=>{state.status='idle';state.winner='';state.startedAt='';save();toast('Rodada reiniciada.');});
  let installPrompt=null;
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;});
  $('installApp').addEventListener('click',async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;return;}if(window.matchMedia('(display-mode: standalone)').matches){toast('O app já está instalado neste dispositivo.');return;}toast(/iphone|ipad|ipod/i.test(navigator.userAgent)?'No Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.':'Para instalar, use a opção Instalar app no menu do navegador.');});
  if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
  $('dragonMedia').addEventListener('change',e=>{pickedMedia=e.target.files[0]||null;const label=document.querySelector('.media-pick');label.textContent=pickedMedia?`✓ ${pickedMedia.name.slice(0,20)}`:'＋ Imagem ou vídeo';});
  $('dragonForm').addEventListener('submit',async e=>{e.preventDefault();const name=$('dragonName').value.trim();if(!name)return;if(pickedMedia&&pickedMedia.size>25*1024*1024){toast('A mídia precisa ter até 25 MB.');return;}const dragon={id:crypto.randomUUID(),name,media:pickedMedia||null,mediaType:pickedMedia?.type||''};try{await window.DrimsDB.saveDragon(dragon);dragons=await window.DrimsDB.getDragons();$('dragonName').value='';$('dragonMedia').value='';pickedMedia=null;document.querySelector('.media-pick').textContent='＋ Imagem ou vídeo';render();toast('Dragão salvo na galeria.');}catch{toast('Não foi possível salvar a mídia no banco local.');}});
  $('dragonGallery').addEventListener('click',async e=>{const select=e.target.closest('[data-select-dragon]');const del=e.target.closest('[data-delete-dragon]');if(select){const dragon=dragons.find(d=>d.id===select.dataset.selectDragon);if(!dragon)return;state.dragonId=dragon.id;state.prize=dragon.name;save();toast(`${dragon.name} selecionado como prêmio.`);}if(del){await window.DrimsDB.removeDragon(del.dataset.deleteDragon);dragons=await window.DrimsDB.getDragons();if(state.dragonId===del.dataset.deleteDragon){state.dragonId='';save();}else render();}});
  window.addEventListener('storage',e=>{if(e.key===KEY){state=load();render();}});
  if('BroadcastChannel' in window){const channel=new BroadcastChannel(KEY);channel.onmessage=()=>{state=load();render();};save=function(){localStorage.setItem(KEY,JSON.stringify(state));window.DrimsDB.write(state).catch(()=>toast('Não foi possível salvar no banco local.'));channel.postMessage('update');render();};}
  render();
  window.DrimsDB.read().then(async saved=>{
    if(saved){state={...defaults,...saved};localStorage.setItem(KEY,JSON.stringify(state));}
    if(state.backgroundId){const background=await window.DrimsDB.getBackground(state.backgroundId);if(background?.media)previewBackgroundUrl=URL.createObjectURL(background.media);else{state.backgroundId='';state.backgroundName='';state.backgroundVersion='';localStorage.setItem(KEY,JSON.stringify(state));}}
    else if(localStorage.getItem(KEY)){window.DrimsDB.write(state).catch(()=>{});}
    dragons=await window.DrimsDB.getDragons();
    render();
  }).catch(()=>toast('Banco indisponível: os dados desta sessão ficam apenas no navegador.'));
})();
