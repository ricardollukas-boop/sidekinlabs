'use strict';
// A day counts only when the player collects a gift. This is independent of the daily puzzle.
const giftCoins = [5,10,15,20,25,30,50];
function giftProgress(){
 const g=state.gift;
 const valid=Number.isInteger(g?.day)&&Number.isInteger(g?.count)&&g.count>=1&&g.count<=giftCoins.length;
 const date=today(),ready=!valid||date>g.day;
 const index=valid?(ready?g.count%giftCoins.length:g.count-1):0;
 return {ready,date,index,amount:giftCoins[index]}
}
function giftReady(){return giftProgress().ready}
function collectGift(){
 const {ready,date,index,amount}=giftProgress();
 if(!ready)return 0;
 state.gift={day:date,count:index+1};
 state.coins+=amount;
 saved();
 return amount
}
function giftHTML(){
 const {ready,index,amount}=giftProgress();
 const wrapped=svg('0 0 44 44','<g stroke="#7b3622" stroke-width="2.4" stroke-linejoin="round"><path d="M22 15C-5 14 13-8 22 15C31-8 49 14 22 15Z" fill="#ffca3c"/><rect x="6" y="17" width="32" height="23" rx="4" fill="#ed6657"/><rect x="3" y="13" width="38" height="10" rx="3" fill="#ff8775"/><path d="M18 13h8v27h-8Z" fill="#ffe05c"/></g><path d="M8 17h6M10 27v5" stroke="#fff5c9" stroke-width="2.6" stroke-linecap="round"/>','gift-box');
 const items=giftCoins.map((v,i)=>{
  const taken=i<index||(!ready&&i===index),now=ready&&i===index;
  const label=tx('Dia {0}, {1} moedas','Day {0}, {1} coins','Día {0}, {1} monedas',i+1,v)+(taken?tx(', recebido',', collected',', recibido'):now?tx(', disponível',', available',', disponible'):'');
  return '<li class="'+(taken?'gift-past':now?'gift-now':'')+'" aria-label="'+label+'"'+(i===index?' aria-current="step"':'')+'><span aria-hidden="true">'+
   (taken?icon('done'):i===6?wrapped:symbol('coin','gift-coin'))+'</span><b>'+v+'</b></li>'
 }).join('');
 return '<section class="gift-panel" aria-label="'+tx('Presente diário','Daily gift','Regalo diario')+'">'+
  '<div class="gift-top"><div><strong>'+tx('Presente diário','Daily gift','Regalo diario')+'</strong><span>'+tx('Dia {0} de 7','Day {0} of 7','Día {0} de 7',index+1)+'</span></div>'+
  '<button type="button" id="takeGift" aria-label="'+(ready?tx('Resgatar {0} moedas','Collect {0} coins','Recoger {0} monedas',amount):tx('{0} moedas já recebidas','{0} coins already collected','{0} monedas ya recibidas',amount))+'"'+(ready?'':' disabled')+'>'+
  (ready?tx('Resgatar +','Collect +','Recoger +')+amount:icon('done')+tx('Recebido','Collected','Recibido'))+'</button></div>'+
  '<ol class="gift-days">'+items+'</ol>'+
  '<div class="gift-note">'+(!ready&&index===6?tx('Amanhã começa um novo ciclo.','A new cycle starts tomorrow.','Mañana empieza un nuevo ciclo.'):tx('Se pular um dia, seu progresso fica salvo.','If you skip a day, your progress is kept.','Si te saltas un día, tu progreso se guarda.'))+'</div></section>'
}
