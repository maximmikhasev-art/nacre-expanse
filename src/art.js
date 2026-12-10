function projectArt(id) {
  const ink="100f2a", shadow="242044", steel="515386", gray="8c9ec7", silver="cdddf0", ice="f5ffff", cyan="73efff", gold="ffca62", fire="ff7856";
  let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 66" width="96" height="66" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" aria-hidden="true" style="display:block;width:100%;height:100%">';
  const r=(x,y,w,h,c)=>s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#'+c+'"/>',
    p=(d,c)=>s+='<path d="M'+d+'Z" fill="#'+c+'"/>',
    l=(d,c,w=1)=>s+='<path d="M'+d+'" fill="none" stroke="#'+c+'" stroke-width="'+w+'"/>',
    dot=(x,y,c)=>{r(x-1,y,3,1,c);r(x,y-1,1,3,c);r(x,y,1,1,ice)},
    oval=(x,y,a,b,c)=>{for(let i=-b;i<=b;i++){let d=Math.round(a*Math.sqrt(1-i*i/((b+.2)*(b+.2))));r(x-d,y+i,2*d+1,1,c)}},
    lights=(x,y,n,c,step=4,w=2)=>{for(let i=0;i<n;i++)r(x+i*step,y,w,1,c)},
    block=(x,y,w,h,c=steel,a=cyan)=>{r(x-1,y-1,w+2,h+2,ink);r(x,y,w,h,c);r(x,y,w,1,silver);r(x,y+1,2,h-1,gray);r(x+w-4,y+1,4,h-1,shadow);if(w>9&&h>4){r(x+3,y+3,w-6,2,ink);lights(x+4,y+3,Math.floor((w-6)/3),a,3)}},
    mast=(x,y,h,a=fire)=>{r(x-1,y-h,2,h,ink);r(x-1,y-h+2,1,h-3,gray);r(x-3,y-3,6,3,steel);dot(x-1,y-h,a)};
  let seed=139+id.length*17;
  const rnd=n=>{seed=(seed*16807)%2147483647;return seed%n};
  const dusk=id==="soil"||id==="goods",space=id==="ship";
  const sky=space?["0a0923","110f31","17163f","222055","292762","3d3279","6a5190"]:dusk?["1e1744","36205e","533072","873e7b","b74f79","ea7062","ffad6b"]:["0d1031","171844","23245c","393578","56488b","855c9a","c781a2"];
  r(0,0,96,66,sky[0]);
  for(let i=1;i<7;i++){let y=4+i*6;r(0,y,96,66-y,sky[i]);for(let j=0;j<9;j++)r(rnd(96),y-1,rnd(8)+2,1,sky[i])}
  for(let i=0;i<53;i++)r(rnd(96),rnd(space?48:32),1,1,[silver,"7b8ecf","736fac","f3e9ed"][i%4]);
  dot(15,9,"94a8e6");dot(77,13,"b6caff");
  if(!space){
    const mx=id==="lab"||id==="processor"?16:79;
    oval(mx,17,dusk?8:6,dusk?8:6,dusk?"ffb269":"a49cda");
    if(dusk){r(mx-8,18,17,1,"e6816d");r(mx-7,21,15,1,"e6816d");r(mx-6,23,13,1,"d76270")}
    else {oval(mx+2,16,5,5,"655f9f");r(mx-5,14,2,2,silver);r(mx-6,16,1,3,silver)}
    for(let i=0;i<10;i++)r(rnd(93),25+rnd(15),3+rnd(15),1,dusk?"ca607e":"7c68aa");
    p("0 38L10 31 15 33 24 23 35 35 43 31 49 38 58 28 61 30 68 24 79 36 84 33 96 27V53H0","75609a");
    p("0 40L10 31 6 37 15 33 24 23 20 33 26 31 35 40 50 39 58 28 56 36 68 24 65 34 71 31 79 36 84 33 96 27V54H0","483e77");
    p("0 43L10 36 18 41 23 38 36 43 55 38 63 43 71 35 82 41 91 33 96 36V55H0","2a2c59");
    for(let j=0;j<32;j++){let x=rnd(96),h=2+rnd(7);r(x,49-h,1+rnd(6),h,shadow);r(x,50-h,1,1,j%3?gray:gold)}
    r(0,48,96,18,"191b38");r(0,48,96,1,"555080");
    for(let j=0;j<29;j++)r(rnd(96),49+rnd(17),2+rnd(9),1,j%3?"303358":"4f4873");
    p("0 61L43 51H63L96 61V64L60 56H45L0 65","373658");
    l("0 61L43 51H63L96 61","66668a");
  }
  if(id==="factory"){
    for(const [x,t] of [[48,16],[64,10]]){
      p(x+" "+t+"v-3h3v-3h5v-2h5v-2h10v2h-6v2h-7v3h-5v3","706095");
      r(x-2,t,10,32,ink);r(x-1,t,7,31,"673f56");r(x,t,3,31,"bf725e");r(x,t,1,31,"f6bc81");
      for(let y=t+4;y<37;y+=7){r(x-1,y,7,3,shadow);r(x,y,3,2,"788099")}
      r(x-3,t,12,3,shadow);r(x-2,t,10,1,fire);r(x,t,5,1,"ffe089");
    }
    mast(18,40,17);block(73,36,12,16,steel,gold);
    p("9 54V35L26 25V34L43 24V33L60 23V32L73 36V54",ink);
    p("11 53V36L24 28V36L41 27V35L58 26V34L71 37V53","705066");
    for(let i=0;i<3;i++){let x=12+i*17; l(x+" 36l12 -8",silver,2);r(x+4,35,8,2,"ff9150");r(x+6,35,5,1,"fff293")}
    r(10,39,62,14,shadow);r(10,39,62,1,gray);
    for(let x of [14,31,48]){r(x-1,41,14,12,ink);r(x,42,12,10,"a84444");r(x+2,44,8,8,"ff8952");r(x+3,47,6,5,"ffdc71");r(x+5,42,1,10,"7b3440");r(x,45,12,1,"753443")}
    r(9,53,75,3,ink);r(11,53,58,1,"dd835b");block(64,43,23,13,steel,gold);r(68,51,11,5,ink);lights(67,49,4,gold);
    l("4 57H39L48 61H87",gray);lights(10,58,7,fire);lights(55,60,6,gold);
  }else if(id==="lab"){
    mast(23,44,26,cyan);block(13,39,18,13,steel,cyan);
    r(28,32,43,22,ink);oval(49,32,21,20,ink);oval(49,32,20,19,gray);oval(46,32,17,18,silver);oval(44,32,13,17,ice);
    p("43 14H51L60 20 64 27V34H51V24L48 19",steel);
    p("46 14H50L56 19 60 28V33H55V27L52 20",ink);
    p("46 23L65 7 73 15 53 30",ink);p("48 23L65 9 70 14 53 28",gray);
    l("49 22L65 9",ice,2);l("53 26L69 13",steel,2);l("63 9L71 17",ink,4);l("65 8L73 16",cyan,2);l("67 9L72 14",ice);
    r(26,32,47,4,ink);r(27,32,45,1,silver);r(29,35,41,1,cyan);
    block(28,37,43,17,steel,cyan);r(33,43,33,7,ink);
    for(let i=0;i<8;i++){r(34+i*4,44,3,5,"337fb4");r(34+i*4,44,2,4,cyan);r(34+i*4,44,2,1,ice)}
    block(64,43,19,12,gray,cyan);mast(79,43,13);
    r(15,54,69,3,ink);r(18,54,61,1,gray);p("44 51H54L62 65H34",steel);for(let i=0;i<5;i++)r(43-2*i,53+3*i,12+4*i,1,gray);
  }else if(id==="farm"||id==="biosphere"){
    const bio=id==="biosphere",leaf="7dde70",lime="cdf38a";
    const dome=(x,y,a,b)=>{
      const base=bio?"236998":"23736c",rim=bio?"82dcff":"99ffcf";
      oval(x,y,a+1,b+1,ink);oval(x,y,a,b,base);oval(x-2,y-1,a-3,b-1,bio?"459cc7":"46b496");
      for(let j=-a+3;j<a-1;j+=3){let h=2+rnd(Math.max(1,Math.floor((a-Math.abs(j))*.6)));r(x+j,y-h,3,h,j%2?"226056":"165468");r(x+j,y-h,2,2,j%2?leaf:lime)}
      if(bio){r(x-3,y-b+5,6,b-5,shadow);r(x-2,y-b+5,2,b-5,silver);r(x+3,y-b+9,4,b-9,steel);r(x-1,y-b+3,1,3,ice);lights(x-2,y-b+7,2,gold,3,1)}
      for(let j=0;j<=b;j++){let d=Math.round(a*Math.sqrt(1-j*j/(b*b)));r(x-d,y-j,1,1,rim);r(x+d,y-j,1,1,rim);if(j<b){r(x-Math.round(d*.52),y-j,1,1,rim);r(x+Math.round(d*.52),y-j,1,1,rim)}}
      r(x,y-b,1,b,rim);r(x-a+2,y-Math.floor(b*.44),2*a-3,1,rim);r(x-a-1,y,2*a+3,a+2,"191b38");
      r(x-a-1,y,2*a+3,4,ink);r(x-a,y,2*a+1,1,rim);lights(x-a+2,y+2,Math.floor((2*a-1)/4),gold);
      l((x-a+Math.round(a*.2))+" "+(y-Math.round(b*.6))+"l4 -4",ice,2);
    };
    if(bio){dome(48,42,28,26);dome(19,51,15,15);dome(76,53,17,17);block(32,47,28,9,steel,cyan);p("41 53H49L63 66H28",steel);l("43 54L33 66M48 54L58 66",cyan);dot(38,22,ice)}
    else{
      mast(77,42,21,gold);block(68,31,14,16,steel,lime);r(67,28,16,5,ink);r(68,29,14,3,gray);r(69,29,5,2,silver);dome(30,44,20,17);dome(58,48,17,14);
      p("0 53L96 49V66H0","174441");
      for(let j=-4;j<6;j++){let x=48+j*11;l(x+" 52l"+(j*6-2)+" 14","3f9262",5);l((x-1)+" 52l"+(j*6-2)+" 14",leaf,2)}
      l("0 56L96 53M0 63L96 59",ink,2);l("0 57L96 54M0 64L96 60","5ccfbb");
    }
  }else if(id==="ship"){
    oval(76,131,106,93,"407ac0");oval(76,132,106,92,"7ef3ff");oval(76,135,107,93,"338ad0");oval(76,139,107,93,"215490");
    p("20 66L37 57 42 58 53 50 60 52 77 46 83 46 70 51 62 56 69 59 85 58 96 52V66","347c9f");
    l("8 66L29 56 36 55M59 51L69 48 83 47M75 60L89 59 96 56","97c6dd",2);
    oval(12,16,7,7,"7060aa");oval(14,15,6,6,"3e376f");l("1 21L22 12","b3a4df");
    p("0 46L22 33 30 43 0 52","315eb6");p("0 45L26 35 26 41 0 48",cyan);p("5 45L26 36 26 39",ice);
    p("16 32L30 31 30 29 23 13 32 12 51 23 62 20 70 21 85 16 93 20 86 27 66 36 51 37 36 51 25 51 29 42 21 43",ink);
    p("26 15L31 14 47 24 35 28",gray);p("26 15L31 14 45 23 41 23",silver);p("31 17L37 20 34 21",fire);
    p("18 33L47 25 61 22 73 22 85 18 91 20 85 25 63 34 51 34 35 40 22 41",steel);
    p("19 33L48 25 61 22 74 22 85 18 91 20 82 24 53 30 38 35 22 38",silver);
    p("32 30L57 23 68 22 61 25 37 32",ice);p("67 23L82 20 78 23 69 25","32729c");l("70 23L80 21",cyan);
    p("55 29L65 28 47 40 35 49 28 49 38 35",ink);p("53 30L60 29 35 48 29 48 40 35",gray);p("54 30L58 30 32 48 29 48 45 34",silver);
    l("33 44L40 39",fire,2);l("54 34L79 27",ink);for(let j=0;j<6;j++)r(56+j*4,33-j,2,1,gold);
    for(let j=0;j<3;j++){let x=20+j*6,y=32-j*2;l(x+" "+y+"l3 8",shadow,3);l(x+" "+y+"l3 7",j?gray:cyan)}
    dot(86,18,ice);dot(31,48,fire);dot(29,15,fire);
  }else if(id==="soil"){
    p("0 43L96 41V66H0","643c47");p("0 47L37 45 11 66H0","7f9f49");
    for(let j=-7;j<8;j++){let x=44+j*5;l(x+" 44l"+(j*9)+" 23",j<0?"78a34e":"b56948",4);l(x+" 44l"+(j*9)+" 23",j<0?"bcd561":"ec9b58")}
    for(let x of [9,21,33]){r(x,35,1,12,shadow);r(x-1,33,3,2,gray);l(x+" 35l-6 -2m6 2l4 -6m-4 6l3 5",silver)}
    l("0 49L30 46H75",shadow,2);l("0 48L30 45H75",cyan);
    for(let j=0;j<6;j++){let x=11+j*5; l(x+" 48l4 -5 4 1 2 3",cyan);r(x+1,50,1,1,ice)}
    p("31 43L39 39 70 39 77 45 73 53H39L32 49",ink);
    r(39,46,34,7,ink);for(let x of [43,51,59,67]){oval(x,49,3,3,steel);oval(x,49,1,1,gray)}
    r(35,40,32,6,"c16839");r(35,40,32,2,gold);r(39,42,11,2,"7a3f39");
    p("49 41V29H64L69 37V42",ink);p("51 31H62L66 37H51","51b9c4");l("52 32H61L63 34",ice);r(57,31,2,7,shadow);
    r(47,28,19,3,"f58c3e");r(47,28,17,1,gold);r(66,37,8,7,gold);r(71,39,4,3,ice);mast(45,40,14,gold);
    l("37 44H27L20 48",silver,2);for(let x of [21,26,31]){r(x,46,1,6,steel);r(x-1,51,3,1,gold)}
  }else if(id==="processor"){
    for(let [x,y] of [[58,22],[24,16]]){
      for(let i=0;i<3;i++)l((x+i*5-6)+" "+(y-1)+"v-4l4 -4v-4l3 -3",i===1?"65dccd":"5386aa",2);
      p((x-13)+" "+y+"h26l-5 13v6l6 15h-28l6 -15v-6",ink);
      p((x-11)+" "+(y+2)+"h22l-5 11v7l6 12h-24l6 -12v-7",steel);
      p((x-10)+" "+(y+2)+"h11v29h-10l5 -11v-7",gray);
      l((x-9)+" "+(y+2)+"l5 11v7l-5 12",silver,2);
      r(x-13,y,26,4,shadow);r(x-12,y,24,1,"7cf6dd");r(x-9,y+2,18,1,cyan);
      r(x-7,y+15,14,4,shadow);r(x-6,y+16,12,1,"58e8c8");r(x-8,y+21,16,2,ink);lights(x-6,y+21,4,gold);
    }
    block(65,38,19,17,steel,cyan);mast(77,38,9,fire);
    l("6 56V47H17V53H40V44H58V56H89",ink,6);l("6 56V47H17V53H40V44H58V56H89",gray,4);l("6 55V46H17V52H40V43H58V55H89",silver);
    block(29,47,26,12,steel,"79ffbe");lights(31,55,6,"6fffba");r(25,59,41,2,ink);
  }else if(id==="goods"||id==="construction"){
    const goods=id==="goods", metal=goods?"eb9560":"e4ab4b";
    const girder=(x,y,w,h)=>{r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,"684459");for(let i=0;i<Math.floor(w/6);i++)l((x+1+i*6)+" "+(y+h-2)+"l3 -"+(h-3)+" 3 "+(h-3),metal);r(x,y,w,1,gold);r(x,y+h-1,w,1,metal)};
    let x=goods?17:69;
    for(let i=0;i<5;i++){r(x,14+i*8,9,9,ink);l((x+1)+" "+(15+i*8)+"l7 7m-7 0l7 -7",metal);r(x,14+i*8,1,9,gold);r(x+8,14+i*8,1,9,metal)}
    l((goods?6:12)+" 16L"+(x+4)+" 5 86 16",gray);mast(x+5,16,11,fire);girder(goods?5:11,15,81,5);block(x-2,18,14,8,steel,cyan);
    if(goods){
      const box=(x,y,w,c,t)=>{r(x-1,y-1,w+2,12,ink);r(x,y,w,10,c);r(x,y,w,1,t);r(x,y,1,10,t);for(let i=x+3;i<x+w-3;i+=3)r(i,y+2,1,7,shadow);r(x+w-4,y+1,4,9,shadow);r(x+w-3,y+3,2,2,gold)};
      r(46,19,17,3,ink);r(49,21,1,8,gray);r(59,21,1,8,gray);l("49 28L42 32M59 28L67 32",silver);box(42,32,25,"af5239","ffad4d");
      box(8,46,23,"376e98",cyan);box(15,35,20,"467087","8acadc");box(33,48,22,"aa5e37",gold);box(56,47,25,"545486",silver);box(70,36,18,"427978","6cd8c1");r(5,58,85,3,ink);lights(9,59,14,gold,6);
    }else{
      r(20,33,43,23,shadow);r(25,26,32,28,"3c3a68");r(34,20,1,7,gray);l("34 26L23 30M34 26L47 30",silver);
      for(let i=0;i<4;i++){let y=29+i*7,w=28+i*4;girder(17,y,w+7,3);for(let x=18;x<18+w+6;x+=9){r(x,y+2,3,6,ink);r(x,y+2,1,5,silver);r(x+3,y+4,3,1,i%2?gold:cyan)}}
      block(8,45,17,11,steel,gold);block(52,42,15,15,steel,cyan);r(7,56,78,3,ink);lights(9,57,15,gold,5);dot(52,35,ice);dot(26,46,cyan);l("51 33l-3 -4m5 8l3 3m-6 -4l-3 2",gold);
    }
  }else{
    for(let j=0;j<3;j++){
      let x=[11,61,33][j],y=[27,23,10][j],w=j===2?30:23,h=55-y;
      p(x+" "+(y+6)+"l5 -6h"+(w-10)+"l5 6v"+(h-6)+"h-"+w,ink);
      r(x+2,y+6,w-4,h-7,steel);r(x+3,y+6,2,h-8,gray);r(x+w-6,y+6,3,h-8,shadow);
      r(x+6,y+2,w-12,2,"ad8afa");r(x+6,y+6,w-12,h-9,ink);
      for(let k=0;k<Math.floor((h-10)/4);k++){r(x+7,y+7+k*4,w-14,2,k%2?"6352ae":"7541a3");lights(x+8,y+7+k*4,Math.floor((w-14)/3),k%2?cyan:"ec9bff",3,1)}
      r(x+2,y+5,w-4,1,silver);r(x+1,54,w-2,2,gray);
    }
    p("48 18L59 29 48 40 37 29","413080");p("48 19L57 29 48 38 39 29","cc6fff");p("48 19L48 29H39","f6ceff");p("48 38V29H57","853add");p("48 24L52 29 48 34 44 29",ice);
    for(let dx of [0,6,12]){l((37+dx)+" 54l-10 9H6",cyan);l((59-dx)+" 54l10 9h21","dc94fc")}
    r(3,56,90,2,ink);lights(6,56,14,cyan,6);dot(48,18,ice);
  }
  return s+"</svg>";
}
