/* =====================================================================
   MODAND web · 文档与资源（MODAND download）共用脚本
   和主页一致：明暗模式 / 顶部加载条 / 顶栏高度 / 导航下拉菜单
   ===================================================================== */
document.documentElement.classList.add('js');

/* 明暗模式：跟随系统；若 localStorage.theme 设为 "light" 或 "dark" 则以它为准 */
(function(){
  var root=document.documentElement, media=window.matchMedia('(prefers-color-scheme: light)'), pref=null;
  try{pref=localStorage.getItem('theme')}catch(e){}
  function apply(){root.classList.toggle('light-mode',pref==='light');root.classList.toggle('dark-mode',pref==='dark')}
  apply();
  media.addEventListener('change',function(){if(!pref)apply()});
})();

/* 加载条：加载中缓慢增长，完成后快速走满并淡出 */
(function(){
  var bar=document.getElementById('loadBar'); if(!bar) return;
  var fill=bar.querySelector('i');
  var MIN_MS=600, p=0, loaded=false, start=performance.now();
  addEventListener('load',function(){loaded=true});
  setTimeout(function(){loaded=true},5000);
  (function step(){
    var done=loaded&&performance.now()-start>=MIN_MS;
    p=Math.min(100,p+(done?6:0.6));
    fill.style.transform='scaleX('+(p/100)+')';
    if(p<100) requestAnimationFrame(step); else bar.classList.add('done');
  })();
})();

/* 顶栏高度：写进 --headH，页面最小高度靠它 */
(function(){
  var head=document.querySelector('.site-head'); if(!head) return;
  function measure(){document.documentElement.style.setProperty('--headH',head.offsetHeight+'px')}
  measure();
  new ResizeObserver(measure).observe(head);
  addEventListener('load',measure);
})();

/* 多链接按钮：触屏 / 键盘用点击展开，点别处或按 Esc 收起 */
(function(){
  var li=document.querySelector('.has-sub'); if(!li) return;
  var trigger=li.querySelector('.sub-trigger');
  function close(){li.classList.remove('open');trigger.setAttribute('aria-expanded','false')}
  trigger.addEventListener('click',function(e){
    e.stopPropagation();
    var open=li.classList.toggle('open');
    trigger.setAttribute('aria-expanded',open?'true':'false');
  });
  document.addEventListener('click',function(e){if(!li.contains(e.target))close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  li.querySelectorAll('.sub-menu a').forEach(function(a){a.addEventListener('click',close)});
})();

/* 详情页图片下载按钮：鼠标悬停由 CSS 显示；点击/触摸图片切换显示，点击别处收起 */
(function(){
  var medias=[].slice.call(document.querySelectorAll('.doc-media'));
  if(!medias.length) return;
  medias.forEach(function(w){
    var img=w.querySelector('img');
    if(!img) return;
    img.addEventListener('click',function(e){
      e.stopPropagation();
      w.classList.toggle('show-dl');
    });
    var btn=w.querySelector('.img-dl');
    if(btn) btn.addEventListener('click',function(e){e.stopPropagation();});
  });
  document.addEventListener('click',function(e){
    medias.forEach(function(w){ if(!w.contains(e.target)) w.classList.remove('show-dl'); });
  });
})();
