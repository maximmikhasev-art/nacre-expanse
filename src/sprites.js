// Procedural sprites, drawn on a small pixel grid and cached by terrain.
function planetArt(type,size=72) {
  const mode=String(type).toLowerCase(), ice=mode==='tundra', dry=mode==='barren';
  const cache=planetArt.cache||(planetArt.cache=new Map());
  const px=Math.max(1,Math.round(Number(size)||72));
  if(!cache.has(mode)){
    const paths=new Map(), N=64, R=29.6;
    const hash=(x,y,n)=>{let i=Math.imul(x,1597334677)^Math.imul(y,3812015801)^Math.imul(n,2048419325);i=Math.imul(i^(i>>>16),0x45d9f3b);return ((i^(i>>>16))>>>0)/4294967296};
    function noise(x,y,n){
      const a=Math.floor(x), b=Math.floor(y);
      let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);
      return (1-v)*((1-u)*hash(a,b,n)+u*hash(a+1,b,n))+v*((1-u)*hash(a,b+1,n)+u*hash(a+1,b+1,n));
    }
    const field=(x,y,n)=>noise(x,y,n)*.54+noise(2*x,2*y,n+1)*.27+noise(4*x,4*y,n+2)*.13+noise(8*x,8*y,n+3)*.06;
    const ramp=(s,b)=>s[Math.min(s.length-1,Math.max(0,Math.floor(b*s.length)))];
    const sea=['101534','13214a','173463','174587','1d5daa','217cc7','319ed6','5fcbeb'],
      shore=['142039','19415b','196681','228e9d','41b9be','74e6d2'],
      leaf=['111e38','163049','1c5055','247064','368967','5ba66c','8abc6b','bfdb86'],
      rock=['211930','322039','543046','72404b','90524d','af684d','cf8556','edaa6d','ffd695'],
      fjord=['101934','18264c','1d3860','2a527f','30719a','418fae','6cbace','96dce7'],
      frost=['151d40','253762','3a5485','5779a8','77a3c9','94bfdb','b6e4f2','d7f5ff','f3ffff'],
      mist=['172244','2e4672','486f9b','739ec1','9fcade','c8f0f5','f6ffff'],
      rim=dry?['392136','784248','bf7054','faab6c','ffdfa5']:ice?['273763','4979ae','80c2e7','b0eefe','efffff']:['172757','225590','349dd5','64ddff','a9f6ff'];
    const pits=[[-.48,-.30,.19],[-.11,.38,.22],[.32,-.37,.11],[.16,.08,.073],[-.11,-.74,.09],[-.67,.26,.096],[-.42,.49,.058],[-.12,-.17,.05],[.21,.65,.12],[.62,.01,.21],[.35,-.05,.045],[-.56,-.56,.055],[.10,-.55,.068],[-.33,.12,.052],[-.61,.54,.052]];
    function colour(i,j){
      const x=(i+.5-N/2)/R,y=(j+.5-N/2)/R,r=Math.hypot(x,y);
      if(r>1.044)return '';
      const z=Math.sqrt(Math.max(0,1-r*r)), light=-.64*x-.51*y+.568*z;
      if(r>1.006)return light<-.15?'':ramp(rim,light*.52-.02);
      if(r>.975)return ramp(rim,light*.76+.29);
      const u=Math.atan2(x,z),v=Math.asin(y);
      const grain=hash(i,j,44)-.5;
      let f=field(u*2.4+2.15,v*2.8-1.5,ice?177:dry?96:31)+grain*.055;
      const day=Math.max(.045,light*.87+.096),haze=Math.max(0,(r-.76)*.65);
      if(dry){
        let b=day+(f-.5)*.87+grain*.06;
        for(const [cx,cy,radius] of pits){
          const a=(x-cx)/radius,d=(y-cy)/radius,
            t=Math.hypot(a,d,(a*cx+d*cy)/Math.sqrt(Math.max(.1,1-cx*cx-cy*cy)));
          if(t>1.28)continue;
          const dot=(a*.73+d*.69)/Math.max(.1,t);
          b+=t<.72?-.16+dot*.1:t<.96?-.13+dot*.29:t<1.13?.075-dot*.17:dot*.075;
        }
        return ramp(rock,Math.max(.035,b+haze*.24));
      }
      const latitude=Math.abs(y+.12*x);
      const bands=v*5.7+.65*Math.sin(u*3-v*4)+.20*Math.sin(u*6+v*9);
      const clouds=field(u*2.75-1.4,bands+v*3.0,ice?17:215)+grain*.06;
      if(ice){
        const snow=f+.36*latitude+.095*Math.sin(11*u+8*v+f*8);
        if(snow>.59||clouds>.70)return ramp(frost,day+(snow-.56)*.47+grain*.14+haze);
        return ramp(fjord,day*.84+(f-.32)*.5+haze);
      }
      if(latitude>.87+(f-.5)*.53||clouds>.62)return ramp(mist,day+.05+grain*.13+haze);
      if(f>.51){
        const high=f>.64?.075:0;
        return ramp(leaf,day*.88+(f-.5)*.27+grain*.09+high+haze);
      }
      if(f>.467)return ramp(shore,day*.86+haze);
      return ramp(sea,day*.82+(f-.27)*.54+grain*.04+haze);
    }
    for(let j=0;j<N;j++){
      let last='',begin=0;
      for(let i=0;i<=N;i++){
        const fill=i===N?'':colour(i,j);
        if(fill===last)continue;
        if(last)paths.set(last,(paths.get(last)||'')+'M'+begin+' '+j+'h'+(i-begin)+'v1H'+begin+'Z');
        last=fill;begin=i;
      }
    }
    cache.set(mode,[...paths].map(([colour,d])=>'<path fill="#'+colour+'" d="'+d+'"/>').join(''));
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="'+px+'" height="'+px+'" shape-rendering="crispEdges" style="display:block;flex:none" aria-hidden="true">'+cache.get(mode)+'</svg>';
}
function freightScene(surface){
  const ink='100f2a',shade='252243',steel='515386',gray='8c9ec7',silver='cdddf0',white='f5ffff',cyan='73efff',gold='ffca62',red='ff7856';
  let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 66" width="96" height="66" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" aria-hidden="true" style="display:block;width:100%;height:100%">';
  const r=(x,y,w,h,c)=>s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#'+c+'"/>',
    p=(d,c)=>s+='<path d="M'+d+'Z" fill="#'+c+'"/>',
    l=(d,c,w=1)=>s+='<path d="M'+d+'" fill="none" stroke="#'+c+'" stroke-width="'+w+'"/>',
    star=(x,y,c)=>{r(x-1,y,3,1,c);r(x,y-1,1,3,c);r(x,y,1,1,white)},
    oval=(x,y,a,b,c)=>{for(let i=-b;i<=b;i++){let d=Math.round(a*Math.sqrt(1-i*i/((b+.2)*(b+.2))));r(x-d,y+i,2*d+1,1,c)}},
    row=(x,y,n,c,step=4,w=2)=>{for(let i=0;i<n;i++)r(x+i*step,y,w,1,c)};
  let seed=surface?169:78;
  const rnd=n=>(seed=seed*16807%2147483647)%n;
  const sky=surface?['0e0f30','181947','312962','603c7d','964f80','d57775','ffaf77']:['090b23','110f31','17163f','222055','292762','3d3279','6a5190'];
  r(0,0,96,66,sky[0]);
  for(let i=1;i<7;i++){const y=4+i*6;r(0,y,96,66-y,sky[i]);for(let j=0;j<10;j++)r(rnd(96),y-1,rnd(8)+2,1,sky[i])}
  for(let i=0;i<53;i++)r(rnd(96),rnd(surface?33:51),1,1,[silver,'7b8ecf','736fac','f3e9ed'][i%4]);
  star(14,9,'94a8e6');star(62,13,'b6caff');
  if(!surface){
    // Low orbit, a crescent moon and a truck-like cargo carrier.
    oval(73,10,6,6,'a296c6');oval(75,11,5,6,'403a76');r(69,7,2,1,silver);
    p('0 52L18 49 36 49 50 51 68 56 94 66H0','586dc5');
    p('0 54L18 50 36 50 50 52 68 57 90 66H0','91efff');
    p('0 56L18 52 36 52 51 54 66 58 84 66H0','439ed2');
    p('0 58L18 54 36 54 51 56 66 60 81 66H0','2865a5');
    p('0 58L15 58 26 55 38 55 34 58 27 59 16 66H0M46 57L55 58 68 63 72 66H50L45 63 52 62','358b9f');
    l('5 60L19 56 27 56M28 64L36 61 45 61M50 57L59 59 64 61','8cc8dc',2);
    s+='<g transform="rotate(-9 48 33)">';
    for(const y of [24,36]){
      p('0 '+(y+2)+'l21 -3v9l-21 -2','2358a9');p('0 '+(y+3)+'l21 -2v5l-21 -1',cyan);r(7,y+3,12,2,white);
    }
    p('12 22H25L30 26H68L74 22H82L92 31V37L84 42H66L61 46H28L22 42H12V34H17V30H12',ink);
    p('16 25H24L30 28H69L75 24H81L90 32V36L83 40H66L60 44H29L21 40H16',steel);
    p('19 29H74L85 33H89V36L82 38H28L19 35',shade);
    for(const y of [20,34]){
      r(13,y,14,10,ink);r(15,y+1,11,8,steel);r(16,y+1,9,3,silver);r(16,y+1,8,1,white);r(17,y+6,9,2,shade);r(13,y+2,2,6,cyan);r(14,y+3,1,4,white);
      for(let i=0;i<3;i++)r(19+i*2,y+4,1,3,ink);
    }
    r(23,22,44,4,ink);r(24,23,41,1,silver);
    for(let k=0;k<3;k++){
      const x=25+k*14,y=24;
      r(x,y,14,18,ink);r(x+1,y+1,12,16,'93453d');r(x+1,y+1,10,11,'de743a');r(x+1,y+1,11,3,gold);r(x+1,y+1,10,1,'fff1b9');
      r(x+2,y+4,1,10,'ffb34e');r(x+9,y+4,2,10,'b25330');r(x+11,y+2,1,13,'73363e');
      for(const n of [4,7]){r(x+n,y+5,1,6,'a44a30');r(x+n+1,y+5,1,6,'ff9743')}
      r(x+3,y+13,4,1,'ed9363');r(x+1,y+16,11,1,shade);
    }
    r(24,41,44,3,ink);r(26,41,39,1,gray);row(27,43,6,gold,7,3);
    p('66 39V19H79L85 25V28L91 32V36L84 40H72',ink);
    p('68 38V21H78L83 26V29L89 33V35L83 38',gray);
    p('68 22H77L81 26H69L71 30H83L88 33H78L75 35H68',silver);
    p('69 22H77L80 25H69',white);
    p('71 25H81L84 29H72',ink);p('73 26H80L82 28H74','319dbf');r(74,26,6,1,cyan);
    r(69,34,5,3,steel);r(77,35,10,1,shade);r(85,33,4,1,white);
    r(68,19,6,2,gray);r(69,15,1,4,silver);star(69,15,red);star(85,37,cyan);star(22,21,red);
    s+='</g>';
  }else{
    // A prefabricated settlement beneath a ringed planet at sunset.
    l('61 21L92 9','887eae',2);oval(77,15,9,9,'aa88bd');oval(79,16,8,8,'725791');l('63 23L93 11','e1bee9',2);l('65 24L92 13','ae87b2');
    p('0 42L10 33 15 34 24 26 36 40 45 36 54 41 66 31 70 33 78 26 96 38V55H0','a05b77');
    p('0 43L10 33 7 39 24 26 20 35 26 33 35 43 55 43 67 31 65 36 78 26 73 35 80 32 96 40V54H0','62446e');
    p('0 40L7 39 20 44 36 41 48 47 56 43 64 46 79 36 88 39 96 34V57H0','3b2c56');
    r(0,49,96,17,'282047');r(0,49,96,1,'d48677');
    for(let i=0;i<27;i++)r(rnd(96),51+rnd(15),2+rnd(11),1,i%3?'4d365b':'905466');
    const tower=(x,y)=>{r(x-1,y,3,49-y,ink);r(x,y,1,49-y,silver);r(x-2,y+7,5,2,gray);star(x,y,red)};
    tower(18,21);tower(72,30);tower(44,8);tower(51,12);
    for(const x of [15,61]){
      r(x-2,40,25,13,ink);r(x,41,22,11,steel);r(x,41,22,2,silver);r(x+1,44,19,5,shade);row(x+3,45,4,gold,4,3);r(x+2,50,18,1,gray);
    }
    p('29 53V38L36 31V19L42 15H54L60 19V31L67 38V53',ink);
    p('31 52V39L38 31V20L43 17H53L58 20V31L65 39V52',steel);
    p('32 51V39L39 31V20L43 17H51L46 21V32L41 40V51',silver);
    r(39,21,19,2,white);r(40,24,17,6,shade);row(41,25,4,cyan,4,3);r(41,27,14,1,'3177a1');
    r(34,30,28,4,ink);r(35,30,26,2,gray);r(37,30,21,1,silver);row(37,32,6,gold);
    r(30,38,36,4,ink);r(31,38,34,1,white);r(33,39,30,2,gray);
    r(39,42,18,11,ink);r(41,43,14,10,'225376');r(41,43,14,1,cyan);r(41,44,1,9,cyan);r(54,44,1,9,cyan);r(45,46,6,7,'50bed2');r(47,47,2,6,white);
    for(const x of [19,77]){
      oval(x,49,10,8,ink);oval(x,49,9,7,steel);oval(x-2,49,7,7,gray);oval(x-4,49,4,6,silver);
      r(x-10,48,21,6,shade);r(x-9,48,19,1,cyan);row(x-7,50,4,gold);
    }
    r(8,53,80,3,ink);r(9,53,78,1,gray);row(12,55,12,gold,6);
    p('41 53H55L81 66H15',steel);p('44 53H52L71 66H25',shade);
    for(let i=0;i<4;i++){r(39-i*5,55+i*3,4,1,cyan);r(53+i*5,55+i*3,4,1,cyan)}
    star(35,39,white);star(61,30,gold);
  }
  return s+'</svg>';
}
function freighterArt(){return freightScene(false)}
function baseArt(){return freightScene(true)}
