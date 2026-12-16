import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc, updateDoc, onSnapshot, runTransaction, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

// Configuração pública do aplicativo Web Eldoria RPG.
const firebaseConfig = {
  apiKey: "AIzaSyCmAls6vUXxk4vWoY0s3q7QtZJrM_faLec",
  authDomain: "eldoria-rpg-973ad.firebaseapp.com",
  projectId: "eldoria-rpg-973ad",
  storageBucket: "eldoria-rpg-973ad.firebasestorage.app",
  messagingSenderId: "164429260062",
  appId: "1:164429260062:web:70b11b5aeb73702011950f"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const root = document.getElementById('app');
const statusEl = document.getElementById('status');
let user = null, roomId = null, roomData = null, stopRoom = null;


const scenes = [
 {title:'O Chamado de Eldoria',text:'A névoa cobre a estrada de pedra. Ao longe, os sinos de uma vila tocam sem que ninguém os toque. Um corvo deixa cair um pequeno medalhão aos pés dos viajantes. Nele, duas palavras estão gravadas: “Voltem para casa”.',choices:[['Seguir até a vila de Valedouro','village'],['Investigar a floresta onde o corvo surgiu','forest']]},
 {title:'A Vila Silenciosa',text:'As portas estão abertas, mas não há moradores nas ruas. Na praça, uma menina segura uma lanterna azul. Ela aponta para a antiga torre e sussurra: “A luz está chamando por vocês”.',choices:[['Acompanhar a menina até a torre','tower'],['Procurar pistas nas casas vazias','houses']]},
 {title:'A Floresta dos Ecos',text:'As árvores sussurram lembranças que não pertencem aos viajantes. Entre as raízes, vocês encontram uma passagem marcada pelo mesmo símbolo do medalhão.',choices:[['Descer pela passagem subterrânea','crypt'],['Marcar o local e voltar à vila','village']]},
 {title:'O Segredo da Torre',text:'No alto da torre, uma esfera de luz pulsa como um coração. Uma voz antiga oferece uma escolha: revelar a verdade sobre a névoa ou proteger a vila de um perigo que se aproxima.',choices:[['Descobrir a verdade sobre a névoa','truth'],['Proteger a vila primeiro','protect']]},
 {title:'O Juramento dos Viajantes',text:'A luz se divide em duas chamas, uma para cada viajante. O medalhão finalmente se abre: Eldoria não precisa de um herói solitário, mas de dois corações dispostos a caminhar lado a lado. A jornada está apenas começando.',choices:[['Continuar explorando Eldoria','continue'],['Encerrar esta primeira jornada','end']]},
 {title:'O Medalhão Desperto',text:'Após a primeira jornada, o medalhão começa a brilhar novamente. Uma voz ecoa entre as chamas: “A sombra que vocês impediram era apenas o primeiro sinal. O verdadeiro perigo despertou no reino de Arvendel”. Dois caminhos surgem diante dos viajantes.',choices:[['Seguir a luz até Arvendel','follow_light'],['Buscar respostas no antigo arquivo','seek_archive']]},
 {title:'As Ruínas de Arvendel',text:'As muralhas de Arvendel estão cobertas por raízes negras. No centro das ruínas, uma passagem desce para as profundezas. Um vento frio parece chamar os viajantes.',choices:[['Atravessar as ruínas','cross_ruins'],['Entrar nas catacumbas','enter_catacombs']]},
 {title:'A Guardiã das Cinzas',text:'Uma guerreira encapuzada surge diante de vocês. Ela protege uma chama antiga e afirma conhecer a origem das sombras. Mas não entregará seus segredos sem antes testar a coragem dos viajantes.',choices:[['Confiar na guardiã','trust_guardian'],['Desafiá-la para provar sua coragem','challenge_guardian']]},
 {title:'A Biblioteca Submersa',text:'Debaixo de um lago esquecido existe uma biblioteca construída por reis antigos. Entre livros encharcados, vocês encontram um códice que revela como as sombras atravessaram o mundo.',choices:[['Recuperar o códice','recover_codex'],['Resgatar o escriba preso','rescue_scribe']]},
 {title:'A Fortaleza de Nox',text:'A fortaleza de Nox domina o horizonte. No seu interior está escondida a origem da escuridão. Guardas sombrios patrulham os portões enquanto uma passagem secreta aparece entre as pedras.',choices:[['Entrar silenciosamente','sneak_in'],['Enfrentar os guardas no portão','front_gate']]},
 {title:'O Coração das Sombras',text:'No salão central, um núcleo negro pulsa como um coração. A escuridão oferece poder em troca da liberdade de Eldoria. Os viajantes precisam decidir o destino daquela força.',choices:[['Purificar o núcleo com a luz','purify_core'],['Destruir o núcleo','break_core']]},
 {title:'O Último Juramento',text:'O céu de Eldoria se abre sobre uma imensa fenda de sombras. O medalhão brilha pela última vez. Diante do portal, os dois viajantes compreendem que o destino do reino depende do juramento que farão juntos.',choices:[['Selar a fenda para sempre','seal_rift'],['Abraçar a luz e libertar Eldoria','embrace_light']]},
 {title:'O Reino Além da Fenda',text:'Ao atravessarem a fenda, Alucard e Max encontram um reino oculto, onde torres antigas flutuam sobre um mar de névoa. Uma inscrição revela: Somente os herdeiros da luz poderão despertar o reino.',choices:[['Atravessar o portal antigo','cross_portal'],['Explorar o reino desconhecido','explore_realm']]},
 {title:'A Cidade dos Reis Mortos',text:'Uma cidade monumental surge diante dos viajantes. Estátuas de reis esquecidos observam cada movimento. Nas profundezas, um segredo aguarda ser descoberto.',choices:[['Entrar na cidade','enter_city'],['Investigar as tumbas reais','search_tombs']]},
 {title:'O Dragão Adormecido',text:'Nas profundezas de uma caverna cristalina repousa um dragão ancestral. Ao perceber o medalhão, seus olhos se abrem lentamente.',choices:[['Despertar o dragão','awaken_dragon'],['Tentar conversar com ele','speak_dragon']]},
 {title:'A Herdeira de Eldoria',text:'Uma jovem aparece usando uma coroa de prata. Ela afirma ser a última herdeira do antigo reino, mas teme que alguém esteja tentando tomar seu lugar.',choices:[['Proteger a herdeira','protect_heir'],['Questionar suas verdadeiras intenções','question_heir']]},
 {title:'O Labirinto das Almas',text:'Um labirinto mágico separa os viajantes. Vozes conhecidas ecoam pelas paredes, tentando fazê-los desistir da jornada.',choices:[['Seguir as visões','follow_visions'],['Quebrar a ilusão','break_illusion']]},
 {title:'A Guerra dos Dois Reinos',text:'Dois exércitos se preparam para lutar. Uma antiga disputa ameaça destruir as últimas cidades de Eldoria.',choices:[['Unir os dois reinos','unite_kingdoms'],['Defender o castelo','defend_castle']]},
 {title:'O Sacrifício do Guardião',text:'O guardião ancestral revela que a proteção do reino está enfraquecendo. Uma decisão difícil poderá mudar o destino de todos.',choices:[['Salvar o guardião','save_guardian'],['Salvar o reino','save_realm']]},
 {title:'A Coroa Esquecida',text:'Uma coroa repousa sobre um trono de pedra. Seu poder pode restaurar a antiga dinastia ou mergulhar o reino em uma nova era de escuridão.',choices:[['Reivindicar a coroa','claim_crown'],['Destruir a coroa','destroy_crown']]},
 {title:'O Retorno do Rei Sombrio',text:'O verdadeiro inimigo finalmente surge. O Rei Sombrio retorna acompanhado por criaturas das profundezas e exige a rendição de Eldoria.',choices:[['Enfrentar o Rei Sombrio','face_king'],['Procurar aliados','seek_allies']]},
 {title:'A Espada dos Primeiros Reis',text:'Em um santuário esquecido, os viajantes encontram uma espada lendária. Sua lâmina reconhece o medalhão e começa a brilhar.',choices:[['Tomar a espada','take_sword'],['Testar o poder da espada','test_sword']]},
 {title:'A Última Tempestade',text:'Uma tempestade sobrenatural cobre o céu. Raios negros atingem as muralhas e o povo de Eldoria pede ajuda aos viajantes.',choices:[['Enfrentar a tempestade','fight_storm'],['Proteger o povo','protect_people']]},
 {title:'O Portal do Fim',text:'Diante de uma imensa passagem dimensional, Alucard e Max descobrem que a origem da escuridão está do outro lado. O destino de Eldoria depende da decisão dos dois.',choices:[['Entrar no portal','enter_portal'],['Fechar o portal','close_portal']]},
 {title:'O Legado de Eldoria',text:'A batalha final termina. A luz retorna às terras esquecidas e os povos aguardam a decisão dos viajantes. O legado de Eldoria será lembrado por gerações.',choices:[['Restaurar o reino','restore_kingdom'],['Construir uma nova era','create_new_era']]}
];

function escapeHtml(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function setStatus(t){statusEl.textContent=t;}
function showError(e){root.insertAdjacentHTML('afterbegin',`<div class="error">${escapeHtml(e?.message||String(e))}</div>`);}
function makeCode(){return Math.random().toString(36).slice(2,8).toUpperCase();}
function renderHome(){
 root.innerHTML=`<div class="hero"><p class="eyebrow">A JORNADA COMEÇA AQUI</p><h2>Dois viajantes. Uma só aventura.</h2><p>Crie uma sala e convide seu companheiro com um código. As escolhas aparecem para os dois em tempo real.</p></div>
 <label class="field">Seu nome de aventureiro<input id="playerName" maxlength="18" placeholder="Ex.: Alucard" /></label>
 <label class="field">Escolha seu personagem<select id="character"><option value="Alucard">Alucard</option><option value="Max">Max</option></select></label>
 <label class="field">Escolha o capítulo inicial
 <select id="startingChapter">
 ${scenes.map((scene,index)=>`<option value="${index}">Capítulo ${index+1} — ${escapeHtml(scene.title)}</option>`).join('')}
 </select></label>
 <button id="createRoom">Criar nova aventura</button>
 <div class="storybox"><label class="field">Já recebeu um código de convite?</label><input id="joinCode" maxlength="6" placeholder="CÓDIGO DA SALA" style="text-transform:uppercase;text-align:center;letter-spacing:4px"/><button class="secondary" id="joinRoom">Entrar na aventura</button></div>
 <p class="small">A conexão usa autenticação anônima do Firebase. Não é necessário cadastrar e-mail.</p>`;
 document.getElementById('createRoom').onclick=createRoom;
 document.getElementById('joinRoom').onclick=joinRoom;
}
function playerDetails(){const name=document.getElementById('playerName')?.value.trim();const character=document.getElementById('character')?.value;if(!name){alert('Digite seu nome de aventureiro.');return null;}return {name,character};}

async function createRoom(){
 const p=playerDetails();
 if(!p)return;

 const chapterSelect=document.getElementById('startingChapter');
 const selectedChapter=Number(chapterSelect?.value);

 if(!Number.isInteger(selectedChapter)||selectedChapter<0||selectedChapter>=scenes.length){
   showError(new Error('Selecione um capítulo válido.'));
   return;
 }

 const code=makeCode();
 roomId=code;

 const initial={
   code,
   hostUid:user.uid,
   players:{
     [user.uid]:{
       uid:user.uid,
       ...p,
       hp:100,
       maxHp:100,
       joinedAt:Date.now()
     }
   },
   sceneIndex:selectedChapter,
   history:[],
   lastChoice:null,
   diceRoll:null,
   inventory:[],
   inventoryLog:[],
   usedItems:[],
   createdAt:Date.now(),
   updatedAt:Date.now()
 };

 try{
   await setDoc(doc(db,'rooms',code),initial);
 }catch(e){
   roomId=null;
   showError(new Error('ERRO AO CRIAR A SALA: '+e.message));
   return;
 }

 try{
   await setDoc(doc(db,'roomInvites',code),{
     roomId:code,
     ownerUid:user.uid,
     createdAt:Date.now()
   });
 }catch(e){
   roomId=null;
   showError(new Error('ERRO AO CRIAR O CONVITE: '+e.message));
   return;
 }

 listenRoom(code);
}
async function joinRoom() {
  const p = playerDetails();
  if (!p) return;

  const code = (document.getElementById('joinCode').value || '')
    .trim()
    .toUpperCase();

  if (code.length !== 6) {
    alert('Digite o código de 6 letras recebido.');
    return;
  }

  try {
    setStatus('Verificando convite...');

    const inviteRef = doc(db, 'roomInvites', code);
    const invite = await getDoc(inviteRef);

    if (!invite.exists()) {
      throw new Error('Convite não encontrado.');
    }

    const roomRef = doc(db, 'rooms', code);
    const roomSnap = await getDoc(roomRef);

    if (!roomSnap.exists()) {
      throw new Error('A sala não existe.');
    }

    const data = roomSnap.data();

    if (data.players?.[user.uid]) {
      roomId = code;
      listenRoom(code);
      return;
    }

    if (Object.keys(data.players || {}).length >= 2) {
      throw new Error('Esta sala já está cheia.');
    }

    setStatus('Registrando segundo jogador...');

    await updateDoc(roomRef, {
      [`players.${user.uid}`]: {
        uid: user.uid,
        name: p.name,
        character: p.character,
        hp: 100,
        maxHp: 100,
        joinedAt: Date.now()
      },
      updatedAt: Date.now()
    });

    roomId = code;
    listenRoom(code);

  } catch (error) {
    setStatus('Não foi possível entrar na sala.');
    showError(error);
  }
}

function listenRoom(code){if(stopRoom)stopRoom();setStatus('Conectando à sala '+code+'...');stopRoom=onSnapshot(doc(db,'rooms',code),snap=>{if(!snap.exists()){showError(new Error('Esta sala não existe mais.'));return;}roomData=snap.data();renderRoom();setStatus('Conectado à sala '+code+' • sincronização ativa');},e=>showError(e));}

function renderRoom(){
 if(!roomData)return;

 const players=Object.values(roomData.players||{});
 const me=roomData.players?.[user.uid];

 if(!me){
  root.innerHTML='<p>Você não está mais nesta sala.</p>';
  return;
 }

 const sceneIndex=roomData.sceneIndex||0;
 const scene=scenes[Math.min(sceneIndex,scenes.length-1)];
 const dice=roomData.diceRoll;
 const hasRoll=dice && dice.sceneIndex===sceneIndex;

 const playerHtml=players.map(p=>{
  const hp=Number.isFinite(p.hp)?p.hp:100;
  const maxHp=Number.isFinite(p.maxHp)?p.maxHp:100;
  const percent=Math.max(0,Math.min(100,(hp/maxHp)*100));

  return `
   <div class="player" style="margin-bottom:14px">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
     <div>
      <strong>${escapeHtml(p.name)}</strong>
      <span class="tag">${escapeHtml(p.character)}</span>
      ${p.uid===roomData.hostUid?'<span class="tag">Anfitrião</span>':''}
     </div>
     <strong>❤️ ${hp}/${maxHp}</strong>
    </div>
    <div style="height:10px;background:#292929;border-radius:20px;overflow:hidden;margin-top:8px">
     <div style="height:100%;width:${percent}%;background:${percent<=25?'#d9534f':'#42a66c'};border-radius:20px;transition:width .3s"></div>
    </div>
   </div>
  `;
 }).join('');

 const inventory=Array.isArray(roomData.inventory)?roomData.inventory:[];
 const usedItems=Array.isArray(roomData.usedItems)?roomData.usedItems:[];
 const myHp=Number.isFinite(me.hp)?me.hp:100;
 const myMaxHp=Number.isFinite(me.maxHp)?me.maxHp:100;

 const inventoryHtml=inventory.length
  ? inventory.map(item=>{
     const used=usedItems.includes(item.id);
     const isPotion=item.type==='pocao';

     return `
      <div class="log-item">
       <strong>🎒 ${escapeHtml(item.name||item.itemName||'Item desconhecido')}</strong>
       <p class="small">${escapeHtml(item.description||'Item coletado durante a aventura.')}</p>
       <p class="small">Quantidade: ${Number(item.quantity)||1}</p>
       ${isPotion
        ? used
          ? '<p class="small">✓ Poção utilizada</p>'
          : `<button class="secondary" data-use-item="${escapeHtml(item.id||'')}" ${myHp>=myMaxHp?'disabled':''}>USAR POÇÃO (+25 HP)</button>`
        : ''}
      </div>
     `;
    }).join('')
  : '<p class="small">Ainda não encontramos itens. Nossa jornada está apenas começando!</p>';

 const inventoryLog=(Array.isArray(roomData.inventoryLog)?roomData.inventoryLog:[])
  .slice(-5).reverse().map(item=>`
   <div class="log-item">
    <strong>${escapeHtml(item.playerName||'Viajante')}</strong>
    <p class="small">${escapeHtml(item.action||'Recebeu')} ${escapeHtml(item.itemName||item.name||'um item')} — Quantidade: ${Number(item.quantity)||1}</p>
   </div>
  `).join('')||'<p class="small">As conquistas com itens aparecerão aqui.</p>';

 const history=(roomData.history||[]).slice(-6).reverse().map(h=>
  `<div class="log-item">
    <strong>${escapeHtml(h.playerName)}</strong> escolheu: ${escapeHtml(h.choiceText)}
    ${h.diceValue?`<p class="small">🎲 D20: ${h.diceValue} — ${escapeHtml(h.diceOutcome||'')}</p>`:''}
  </div>`
 ).join('')||'<p class="small">As decisões da aventura aparecerão aqui.</p>';

 const diceHtml=hasRoll
  ? `<div class="storybox">
      <p class="eyebrow">RESULTADO DO D20</p>
      <h2 class="scene-title">🎲 ${dice.value}</h2>
      <p><strong>${escapeHtml(dice.playerName)}</strong> rolou os dados.</p>
      <p>${diceOutcome(dice.value)}</p>
     </div>`
  : `<div class="storybox">
      <p class="eyebrow">DESTINO DOS VIAJANTES</p>
      <h2 class="scene-title">🎲 D20</h2>
      <p>Antes de escolher, um dos viajantes precisa rolar os dados.</p>
      <button id="rollDice">Rolar os dados</button>
     </div>`;

 root.innerHTML=`
 <div class="row" style="align-items:center">
  <div>
   <p class="eyebrow">SALA DE AVENTURA</p>
   <div class="code">${escapeHtml(roomData.code)}</div>
  </div>
  <div>
   <p class="small">Compartilhe este código com seu companheiro.</p>
   <button class="secondary" id="copyCode">Copiar código</button>
  </div>
 </div>

 <div class="storybox">
  <p class="eyebrow">VIAJANTES (${players.length}/2)</p>
  ${playerHtml}
 </div>

 ${players.length<2?'<div class="notice">Aguardando o segundo viajante entrar. Envie o código da sala!</div>':''}

 <div class="storybox">
  <p class="eyebrow">🎒 INVENTÁRIO COMPARTILHADO</p>
  <h2 class="scene-title">Itens dos viajantes</h2>
  <p class="small">Tudo o que Alucard e Max encontrarem ficará registrado aqui.</p>
  ${inventoryHtml}
  <div class="divider"></div>
  <p class="eyebrow">ÚLTIMAS CONQUISTAS</p>
  ${inventoryLog}
 </div>

 <div class="storybox">
  <div class="scene-meta">Capítulo ${sceneIndex+1} • Aventura compartilhada</div>
  <h2 class="scene-title">${escapeHtml(scene.title)}</h2>
  <p class="story">${escapeHtml(scene.text)}</p>
 </div>

 ${diceHtml}

 <p class="small">${hasRoll?'A rolagem foi concluída. Os dois podem escolher.':'Aguardando a rolagem dos dados.'}</p>

 <div id="choices">
  ${scene.choices.map(([label,key])=>
   `<button class="choice" data-choice="${escapeHtml(key)}" data-label="${escapeHtml(label)}" ${hasRoll?'':'disabled'}>${escapeHtml(label)}</button>`
  ).join('')}
 </div>

 <div class="log">
  <p class="eyebrow">DIÁRIO DA JORNADA</p>
  ${history}
 </div>

 <button class="secondary" id="leaveRoom">Sair desta sala</button>
 <p class="small">As rolagens, vidas, itens e decisões são compartilhados entre os viajantes.</p>
 `;

 document.getElementById('copyCode').onclick=async()=>{
  try{
   await navigator.clipboard.writeText(roomData.code);
   alert('Código copiado! Envie para seu companheiro.');
  }catch{
   alert('Código da sala: '+roomData.code);
  }
 };

 const rollButton=document.getElementById('rollDice');
 if(rollButton)rollButton.onclick=rollDice;

 document.querySelectorAll('[data-choice]').forEach(b=>
  b.onclick=()=>choose(b.dataset.choice,b.dataset.label)
 );

 document.querySelectorAll('[data-use-item]').forEach(b=>
  b.onclick=()=>useItem(b.dataset.useItem)
 );

 document.getElementById('leaveRoom').onclick=()=>{
  if(stopRoom)stopRoom();
  stopRoom=null;
  roomId=null;
  roomData=null;
  renderHome();
  setStatus('Você saiu da sala.');
 };
}

async function useItem(itemId){
 if(!roomData||!roomId||!user)return;

 try{
  await runTransaction(db,async tx=>{
   const ref=doc(db,'rooms',roomId);
   const snap=await tx.get(ref);

   if(!snap.exists())
    throw new Error('Sala não encontrada.');

   const data=snap.data();
   const player=data.players?.[user.uid];

   if(!player)
    throw new Error('Você não faz parte desta sala.');

   const inventory=Array.isArray(data.inventory)?data.inventory:[];
   const usedItems=Array.isArray(data.usedItems)?data.usedItems:[];

   const item=inventory.find(i=>i.id===itemId);

   if(!item)
    throw new Error('Item não encontrado no inventário.');

   if(item.type!=='pocao')
    throw new Error('Este item não é uma poção.');

   if(usedItems.includes(itemId))
    throw new Error('Esta poção já foi utilizada.');

   const currentHp=Number.isFinite(player.hp)?player.hp:100;
   const maxHp=Number.isFinite(player.maxHp)?player.maxHp:100;

   if(currentHp>=maxHp)
    throw new Error('Sua vida já está completa!');

   const newHp=Math.min(maxHp,currentHp+25);

   tx.update(ref,{
    [`players.${user.uid}.hp`]:newHp,
    usedItems:[...usedItems,itemId],
    updatedAt:Date.now()
   });
  });

 }catch(e){
  showError(e);
  if(roomData)renderRoom();
 }
}

function diceOutcome(value){
 if(value===1)return '💀 FALHA CRÍTICA! Uma grande complicação ameaça os dois viajantes.';
 if(value<=9)return '⚠️ FALHA! O destino coloca obstáculos no caminho.';
 if(value<=14)return '🛡️ SUCESSO PARCIAL! Vocês avançam, mas existe um preço.';
 if(value<=19)return '⚔️ SUCESSO! Os dois viajantes conseguem uma vantagem.';
 return '👑 SUCESSO CRÍTICO! Uma conquista extraordinária para os dois!';
}

async function rollDice(){
 if(!roomData||!roomId||!user)return;

 const expectedIndex=roomData.sceneIndex||0;

 try{
  const value=Math.floor(Math.random()*20)+1;

  await runTransaction(db,async tx=>{
   const ref=doc(db,'rooms',roomId);
   const snap=await tx.get(ref);

   if(!snap.exists())throw new Error('Sala não encontrada.');

   const data=snap.data();

   if((data.sceneIndex||0)!==expectedIndex)
    throw new Error('O capítulo já foi atualizado.');

   if(!data.players?.[user.uid])
    throw new Error('Você não faz parte desta sala.');

   if(data.diceRoll)
    throw new Error('Os dados já foram rolados neste capítulo.');

   const player=data.players[user.uid];

   tx.update(ref,{
    diceRoll:{
     value,
     playerUid:user.uid,
     playerName:player.name,
     sceneIndex:expectedIndex,
     at:Date.now()
    },
    updatedAt:Date.now()
   });
  });

 }catch(e){
  showError(e);
  if(roomData)renderRoom();
 }
}
async function choose(choiceKey,choiceText){
 const expectedIndex=roomData.sceneIndex||0;
 const scene=scenes[Math.min(expectedIndex,scenes.length-1)];

 document.querySelectorAll('[data-choice]').forEach(b=>b.disabled=true);

 try{
  await runTransaction(db,async tx=>{
   const ref=doc(db,'rooms',roomId);
   const snap=await tx.get(ref);

   if(!snap.exists())throw new Error('Sala não encontrada.');

   const data=snap.data();

   if((data.sceneIndex||0)!==expectedIndex)
    throw new Error('A outra pessoa acabou de escolher. A história já foi atualizada!');

   const player=data.players?.[user.uid];

   if(!player)throw new Error('Você não faz parte desta sala.');

   const dice=data.diceRoll;

   if(!dice||dice.sceneIndex!==expectedIndex)
    throw new Error('É necessário rolar os dados antes de escolher.');

   const players={...data.players};

   const currentHp=Number.isFinite(player.hp)?player.hp:100;
   const maxHp=Number.isFinite(player.maxHp)?player.maxHp:100;

   let hpChange=0;
   let hpMessage='';

   if(dice.value===1){
    hpChange=-20;
    hpMessage='Falha crítica: perdeu 20 pontos de vida.';
   }else if(dice.value>=2&&dice.value<=9){
    hpChange=-10;
    hpMessage='Falha: perdeu 10 pontos de vida.';
   }else if(dice.value>=10&&dice.value<=14){
    hpMessage='Sucesso parcial: manteve seus pontos de vida.';
   }else if(dice.value>=15&&dice.value<=19){
    hpChange=5;
    hpMessage='Sucesso: recuperou 5 pontos de vida.';
   }else if(dice.value===20){
    hpChange=10;
    hpMessage='Sucesso crítico: recuperou 10 pontos de vida.';
   }

   const newHp=Math.max(0,Math.min(maxHp,currentHp+hpChange));

   players[user.uid]={
    ...player,
    hp:newHp,
    maxHp
   };

   const history=[
    ...(data.history||[]),
    {
     sceneTitle:scene.title,
     choiceKey,
     choiceText,
     playerName:player.name,
     playerUid:user.uid,
     diceValue:dice.value,
     diceOutcome:diceOutcome(dice.value),
     hpBefore:currentHp,
     hpAfter:newHp,
     hpChange:newHp-currentHp,
     hpMessage,
     at:Date.now()
    }
   ];

   const inventory=[...(data.inventory||[])];
   const inventoryLog=[...(data.inventoryLog||[])];

   let reward=null;

   if(dice.value>=15&&dice.value<=19){
    reward={
     name:'Poção de Cura',
     description:'Restaura 25 pontos de vida.',
     type:'pocao'
    };
   }else if(dice.value===20){
    reward={
     name:'Relíquia de Eldoria',
     description:'Uma relíquia antiga encontrada durante a aventura.',
     type:'reliquia'
    };
   }

   if(reward){
    const itemId=`item_${Date.now()}_${user.uid}`;
    const itemTime=Date.now();

    inventory.push({
     id:itemId,
     name:reward.name,
     description:reward.description,
     quantity:1,
     type:reward.type,
     addedByUid:user.uid,
     addedByName:player.name,
     at:itemTime
    });

    inventoryLog.push({
     itemId,
     itemName:reward.name,
     action:'Encontrou',
     quantity:1,
     playerUid:user.uid,
     playerName:player.name,
     at:itemTime
    });
   }

   const nextIndex=choiceKey==='end'
    ?scenes.length-1
    :Math.min(expectedIndex+1,scenes.length-1);

   const updateData={
    players,
    sceneIndex:nextIndex,
    history,
    lastChoice:{
     choiceKey,
     choiceText,
     playerName:player.name,
     playerUid:user.uid
    },
    diceRoll:null,
    updatedAt:Date.now()
   };

   if(reward){
    updateData.inventory=inventory;
    updateData.inventoryLog=inventoryLog;
   }

   tx.update(ref,updateData);
  });

 }catch(e){
  showError(e);
  if(roomData)renderRoom();
 }
}
setStatus('Autenticando jogador...');
signInAnonymously(auth).catch(e=>{setStatus('Falha na autenticação.');showError(e);});
onAuthStateChanged(auth,logged=>{if(logged){user=logged;setStatus('Conectado ao reino.');renderHome();}else{setStatus('Aguardando autenticação...');}});