(function(){
  var themeBtn=document.getElementById('themeBtn');
  function paintTheme(){
    var dark=document.documentElement.dataset.theme==='dark';
    if(themeBtn){
      themeBtn.setAttribute('aria-pressed',String(dark));
      themeBtn.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');
      themeBtn.title=dark?'Light mode':'Dark mode';
    }
  }
  if(themeBtn){
    themeBtn.addEventListener('click',function(){
      var next=document.documentElement.dataset.theme==='dark'?'light':'dark';
      document.documentElement.dataset.theme=next;
      try{localStorage.setItem('rentreceipt-theme',next);}catch(e){}
      paintTheme();
    });
    paintTheme();
  }
  var btn=document.getElementById('rentMenuBtn');
  var sheet=document.getElementById('rentSheet');
  var header=document.querySelector('header.topbar');
  if(!btn||!sheet)return;
  var allLinks=[].slice.call(document.querySelectorAll('.rent-links a,.rent-grid a'));
  var lockUntil=0;
  function setActive(href){
    allLinks.forEach(function(a){
      var on=a.getAttribute('href')===href;
      a.classList.toggle('active',on);
      if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
    });
  }
  function close(){
    sheet.classList.remove('open');btn.classList.remove('open');
    btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-label','Open menu');
    sheet.setAttribute('aria-hidden','true');
    var label=btn.querySelector('.rent-menu-label');if(label)label.textContent='Menu';
  }
  function open(){
    sheet.classList.add('open');btn.classList.add('open');
    btn.setAttribute('aria-expanded','true');btn.setAttribute('aria-label','Close menu');
    sheet.setAttribute('aria-hidden','false');
    var label=btn.querySelector('.rent-menu-label');if(label)label.textContent='Close';
  }
  btn.addEventListener('click',function(e){
    e.stopPropagation();
    if(sheet.classList.contains('open'))close();else open();
  });
  allLinks.forEach(function(a){
    a.addEventListener('click',function(){
      setActive(a.getAttribute('href'));
      lockUntil=Date.now()+1200;
      close();
      a.blur();
    });
  });
  document.addEventListener('click',function(e){
    if(sheet.classList.contains('open')&&!sheet.contains(e.target)&&!btn.contains(e.target))close();
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&sheet.classList.contains('open')){close();btn.focus();}});
  function onScroll(){if(header)header.classList.toggle('scrolled',window.scrollY>24);}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  if('IntersectionObserver' in window){
    var ids=['timeline','add','verify','business','proof'];
    var io=new IntersectionObserver(function(entries){
      if(Date.now()<lockUntil)return;
      entries.forEach(function(en){
        if(en.isIntersecting)setActive('#'+en.target.id);
      });
    },{rootMargin:'-28% 0px -62% 0px'});
    ids.forEach(function(id){var el=document.getElementById(id);if(el)io.observe(el);});
  }
  close();
})();
