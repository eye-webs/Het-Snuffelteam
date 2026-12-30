'use strict';
const q=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text!==undefined)a.textContent=text;return a};
const add=(a,...items)=>{a.append(...items.flat().filter(Boolean));return a};
const link=(slug,text,cls='')=>{const a=q('a',cls,text);a.href=(slug==='home'?'index.html':slug.includes('#')?slug.split('#')[0]+'.html#'+slug.split('#')[1]:slug+'.html');return a};
const textBlock=t=>add(q('div','text-block'),(t||'').split(/\n\s*\n/).filter(Boolean).map(s=>q('p','',s)));
const img=(entry,cls='')=>{const path=entry.foto||entry.voorbeeldfoto;if(!path)return null;const el=q('img',cls);el.src=path.replace(/^\/images\//,'images/');el.alt=entry.alt||'';el.decoding='async';el.loading=cls.includes('hero-image')?'eager':'lazy';if(cls.includes('hero-image'))el.fetchPriority='high';el.addEventListener('error',()=>{if(entry.voorbeeldfoto&&el.getAttribute('src')!==entry.voorbeeldfoto){el.src=entry.voorbeeldfoto}else{el.hidden=true;el.parentElement.classList.add('image-missing')}});return el};
const cap=(entry,C)=>C.prototype&&!entry.foto?q('span','image-note','Sfeerbeeld'):null;
const photoBox=(entry,C,cls='')=>{const f=img(entry,cls.includes('hero')?'hero-image':'');const isLogo=!!entry.foto&&entry.foto===C.logo;return f?add(q('figure','photo '+cls+(isLogo?' logo-photo':'')),f,cap(entry,C)):null};
const section=(cls,...children)=>add(q('section',cls),...children);
const wrap=(...children)=>add(q('div','wrap'),...children);
const tag=t=>q('span','eyebrow',t);
const brand=C=>{const a=link('home','','brand');let name=C.naam||'Het Snuffelteam';const mark=C.beeldmerk||C.logo;let logo=null;if(mark){logo=q('img','brand-mark');logo.src=mark.replace(/^\/images\//,'images/');logo.alt='';logo.width=68;logo.height=68;}return add(a,logo,add(q('span','brand-text'),q('span','brand-name',name),q('span','brand-tag',C.merkregel)))};
const subtitle=(title,body)=>add(q('div','section-heading'),q('h2','',title),body?q('p','',body):null);
const iconSel=['♡','◉','✳','◌','✦'];
async function boot(){
 const resp=await fetch('content.json',{cache:'no-store'});if(!resp.ok)throw Error('Inhoud niet beschikbaar');
 const C=await resp.json();const page=C.paginas.find(x=>x.slug===document.body.dataset.p)||C.paginas[0],main=document.querySelector('#main');
 document.title=page.menu+' | '+C.naam;document.querySelector('meta[name=description]').content=page.intro;
 const nav=q('nav','nav');nav.setAttribute('aria-label','Hoofdnavigatie');
 const menu=q('div','menu');menu.id='menu';
 C.paginas.forEach(p=>{const a=link(p.slug,p.menu,p.slug==='contact'?'nav-contact':'');if(p===page)a.setAttribute('aria-current','page');menu.append(a)});
 const toggle=q('button','menu-toggle','Menu');toggle.type='button';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','menu');
 const close=()=>{menu.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.textContent='Menu'};
 toggle.addEventListener('click',()=>{if(menu.classList.contains('open'))close();else{menu.classList.add('open');toggle.setAttribute('aria-expanded','true');toggle.textContent='Sluiten'}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){close();toggle.focus()}});
 menu.addEventListener('click',e=>{if(e.target.closest('a'))close()});
 document.querySelector('#site-header').replaceChildren(add(nav,brand(C),toggle,menu));
 main.replaceChildren();
 const home=page.slug==='home';
 if(home){
  const copy=add(q('div','hero-copy'),tag('Grietje & Scylla · gecertificeerd AAS-team'),q('h1','',page.titel),q('p','intro',page.intro),add(q('div','hero-actions'),link('aanbod','Ontdek ons aanbod','button'),link('over-ons','Leer ons kennen','text-link')));
  main.append(section('hero home-hero',wrap(add(q('div','hero-grid'),copy,photoBox(page,C,'hero-photo')))));
  const intro=add(q('div','intro-strip'),q('p','',page.tekst));
  main.append(section('welcome',wrap(intro)));
  const cards=q('div','offer-grid');
  C.aanbod.forEach((s,i)=>{
    const a=link('aanbod#'+s.id,'','offer-card '+(!s.voorbeeldfoto&&!s.foto?'compact':''));
    const photo=photoBox(s,C,'card-photo');
    const info=add(q('div','card-content'),!photo?q('span','card-icon',iconSel[i%iconSel.length]):null,q('h3','',s.titel),q('p','',s.kort),q('span','card-link','Lees meer'));
    a.append(...[photo,info].filter(Boolean));cards.append(a)
  });
  main.append(section('offer-section',wrap(subtitle(C.aanbodKop,C.aanbodIntro),cards)));
  main.append(section('about-preview',wrap(add(q('div','split'),photoBox(C.over,C,'about-photo'),add(q('div','split-copy'),tag('Aangenaam!'),q('h2','',C.over.titel),textBlock(C.over.tekst),link('over-ons','Meer over ons','button secondary'))))));
 }else if(page.slug==='aanbod'){
   main.append(section('page-heading',wrap(tag('Ons aanbod'),q('h1','',page.titel),q('p','intro',page.intro),q('p','page-description',page.tekst))));
   const list=q('div','service-list');
   C.aanbod.forEach((s,i)=>{
     const p=photoBox(s,C,'service-photo');
     const c=add(q('div','service-copy'),q('h2','',s.titel),q('p','lead',s.kort),textBlock(s.tekst),link('contact','Vraag naar de mogelijkheden','text-link'));
     const service=add(q('article','service '+(i%2?'reverse ':'')+(!p?'text-only':'')),p,c);
     service.id=s.id;list.append(service);
   });
   main.append(section('services',wrap(list)));
 }else if(page.slug==='contact'){
   main.append(section('page-heading',wrap(tag('Contact'),q('h1','',page.titel),q('p','intro',page.intro))));
   const form=q('form','contact-form');
   const field=(title,type,id,required)=>{const f=q('div','field');const l=q('label','',title);l.htmlFor=id;const input=q(type==='textarea'?'textarea':'input');if(type!=='textarea')input.type=type;input.id=id;input.name=id;input.required=required;if(type==='textarea')input.rows=5;f.append(l,input);return f};
   const email=C.email?.trim();
   const select=add(q('select',''),[ ['','Kies een onderwerp'],...C.aanbod.map(x=>[x.titel,x.titel]),['Anders','Iets anders']].map(([v,t])=>{const op=q('option','',t);op.value=v;return op}));select.id='onderwerp';select.name='onderwerp';
   const label=q('label','','Waar gaat je vraag over?');label.htmlFor='onderwerp';
   const btn=q('button','button',email?'Open bericht in e-mail':'Kopieer mijn bericht');btn.type='submit';
   const status=q('p','form-status');status.setAttribute('role','status');
   form.append(field('Je naam','text','naam',true),field('Je e-mailadres','email','email',true),add(q('div','field'),label,select),field('Je bericht','textarea','bericht',true),btn,status);
   form.addEventListener('submit',async e=>{e.preventDefault();const d=new FormData(form);const subject=d.get('onderwerp')||'Kennismaken';const message='Naam: '+d.get('naam')+'\nE-mailadres: '+d.get('email')+'\n\n'+d.get('bericht');if(email){location.href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(message);status.textContent='Je e-mailprogramma wordt geopend. Verstuur daar je bericht.'}else{try{await navigator.clipboard.writeText('Onderwerp: '+subject+'\n\n'+message);status.textContent='Het bericht is gekopieerd. Er is niets verstuurd.'}catch{status.textContent='Kopiëren is niet gelukt. Selecteer de tekst en kopieer deze zelf.'}}});
   const info=add(q('div','contact-copy'),q('h2','','Stuur ons een bericht'),textBlock(page.tekst),email?add(q('p',''),Object.assign(q('a','',email),{href:'mailto:'+email})):q('p','prototype-note','Voorbeeldformulier: er is nog geen e-mailadres gekoppeld. Er wordt dus niets verzonden.'),C.facebook&&/^https?:\/\//i.test(C.facebook)?Object.assign(q('a','text-link','Bekijk onze Facebook-pagina'),{href:C.facebook}):null);
   main.append(section('contact-section',wrap(add(q('div','contact-grid'),info,form))));
 }else{
   const copy=add(q('div','hero-copy'),tag(page.menu),q('h1','',page.titel),q('p','intro',page.intro),link('contact','Neem contact op','button'));
   main.append(section('hero sub-hero',wrap(add(q('div','hero-grid'),copy,photoBox(page,C,'hero-photo')))));
   main.append(section('story',wrap(add(q('div','story-inner'),q('h2','',page.sectietitel||page.menu),textBlock(page.tekst)))));
 }
 if(page.slug!=='contact')main.append(section('callout',wrap(add(q('div','callout-inner'),add(q('div',''),q('h2','',C.kennismaken.titel),q('p','',C.kennismaken.tekst)),link('contact',C.kennismaken.knop,'button light-button')))));
 const footer=document.querySelector('#footer');
 const navFooter=add(q('div','footer-links'),C.paginas.map(p=>link(p.slug,p.menu)));
 footer.replaceChildren(wrap(add(q('div','footer-main'),brand(C),navFooter),add(q('div','footer-bottom'),q('span','','© '+new Date().getFullYear()+' '+C.naam),C.prototype?q('span','','Websiteconcept · Sfeerbeelden ter illustratie, naast het aangeleverde logo.'):null)));
 if(location.hash){const target=document.getElementById(location.hash.slice(1));if(target)requestAnimationFrame(()=>target.scrollIntoView())}
}
boot().catch(err=>{document.querySelector('#main').replaceChildren(q('p','loading','De website kon niet worden geladen. Probeer het opnieuw.'));console.error(err)});
