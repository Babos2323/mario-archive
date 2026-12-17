'use strict';

(() => {
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('#nav');
  function toggleMenu(open) {
    menu.setAttribute('aria-expanded',open);
    nav.classList.toggle('open',open);
  }
  menu.addEventListener('click',()=>toggleMenu(!nav.classList.contains('open')));
  document.addEventListener('click',event=>{ if(!menu.contains(event.target)) toggleMenu(false); });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && nav.classList.contains('open')) {
      toggleMenu(false); menu.focus();
    }
  });
  document.querySelector('.top').addEventListener('focusout',event=>{
    if (!event.currentTarget.contains(event.relatedTarget)) toggleMenu(false);
  });

  const cover=document.querySelector('.hero');
  const sky=document.querySelector('.sky');
  for(const [x,y,size,delay] of [[-5,22,14,-3],[45,8,9,-7],[87,9,17,-2],[81,41,9,-11],[48,55,6,-4]]) {
    const cloud=document.createElement('canvas');
    cloud.width=Art.cloud.width;cloud.height=Art.cloud.height;
    cloud.getContext('2d').drawImage(Art.cloud,0,0);
    cloud.className='cloud';
    cloud.style.cssText='left:'+x+'%;top:'+y+'%;width:'+size+'%;animation-delay:'+delay+'s';
    sky.append(cloud);
  }
  for(let n=0;n<40;n++) {
    const x=(n*89+17)%101,y=(n*n*17+2*n+3)%76;
    if(x>6 && x<47 && y>8) continue;
    const glint=document.createElement('span');
    glint.className=n%3?'speck':'glint';
    glint.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:-'+(n%11)*.4+'s';
    sky.append(glint);
  }
  for(const [x,size] of [[2,44],[5,30],[30,28],[47,42],[50,32],[77,38],[93,34],[97,47]]) {
    const plant=document.createElement('canvas');
    const flower=Art.icons.flower;
    plant.width=flower.width; plant.height=flower.height;
    plant.getContext('2d').drawImage(flower,0,0);
    plant.className='plant';
    plant.style.cssText='left:'+x+'%;--size:'+size+'px;animation-delay:-'+x*.32+'s';
    cover.append(plant);
  }

  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');

  const line=document.querySelector('.scroll-line');
  const links=[...document.querySelectorAll('#nav a, .nav-game')];
  const consoleBox=document.querySelector('#arcade');
  new ResizeObserver(()=>{
    if(!consoleBox.classList.contains('maximized')) {
      consoleBox.style.setProperty('--arcade-height',consoleBox.offsetHeight+'px');
    }
  }).observe(consoleBox);
  let pending=false;
  function paintScroll(){
    pending=false;
    const top=window.scrollY;
    line.style.transform='scaleX('+Math.min(1,top/Math.max(1,document.documentElement.scrollHeight-window.innerHeight))+')';
    sky.style.transform=reduced.matches || window.innerWidth<=720?'none':'translateY('+Math.min(top,cover.offsetHeight)*.12+'px)';
    for(const link of links){
      const section=document.querySelector(link.hash).getBoundingClientRect();
      link.classList.toggle('current',section.top<window.innerHeight*.36 && section.bottom>window.innerHeight*.36);
    }
  }
  function queueScroll(){ if(!pending) {pending=true;requestAnimationFrame(paintScroll);} }
  window.addEventListener('scroll',queueScroll,{passive:true});
  window.addEventListener('resize',queueScroll);
  reduced.addEventListener('change',queueScroll);
  paintScroll();

  let coins=0;
  const bonus=document.querySelector('.bonus');
  const notice=document.querySelector('.bonus-result');
  let timer;
  bonus.addEventListener('click',()=>{
    notice.textContent='× '+(++coins);
    clearTimeout(timer);
    timer=setTimeout(()=>{notice.textContent='';},1600);
    if(!reduced.matches) {
      bonus.animate([{transform:'translateY(0)'},{transform:'translateY(-18%)'},{transform:'translateY(0)'}],{duration:280});
      const coin=Art.icons.coin;
      const prize=document.createElement('canvas');
      prize.width=coin.width;prize.height=coin.height;
      prize.getContext('2d').drawImage(coin,0,0);
      prize.className='prize';bonus.append(prize);
      prize.animate([{transform:'translateY(0)'},{transform:'translateY(-148%)',offset:.65},{opacity:0,transform:'translateY(-115%)'}],{duration:550,easing:'ease-out'}).onfinish=()=>prize.remove();
    }
  });

  const filters=document.querySelector('.eras');
  const games=[...document.querySelectorAll('.timeline li')];
  filters.hidden=false;
  for(const button of filters.children) {
    button.addEventListener('click',()=>{
      for(const other of filters.children) other.setAttribute('aria-pressed',other===button);
      const decade=parseInt(button.textContent,10);
      let index=0;
      for(const game of games){
        const year=Number(game.querySelector('time').dateTime);
        game.hidden=!!decade && Math.floor(year/10)*10!==decade;
        if(!game.hidden && !reduced.matches) {
          game.classList.remove('reveal-now');
          game.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],
            {duration:300,delay:35*Math.min(3,index++),fill:'backwards',easing:'ease-out'});
        }
      }
      queueScroll();
    });
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      let order = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.style.setProperty('--delay', Math.min(order++, 3) * 55 + 'ms');
        entry.target.classList.add('reveal-now');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.08 });
    document.querySelectorAll('[data-reveal], .timeline li, .exhibit, .level-roadmap li, .facts > div, .section > h2').forEach(el => observer.observe(el));
    new IntersectionObserver(entries=>{
      cover.classList.toggle('out',!entries[0].isIntersecting);
    }).observe(cover);
  }
})();

// FormSubmit can confirm acceptance, but cannot confirm inbox delivery.
(() => {
  const form = document.querySelector('.feedback-form');
  const submit = form.querySelector('button[type="submit"]');
  const label = submit.querySelector('span');
  const status = form.querySelector('.feedback-status');
  const fallback = form.querySelector('.direct-mail');
  const direct = fallback.href;
  const fields = form.elements;
  const endpoint = new URL(form.action);
  endpoint.pathname = '/ajax' + endpoint.pathname;
  const localFile = location.protocol === 'file:';
  if (localFile) {
    form.querySelector('#feedback-note').textContent =
      'Для отправки с сайта запусти start-site.cmd или открой сайт по HTTP/HTTPS. Можно также написать напрямую.';
  } else if (location.protocol === 'https:' && location.hostname.endsWith('.github.io')) {
    fields._url.value = location.origin + location.pathname;
  }

  function report(kind, text) {
    status.dataset.kind = kind;
    status.textContent = text;
    status.hidden = !text;
  }

  function prepareMessage() {
    const data = new FormData(form);
    const subject = 'Марио Архив — ' + (data.get('topic') || 'Обратная связь');
    data.set('_subject',subject);
    const body = [data.get('name').trim(),data.get('email'),'',
      data.get('message').trim()].join('\r\n').trim();
    fallback.href = direct + '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);
    return data;
  }

  form.addEventListener('input', event => {
    event.target.setCustomValidity('');
    prepareMessage();
    if (!submit.disabled) report('', '');
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled || fields._honey.value) return;
    for (const key of ['name','message']) {
      const field = fields.namedItem(key);
      if (!field.value.trim()) {
        field.setCustomValidity('Заполни поле текстом.');
        field.reportValidity();
        return;
      }
    }
    const data = prepareMessage();
    if (localFile) {
      report('error','Страница открыта с диска. Нажми «Отправить через почту» ниже и отправь готовое письмо.');
      return;
    }
    submit.disabled = true;
    label.textContent = 'Отправляем…';
    report('', '');
    const controller = new AbortController();
    const slow = setTimeout(()=>report('waiting','Ждём ответ FormSubmit. Не отправляй сообщение повторно.'), 8000);
    const timeout = setTimeout(()=>controller.abort(), 115000);
    try {
      const response = await fetch(endpoint, {
        method:'POST', headers:{Accept:'application/json'},
        body:new URLSearchParams(data),
        signal:controller.signal, referrerPolicy:'strict-origin'
      });
      if (!response.ok) {
        report('error','Ошибка FormSubmit ('+response.status+'). Отправка не подтверждена. Текст остался в форме, его можно отправить через почту.');
        return;
      }
      const result = await response.json();
      if (/activat|confirm your email/i.test(result.message || '')) {
        report('error','Сервис запрашивает подтверждение владельца. Напиши напрямую через почту.');
      } else if (result.success === true || result.success === 'true') {
        report('ok','FormSubmit принял сообщение. Если ответ долго не приходит, напиши напрямую через почту.');
      } else {
        report('error','FormSubmit не принял сообщение. Проверь поля или отправь письмо напрямую.');
      }
    } catch {
      report('error','Нет подтверждения от сервиса. Текст остался в форме. Можно отправить письмо напрямую.');
    } finally {
      clearTimeout(slow);
      clearTimeout(timeout);
      submit.disabled = false;
      label.textContent = 'Отправить сообщение';
    }
  });
})();
