'use strict';
const sources={
 overview:'https://www.nhs.uk/conditions/fibromyalgia/',
 diagnosis:'https://www.nhs.uk/conditions/fibromyalgia/diagnosis/',
 treatment:'https://www.nhs.uk/conditions/fibromyalgia/treatment/',
 niams:'https://www.niams.nih.gov/health-topics/fibromyalgia'
};
const questions=[
 ['Sintomas','A fibromialgia pode causar dor em várias partes do corpo.',true,'A dor disseminada é um dos principais sintomas. A intensidade pode variar ao longo do tempo.', 'overview'],
 ['Diagnóstico','Um único exame de sangue confirma a fibromialgia.',false,'O diagnóstico é clínico. Exames podem auxiliar na investigação de outras causas para os sintomas.', 'diagnosis'],
 ['Sono e energia','Fadiga e sono não reparador podem fazer parte da fibromialgia.',true,'Além da dor, é comum sentir cansaço ou acordar com a sensação de que o sono não foi suficiente.', 'overview'],
 ['Quem pode ter','A fibromialgia ocorre exclusivamente em mulheres.',false,'Ela é mais frequente em mulheres, mas pode afetar pessoas de qualquer sexo.', 'niams'],
 ['Tratamento','Atividade física adaptada pode ajudar a controlar os sintomas.',true,'Exercícios adequados à pessoa, com progressão gradual, podem ajudar a aliviar sintomas e melhorar a função física.', 'treatment'],
 ['Atenção e memória','A fibromialgia afeta apenas a sensação de dor.',false,'Dificuldades de concentração e memória também podem ocorrer. Algumas pessoas chamam isso de névoa mental.', 'overview'],
 ['Sintomas','Os sintomas podem variar de um dia para o outro.',true,'É possível ter dias com mais ou menos sintomas, e a experiência varia de pessoa para pessoa.', 'overview'],
 ['Cuidados','O mesmo plano de tratamento funciona para todas as pessoas.',false,'O cuidado é individualizado e pode combinar atividade física, apoio psicológico e medicamentos, de acordo com as necessidades da pessoa.', 'treatment'],
 ['Quem pode ter','A fibromialgia também pode afetar crianças.',true,'Embora seja mais comum em adultos, a fibromialgia também pode ocorrer em crianças e adolescentes.', 'niams'],
 ['Cuidados','Só medicamentos podem ajudar no controle dos sintomas.',false,'Além dos medicamentos, atividade física adaptada e terapias psicológicas são opções que podem fazer parte do cuidado.', 'treatment']
];
const root=document.querySelector('#game');
const themeSwitch=document.querySelector('#theme-switch');
const themeColor=document.querySelector('meta[name="theme-color"]');
function applyTheme(dark){
  document.documentElement.dataset.theme=dark?'dark':'light';
  themeSwitch.setAttribute('aria-checked',String(dark));
  themeColor.content=dark?'#171023':'#f7f2ff';
}
applyTheme(document.documentElement.dataset.theme==='dark');
themeSwitch.addEventListener('click',()=>{
  const dark=themeSwitch.getAttribute('aria-checked')==='false';
  applyTheme(dark);
  try{localStorage.setItem('fibroquiz-tema',dark?'dark':'light');}catch{}
});
const names=document.querySelector('.names');
const duplicate=names.cloneNode(true);
duplicate.setAttribute('aria-hidden','true');
names.after(duplicate);
const credits=document.querySelector('.credits');
const toggle=document.querySelector('#toggle-credits');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function updateCredits(paused){
  credits.classList.toggle('paused',paused);
  toggle.textContent=paused?'Retomar letreiro':'Pausar letreiro';
}
toggle.addEventListener('click',()=>updateCredits(!credits.classList.contains('paused')));
const syncMotion=()=>{
  toggle.hidden=reducedMotion.matches;
  updateCredits(reducedMotion.matches);
};
reducedMotion.addEventListener('change',syncMotion);
syncMotion();
const references=document.querySelector('#references');
document.querySelector('#sources').addEventListener('click',()=>references.showModal());
const presentation=document.querySelector('#presentation');
const presentationView=presentation.querySelector('.presentation-view');
function bindFullscreen(dialog,view,button){
  button.hidden=!document.fullscreenEnabled;
  button.addEventListener('click',async()=>{
    try{
      if(document.fullscreenElement===view) await document.exitFullscreen();
      else await view.requestFullscreen();
    }catch{button.hidden=true;}
  });
  document.addEventListener('fullscreenchange',()=>{
    button.textContent=document.fullscreenElement===view?'Sair da tela cheia':'Tela cheia';
  });
  dialog.addEventListener('close',()=>{
    if(document.fullscreenElement===view) void document.exitFullscreen().catch(()=>{});
  });
}
document.querySelector('#open-presentation').addEventListener('click',()=>presentation.showModal());
bindFullscreen(presentation,presentationView,document.querySelector('#presentation-fullscreen'));

const book=document.querySelector('#book');
const bookView=book.querySelector('.book-view');
const bookImage=book.querySelector('#book-image');
const previous=book.querySelector('#book-prev');
const next=book.querySelector('#book-next');
const bookPages=['Capa: Fibromialgia, compreender para cuidar','Por que ler esta cartilha?','O que é fibromialgia?','Principais sinais e sintomas','Como cuidar da fibromialgia no dia a dia','Teste seus conhecimentos','Meu plano de autocuidado','Ficha técnica'];
let bookPage=0;

function turnPage(offset){
  const target=bookPage+offset;
  if(target<0||target>=bookPages.length) return;
  bookPage=target;
  bookImage.src=`/cartilha/pagina-${bookPage+1}.webp`;
  bookImage.alt=bookPages[bookPage];
  book.querySelector('#book-counter').textContent=`Página ${bookPage+1} de ${bookPages.length}`;
  const active=document.activeElement;
  previous.disabled=bookPage===0;
  next.disabled=bookPage===bookPages.length-1;
  if(active===next&&next.disabled) previous.focus();
  if(active===previous&&previous.disabled) next.focus();
}
previous.addEventListener('click',()=>turnPage(-1));
next.addEventListener('click',()=>turnPage(1));
book.addEventListener('keydown',event=>{
  if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight') return;
  event.preventDefault();
  turnPage(event.key==='ArrowLeft'?-1:1);
});
document.querySelector('#open-book').addEventListener('click',()=>book.showModal());
document.querySelector('#presentation-book').addEventListener('click',async()=>{
  if(document.fullscreenElement===presentationView) await document.exitFullscreen().catch(()=>{});
  presentation.close();
  book.showModal();
});
bindFullscreen(book,bookView,document.querySelector('#book-fullscreen'));
let index=0;
let score=0;
let answered=false;
const outcomes=[];
let round=[];

function shuffleQuestions(){
  let next;
  do {
    next=[...questions];
    for(let i=next.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [next[i],next[j]]=[next[j],next[i]];
    }
  } while (
    next.every((question,i)=>question===round[i]) ||
    next.every((question,i)=>i===0||question[2]!==next[i-1][2])
  );
  return next;
}

function startRound(focus=false){
  round=shuffleQuestions();
  index=0;
  score=0;
  outcomes.length=0;
  showQuestion(focus);
}

function progressDots(){
  return questions.map((_,step)=>{
    const outcome=outcomes[step]?.correct;
    const state=outcome===true?'hit':outcome===false?'miss':'';
    const current=step===index?' aria-current="step"':'';
    const description=state==='hit'?'acerto':state==='miss'?'erro':step===index?'atual':'pendente';
    return `<li class="step ${state}"${current}><span class="sr-only">Pergunta ${step+1}, ${description}</span><span aria-hidden="true">${step+1}${state?`<span class="step-mark">${outcome?'✓':'×'}</span>`:''}</span></li>`;
  }).join('');
}

function showQuestion(focus=false){
  answered=false;
  const [topic,claim]=round[index];
  root.innerHTML=`<div class="meta"><span>Pergunta ${index+1} de ${questions.length}</span><span class="score" id="score">${score} acertos</span></div>
  <div class="track" role="progressbar" aria-label="Perguntas respondidas" aria-valuemin="0" aria-valuemax="${questions.length}" aria-valuenow="${index}"><div class="fill" style="width:${index/questions.length*100}%"></div></div>
  <ol class="steps" aria-label="Progresso por pergunta">${progressDots()}</ol>
  <div class="enter"><p class="topic">${topic}</p><h2 class="question" id="claim" tabindex="-1">${claim}</h2></div>
  <div class="answers" role="group" aria-labelledby="claim"><button class="answer" data-answer="true"><span class="sign" aria-hidden="true">✓</span>Verdadeiro</button><button class="answer" data-answer="false"><span class="sign" aria-hidden="true">×</span>Falso</button></div>
  <div id="feedback" aria-live="polite"></div><div id="action"></div>`;
  if(focus) document.querySelector('#claim').focus();
}
function mascotReaction(success){
  return `<div class="mascot-reaction ${success?'mascot-celebrate':'mascot-encourage'}">
  <svg class="mascot-star" viewBox="0 0 106 106" aria-hidden="true" focusable="false">
    <defs><linearGradient id="mascot-fill" x2=".5" y2="1"><stop stop-color="#f1d4ff"/><stop offset="1" stop-color="#c993ec"/></linearGradient></defs>
    <ellipse cx="53" cy="94" rx="29" ry="5" fill="#dfc9f0"/>
    <path d="${success?'M25 63Q13 64 8 52M81 63Q94 61 99 48':'M31 66Q35 77 47 69M75 66Q70 77 59 69'} M42 80L36 92M64 80L71 92" fill="none" stroke="#52216b" stroke-width="4" stroke-linecap="round"/>
    <path d="M43 15Q53 0 63 15L71 32 90 34Q103 36 94 47L80 60 84 79Q86 94 72 88L53 79 35 88Q21 94 23 79L26 61 12 47Q3 36 17 34L36 32Z" fill="url(#mascot-fill)" stroke="#965ebb" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="34" cy="59" rx="6" ry="4" fill="#f3aacc"/><ellipse cx="72" cy="59" rx="6" ry="4" fill="#f3aacc"/>
    ${success?'<path d="M33 49Q40 39 47 49M59 49Q66 39 73 49" fill="none" stroke="#4a1d60" stroke-width="3.5" stroke-linecap="round"/><path d="M46 58Q53 61 60 58Q59 71 53 71Q47 71 46 58Z" fill="#4a1d60"/><path d="M9 15v12m-6-6h12M94 7v14m-7-7h14" stroke="#ce820d" stroke-width="2.5" stroke-linecap="round"/>':'<ellipse cx="41" cy="51" rx="3.5" ry="5" fill="#4a1d60"/><ellipse cx="65" cy="51" rx="3.5" ry="5" fill="#4a1d60"/><path d="M48 61Q53 67 58 61M34 44Q39 43 42 40M64 40Q67 43 72 44" fill="none" stroke="#4a1d60" stroke-width="2.7" stroke-linecap="round"/>'}
  </svg>
  <p class="mascot-bubble">${success?'Uau, você mandou bem!':'Poxa, não era essa. Vamos entender por quê?'}</p>
  </div>`;
}

function answer(value){
  if(answered) return;
  answered=true;
  const [,,correct,explanation,source]=round[index];
  outcomes[index]={selected:value,correct:value===correct};
  if(outcomes[index].correct) score++;
  root.querySelector('.steps').innerHTML=progressDots();
  root.querySelectorAll('[data-answer]').forEach(button=>{
    const option=button.dataset.answer==='true';
    button.disabled=true;
    if(option===value) button.classList.add('chosen');
    if(option===correct) button.classList.add('correct');
    else if(option===value) button.classList.add('wrong');
  });
  root.querySelector('#score').textContent=score===1?'1 acerto':score+' acertos';
  root.querySelector('.track').setAttribute('aria-valuenow',String(index+1));
  root.querySelector('.fill').style.width=(index+1)/questions.length*100+'%';
  root.querySelector('#feedback').innerHTML=`<div class="feedback-expand"><div class="feedback-inner">${mascotReaction(value===correct)}<div class="feedback"><strong>${value===correct?'Você acertou!':correct?'A resposta é verdadeiro.':'A resposta é falso.'}</strong><p>${explanation}</p><a href="${sources[source]}" target="_blank" rel="noopener noreferrer">Ler a fonte</a></div></div></div>`;
  root.querySelector('#action').innerHTML=`<div class="actions"><button class="primary" data-next>${index+1===questions.length?'Ver resultado':'Próxima pergunta'}</button></div>`;
  root.querySelector('[data-next]').focus({preventScroll:true});
}
function renderReview(){
  const perfect=score===questions.length;
  const label=value=>value?'Verdadeiro':'Falso';
  const cards=round.map(([topic,claim,correct,explanation,source],i)=>{
    const outcome=outcomes[i];
    if(!perfect&&outcome.correct) return '';
    return `<li class="review-card">
      <p class="topic">Pergunta ${i+1} · ${topic}</p>
      <h3>${claim}</h3>
      <dl class="review-answers">
        <div><dt>Você marcou</dt><dd>${label(outcome.selected)}</dd></div>
        <div><dt>Resposta correta</dt><dd>${label(correct)}</dd></div>
      </dl>
      <p>${explanation}</p>
      <a href="${sources[source]}" target="_blank" rel="noopener noreferrer">Ler a fonte</a>
    </li>`;
  }).join('');
  return `<details class="review">
    <summary class="quiet">${perfect?'Revisar respostas':'Revisar meus erros'}</summary>
    <ol aria-label="${perfect?'Todas as respostas':'Perguntas que você errou'}">${cards}</ol>
  </details>`;
}

function result(){
  const last=Number(localStorageSafe('get'))||0;
  const best=Math.max(score,last);
  localStorageSafe('set',best);
  root.innerHTML=`<ol class="steps final-steps" aria-label="Resumo por pergunta">${progressDots()}</ol><div class="result enter"><p class="topic">Quiz concluído</p><h2 tabindex="-1">Você acertou ${score} de ${questions.length}!</h2><div class="achievement" aria-hidden="true">
    <span class="achievement-star">✦</span><span class="achievement-star">✧</span>
    <div class="achievement-ring" style="--score-angle:${score/questions.length*360}deg"><strong>${score}/${questions.length}</strong></div>
    <span class="achievement-star">✦</span><span class="achievement-star">✧</span>
  </div><p>Seu recorde neste navegador é ${best} de ${questions.length}.</p>
  <div class="result-actions"><button class="primary" data-share>Compartilhar cartão</button><button class="quiet" data-restart>Jogar novamente</button></div>
  <p class="share-status" role="status"></p></div>
  ${renderReview()}
  <article class="report enter" aria-labelledby="report-title">
    <p class="topic">Mini relatório</p><h2 id="report-title">Fibromialgia em resumo</h2>
    <dl><div><dt>O que é</dt><dd>É uma condição crônica cujo principal sintoma é a dor em várias partes do corpo. A intensidade dos sintomas pode mudar de um dia para o outro.</dd></div>
    <div><dt>Sintomas comuns</dt><dd>Além da dor, podem ocorrer fadiga, sono não reparador e dificuldades de memória ou concentração.</dd></div>
    <div><dt>Como é diagnosticada</dt><dd>O diagnóstico é clínico. O profissional avalia a história e o padrão dos sintomas e pode solicitar exames para investigar outras causas.</dd></div>
    <div><dt>Como é o cuidado</dt><dd>O tratamento é individualizado e busca aliviar os sintomas e melhorar a qualidade de vida. Pode envolver atividade física adaptada, estratégias para melhorar o sono, apoio psicológico e medicamentos.</dd></div></dl>
    <section class="support" aria-labelledby="support-title"><h3 id="support-title">Como apoiar alguém com fibromialgia</h3>
    <ul><li><strong>Escute e acolha.</strong> Leve a dor e a fadiga a sério, mesmo quando os sintomas não são visíveis.</li>
    <li><strong>Respeite o ritmo da pessoa.</strong> Os sintomas podem variar de um dia para o outro. Combine pausas e aceite mudanças de planos.</li>
    <li><strong>Ofereça ajuda concreta.</strong> Pergunte o que seria útil, como dividir uma tarefa ou acompanhar a pessoa a uma consulta.</li></ul></section>
    <p class="report-note">Se os sintomas persistirem ou afetarem sua rotina, procure avaliação de um profissional de saúde.</p>
    <p class="report-links"><a href="${sources.overview}" target="_blank" rel="noopener noreferrer">Visão geral · NHS</a><a href="${sources.niams}" target="_blank" rel="noopener noreferrer">Saiba mais · NIAMS</a></p>
  </article>`;
  root.querySelector('h2').focus();
}
function scoreImage(resultScore){
  const canvas=document.createElement('canvas');
  canvas.width=1080;
  canvas.height=720;
  const ctx=canvas.getContext('2d');
  const background=ctx.createLinearGradient(0,0,1080,720);
  background.addColorStop(0,'#fcf8ff');
  background.addColorStop(1,'#dcc0fa');
  ctx.fillStyle=background;
  ctx.fillRect(0,0,1080,720);
  ctx.fillStyle='#ffffff';
  ctx.beginPath();
  ctx.roundRect(92,90,896,540,40);
  ctx.fill();
  ctx.textAlign='center';
  ctx.fillStyle='#6a36ac';
  ctx.font='bold 42px system-ui';
  ctx.fillText('✦  FibroQuiz',540,170);
  const start=-Math.PI/2;
  const end=start+Math.PI*2*resultScore/questions.length;
  ctx.lineWidth=24;
  ctx.lineCap='round';
  ctx.strokeStyle='#eadbfa';
  ctx.beginPath();
  ctx.arc(540,342,122,0,Math.PI*2);
  ctx.stroke();
  if(resultScore>0){
    const ring=ctx.createLinearGradient(440,230,640,454);
    ring.addColorStop(0,'#b97df2');
    ring.addColorStop(1,'#7334bb');
    ctx.strokeStyle=ring;
    ctx.beginPath();
    ctx.arc(540,342,122,start,end);
    ctx.stroke();
  }
  ctx.fillStyle='#9b62d1';
  ctx.font='40px system-ui';
  ctx.fillText('✦',356,270);
  ctx.fillText('✧',722,405);
  ctx.fillStyle='#2b1748';
  ctx.font='bold 78px system-ui';
  ctx.fillText(`${resultScore}/${questions.length}`,540,368);
  ctx.font='36px system-ui';
  ctx.fillText('Verdadeiro ou falso sobre fibromialgia',540,531);
  ctx.fillStyle='#6a36ac';
  ctx.font='26px system-ui';
  ctx.fillText('fibromialgia-three.vercel.app',540,581);
  return new File([Uint8Array.from(atob(canvas.toDataURL('image/png').split(',')[1]),char=>char.charCodeAt(0))],'fibroquiz-pontuacao.png',{type:'image/png'});
}

async function shareScore(button){
  const status=root.querySelector('.share-status');
  button.disabled=true;
  try{
    const file=scoreImage(score);
    const data={files:[file],title:'Minha pontuação no FibroQuiz',text:`Acertei ${score} de ${questions.length} no FibroQuiz!`};
    if(navigator.canShare?.(data)){
      await navigator.share(data);
      status.textContent='Cartão compartilhado.';
      return;
    }
    const link=document.createElement('a');
    const url=URL.createObjectURL(file);
    link.href=url;
    link.download=file.name;
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    status.textContent='Cartão PNG baixado. Você pode enviá-lo como imagem.';
  }catch(error){
    if(error.name!=='AbortError') status.textContent='Não foi possível compartilhar. Tente novamente.';
  }finally{button.disabled=false;}
}

function localStorageSafe(action,value){
  try{
    if(action==='get') return localStorage.getItem('fibroquiz-recorde-10');
    localStorage.setItem('fibroquiz-recorde-10',String(value));
  }catch{ return null; }
}
root.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button) return;
  if(button.dataset.answer) answer(button.dataset.answer==='true');
  if('next' in button.dataset){
    index++;
    if(index===questions.length) result();
    else showQuestion(true);
  }
  if('share' in button.dataset) void shareScore(button);
  if('restart' in button.dataset) startRound(true);
});
startRound();
