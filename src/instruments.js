// Hand-drawn at the dock's native 54 x 40 and 24 x 24 grids.
// No document-wide SVG ids: multiple identical instruments can coexist.
function instrumentCanvas10(key,px,dock) {
  const h=Math.max(1,Math.min(256,Number(px)||(dock?40:24))), w=dock?1.35*h:h;
  const ink='080f24',blue='3564a4',steel='758fb5',light='b9d5ed',white='efffff',cyan='6ff6ff',gold='ffbf3e',cream='fff6aa',brass='ca7021',shadow='713726';
  let art='';
  const path=(d,c,edge='',width=1)=>art+='<path d="M'+d+'" fill="'+(c?'#'+c:'none')+'"'+(edge?' stroke="#'+edge+'" stroke-width="'+width+'" stroke-linejoin="round"':'')+'/>';
  const line=(d,c,n=1)=>path(d,'',c,n);
  const rect=(x,y,a,b,c)=>art+='<rect x="'+x+'" y="'+y+'" width="'+a+'" height="'+b+'" fill="#'+c+'"/>';
  const oval=(x,y,rx,ry,c,edge='',width=1)=>art+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+(c?'#'+c:'none')+'"'+(edge?' stroke="#'+edge+'" stroke-width="'+width+'"':'')+'/>';
  const group=t=>art+='<g transform="'+t+'">',end=()=>art+='</g>';
  const star=(x,y,c)=>{rect(x-2,y,5,1,c);rect(x,y-2,1,5,c);rect(x,y,1,1,white)};
  const windowRow=(x,y,n,c)=>{for(let i=0;i<n;i++)rect(x+3*i,y,2,1,c)};
  if(dock)switch(key){
    case 'colonies':{
      oval(27,34,25,4,ink);
      path('2 31L6 28H13L17 23H40L45 28H50L52 31V34L42 36H12L2 34Z','46516c',ink);
      path('4 31H49L44 33H11Z','9bacb6');
      for(const [x,y,a] of [[5,20,6],[12,10,7],[20,14,7],[27,7,6],[35,14,7],[43,19,5]]){
        line((x+2)+' '+y+'v-5',steel);
        rect(x+2,y-5,1,1,'ff865e');
        rect(x-1,y-1,a+2,32-y,ink);rect(x,y,a,30-y,blue);
        rect(x,y,a,2,light);rect(x,y,1,30-y,steel);rect(x+a-2,y+2,2,28-y,'29375b');
        for(let j=y+4;j<28;j+=3)windowRow(x+1,j,Math.max(1,Math.floor((a-1)/3)),j%2?cyan:gold);
      }
      path('9 31Q11 16 25 15Q40 15 42 31Z','254874',ink,2);
      path('10 30Q12 17 25 16Q37 16 41 30Z','3987bc');
      path('11 28Q14 17 25 17Q20 19 19 28Z','7edcec');
      path('13 25Q16 18 23 18L18 21L16 25Z',white);
      path('26 17Q35 18 40 30H34Q32 20 26 17Z','225193');
      line('10 29Q12 16 25 16Q38 16 41 30M17 30Q18 16 25 16Q32 16 34 30M25 16V30M12 24Q23 21 39 24','b0ebfa',1);
      rect(9,29,34,3,'313958');rect(10,29,32,1,light);windowRow(11,31,10,gold);
      path('21 33V27H30V33L34 36H16Z','18263e');rect(22,27,7,2,light);rect(23,29,5,3,'f79039');rect(24,29,3,2,cream);
      line('18 35H33M21 33H30',steel);break;
    }
    case 'planets':{
      star(9,9,light);star(42,31,'90bbff');rect(39,4,1,1,white);rect(15,32,1,1,light);
      group('rotate(-21 27 20)');
      oval(27,20,25,8,'','985a35',4);oval(27,20,25,8,'','ffca72',2);oval(27,20,21,6,'','cf9157');
      oval(27,20,15,15,'7e3e46',ink,2);
      oval(26,19,14,14,'d17948');oval(24,17,12,12,'ffbb64');
      path('14 13Q20 5 31 6L36 10Q23 8 14 14Z','ffdf9b');
      path('12 18Q24 12 40 16L39 13Q25 9 13 15Z','e79147');
      path('12 18Q24 15 41 17V20Q25 17 12 22Z','ffdc90');
      path('13 24Q28 20 41 23L40 26Q26 23 15 27Z','a95743');
      path('17 30Q24 27 36 29L33 31L20 32Z','f7a857');
      oval(21,20,3,1,'c1673f');line('14 14Q18 7 26 6',cream,2);
      line('2 20C2 31 52 31 52 20','683843',5);line('2 19C2 30 52 30 52 19','ffbf6a',3);
      line('2 19C2 29 52 29 52 19',cream);line('6 20C6 27 48 27 48 20','efad69');
      end();break;
    }
    case 'fleets':{
      star(40,6,steel);star(9,14,blue);
      path('18 24L1 35L17 32L11 39L29 30Z','184da1');path('18 26L4 34L20 30L14 36L26 29Z','37cdfc');
      path('18 27L10 32L20 29L19 32L25 29Z',white);
      path('10 22L15 17L13 7L20 9L29 15L41 11L52 9L47 16L36 24L33 33L17 36L19 29L12 29Z','384768',ink,2);
      path('13 8L19 10L30 16L20 21Z','8aa4c9');path('13 8L20 10L28 15L22 14Z',white);
      path('12 22L30 15L51 10L44 17L24 27L17 27Z','91a8c7');
      path('12 22L28 15L51 10L34 16L18 23Z','e0f3fa');
      path('18 27L44 17L33 25L23 30Z','486793');
      path('23 25L35 21L33 32L18 36Z','6485a9');path('24 25L34 22L30 27L18 35Z',light);
      path('19 35L31 29L34 23L33 31Z','304c77');
      path('25 15L29 11L36 10L41 13L33 16L25 18Z','263858',ink);
      path('27 15L30 12L35 11L38 13L31 15Z','26c8ef');line('30 12L35 11',white);
      path('12 23L17 22L21 26L19 29L14 29Z','1e2b49',ink);line('13 25L17 28',cyan,2);
      line('21 30L28 27M17 17L21 16','f19844',2);line('37 19L43 16',white);break;
    }
    case 'leaders':{
      path('19 22L16 38L25 34L28 37L29 24Z','8c2033',ink);path('25 23L29 38L34 34L40 36L34 21Z','bc3645',ink);
      path('22 23L19 35L23 32L26 24M29 24L32 34L35 31L33 23','ff6f4f');
      for(const flip of [false,true]){
        group(flip?'translate(54 0) scale(-1 1)':'translate(0 0)');
        line('26 32Q6 29 10 11',brass,2);
        for(const [x,y,a] of [[10,13,-2],[10,18,-17],[12,23,-32],[16,27,-50],[21,30,-66]]){
          group('translate('+x+' '+y+') rotate('+a+')');
          path('0 2Q-6 -1 -5 -7Q0 -5 0 2Z',gold,shadow);path('0 2Q0 -5 5 -6Q5 0 0 2Z',brass,shadow);
          line('-4 -6L-1 -1M1 0L4 -5',cream);end();
        }end();
      }
      oval(27,16,13,13,brass,ink,2);oval(27,15,12,12,gold,cream);oval(27,16,10,10,'7f461e',brass);
      oval(27,16,9,9,'244376',cream);
      path('27 7L30 13L37 14L32 18L33 25L27 21L21 25L22 18L17 14L24 13Z',gold,shadow);
      path('27 7V16L17 14L24 13ZM27 16L33 25L27 21ZM27 16L37 14L30 13Z',cream);
      path('27 16L21 25L22 18ZM27 16L32 18L37 14Z',brass);star(20,7,cream);break;
    }
    case 'races':{
      path('8 37L14 30L21 27L19 21Q7 10 15 5Q22 0 33 5L41 10L41 17L46 21L41 23L40 28L34 29L33 33L45 37Z','1d6264',ink,2);
      path('20 23Q5 12 16 5Q28 -1 41 11L38 16L32 18L27 22Z','419e91');
      path('13 11Q17 0 31 5L38 9L28 7L22 10Z','8cdebb');
      path('16 7Q20 2 28 5L22 6L18 9Z','dcfce0');
      path('40 11L38 16L44 21L40 22L39 27L33 28L29 23L34 19Z','69c196');
      path('27 13Q32 12 40 15L39 18Q31 21 27 13Z','071c2b',ink);
      path('31 15Q34 14 39 16L36 18L33 17Z','ffba45');rect(35,15,1,2,ink);rect(33,15,1,1,white);
      path('25 18L14 14L6 9L15 23L22 26Z','2d7e7a',ink);line('9 13L17 17L22 18','93e5b7');
      line('28 21L31 25M39 24H36M17 11L24 13','144551');line('22 21L25 25L25 29','8becc2');
      path('8 37L13 31L20 26L29 33L34 30L45 37Z','5c3c97',ink);
      path('9 37L15 31L20 28L24 33L15 33L12 37Z','9b76cc');
      line('14 31L20 27L29 34L34 31L42 36',gold,2);oval(29,35,3,3,cyan,cream);break;
    }
    case 'info':{
      path('5 5H47L50 8V31H5Z','536d99',ink,2);path('5 5H47L49 8H8V29L5 31Z',light);
      rect(8,8,37,20,ink);rect(10,10,33,16,'0c325d');
      for(let x=14;x<43;x+=5)rect(x,10,1,16,'184e7a');
      for(let y=13;y<26;y+=4)rect(10,y,33,1,'23608a');
      for(let x=11;x<26;x+=4){const n=2+(x-11)/2;rect(x,25-n*1.5,3,n*1.5,'429afe');rect(x,25-n*1.5,3,1,cyan)}
      line('11 19L16 15L20 17L27 11',cream,1.4);
      oval(35,17,6,6,'2d75ba',cyan);oval(35,17,3,6,'','73eafd');line('29 17H41M30 14H40M30 20H40','73eafd');
      rect(29,24,12,1,cyan);rect(46,11,2,4,blue);rect(46,18,2,3,gold);rect(46,24,2,3,cyan);
      path('20 31H34L36 34H44L47 37H8L12 34H18Z',steel,ink);line('12 34H43',light);
      for(let x=15;x<42;x+=3)rect(x,35,2,1,'253965');break;
    }
    case 'science':{
      const paths=[[0,'48c5ff'],[60,'70e8ed'],[-60,'b6baff']];
      for(const [angle,c] of paths){
        group('rotate('+angle+' 27 20)');
        oval(27,20,21,7,'',ink,3);oval(27,20,21,7,'',c,1.5);
        end();
      }
      for(const [x,y,c] of [[5,19,'6bdcff'],[38,37,'6cefeb'],[38,3,'d0b7ff']]){
        oval(x,y,3,3,c,ink);rect(x-1,y-2,2,2,white)
      }
      oval(27,20,7,7,brass,ink);oval(26,19,6,6,gold);oval(25,18,4,4,cream);rect(23,16,3,2,white);star(47,10,light);break;
    }
  } else switch(key) {
    case 'bc':{
      for(const [x,y,n] of [[8,17,4],[16,20,2]]){
        for(let i=0;i<n;i++){
          const b=y-i*3;
          oval(x,b,6,2,brass,shadow);rect(x-6,b-2,12,2,'d88725');
          rect(x-5,b-2,2,3,gold);rect(x-2,b-2,1,3,cream);rect(x+3,b-2,1,3,shadow);
          oval(x,b-2,6,2,gold,shadow);
          line((x-5)+' '+(b-2)+'q2 -3 9 -1',cream);
        }
      }
      oval(8,6,3,1,'de8b2d');star(17,6,cream);break;
    }
    case 'cmd':{
      path('2 4L12 10L22 4V10L12 16L2 10Z',steel,ink);path('2 11L12 17L22 11V17L12 23L2 17Z',blue,ink);
      line('3 6L12 12L21 6M3 13L12 19L21 13',white,2);
      line('4 15L12 21L20 15',light);
      path('12 1L14 4L18 4L15 7L16 10L12 8L8 10L9 7L6 4L10 4Z',gold,brass);line('10 5L12 3L13 5',cream);break;
    }
    case 'food':{
      group('rotate(25 12 12)');
      path('8 17Q5 2 12 1Q19 2 16 17Z','e89017',shadow);
      for(let i=0;i<5;i++)for(let j=0;j<3;j++)rect(8+j*3,3+i*3,2,2,j===0?cream:j===1?'ffd844':'f3a52b');
      path('12 22Q4 18 3 9Q10 11 12 19Q16 10 21 8Q20 19 12 22Z','358b3a','143f29');
      path('12 22Q12 15 20 10L16 17ZM10 18L4 11L9 14Z','a6db55');line('12 19V23','68b33e',2);end();break;
    }
    case 'freight':{
      path('2 6L11 2L22 6V18L12 23L2 18Z','74503c',ink);path('2 6L11 2L22 6L12 11Z','ffbf60');
      path('2 6L12 11V22L2 17Z','d58735');path('12 11L22 6V17L12 22Z','86532e');
      line('3 9L11 13M3 16L11 20M14 13L21 9M14 20L21 16','552c25');
      line('6 4L16 9V20M17 4L7 9V20',steel,2);line('6 4L16 9M17 4L7 9',white);
      line('2 6L12 11L22 6M12 11V22',cream);rect(4,11,2,3,gold);break;
    }
    case 'rp':{
      path('5 3H11V6H10V10L16 19L15 22H2L1 19L6 10V6H5Z','315a87',light);
      path('5 14H11L15 20H2Z','2dd5ec');line('4 18L6 14',white,1.5);rect(5,3,6,2,white);
      path('15 2H21V4H20V11Q25 19 20 21H15Q10 19 16 11V4H15Z','393e7a',light);
      path('14 15H21L22 19L20 21H15L13 19Z','b878f2');rect(15,2,6,2,white);rect(16,16,2,2,'ffdefd');
      rect(7,11,1,1,white);rect(10,17,2,2,cyan);rect(18,9,1,2,white);break;
    }
    case 'pop':{
      for(const [x,y,c] of [[6,8,'658bcc'],[18,8,'48c4b6'],[12,12,'efa849']]){
        path((x-5)+' '+(y+9)+'v-4l3 -3h4l3 3v4Z',c,ink);oval(x,y-1,3.3,4,'e7a069',ink);
        path((x-3)+' '+(y-1)+'v-3l2 -2h3l2 2v2l-2 -1h-3Z','724342');
        line((x-3)+' '+(y+4)+'l3 2l3 -2',white);rect(x-2,y-2,2,2,'ffe4ad');
      }break;
    }
  }
  return '<svg width="'+w+'" height="'+h+'" viewBox="0 0 '+(dock?'54 40':'24 24')+'" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" style="display:inline-block;vertical-align:middle;flex:none;overflow:visible">'+art+'</svg>';
}
function dockIcon(key,px=40){return instrumentCanvas10(key,px,true)}
function meterIcon(key,px=24){return instrumentCanvas10(key,px,false)}
