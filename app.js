import {keyTerms,parts} from '/data.js?v=c13-2026-12-simulation-v3';
import {initPhotosynthesisSimulations} from '/simulations.js?v=c13-2026-12-simulation-v5';
const figureSizes={
  'absorption-action-spectra-panels-no-results.png': [602, 650],
  'absorption-spectrum.png': [1023, 367],
  'action-spectrum.png': [744, 360],
  'antenna-array.png': [648, 568],
  'atlas-chloroplasts-800.webp': [800, 600],
  'atlas-leaf-900.webp': [900, 675],
  'atlas-light-900.webp': [900, 675],
  'autumn-pigments.png': [730, 545],
  'banded-iron-formation.jpg': [837, 558],
  'calvin-carbon-fixation.png': [1023, 763],
  'calvin-fixation.png': [720, 632],
  'calvin-gp-to-tp.png': [1023, 763],
  'calvin-reduction.png': [684, 600],
  'calvin-regeneration.png': [684, 600],
  'calvin-rubp-regeneration.png': [1024, 781],
  'chloroplast-thylakoids.png': [1023, 763],
  'chromatography-rf.png': [684, 600],
  'cyclic-flow.png': [736, 360],
  'cyclic-noncyclic-photophosphorylation.jpg': [768, 567],
  'cyclic-photophosphorylation-detail.png': [652, 966],
  'face-experiment.jpg': [736, 360],
  'face-field.png': [782, 523],
  'greenhouse-experiment.jpg': [732, 488],
  'greenhouse.jpg': [736, 360],
  'hero-forest-leaves.png': [1232, 544],
  'hero-sunburst-1200.webp': [1200, 750],
  'hero-sunburst-2400.webp': [2400, 1500],
  'interdependent-reactions.png': [1023, 763],
  'light-energy.png': [1023, 243],
  'light-response.png': [720, 632],
  'limit-co2.png': [492, 342],
  'limit-light.png': [492, 342],
  'limit-temperature.png': [492, 342],
  'limiting-factor-graphs.png': [1023, 733],
  'mineral-nutrients.png': [600, 526],
  'noncyclic-electron-flow.png': [1024, 781],
  'noncyclic-flow.png': [736, 360],
  'noncyclic-photophosphorylation-detail.png': [914, 1000],
  'oxygen-isotope-tracing.png': [1023, 733],
  'photosynthesis-equation.png': [1023, 733],
  'photosystems-diagram.png': [1023, 763],
  'photosystems.png': [1023, 367],
  'pigment-array.png': [1023, 763],
  'pigment-chromatography-photo.jpg': [679, 382],
  'psi-nadp-reduction.png': [1023, 763],
  'psii-photolysis.png': [1023, 763],
  'water-photolysis.png': [720, 632],
};
const blog=document.querySelector('#learning-blog'), all=parts.flatMap(p=>p.points), answers=JSON.parse(localStorage.getItem('c13-answers')||'{}'), mastered=new Set(JSON.parse(localStorage.getItem('c13-mastered')||'[]'));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const en=x=>`<span class="en">${esc(x?.en||'')}</span>`, bilingual=(x)=>`${en(x)}<span class="zh" lang="zh-Hant">${esc(x?.zh||'')}</span>`;
const partTitle=x=>{const seg=String(x?.en||'').split(' · ');return `<span class="en">${seg.map((part,i)=>`<span class="title-segment">${esc(part)}${i<seg.length-1?'<span class="title-dot" aria-hidden="true"> ·</span>':''}</span>`).join(' ')}</span>`};
const renderFigure=x=>{const f=(x.src||'').split('/').pop(),d=figureSizes[f];return `<figure class="learning-figure ${esc(x.size||'')}"><img loading="lazy" ${d?`width="${d[0]}" height="${d[1]}" `:''}src="${esc(x.src)}" alt="${esc(x.alt)}"><figcaption>${en(x.caption)}</figcaption></figure>`};
const img=x=>{if(!x)return '';const items=Array.isArray(x)?x:[x],galleryClass=items.length>=3?'figure-gallery figure-gallery-comparison':'figure-gallery';return items.length>1?`<div class="${galleryClass}">${items.map(renderFigure).join('')}</div>`:renderFigure(items[0])};
const supplemental=items=>items?.length?`<section class="point-extension" aria-label="More key notes"><h4>More — key notes</h4><ul>${items.map(item=>`<li>${en(item)}</li>`).join('')}</ul></section>`:'';
function question(p,q){let id=p.code, choice=answers[id], answered=Number.isInteger(choice);return `<section class="question-card"><h4>${en(q.prompt)}</h4><div class="answer-list">${q.options.map((o,i)=>`<button class="answer-option ${answered&&i===q.correct?'is-correct':answered&&i===choice?'is-incorrect':''}" data-q="${id}" data-i="${i}" aria-pressed="${choice===i}"><b>${'ABCD'[i]}.</b>${en(o)}</button>`).join('')}</div><p class="answer-feedback" role="status">${answered?esc(choice===q.correct?'Correct — '+q.explain.en:'Review the explanation — '+q.explain.en):'Choose an answer to check your understanding.'}</p></section>`}
function reveal(kind,item,id){return `<section class="activity-card ${kind}"><p class="section-kicker">${kind==='starter-card'?(id==='part-two-starter'?'PART 2 STARTER · THINK FIRST':'STARTER · THINK FIRST'):'PLENARY · EXIT TICKET'}</p><h3>${en(item.title)}</h3><p>${en(item.prompt)}</p><button class="text-button" data-reveal="${id}" aria-expanded="false">Reveal model response</button><p hidden id="${id}" class="model-answer">${en(item.answer)}</p><label class="reflection">Your reflection · saved on this device<textarea data-save="${id}" rows="3" placeholder="Write here…"></textarea><span class="saved-note" aria-live="polite"></span></label></section>`}
function renderTerms(part){return `<section class="terms-section" id="${part.id}-terms"><div class="terms-head"><div><p class="section-kicker">KEY TERMS</p><h3>Key terms / 核心詞彙</h3></div><p>Expand a term to review its English and Traditional Chinese meaning.</p></div><div class="terms-grid">${keyTerms.map(t=>`<details class="term-card"><summary>${bilingual(t)}</summary><p>${bilingual(t.meaning)}</p></details>`).join('')}</div></section>`}
function renderPart(part){return `<section class="part-section" id="${part.id}"><div class="part-intro"><span class="part-number" aria-hidden="true">${part.id==='part-one'?'01':'02'}</span><div class="part-intro-copy"><p class="section-kicker">${esc(part.range)}</p><h2>${partTitle(part.title)}</h2></div></div>${reveal('starter-card',part.starter,part.id+'-starter')}<section class="objectives-panel"><h3>Learning objectives</h3>${['what','why','how'].map(k=>`<p><b>${k.toUpperCase()}</b> ${en(part.objectives[k])}</p>`).join('')}</section>${renderTerms(part)}<div class="points-layout"><div class="point-list">${part.points.map(p=>`<article class="syllabus-point ${p.level==='SL'?'point-core':'point-ahl'}"><div class="point-heading"><span class="syllabus-code">${esc(p.code)}</span><span class="level-tag">${p.level==='SL'?'SL · Standard Level / Core':'HL / AHL · Additional Higher Level'}</span><button class="master-button" data-master="${esc(p.code)}" aria-pressed="${mastered.has(p.code)}">${mastered.has(p.code)?'✓ Mastered':'Mark mastered'}</button></div><h3>${en(p.title)}</h3><p>${en(p.text)}</p>${img(p.image)}${supplemental(p.extraNotes)}<aside class="ib-focus"><b>IB focus</b> ${en(p.focus)}</aside>${question(p,p.questions[0])}</article>`).join('')}</div><aside class="learning-rail"><h3>WATCH & CONNECT</h3><h4>${esc(part.video.title)}</h4><div class="video-frame"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/${esc(part.video.id)}" title="${esc(part.video.title)}" allowfullscreen></iframe></div><p>${en(part.video.caption)}</p><div class="rail-note"><p class="section-kicker">Study routine</p><h3>Read · check · explain</h3><p>Read each syllabus point, answer the quick check, then use the key notes to fill any gaps.</p></div></aside></div>${reveal('plenary-card',part.plenary,part.id+'-plenary')}${part.id==='part-two'?'<div class="author-credit"><img src="/assets/figures/ms-joyce-ho-giraffe.gif" alt="Animated giraffe"><span>Created by Ms. Joyce Ho</span></div>':''}</section>`}
blog.innerHTML=parts.map(renderPart).join('');
initPhotosynthesisSimulations();
document.querySelectorAll('[data-q]').forEach(btn=>btn.addEventListener('click',()=>{const id=btn.dataset.q,choice=+btn.dataset.i,point=all.find(p=>p.code===id),correct=point.questions[0].correct;answers[id]=choice;localStorage.setItem('c13-answers',JSON.stringify(answers));const card=btn.closest('.question-card');card.querySelectorAll('.answer-option').forEach((b,i)=>{b.classList.toggle('is-correct',i===correct);b.classList.toggle('is-incorrect',i===choice&&choice!==correct);b.setAttribute('aria-pressed',String(i===choice))});card.querySelector('.answer-feedback').textContent=choice===correct?'Correct — '+point.questions[0].explain.en:'Review the explanation — '+point.questions[0].explain.en;const score=all.filter(p=>answers[p.code]===p.questions[0].correct).length;document.querySelector('#score-label').textContent=`${score} / 19`}));
document.querySelectorAll('[data-master]').forEach(btn=>btn.onclick=()=>{let c=btn.dataset.master;mastered.has(c)?mastered.delete(c):mastered.add(c);localStorage.setItem('c13-mastered',JSON.stringify([...mastered]));btn.setAttribute('aria-pressed',mastered.has(c));btn.textContent=mastered.has(c)?'✓ Mastered':'Mark mastered';document.querySelector('#progress-label').textContent=`${mastered.size} / 19`});
document.querySelectorAll('[data-reveal]').forEach(btn=>btn.onclick=()=>{let el=document.getElementById(btn.dataset.reveal);el.hidden=!el.hidden;btn.setAttribute('aria-expanded',String(!el.hidden))});
document.querySelectorAll('[data-save]').forEach(el=>{let saved=JSON.parse(localStorage.getItem('c13-reflections')||'{}');el.value=saved[el.dataset.save]||'';el.oninput=()=>{saved[el.dataset.save]=el.value;localStorage.setItem('c13-reflections',JSON.stringify(saved));el.nextElementSibling.textContent='Saved'}});
document.querySelector('#progress-label').textContent=`${mastered.size} / 19`;document.querySelector('#score-label').textContent=`${all.filter(p=>answers[p.code]===p.questions[0].correct).length} / 19`;

const siteHeader=document.querySelector('.site-header');
if(siteHeader){const syncHeader=()=>siteHeader.classList.toggle('is-scrolled',window.scrollY>24);syncHeader();window.addEventListener('scroll',syncHeader,{passive:true});}
