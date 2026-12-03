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
let index=0;
let score=0;
let answered=false;

function showQuestion(focus=false){
  answered=false;
  const [topic,claim]=questions[index];
  root.innerHTML=`<div class="meta"><span>Pergunta ${index+1} de ${questions.length}</span><span class="score" id="score">${score} acertos</span></div>
  <div class="track" role="progressbar" aria-label="Perguntas respondidas" aria-valuemin="0" aria-valuemax="${questions.length}" aria-valuenow="${index}"><div class="fill" style="width:${index/questions.length*100}%"></div></div>
  <div class="enter"><p class="topic">${topic}</p><h2 class="question" id="claim" tabindex="-1">${claim}</h2></div>
  <div class="answers" role="group" aria-labelledby="claim"><button class="answer" data-answer="true"><span class="sign" aria-hidden="true">✓</span>Verdadeiro</button><button class="answer" data-answer="false"><span class="sign" aria-hidden="true">×</span>Falso</button></div>
  <div id="feedback" aria-live="polite"></div><div id="action"></div>`;
  if(focus) document.querySelector('#claim').focus();
}
function answer(value){
  if(answered) return;
  answered=true;
  const [,,correct,explanation,source]=questions[index];
  if(value===correct) score++;
  root.querySelectorAll('[data-answer]').forEach(button=>{
    const option=button.dataset.answer==='true';
    button.disabled=true;
    if(option===correct) button.classList.add('correct');
    else if(option===value) button.classList.add('wrong');
  });
  root.querySelector('#score').textContent=score===1?'1 acerto':score+' acertos';
  root.querySelector('.track').setAttribute('aria-valuenow',String(index+1));
  root.querySelector('.fill').style.width=(index+1)/questions.length*100+'%';
  root.querySelector('#feedback').innerHTML=`<div class="feedback enter"><strong>${value===correct?'Você acertou!':correct?'A resposta é verdadeiro.':'A resposta é falso.'}</strong><p>${explanation}</p><a href="${sources[source]}" target="_blank" rel="noopener noreferrer">Ler a fonte</a></div>`;
  root.querySelector('#action').innerHTML=`<div class="actions"><button class="primary" data-next>${index+1===questions.length?'Ver resultado':'Próxima pergunta'}</button></div>`;
  root.querySelector('[data-next]').focus({preventScroll:true});
}
function result(){
  const last=Number(localStorageSafe('get'))||0;
  const best=Math.max(score,last);
  localStorageSafe('set',best);
  root.innerHTML=`<div class="result enter"><p class="topic">Quiz concluído</p><h2 tabindex="-1">Você acertou ${score} de ${questions.length}!</h2><p>Seu recorde neste navegador é ${best} de ${questions.length}.</p><button class="primary" data-restart>Jogar novamente</button></div>
  <article class="report enter" aria-labelledby="report-title">
    <p class="topic">Mini relatório</p><h2 id="report-title">Fibromialgia em resumo</h2>
    <dl><div><dt>O que é</dt><dd>É uma condição crônica cujo principal sintoma é a dor em várias partes do corpo. A intensidade dos sintomas pode mudar de um dia para o outro.</dd></div>
    <div><dt>Sintomas comuns</dt><dd>Além da dor, podem ocorrer fadiga, sono não reparador e dificuldades de memória ou concentração.</dd></div>
    <div><dt>Como é diagnosticada</dt><dd>O diagnóstico é clínico. O profissional avalia a história e o padrão dos sintomas e pode solicitar exames para investigar outras causas.</dd></div>
    <div><dt>Como é o cuidado</dt><dd>O tratamento é individualizado e busca aliviar os sintomas e melhorar a qualidade de vida. Pode envolver atividade física adaptada, estratégias para melhorar o sono, apoio psicológico e medicamentos.</dd></div></dl>
    <p class="report-note">Se os sintomas persistirem ou afetarem sua rotina, procure avaliação de um profissional de saúde.</p>
    <p class="report-links"><a href="${sources.overview}" target="_blank" rel="noopener noreferrer">Visão geral · NHS</a><a href="${sources.niams}" target="_blank" rel="noopener noreferrer">Saiba mais · NIAMS</a></p>
  </article>`;
  root.querySelector('h2').focus();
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
  if('restart' in button.dataset){index=0;score=0;showQuestion(true);}
});
showQuestion();
