// All lengths use metres along the diagonal, not progress on the long loop.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
export function boostCourse(cut,config,sample){
 const L=cut.distance,a=cut.point(0),entry=sample(cut.begin);
 // For nearly tangent forks use the road a few metres beyond the split
 // to determine on which side the shortcut actually departs.
 const ref=sample(cut.begin+Math.min(12,L*.38));
 const side=Math.sign((a.x-ref.x)*a.rx+(a.z-ref.z)*a.rz)||Math.sign(a.dx*entry.rx+a.dz*entry.rz)||1;
 const v=config.variant,base=cut.base;
 const height=clamp(L*.072+v*.105,1.97,3.9);
 const span=clamp(L*.308+v*.23,8,20.5);
 const lip=(L-span)*.488,end=lip+span;
 // Keep the plastic raised sections completely clear of the safe line.
 const shortLiving=config.env==='living'&&v===2,shortBath=config.env==='bathroom'&&v===1;
 const start=lip*(shortLiving?.753:shortBath?.632:.53);
 const flat=end+Math.min(4.85,(L-end)*.225);
 const down=end+(L-end)*(shortLiving?.579:shortBath?.557:.634);
 function y(d){
  if(d<=start||d>=down)return base;
  if(d<lip){
   const u=(d-start)/(lip-start);return base+height*u*(.58+.42*u)
  }
  return base+height*(1-ease((d-flat)/(down-flat)))
 }
 function floor(d){return base+height*ease((d-lip-span*.43)/(span*.57))}
 const apex=1.55+span*.094+v*.12;
 const goal=[53,59,65][v],reach=span+Math.min(1.36,(flat-end)*.42);
 function arc(d){const u=clamp((d-lip)/reach,0,1);return height+base+apex*4*u*(1-u)}
 return {start,lip,end,flat,down,height,span,side,y,floor,goal,apex,reach,arc}
}
