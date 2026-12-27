/* =====================================================================
   脚本 ④：Logo 彩蛋 + 节日特色
     · 连续点击 logo 10 次触发彩蛋：掉下来 → 轻弹回原点（不旋转）
     · 音效：assets/audio/egg.mp3（用户提供的音效文件）
     · 春节特色（除夕起共 7 天 = 除夕 + 后面 6 天）：触发彩蛋后天上飘下红包 🧧
     · 冰雪模式（每年 12 月 1 日～次年 2 月 4 日）：触发两次彩蛋后缓缓飘雪 + 底部积雪
     · 其他时间段：触发两次彩蛋后出现向日葵 + 豌豆射手对峙僵尸的场景
       （只存在于当前页面，刷新后消失，不写入 localStorage / sessionStorage）
     · 兼容模式 compat.html 没有这段脚本，所以不支持这些彩蛋
   ===================================================================== */
(function(){
  var brand=document.querySelector('.brand');
  var logo=brand?brand.querySelector('.brand-mark'):null;
  if(!brand||!logo) return;
  var count=0, playing=false;
  var eggCount=0, snowOn=false, pvzOn=false;
  var self=document.currentScript||(function(){var s=document.getElementsByTagName('script');return s[s.length-1];})();
  var scriptSrc=self?self.src:'';
  var audio=new Audio(new URL('../../assets/audio/egg.mp3', scriptSrc).href);
  var snowpeaSrc=new URL('../../assets/images/snowpea.gif', scriptSrc).href;
  audio.preload='auto';

  /* ---------- 节日日期判断 ---------- */
  /* 除夕日期表（已覆盖 2025–2100 年；如要更远年份，按同样格式加一行 "年份":"YYYY-MM-DD" 即可） */
  var CHUXI={
    2025:'2025-01-28',2026:'2026-02-16',2027:'2027-02-05',2028:'2028-01-25',2029:'2029-02-12',
    2030:'2030-02-02',2031:'2031-01-22',2032:'2032-02-10',2033:'2033-01-30',2034:'2034-02-18',
    2035:'2035-02-07',2036:'2036-01-27',2037:'2037-02-14',2038:'2038-02-03',2039:'2039-01-23',
    2040:'2040-02-11',2041:'2041-01-31',2042:'2042-01-21',2043:'2043-02-09',2044:'2044-01-29',
    2045:'2045-02-16',2046:'2046-02-05',2047:'2047-01-25',2048:'2048-02-13',2049:'2049-02-01',
    2050:'2050-01-22',2051:'2051-02-10',2052:'2052-01-31',2053:'2053-02-18',2054:'2054-02-07',
    2055:'2055-01-27',2056:'2056-02-14',2057:'2057-02-03',2058:'2058-01-23',2059:'2059-02-11',
    2060:'2060-02-01',2061:'2061-01-20',2062:'2062-02-08',2063:'2063-01-28',2064:'2064-02-16',
    2065:'2065-02-04',2066:'2066-01-25',2067:'2067-02-13',2068:'2068-02-02',2069:'2069-01-22',
    2070:'2070-02-10',2071:'2071-01-30',2072:'2072-02-18',2073:'2073-02-06',2074:'2074-01-26',
    2075:'2075-02-14',2076:'2076-02-04',2077:'2077-01-23',2078:'2078-02-11',2079:'2079-02-01',
    2080:'2080-01-21',2081:'2081-02-08',2082:'2082-01-28',2083:'2083-02-16',2084:'2084-02-05',
    2085:'2085-01-25',2086:'2086-02-13',2087:'2087-02-02',2088:'2088-01-23',2089:'2089-02-09',
    2090:'2090-01-29',2091:'2091-02-17',2092:'2092-02-06',2093:'2093-01-26',2094:'2094-02-14',
    2095:'2095-02-04',2096:'2096-01-24',2097:'2097-02-11',2098:'2098-01-31',2099:'2099-01-20',
    2100:'2100-02-08'
  };
  function ymd(str){var p=str.split('-');return new Date(+p[0],+p[1]-1,+p[2]);}
  function season(){
    var now=new Date(), y=now.getFullYear();
    var today=new Date(y,now.getMonth(),now.getDate());
    var spring=false;
    if(CHUXI[y]){
      var days=Math.round((today-ymd(CHUXI[y]))/86400000);
      if(days>=0&&days<=6) spring=true;          /* 春节：除夕当天起，共 7 天（除夕 + 后面 6 天） */
    }
    /* 冰雪模式：每年 12 月 1 日 ~ 次年 2 月 4 日（“12 月至明年 2 月初”），每年都会重复生效 */
    var winter=(now.getMonth()===11)||(now.getMonth()===0)||(now.getMonth()===1&&now.getDate()<=4);
    return {spring:spring,winter:winter};
  }

  /* ---------- 特效容器（固定全屏、不挡点击） ---------- */
  var fx=null;
  function layer(){
    if(!fx){
      fx=document.createElement('div');
      fx.className='holiday-fx';
      fx.setAttribute('aria-hidden','true');
      document.body.appendChild(fx);
    }
    return fx;
  }

  /* ---------- 春节：飘红包 🧧 ---------- */
  function startHongbao(){
    var box=layer(), until=Date.now()+9000;   /* 持续飘 9 秒左右 */
    (function spawn(){
      if(Date.now()>until) return;
      var el=document.createElement('span');
      el.className='hongbao';
      el.textContent='🧧';
      el.style.setProperty('--x',(Math.random()*100).toFixed(1)+'vw');
      el.style.setProperty('--size',(18+Math.random()*20).toFixed(0)+'px');
      el.style.setProperty('--dur',(4.5+Math.random()*3.5).toFixed(2)+'s');
      el.style.setProperty('--delay',(Math.random()*0.5).toFixed(2)+'s');
      el.style.setProperty('--drift',((Math.random()*2-1)*160).toFixed(0)+'px');
      el.style.setProperty('--spin',((Math.random()*2-1)*240).toFixed(0)+'deg');
      box.appendChild(el);
      setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},9000);
      setTimeout(spawn,110+Math.random()*130);
    })();
  }

  /* ---------- 冰雪模式：缓缓飘雪 + 底部积雪（刷新后消失） ---------- */
  function startSnow(){
    if(snowOn) return;
    snowOn=true;
    document.documentElement.classList.add('snow-mode');
    var box=layer(), chars=['❄','❅','❆'];
    for(var i=0;i<56;i++){
      var f=document.createElement('span');
      f.className='snowflake';
      f.textContent=chars[i%chars.length];
      var dur=9+Math.random()*9;              /* 9~18 秒慢慢飘到底 */
      f.style.setProperty('--x',(Math.random()*100).toFixed(1)+'vw');
      f.style.setProperty('--size',(9+Math.random()*15).toFixed(0)+'px');
      f.style.setProperty('--dur',dur.toFixed(1)+'s');
      f.style.setProperty('--delay',(-Math.random()*dur).toFixed(1)+'s');
      f.style.setProperty('--sway',((Math.random()*2-1)*50).toFixed(0)+'px');
      f.style.setProperty('--op',(0.45+Math.random()*0.5).toFixed(2));
      box.appendChild(f);
    }
    var pile=document.createElement('div');
    pile.className='snow-pile';
    pile.setAttribute('aria-hidden','true');
    document.body.appendChild(pile);
    /* 左边升上来的寒冰射手 */
    var pea=document.createElement('img');
    pea.className='snowpea';
    pea.src=snowpeaSrc;
    pea.alt='';
    pea.setAttribute('aria-hidden','true');
    document.body.appendChild(pea);
  }

  /* ---------- 其他时间段：触发两次彩蛋 → 左边向日葵 + 豌豆射手，右边僵尸 ---------- */
  function startPvz(){
    if(pvzOn) return;
    pvzOn=true;
    function add(cls,url){
      var img=document.createElement('img');
      img.className=cls; img.src=url; img.alt=''; img.setAttribute('aria-hidden','true');
      document.body.appendChild(img);
    }
    add('pvz-sunflower',new URL('../../assets/images/sunflower.gif',scriptSrc).href);
    add('pvz-peashooter',new URL('../../assets/images/peashooter.gif',scriptSrc).href);
    add('pvz-zombie',new URL('../../assets/images/zombie.gif',scriptSrc).href);
  }

  /* ---------- 每次触发彩蛋后检查节日 ---------- */
  function holidayAfterEgg(){
    var s=season();
    eggCount++;
    if(s.spring) startHongbao();
    if(s.winter){
      if(eggCount>=2) startSnow();
    }else if(!s.spring){
      if(eggCount>=2) startPvz();       /* 其他时间段：触发两次出现植物大战僵尸场景 */
    }
  }

  brand.addEventListener('click',function(e){
    e.preventDefault();          /* 阻止 logo 链接跳转，才能安心连点 10 次 */
    e.stopPropagation();         /* 不触发主页的锚点滚动 */
    if(playing) return;
    count++;
    if(count<10) return;
    count=0;
    trigger();
  });

  function trigger(){
    playing=true;
    try{audio.currentTime=0;var p=audio.play();if(p&&p.catch)p.catch(function(){});}catch(err){}
    logo.classList.remove('egg-drop');
    void logo.offsetWidth;       /* 强制重排，让动画可以重复触发 */
    logo.classList.add('egg-drop');
    holidayAfterEgg();
    setTimeout(function(){
      logo.classList.remove('egg-drop');
      playing=false;
    },2600);                     /* 与 CSS 的 egg-drop 2.6s 对应 */
  }
})();