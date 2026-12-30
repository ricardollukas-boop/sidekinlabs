/* Faro Fino • ilustração vetorial dos personagens e ferramentas */
const svg=(v,a,cl='')=>'<svg class="'+cl+'" viewBox="'+v+'" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+a+'</svg>';
const icon=k=>svg('0 0 32 32','<g stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">'+({
 sound:'<path fill="currentColor" d="M5 12h4l7-6v20l-7-6H5z"/><path d="M21 11q5 5 0 10m4-15q10 10 0 20"/>',
 mute:'<path fill="currentColor" d="M5 12h4l7-6v20l-7-6H5z"/><path d="m22 12 7 8m0-8-7 8"/>',
 prevDog:'<path d="m20 6-10 10 10 10" stroke-width="5"/>',
 nextDog:'<path d="m12 6 10 10-10 10" stroke-width="5"/>',
 undo:'<path d="M12 6 5 13l7 7M6 13h12c11 0 12 13 2 13h-5"/>',
 help:'<path d="M9.5 10a6.5 5.8 0 1 1 10 5c-2.5 1.4-3.5 2-3.5 5" stroke-width="4.6"/><circle cx="16" cy="26" r="1" fill="currentColor"/>',
 close:'<path d="M7 7l18 18M7 25 25 7"/>',
 grid:'<g stroke="none" fill="currentColor">'+[4,17].map(x=>[4,17].map(y=>'<rect x="'+x+'" y="'+y+'" width="11" height="11" rx="3"/>').join('')).join('')+'</g>',
 done:'<path d="m6 16 7 7 13-14" stroke-width="5"/>',
 lock:'<rect fill="currentColor" x="7" y="14" width="18" height="13" rx="4"/><path d="M10 15v-4a6 6 0 1 1 12 0v4"/>',
 bulb:'<path d="M12 22C12 18 7 18 7 12a9 9 0 0 1 18 0c0 6-5 6-5 10z" fill="#ffda45" stroke="#704321" stroke-width="2.5"/><path stroke="#704321" d="M13 26h6m-4 3h2"/><path d="M12 12q0-3 3-4" stroke="white" />',
 X:'<path d="M7 7l18 18M7 25 25 7" stroke="#9f3547" stroke-width="9"/><path d="M7 6l18 18M7 24 25 6" stroke="#ff7570" stroke-width="5"/>'
})[k]+'</g>');
const paw=svg('0 0 50 50','<g fill="currentColor"><ellipse cx="9" cy="21" rx="5" ry="7" transform="rotate(-24 9 21)"/><ellipse cx="19" cy="12" rx="5" ry="7.3" transform="rotate(-10 19 12)"/><ellipse cx="32" cy="12" rx="5" ry="7.3" transform="rotate(11 32 12)"/><ellipse cx="42" cy="21" rx="5" ry="7" transform="rotate(24 42 21)"/><path d="M25 20C18 20 5 35 10 41Q13 46 22 43Q25 42 29 43Q43 48 41 36Q35 20 25 20"/></g>','paw');
const bone=svg('0 0 86 86','<g transform="rotate(-37 43 43)"><path d="M22 31Q21 19 13 19C1 19-3 35 6 42C-4 54 4 66 14 65Q22 65 23 54H63C64 66 75 69 81 61Q88 52 80 43C89 34 85 20 74 20Q66 20 63 31Z" stroke="#63381c" stroke-width="4.5" fill="#efbf78" stroke-linejoin="round"/><path d="M5 31C7 18 18 20 20 31Q20 34 24 34H64Q66 34 67 30C73 12 90 30 78 40Q75 42 78 45C87 57 67 66 65 53Q65 49 61 49H23Q19 49 19 54C16 63 0 56 8 45Q13 41 8 38Q5 36 5 31" fill="#fff9da"/><path d="M10 31q0-5 4-5M24 38h29M70 31q1-5 5-4" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>','bone');
// Nome do jogo em inglês e espanhol, com o mesmo contorno em camadas do logotipo original.
function wordmark(a,b){
 const wide={I:19},letters=[...a,...b],total=letters.reduce((w,c)=>w+(wide[c]||31),0)+16;
 let x=(341-total)/2,shapes=letters.map((c,i)=>{
  const w=wide[c]||31,cx=x+w/2,mid=(letters.length-1)/2,t=(i-mid)/mid;
  x+=w;if(i===a.length-1)x+=16;
  return (color,sw,offset)=>'<text transform="translate('+cx.toFixed(1)+' '+(59+7*t*t+offset).toFixed(1)+') rotate('+(t*6).toFixed(1)+')" text-anchor="middle" stroke="'+(color||(i<a.length?'#fffdf2':'#ffdf51'))+'" stroke-width="'+(sw+2.4)+'" fill="'+(color||(i<a.length?'#fffdf2':'#ffdf51'))+'">'+c+'</text>'
 });
 return svg('0 0 341 82','<g font-family="Nunito,sans-serif" font-weight="700" font-size="46" stroke-linejoin="round">'+[['#203650',10,6],['#24476a',9,1],['#24476a',8,0],['#df9444',2.2,3],['',2.2,0]].map(v=>shapes.map(f=>f(...v)).join('')).join('')+'</g>','logo')
}
function logotype(){
 if(LANG!=='pt')return wordmark(...(LANG==='en'?['BONE','SLEUTH']:['BUEN','OLFATO']));
 const glyphs={F:'M4 0H34V10H13V19H28V29H13V46H1V4Q1 0 4 0',A:'M0 46 11 3Q12 0 16 0H24Q27 0 28 4L39 46H26L24 37H14L12 46ZM16 27H22L19 13Z',R:'M2 46V3Q2 0 6 0H20C40 0 41 23 30 28L39 46H25L18 31H14V46ZM14 10V22H19C27 22 27 10 19 10Z',O:'M20 0Q39 0 39 23Q39 46 20 46Q1 46 1 23Q1 0 20 0M20 11C11 11 11 35 20 35C29 35 29 11 20 11Z',I:'M1 0H15V46H1Z',N:'M2 46V0H15L28 22V0H40V46H28L14 23V46Z'};
 let x=13;
 let shapes=[...'FAROFINO'].map((g,i)=>{
 const t='translate('+x+' '+[16,11,9,7,7,9,11,15][i]+') rotate('+[-7,-4,-2,-1,1,2,3,6][i]+' 18 23)';
 x+=[36,40,39,61,37,18,43,39][i];
 return (c,sw,offset)=>'<path transform="translate(0 '+offset+') '+t+'" d="'+glyphs[g]+'" stroke="'+(c|| (i<4?'#fffdf2':'#ffdf51'))+'" stroke-width="'+sw+'" fill="'+(c||(i<4?'#fffdf2':'#ffdf51'))+'"/>';
 });
 return svg('0 0 341 82','<g stroke-linejoin="round" fill-rule="evenodd">'+[['#203650',13,6],['#24476a',12,1],['#24476a',10,0],['#df9444',2.6,3],['',2.6,0]].map(v=>shapes.map(f=>f(...v)).join('')).join('')+'</g>','logo');
}
