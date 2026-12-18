
(function(){
  var d=document, root=d.documentElement;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var desk=function(){return window.innerWidth>980};
  var $=function(s,c){return (c||d).querySelector(s)}, $$=function(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))};
  var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};

  /* Menü */
  var burger=$('#burger'), menu=$('#mobile-menu');
  burger.addEventListener('click',function(){var o=menu.classList.toggle('open');burger.setAttribute('aria-expanded',o?'true':'false')});
  $$('#mobile-menu a').forEach(function(a){a.addEventListener('click',function(){menu.classList.remove('open');burger.setAttribute('aria-expanded','false')})});

  /* H1 Wort-Split (Text bleibt für SEO identisch) */
  if(!reduce){
    var h1=$('h1.split'), idx=0;
    (function walk(node){
      $$('*',node).length; Array.prototype.slice.call(node.childNodes).forEach(function(n){
        if(n.nodeType===3){
          var frag=d.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function(part){
            if(!part) return;
            if(/^\s+$/.test(part)){frag.appendChild(d.createTextNode(part));return;}
            var w=d.createElement('span');w.className='w';var i=d.createElement('i');i.textContent=part;i.style.setProperty('--i',idx++);w.appendChild(i);frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag,n);
        } else if(n.nodeType===1){walk(n);}
      });
    })(h1);
  }

  /* Uhr (echte Zeit Europe/Berlin) + Öffnungsstatus */
  var fmt=new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',weekday:'short',hour12:false});
  var WD={So:0,Mo:1,Di:2,Mi:3,Do:4,Fr:5,Sa:6};
  function berlin(){var p={};fmt.formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});return {y:+p.year,mo:+p.month,d:+p.day,h:+p.hour%24,m:+p.minute,s:+p.second,wd:WD[p.weekday.replace('.','')]}}
  function slots(t){
    var key=t.y*10000+t.mo*100+t.d;
    if((key>=20261231&&key<=20270105)||key===20261225||key===20261226) return [];
    if(key===20261223) return [[510,1080]];
    if(key===20261224) return [[510,780]];
    if(t.y===2026&&t.mo===12&&t.wd===6) return [[510,780]];
    if(t.wd>=1&&t.wd<=5) return [[510,720],[840,1080]];
    return [];
  }
  function updStatus(){
    var t=berlin(), now=t.h*60+t.m, sl=slots(t), open=null;
    sl.forEach(function(s){if(now>=s[0]&&now<s[1]) open=s});
    var txt, cls=open?'status open':'status';
    function hm(v){return Math.floor(v/60)+'.'+('0'+v%60).slice(-2)}
    if(open) txt='Jetzt geöffnet · bis '+hm(open[1])+' Uhr';
    else { var next=null; sl.forEach(function(s){if(!next&&now<s[0]) next=s}); txt=next?'Geschlossen · öffnet '+hm(next[0])+' Uhr':'Heute geschlossen'; }
    $$('[data-status]').forEach(function(el){el.className=cls;el.innerHTML='<i></i>'+txt});
    var today=$('#hours tr[data-d="'+t.wd+'"]'); if(today) today.classList.add('today');
  }
  updStatus(); setInterval(updStatus,60000);
  var hh=$('#hh'),mh=$('#mh'),sh=$('#sh'),cap=$('[data-clock-cap]'),dialVisible=true;
  function tick(){
    var t=berlin(), ms=new Date().getMilliseconds(), sf=reduce?t.s:t.s+ms/1000;
    sh.setAttribute('transform','rotate('+(sf*6)+' 100 100)');
    mh.setAttribute('transform','rotate('+((t.m+sf/60)*6)+' 100 100)');
    hh.setAttribute('transform','rotate('+(((t.h%12)+t.m/60)*30)+' 100 100)');
    cap.textContent=('0'+t.h).slice(-2)+':'+('0'+t.m).slice(-2)+' Uhr in Manching';
    if(reduce) setTimeout(tick,1000); else if(dialVisible) requestAnimationFrame(tick); else setTimeout(tick,500);
  }
  tick();

  /* Reveal */
  var rv=$$('.rv, .rv-img, .rings-svg');
  if('IntersectionObserver' in window && !reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.14,rootMargin:'0px 0px -6% 0px'});
    var lastParent=null,n=0;
    rv.forEach(function(el){ if(el.parentNode!==lastParent){lastParent=el.parentNode;n=0} el.style.transitionDelay=(n++%4)*110+'ms'; io.observe(el)});
    var hio=new IntersectionObserver(function(es){dialVisible=es[0].isIntersecting},{threshold:0}); hio.observe($('#hero'));
  } else rv.forEach(function(el){el.classList.add('in')});

  /* Zähler */
  function countUp(el){
    var to=+el.dataset.count, from=+(el.dataset.from||0); if(reduce){el.textContent=to;return}
    var st=null,dur=1800; el.textContent=from;
    function step(ts){if(!st)st=ts;var p=Math.min(1,(ts-st)/dur),e=1-Math.pow(1-p,4);el.textContent=Math.round(from+(to-from)*e);if(p<1)requestAnimationFrame(step)}
    requestAnimationFrame(step);
  }
  if('IntersectionObserver' in window){var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){countUp(e.target);io2.unobserve(e.target)}})},{threshold:.6});$$('[data-count]').forEach(function(n){io2.observe(n)})}

  /* Magnetische Buttons + Kartenlicht (nur Maus) */
  if(window.matchMedia('(pointer:fine)').matches && !reduce){
    $$('.mag').forEach(function(b){
      b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.18)+'px,'+((e.clientY-r.top-r.height/2)*.28)+'px)'});
      b.addEventListener('mouseleave',function(){b.style.transform=''});
    });
    $$('.card').forEach(function(c){c.addEventListener('mousemove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')})});
    var glow=$('#glow'), hero=$('#hero');
    hero.addEventListener('mousemove',function(e){var r=hero.getBoundingClientRect();glow.style.transform='translate3d('+(e.clientX-r.left)+'px,'+(e.clientY-r.top)+'px,0)'});
  }

  /* Scroll-gesteuerte Effekte */
  var progress=$('#progress'), header=$('#top'), sticky=$('#stickyCta');
  var ring=$('#ring'), heroImg=$('#heroImg'), gears=$$('.gear');
  var wsWrap=$('#wsWrap'), wsSteps=$$('.ws-step'), wsCards=$$('.ws-card'), wsMeter=$('#wsMeter');
  var steps=$('#steps'), stepsFill=$('#stepsFill'), stepEls=$$('.step');
  var tlWrap=$('#tlWrap'), tlTrack=$('#tlTrack'), tlItems=$$('.tl-item'), tlYear=$('#tlYear'), tlBarFill=$('#tlBarFill'), tlDots=$$('#tlBar i'), tlFill=$('#tlFill');
  var YEARS=[1845,1954,1969,2010];
  var pending=false, fx=false;

  function setFx(){ fx=!reduce && desk(); root.classList.toggle('fx',fx); if(!reduce) stepEls.forEach(function(s){s.classList.remove('lit')}); }

  function onScroll(){
    var y=window.scrollY||window.pageYOffset, vh=window.innerHeight, max=d.documentElement.scrollHeight-vh;
    progress.style.transform='scaleX('+(max>0?clamp(y/max,0,1):0)+')';
    header.classList.toggle('scrolled',y>40);
    if(sticky) sticky.classList.toggle('show',y>vh*.7);
    if(reduce){pending=false;return}

    ring.style.transform='rotate('+(y*.08)+'deg)';
    if(y<vh*1.2) heroImg.style.transform='scale('+(1.08+y*0.00018)+') translateY('+(y*0.05)+'px)';
    gears.forEach(function(g){var r=g.getBoundingClientRect(); if(r.bottom>-200&&r.top<vh+200) g.style.transform='rotate('+(y*(+g.dataset.speed))+'deg)'});

    /* Werkstatt: gepinnte Bilder-Sequenz */
    if(fx){
      var r=wsWrap.getBoundingClientRect(), t=clamp(-r.top/(r.height-vh),0,1);
      var i=t<.34?0:t<.67?1:2;
      wsSteps.forEach(function(s,k){s.classList.toggle('on',k===i)});
      wsCards.forEach(function(c,k){c.classList.toggle('on',k===i);c.classList.toggle('past',k<i)});
      wsMeter.style.transform='scaleX('+t+')';
    }

    /* Goldankauf-Schritte */
    var sr=steps.getBoundingClientRect(), st=clamp((vh*.85-sr.top)/(sr.height+vh*.15),0,1);
    stepsFill.style.transform='scaleY('+st+')';
    stepEls.forEach(function(s){s.classList.toggle('lit',st>=+s.dataset.at)});

    /* Zeitleiste */
    if(fx){
      var tr=tlWrap.getBoundingClientRect(), tt=clamp(-tr.top/(tr.height-vh),0,1);
      var travel=Math.max(0,tlTrack.scrollWidth-window.innerWidth+Math.max(28,(window.innerWidth-1200)/2+28));
      var e=tt<.08?0:tt>.92?1:(tt-.08)/.84;
      tlTrack.style.transform='translate3d('+(-travel*e)+'px,0,0)';
      var seg=e*3, k=Math.min(2,Math.floor(seg)), f=seg-k;
      var yr=Math.round(YEARS[k]+(YEARS[k+1]-YEARS[k])*clamp((f-.25)/.5,0,1));
      tlYear.textContent=yr;
      var act=Math.round(seg);
      tlItems.forEach(function(it,j){it.classList.toggle('on',j===act)});
      tlBarFill.style.transform='scaleX('+e+')';
      tlDots.forEach(function(dd,j){dd.classList.toggle('on',e>=j/3-.01)});
    } else if(tlFill){
      var mr=tlTrack.getBoundingClientRect(), mt=clamp((vh*.6-mr.top)/mr.height,0,1);
      tlFill.style.transform='scaleY('+mt+')';
    }
    pending=false;
  }
  setFx();
  window.addEventListener('scroll',function(){if(!pending){pending=true;requestAnimationFrame(onScroll)}},{passive:true});
  window.addEventListener('resize',function(){setFx();onScroll()});
  onScroll();

  /* Smooth Scroll (Lenis, lokal eingebunden, nur Desktop) */
  if(window.Lenis && !reduce && window.matchMedia('(pointer:fine)').matches){
    var lenis=new window.Lenis({lerp:.09,smoothWheel:true,anchors:{offset:-80}});
    window.lenis=lenis;
    (function raf(t){lenis.raf(t);requestAnimationFrame(raf)})(performance.now());
  }
  window.__fxReady=true;
})();
