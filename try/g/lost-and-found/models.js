function modelBags(id,k) {
  const {box,ball,rod,ring,disk,poly,group,mat,stitch,cord}=k;
  const tube=cord;
  const gold='#efaa37', lightGold='#ffe497', burnt='#a75518', cream='#fff0c9', ivory='#fffcf4',
        steel='#c7dbfa', darkSteel='#697094', coal='#35304b', ink='#331930', leather='#a84b20',
        tan='#dc8240', chestnut='#743220', scarlet='#ff1639', salmon='#ff6a84', sun='#ffdc22';
  const both=fn=>{fn(-1);fn(1)};
  // A rounded welt and a separate row of recessed needle marks.
  function frame(x,y,z,w,h,r){
    const path=[];
    for(let i=0;i<4;i++){
      const a=Math.PI*.5*i, cx=x+(i===0||i===3?1:-1)*(w/2-r), cy=y+(i<2?1:-1)*(h/2-r);
      for(let j=0;j<4;j++)path.push([cx+r*Math.cos(a+j*Math.PI/6), cy+r*Math.sin(a+j*Math.PI/6), z]);
    }
    path.push(path[0]);
    return path;
  }
  function thread(path,step=.127,c='#ffe5af',r=.011){
    mat('cloth',()=>stitch(path,r,c,step));
  }
  function arc(x,y,z,w,h,r,c){
    const path=[];
    for(let j=0;j<=12;j++){
      const a=j*Math.PI/12;
      path.push([x-w*Math.cos(a),y-h*Math.sin(a)**.63,z]);
    }
    cord(path,r,c);
  }
  function button(x,y,z,r,c=gold,edge=burnt){
    mat(edge==='#c4d5f0'?'steel':'gold',()=>{
      disk(x,y,z,r,.055,edge);
      ball(x,y,z+.031,r*.91,r*.91,.047,c);
    });
  }
  function pull(x,y,z,scale=1,c=gold){
    mat(c===steel?'steel':'gold',()=>{
      box(x,y,z,.12*scale,.107*scale,.11,.029,c);
      group(x-.023,y+.136*scale,z+.053,0,0,.18,()=>{
        poly([[-.037,-.122],[.037,-.122],[.055,.076],[.025,.116],[-.033,.116],[-.055,.076]].map(p=>p.map(v=>v*scale)),0,.056,c);
        disk(0,.049*scale,.032,.025*scale,.009,c===steel?darkSteel:burnt);
        cord([[-.026,-.091,.031],[-.041,.067,.031]],.008,lightGold);
      });
    });
  }
  function buckle(x,y,z,size,c=gold){
    mat('gold',()=>{
      cord(frame(x,y,z,.96*size,.808*size,.179*size),.10*size,c);
      cord([[x,y-.435*size,z],[x,y-.38*size,z+.10*size],[x,y+.075*size,z+.10*size]],.072*size,lightGold);
      cord([[x-size*.327,y-.416*size,z+.068*size],[x+size*.208,y-.416*size,z+.068*size]],.023*size,lightGold);
    });
  }
  function lock(x,y,z,c=gold,s=1){
    ring(x,y-.146*s,z,.16*s,.197*s,.058*s,c);
    box(x,y,z+.031,.51*s,.398*s,.19,.064,c);
    disk(x,y-.039*s,z+.136,.065*s,.026,ink);
    poly([[x-.028*s,y-.032*s],[x+.028*s,y-.032*s],[x+.05*s,y+.105*s],[x-.05*s,y+.105*s]],z+.146,.021,ink);
  }
  function star(x,y,z,r){
    const points=[];
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5, d=i%2?.58*r:r;
      points.push([x+Math.sin(a)*d,y-Math.cos(a)*d]);
    }
    poly(points,z,.113,'#e98606');
    poly(points.map(([px,py])=>[x+.93*(px-x),y+.93*(py-y)]),z+.066,.076,sun);
  }
  function heart(x,y,z,r){
    const pts=[];
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16;
      pts.push([x+Math.pow(Math.sin(a),3)*r,y-r*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+2)/16]);
    }
    poly(pts,z,.12,'#cd0831');
    poly(pts.map(([px,py])=>[x+.93*(px-x),y+.93*(py-y)]),z+.066,.071,scarlet);
    ball(x-.52*r,y-.51*r,z+.106,r*.16,r*.074,.018,'#ffa79a');
  }
  function flower(x,y,z,r,c){
    for(let i=0;i<6;i++)group(x,y,z,0,0,i*Math.PI/3,()=>ball(0,-.59*r,0,.305*r,.463*r,.09,c));
    button(x,y,z+.084,.375*r,sun,'#f4800c');
  }
  function bear(x,y,z){
    // Cream embroidered border around the bear on the pocket.
    group(x,y,z,0,0,0,()=>{
      mat('felt',()=>{
        both(s=>ball(.262*s,-.212,0,.167,.166,.043,cream));
        ball(0,0,0,.402,.333,.046,cream);
        both(s=>{
          ball(.262*s,-.212,.035,.134,.134,.047,'#b55e2c');
          ball(.262*s,-.212,.077,.083,.082,.028,'#7f4229');
        });
      });
      mat('fur',()=>{
        ball(0,0,.048,.36,.295,.082,'#d58a44');
        ball(0,.095,.124,.19,.138,.048,'#ffe1a7');
      });
      mat('glass',()=>{
        both(s=>{
          ball(.145*s,-.033,.122,.042,.048,.031,ink);
          disk(.145*s-.011,-.047,.154,.012,.002,ivory);
        });
        ball(0,.05,.173,.065,.047,.026,'#482522');
      });
      both(s=>cord([[0,.072,.175],[0,.115,.173],[.043*s,.145,.17],[.082*s,.137,.163]],.013,'#57291b'));
    });
  }
  function moon(x,y,z){
    const p=[];
    for(let i=0;i<=22;i++){
      const a=-1.36-4.2*i/22;
      p.push([x+.39*Math.cos(a),y+.39*Math.sin(a)]);
    }
    for(let i=1;i<16;i++){
      const a=1.361+2.92*i/16;
      p.push([x+.225+.345*Math.cos(a),y-.065+.345*Math.sin(a)]);
    }
    poly(p,z,.125,sun);
  }
  const backpacks={
    0:['blue','bear'],1:['blue','star'],2:['red','flower'],3:['yellow','heart'],4:['violet','moon'],
    25:['red','star'],26:['yellow','bear'],27:['blue','heart'],28:['violet','flower']
  };
  if(backpacks[id]){
    const [fabric,badge]=backpacks[id];
    const [base,front,piping,seam]={
      blue:['#087dc0','#3ba9eb','#a7e3ff','#07457b'],
      red:['#c42335','#eb3745','#ffb39e','#841532'],
      yellow:['#e99414','#ffbd2a','#fff0a7','#ab5410'],
      violet:['#7435bb','#9e60d5','#e8c9ff','#4c216f']
    }[fabric];
    mat('cloth',()=>{
      both(s=>{
        ring(s*.442,.015,-.389,.25,.681,.103,seam);
        ring(s*.442,.015,-.441,.245,.675,.08,base);
        box(.693*s,.44,-.049,.286,.558,.517,.136,base);
        box(.689*s,.236,-.048,.307,.109,.543,.05,front);
        cord([[.689*s,.237,.228],[.779*s,.237,.199],[.838*s,.237,.108],[.838*s,.237,-.139]],.014,piping);
      });
      ring(0,-.802,-.046,.23,.191,.087,seam);
      ring(0,-.806,-.017,.221,.193,.067,front);
      box(0,.054,-.048,1.48,1.722,.84,.406,base);
      box(0,.089,.132,1.405,1.618,.556,.275,seam);
      box(0,.091,.183,1.35,1.592,.534,.264,front);
      box(0,.321,.382,1.306,1.121,.354,.172,seam);
      box(0,.333,.405,1.273,1.078,.36,.162,base);
      box(0,.313,.46,1.242,1.054,.295,.147,front);
      box(0,.058,.539,1.272,.713,.186,.093,seam);
      box(0,.031,.555,1.261,.697,.198,.099,front);
      cord([[-.576,.091,.64],[-.568,.245,.646],[-.546,.297,.65],[-.492,.323,.65],[.492,.323,.65],[.546,.297,.65],[.568,.245,.646],[.576,.091,.64]],.016,piping);
    });
    // Brass zipper on the arched main compartment, with contrasting teeth.
    const zipper=[[-.67,.124,.255],[-.67,-.369,.255],[-.651,-.493,.247],[-.578,-.588,.249],[-.455,-.674,.244],
      [-.315,-.7,.237],[.315,-.7,.237],[.455,-.674,.244],[.578,-.588,.249],[.651,-.493,.247],[.67,-.369,.255],[.67,.124,.255]];
    mat('gold',()=>{
      cord(zipper,.042,burnt);
      cord(zipper.map(([x,y,z])=>[x,y,z+.023]),.029,gold);
      stitch(zipper.map(([x,y,z])=>[x,y,z+.046]),.016,lightGold,.079);
    });
    thread([[-.51,-.284,.429],[-.51,-.413,.431],[-.45,-.51,.426],[-.343,-.565,.409],[.343,-.565,.409],[.454,-.516,.427],[.51,-.413,.431],[.51,-.284,.429]],.11,piping,.012);
    pull(-.465,-.661,.348,1.08);
    thread([[-.39,.743,.603],[.39,.743,.603]],.109,piping,.013);
    both(s=>{
      const x=s*.468;
      mat('leather',()=>{
        box(x,.415,.663,.176,.592,.068,.033,'#75381c');
        box(x,.416,.686,.155,.57,.062,.031,'#be682f');
        box(x,.29,.712,.16,.336,.045,.022,'#d88f47');
      });
      buckle(x,.423,.76,.232);
      disk(x,.588,.722,.019,.012,chestnut);
      disk(x,.644,.722,.018,.012,chestnut);
      mat('gold',()=>disk(x,.205,.735,.028,.025,lightGold));
    });
    if(badge==='bear')bear(0,.024,.667);
    if(badge==='star')star(0,.028,.673,.354);
    if(badge==='heart')heart(0,.033,.671,.339);
    if(badge==='flower')flower(0,.036,.674,.325,ivory);
    if(badge==='moon')moon(.057,.012,.666);
    return true;
  }
  if([5,7,9].includes(id)){
    const [body,shade,strap,corners,handle]={
      5:['#eb2840','#9d1432','#ffe3a8','#ec9433',leather],
      7:['#14aa78','#05624f','#a04c24','#cf7733',leather],
      9:['#1f61d9','#16358b','#ffe8cb','#fff4e2','#255cc6']
    }[id];
    mat('leather',()=>{
      box(0,.096,0,2.125,1.405,.8,.152,shade);
      box(0,.096,-.113,2.137,1.42,.606,.156,body);
      box(0,.096,.336,2.14,1.418,.227,.108,body);
    });
    arc(0,-.61,0,.375,.273,.085,handle);
    both(s=>{
      box(s*.375,-.62,0,.238,.123,.29,.045,gold);
      if(id===9){
        box(s*.845,.099,0,.16,1.448,.886,.046,strap);
        box(s*.844,-.09,.482,.2,.285,.117,.043,gold);
        box(s*.844,-.105,.549,.112,.174,.05,.021,lightGold);
      }else{
        mat('leather',()=>box(s*.562,.099,0,.258,1.468,.957,.074,strap));
        buckle(s*.562,-.057,.52,.347);
        button(s*.562,.272,.506,.046);
      }
      both(t=>{
        box(s*.918,.1+t*.563,.378,.303,.295,.192,.083,corners);
        disk(s*.93,.1+t*.563,.48,.039,.03,id===9?darkSteel:burnt);
      });
    });
    mat('leather',()=>cord(frame(0,.096,.443,1.984,1.268,.125),.023,shade));
    thread(frame(0,.096,.45,1.868,1.15,.099),.125,id===9?'#9dc5ff':id===7?'#84e6b6':'#ff9987');
    both(s=>{
      if(id!==9){
        both(t=>thread([[.562*s+t*.079,-.539,.478],[.562*s+t*.079,.751,.478]],.112,id===7?'#ffcc84':'#b97942',.009));
        mat('leather',()=>poly([[s*.562-.096,.175],[s*.562+.096,.175],[s*.562+.096,.441],[s*.562,.526],[s*.562-.096,.441]],.486,.022,id===7?'#b96a3c':'#ffeabe'));
        disk(s*.562,.424,.499,.021,.008,burnt);
      }
      both(t=>mat('gold',()=>disk(s*.93,.1+t*.563,.498,.025,.009,lightGold)));
    });
    if(id===9){
      box(0,-.098,0,2.177,.083,.93,.04,strap);
      box(0,-.091,.47,.312,.266,.121,.052,gold);
      box(0,-.07,.526,.211,.235,.09,.04,lightGold);
    }
    return true;
  }
  if([6,8,75,76].includes(id)){
    const [body,shine,shade,handle]={
      6:['#ffbf0d','#ffdd22','#d38108',coal],
      8:['#ff6695','#ff93bd','#b72d61',salmon],
      75:['#ff690d','#ff921f','#b13416','#ff6c10'],
      76:['#964adb','#bd7cff','#602298','#622f83']
    }[id];
    both(s=>{
      box(s*.284,-.861,-.258,.094,.495,.104,.034,steel);
      box(s*.284,-.739,-.258,.127,.27,.133,.032,darkSteel);
      both(t=>{
        box(s*.46,.805,t*.219,.16,.234,.129,.051,coal);
        disk(s*.46,.912,t*.257,.137,.158,coal);
        disk(s*.46,.912,t*.257+.078,.075,.026,darkSteel);
      });
    });
    box(0,-1.114,-.255,.803,.186,.238,.089,handle);
    mat('steel',()=>both(s=>{
      box(.283*s,-.81,-.25,.166,.101,.166,.031,steel);
      disk(.46*s,.912,.348,.052,.031,steel);
      cord([[.284*s-.013,-1.051,-.201],[.284*s-.013,-.826,-.201]],.012,ivory);
    }));
    mat('enamel',()=>{
      box(0,.048,0,1.472,1.553,.856,.197,shade);
      box(0,.048,-.217,1.49,1.576,.467,.212,body);
      box(0,.048,.27,1.493,1.58,.422,.204,body);
      box(0,.048,.393,1.373,1.477,.23,.113,shine);
      if(id!==76){
        for(let i=-2;i<=2;i++){
          box(i*.24,.055,.5,.131,1.227,.083,.041,body);
          box(i*.24-.016,.053,.522,.079,1.201,.063,.03,shine);
        }
      }
    });
    mat('steel',()=>cord(frame(0,.048,.014,1.475,1.569,.215),.04,id===6?gold:steel));
    mat('enamel',()=>cord(frame(0,.048,.483,1.338,1.418,.173),.027,body));
    mat('steel',()=>both(s=>both(t=>{
      const x=.583*s,y=.048+t*.635;
      group(x,y,.492,0,0,0,()=>{
        poly([[-.169*s,.072*t],[-.019*s,-.076*t],[.091*s,-.089*t],[.084*s,.021*t],[.019*s,.088*t]],0,.057,id===6?gold:steel);
        disk(.018*s,.011*t,.027,.024,.016,shade);
      });
    })));
    box(.746,.063,.029,.11,.406,.184,.051,shade);
    if(id===75){
      group(.296,-.35,.559,0,0,.19,()=>{
        mat('leather',()=>box(0,0,0,.354,.268,.067,.033,'#954725'));
        box(0,0,.03,.273,.195,.024,.01,'#ffecb1');
        both(s=>cord([[-.092,s*.032,.044],[.091,s*.032,.044]],.012,'#b97d45'));
      });
    }
    if(id===6)flower(0,.05,.594,.385,'#ff417a');
    if(id===8)heart(0,.061,.603,.411);
    if(id===76){
      both(s=>ball(s*.25,.119,.532,.206,.182,.094,ivory));
      ball(-.029,-.004,.556,.239,.251,.113,ivory);
      ball(.045,.147,.534,.272,.174,.086,ivory);
      both(s=>both(t=>{
        cord([[s*.394,t*.353,.519],[s*.394,t*.443,.519]],.014,'#ffdbaa');
        cord([[s*.348,t*.4,.519],[s*.437,t*.4,.519]],.014,'#ffdbaa');
      }));
    }
    return true;
  }
  if(id===21||id===30){
    const red=id===21, body=red?'#e22238':'#0aa66a', dark=red?'#8f112d':'#0a664b';
    mat('leather',()=>{
      box(0,0,-.202,1.473,1.89,.144,.069,dark);
      box(.009,0,0,1.382,1.77,.393,.103,cream);
      box(.018,0,.013,1.39,1.778,.045,.017,'#edc690');
      poly([[-.519,.736],[-.297,.736],[-.297,1.118],[-.406,1.018],[-.519,1.118]],.135,.043,scarlet);
      box(0,0,.233,1.47,1.889,.152,.073,body);
      box(-.66,0,0,.217,1.888,.586,.107,dark);
      box(.023,0,.311,1.257,1.717,.036,.017,lightGold);
      box(.023,0,.332,1.208,1.659,.033,.015,body);
      both(s=>both(t=>{
        disk(.024+s*.53,t*.745,.352,.058,.037,gold);
        disk(.024+s*.433,t*.745,.352,.022,.035,lightGold);
        disk(.024+s*.53,t*.648,.352,.022,.035,lightGold);
      }));
    });
    box(.713,.029,.075,.181,.411,.676,.069,red?dark:leather);
    box(.418,.029,.407,.743,.422,.129,.059,red?dark:leather);
    box(.433,.029,.472,.617,.291,.025,.012,red?body:tan);
    thread(frame(.022,0,.353,1.096,1.546,.089),.134,red?'#ffb38f':'#9ce08e');
    both(s=>both(t=>cord([[-.729,t*.61+s*.031,.268],[-.58,t*.61+s*.031,.268]],.017,gold)));
    lock(.09,.077,.542,gold,1.05);
    return true;
  }
  if(id===23||id===39){
    const yellow=id===23, c=yellow?'#ffb317':'#c5d6ed', accent=yellow?lightGold:ivory, edge=yellow?'#de7920':'#8692b5';
    mat(yellow?'gold':'steel',()=>{
      group(0,0,0,0,0,.544,()=>{
        rod(0,-.467,0,0,1.112,0,.117,c);
        if(yellow){
          const p=[];
          for(let i=0;i<=45;i++){
            const a=i*Math.PI*2/45, r=.371+.124*Math.cos(3*a);
            p.push([Math.sin(a)*r,-.754-Math.cos(a)*r,0]);
          }
          cord(p,.113,c,10);
          cord(p.map(([x,y])=>[x,y,.099]),.025,accent);
          both(s=>disk(s*.362,-.577,.1,.051,.035,lightGold));
        }else{
          ring(0,-.754,0,.418,.353,.121,c);
          ring(0,-.754,.066,.418,.353,.062,accent);
        }
        for(const [y,r] of [[-.35,.175],[-.226,.145],[.356,.143],[1.068,.135]]){
          rod(0,y-.059,0,0,y+.059,0,r,edge);
          rod(0,y-.049,0,0,y+.036,0,r+.004,c);
        }
        box(-.078,.768,0,.284,.55,.176,.036,c);
        box(-.262,.585,0,.333,.159,.182,.032,c);
        box(-.281,.966,0,.384,.164,.182,.034,c);
      });
    });
    return true;
  }
  if(id===24||id===40){
    const wood=id===24, body=wood?'#ab4820':'#2349af',lid=wood?'#d87335':'#3260e1',dark=wood?'#70311e':'#172166',
      metal=wood?'#f8a81c':'#c4d5f0', shine=wood?lightGold:ivory;
    mat(wood?'wood':'enamel',()=>{
      box(0,.195,0,1.982,.968,1.123,.075,body);
      rod(-.999,-.257,0,.999,-.257,0,.557,lid);
    });
    for(const x of [-.41,.41]){
      const p=[];
      for(let j=0;j<=10;j++){
        const a=j*Math.PI/10;
        p.push([x,-.257-.554*Math.sin(a),.554*Math.cos(a)]);
      }
      cord(p,.013,dark);
      cord([[x,-.214,.56],[x,.553,.56]],.013,dark);
    }
    for(const x of [-.742,.742]){
      rod(x-.103,-.257,0,x+.103,-.257,0,.603,metal);
      box(x,.185,0,.207,1.019,1.19,.044,metal);
      for(const y of [-.16,.523])button(x,y,.6,.045,shine,metal);
    }
    box(0,-.236,0,2.019,.112,1.174,.032,dark);
    box(0,-.296,0,2.063,.135,1.208,.035,metal);
    box(0,.599,0,2.042,.166,1.195,.032,metal);
    box(0,.139,.558,.672,.563,.092,.041,dark);
    cord(frame(0,.139,.603,.642,.53,.056),.016,shine);
    lock(0,.107,.678,metal,1.127);
    both(s=>both(t=>{
      box(s*.902,.165+t*.406,.567,.248,.226,.147,.039,metal);
      disk(s*.902,.165+t*.406,.641,.041,.031,shine);
    }));
    return true;
  }
  if(id===63){
    const edge='#00757c',body='#05c4c4',top='#24dfce';
    mat('leather',()=>{
      box(-.069,0,-.147,1.927,1.537,.236,.111,edge);
      box(-.087,0,-.013,1.842,1.38,.106,.049,cream);
      box(-.067,0,.087,1.922,1.472,.236,.116,body);
      box(-.867,0,.015,.333,1.511,.483,.16,body);
      box(-.048,0,.186,1.757,1.327,.095,.045,edge);
      box(-.048,0,.224,1.686,1.251,.079,.037,top);
      thread(frame(-.048,0,.264,1.527,1.095,.089),.14,cream,.016);
      thread(frame(.569,0,.429,.739,.451,.113),.105,cream,.012);
      box(.866,0,.029,.271,.598,.553,.13,edge);
      box(.561,0,.292,.881,.633,.197,.098,edge);
      box(.569,0,.345,.827,.563,.171,.084,body);
    });
    button(.429,0,.433,.192);
    ball(.377,-.06,.513,.061,.031,.017,lightGold);
    return true;
  }
  if(id===64){
    const edge='#ad1333';
    mat('leather',()=>{
      ball(0,.121,0,1.027,.73,.517,edge);
      ball(0,-.317,0,.716,.441,.426,edge);
      both(s=>{
        group(s*.458,.133,0,0,0,-s*.36,()=>{
          ball(0,0,0,.478,.735,.561,'#e81535');
          ball(-s*.209,0,.348,.231,.581,.205,'#c20727');
        });
      });
      ball(0,.116,.158,.567,.749,.512,scarlet);
    });
    // Cream saddle stitches laid against the two curved purse gussets.
    both(s=>{
      const contour=[];
      for(let i=0;i<=16;i++){
        const y=i/16*1.057-.39, x=.244+.084*Math.sin(i/16*Math.PI);
        const z=.158+.512*Math.sqrt(1-(x/.567)**2-((y-.116)/.749)**2);
        contour.push([s*x,y,z]);
      }
      thread(contour,.101,'#ffafb0',.012);
    });
    mat('gold',()=>{
      disk(0,.072,.661,.175,.049,burnt);
      disk(0,.072,.696,.15,.037,gold);
      disk(0,.072,.727,.113,.025,lightGold);
      poly([[-.063,.073],[0,-.019],[.063,.073],[0,.161]],.748,.017,'#ac451c');
    });
    const p=[[-.766,-.187],[-.723,-.441],[-.41,-.699],
      [.41,-.699],[.723,-.441],[.766,-.187]];
    both(s=>mat('gold',()=>tube(p.map(([x,y])=>[x,y,.125*s]),.091,s>0?gold:burnt)));
    both(s=>{
      rod(.121*s,-.691,0,.151*s,-.939,0,.061,burnt);
      ball(.153*s,-.922,0,.152,.155,.151,gold);
      ball(.153*s-.04,-.971,.135,.045,.032,.018,lightGold);
      button(.753*s,-.197,.178,.064,lightGold,gold);
    });
    return true;
  }
  if(id===71){
    const blue='#0e6de9';
    arc(0,-.57,-.092,.387,.294,.101,scarlet);
    both(s=>box(s*.386,-.56,-.086,.287,.124,.312,.058,gold));
    box(0,.457,0,1.953,.663,1.042,.212,'#e4133f');
    box(0,.52,.022,1.873,.531,1.056,.222,scarlet);
    box(0,-.096,0,1.962,1.003,1.121,.28,blue);
    box(0,-.114,.466,1.768,.821,.259,.128,'#1e9bff');
    box(0,.309,0,2.023,.125,1.179,.06,cream);
    thread(frame(0,-.114,.596,1.498,.58,.106),.126,'#9adaff');
    star(0,-.086,.645,.358);
    box(0,.38,.6,.481,.364,.166,.059,burnt);
    box(0,.369,.652,.451,.321,.121,.059,gold);
    box(0,.396,.712,.349,.097,.061,.03,sun);
    return true;
  }
  if(id===73){
    const body='#03b8b5',edge='#006b76',flap='#17ddce';
    ring(0,-.808,-.176,.267,.187,.073,leather);
    both(s=>{
      ring(s*.519,.016,-.431,.186,.766,.125,edge);
      ring(s*.519,.016,-.482,.178,.765,.095,body);
      box(.728*s,.473,-.048,.347,.666,.645,.162,edge);
      box(.728*s,.47,-.044,.358,.501,.66,.164,body);
      box(.734*s,.347,-.026,.355,.105,.67,.049,tan);
    });
    mat('cloth',()=>{
      box(0,.052,0,1.448,1.706,.849,.254,edge);
      box(0,.067,.045,1.414,1.649,.861,.241,body);
      box(0,.484,.446,1.156,.649,.417,.163,edge);
      box(0,.48,.489,1.117,.592,.398,.162,body);
      box(0,.321,.631,1.153,.245,.186,.086,flap);
      box(0,-.368,.251,1.483,.962,.742,.247,edge);
      box(0,-.412,.296,1.473,.864,.739,.246,flap);
    });
    thread(frame(0,-.41,.663,1.102,.501,.155),.113,'#b5f7db');
    thread([[ -.382,.704,.686],[.382,.704,.686]],.103,'#abf9e2');
    mat('gold',()=>ring(0,-.433,.679,.234,.234,.028,gold));
    disk(0,-.433,.664,.251,.068,'#ae2e24');
    disk(0,-.433,.696,.214,.063,'#ff4e42');
    both(s=>{
      box(.371*s,.015,.689,.168,.598,.103,.05,tan);
      buckle(.371*s,.115,.766,.218);
      box(.368*s,.55,.688,.126,.227,.075,.032,leather);
      disk(.368*s,.561,.733,.037,.027,gold);
    });
    return true;
  }
  if(id===74){
    const purple='#9a33d9',dark='#4c197e',belt='#e78aff';
    mat('cloth',()=>{
      box(0,.185,0,2.125,1.164,1.074,.409,dark);
      box(0,.192,.036,2.136,1.095,1.092,.41,purple);
      box(0,.159,.492,1.711,.779,.22,.109,'#b746f1');
    });
    mat('cloth',()=>{
      thread(frame(0,.159,.604,1.55,.573,.137),.098,'#e999ff');
      cord(frame(0,.159,.586,1.672,.749,.155),.021,belt);
    });
    box(0,-.336,.138,1.744,.139,.292,.069,dark);
    box(0,-.389,.136,1.689,.097,.128,.048,steel);
    pull(-.719,-.327,.245,.794,steel);
    both(s=>{
      box(.499*s,.183,.066,.173,1.195,1.204,.082,belt);
      box(.99*s,.159,0,.228,.8,.855,.114,dark);
      ring(.992*s,.088,.438,.092,.12,.037,steel);
      both(t=>thread([[s*.499+t*.052,-.278,.667],[s*.499+t*.052,.661,.667]],.109,'#f9c2ff',.009));
      mat('steel',()=>disk(s*.499,-.162,.671,.036,.02,steel));
    });
    both(s=>{
      tube([[-.5,-.299,s*.424],[-.195,-.838,s*.273],
        [.195,-.838,s*.273],[.5,-.299,s*.424]],.079,belt);
      rod(-.227,-.837,s*.274,.227,-.837,s*.274,.106,dark);
    });
    tube([[-.997,.181,.482],[-.756,.8,.721],[-.329,.815,.746],
      [.245,.668,.751],[.92,.349,.625],[1.017,.163,.456]],.084,'#c75eff');
    group(.256,.651,.75,0,0,-.361,()=>box(0,0,0,.732,.245,.195,.095,'#7426be'));
    return true;
  }
  if(id===77||id===83||id===84){
    const handbag=id===77, messenger=id===84;
    const [body,dark,flap,strip]=handbag?['#cd742d','#853f19','#f6a44c','#b65e27']:
      messenger?['#659328','#38572a','#88b529','#ad5923']:['#ff7812','#af3117','#ff952c','#ac491d'];
    const bottom=handbag?.249:.02;
    const y=handbag?.232:0, h=handbag?1.352:1.581, top=y-h/2;
    mat('leather',()=>{
      box(0,y,0,1.934,h,.94,.258,dark);
      box(0,y,.044,1.882,h-.064,.973,.263,body);
      box(0,y+.122,.433,1.754,h-.338,.301,.147,dark);
      box(0,y+.122,.461,1.706,h-.39,.306,.147,body);
      if(handbag){
        both(s=>{
          ball(s*.837,.41,-.018,.227,.455,.431,body);
          arc(0,-.287,s*.238,.436,.698,.087,strip);
          box(.44*s,-.338,.293,.194,.325,.243,.067,strip);
        });
      }
      box(0,(top+bottom)/2,.403,1.933,bottom-top,.542,.209,dark);
      box(0,(top+bottom)/2-.026,.444,1.926,bottom-top-.011,.55,.21,flap);
    });
    const edge=messenger?'#d9d678':'#ffda91';
    mat('leather',()=>cord([[ -.829,bottom-.227,.711],[-.795,bottom-.15,.691],[-.738,bottom-.098,.685],[.738,bottom-.098,.685],[.795,bottom-.15,.691],[.829,bottom-.227,.711]],.021,strip));
    thread([[-.71,bottom-.161,.718],[.71,bottom-.161,.718]],.12,edge,.012);
    thread([[-.65,y+h*.5-.19,.572],[0,y+h*.5-.147,.571],[.65,y+h*.5-.19,.572]],.111,edge,.012);
    if(!messenger){
      disk(0,bottom-.283,.78,.04,.017,gold);
      disk(0,bottom+.39,.68,.023,.017,dark);
      box(0,bottom+.273,.621,.34,handbag?.582:.928,.111,.054,strip);
      box(0,bottom-.146,.719,.34,.497,.115,.052,strip);
      buckle(0,bottom+.038,.816,.441);
      if(handbag)both(s=>{
        box(.442*s,-.309,.511,.152,.325,.4,.055,strip);
        box(.442*s,-.261,.723,.183,.115,.066,.03,gold);
      });
      else {
        box(.946,-.071,.029,.186,.244,.894,.092,strip);
        both(s=>{for(let j=0;j<4;j++)box(s*.702,.126+j*.149,.612,.028,.075,.019,.009,cream);});
      }
    }else{
      both(s=>{
        box(.622*s,.148,.673,.201,.829,.151,.072,strip);
        buckle(.622*s,.147,.786,.298);
      });
      tube([[-.93,-.287,.171],[-1.085,.399,.329],[-.881,.727,.692],[-.697,.807,.867]],.091,strip);
      group(-.092,.007,.873,0,0,.617,()=>{
        box(0,0,0,.246,2.07,.121,.052,strip);
        box(0,0,.052,.187,2.067,.058,.028,tan);
        both(s=>thread([[s*.073,-.977,.079],[s*.073,.955,.079]],.119,'#ffda91',.009));
        buckle(0,.292,.096,.306);
      });
      tube([[.509,-.828,.862],[.669,-.846,.28],[.85,-.606,0]],.091,strip);
    }
    return true;
  }
  if(id===85){
    const pink='#f82374',dark='#ae114b';
    box(0,.286,0,2.098,1.084,1.098,.275,dark);
    box(0,.263,.036,2.09,1.037,1.123,.287,pink);
    box(0,-.305,.017,2.117,.571,1.137,.245,'#f94690');
    box(0,-.125,0,2.128,.14,1.171,.066,dark);
    box(0,-.123,.016,2.134,.051,1.173,.025,gold);
    thread([[-.86,-.125,.596],[.86,-.125,.596]],.063,cream,.012);
    arc(0,-.559,.013,.474,.38,.082,pink);
    both(s=>{
      box(.47*s,-.598,.013,.216,.122,.273,.05,gold);
      pull(.111*s,-.129,.619,1.04);
      for(let i=-2;i<=2;i++){
        const x=.353*i;
        rod(x-.181*s,.129,.601,x+.181*s,.542,.601,.016,'#ff87af');
      }
    });
    return true;
  }
  if(id===86){
    const cloth='#fff0cb',seam='#cf824f',leaf='#60b519';
    mat('cloth',()=>{
      poly([[-.934,-.464],[.934,-.464],[.817,.754],[.717,.869],[-.717,.869],[-.817,.754]],0,.589,seam);
      poly([[-.894,-.455],[.894,-.455],[.77,.75],[.693,.826],[-.693,.826],[-.77,.75]],.017,.645,cloth);
      box(0,-.403,0,1.908,.157,.706,.074,'#ffdda5');
      box(0,.789,.01,1.564,.154,.667,.076,'#ffdda5');
      both(s=>{
        arc(0,-.326,s*.255,.4,.634,.075,cloth);
        box(.399*s,-.311,.373,.192,.314,.084,.039,'#ffdda5');
        disk(.399*s,-.282,.421,.037,.018,tan);
        group(.211*s,.489,.352,0,0,s*.842,()=>ball(0,0,0,.105,.296,.047,leaf));
        group(.147*s,.069,.376,0,0,s*.421,()=>ball(0,0,0,.155,.263,.071,'#f3312c'));
      });
      thread([[-.787,-.212,.338],[-.655,.654,.339],[.654,.654,.339],[.784,-.212,.338]],.138,'#bd8253');
    });
    rod(0,.709,.387,0,.226,.387,.045,'#338416');
    ball(0,.012,.426,.144,.245,.068,'#ff5231');
    return true;
  }
  if(id===87){
    const yellow='#ffba0e',teal='#06d5c8';
    ring(0,-.157,-.37,1,.615,.131,'#df700b');
    ring(0,-.17,-.358,.993,.599,.134,yellow);
    both(s=>{
      group(s*.923,-.169,-.156,0,0,s*.36,()=>box(0,0,0,.308,.533,.484,.12,teal));
      box(.13*s,-.762,-.332,.267,.316,.349,.067,coal);
      box(.13*s,-.773,-.274,.196,.257,.278,.054,darkSteel);
    });
    mat('cloth',()=>{
      box(0,.213,.036,1.793,1.143,.896,.393,'#f37f0b');
      box(0,.167,.127,1.769,1.099,.878,.368,yellow);
      box(0,.211,.438,1.424,.774,.453,.204,'#098d98');
      box(0,.192,.488,1.383,.747,.438,.21,teal);
    });
    box(0,.067,.694,1.244,.133,.065,.031,coal);
    box(0,.062,.728,1.182,.045,.029,.014,steel);
    thread([[-.465,.364,.701],[-.419,.403,.708],[.419,.403,.708],[.465,.364,.701]],.11,cream,.012);
    thread([[-.497,.062,.748],[.507,.062,.748]],.068,ivory,.013);
    pull(-.497,.069,.769,1.041);
    return true;
  }
}

function modelTech(id,k){
 const {box,ball,rod,tube,ring,disk,poly,group,mat,cord,stitch}=k;
 const ink='#172038', graphite='#363f56',mid='#77869f',silver='#d3ddeb',white='#fffdf5',cream='#fff2cb',butter='#ffe356',gold='#ffb218',bronze='#b95d12',ruby='#ff2f48',wine='#9d1739',rose='#ff448c',navy='#101832',sea='#0358b9',sky='#70eaff';
 const PI=Math.PI, pair=[-1,1], rot=(x,y,z,a,draw)=>group(x,y,z,0,0,a,draw);
 const peg=(x,y,z,r,c)=>ball(x,y,z,r,r,r,c);
 function shine(x,y,z,s){
   rot(x,y,z,.72,()=>ball(0,0,0,s*.55,s,.019,white));
   ball(x+s*1.42,y-.19*s,z,.3*s,.3*s,.017,'#b7faff');
 }
 // Vidro asférico com reflexos e estrias de foco na borda externa.
 function arc(x,y,z,r,a,b,n){
   return Array.from({length:n+1},(_,i)=>[x+r*Math.cos(a+(b-a)*i/n),y+r*Math.sin(a+(b-a)*i/n),z]);
 }
 function lens(x,y,z,r,rim,glow){
   const band=(d,radius)=>arc(x,y,z+d*r,r*radius,0,2*PI,32);
   const barrel=id===20?'#252536':'#30314c';
   disk(x,y,z+.154*r,r,.45*r,barrel);
   mat(id===109?'enamel':'steel',()=>{
     disk(x,y,z+.348*r,.994*r,.283*r,rim);
     ring(x,y,z+.49*r,.91*r,.91*r,.089*r,rim);
     cord(band(.558,.933),.024*r,id===109?'#f9ffad':white);
   });
   disk(x,y,z+.501*r,.837*r,.19*r,'#17172a');
   mat('steel',()=>stitch(band(.598,.769),.027*r,'#8f94ae',.151*r));
   mat('gold',()=>cord(band(.608,.669),.03*r,'#ffc981'));
   disk(x,y,z+.577*r,.645*r,.075*r,'#060d29');
   mat('glass',()=>{
     ball(x,y,z+.603*r,r*.599,r*.599,r*.152,glow);
     ball(x,y-.083*r,z+.643*r,r*.514,r*.475,r*.136,'#362068');
     ball(x,y-.033*r,z+.673*r,r*.352,r*.353,r*.127,'#080c31');
   });
   cord(arc(x,y,z+.69*r,.509*r,.48,1.8,12),.034*r,id===109?'#fab6ff':'#68ebff');
   cord(arc(x,y-.058*r,z+.721*r,.387*r,3.29,4.91,12),.044*r,'#ac9aff');
   shine(x-.211*r,y-.185*r,z+.792*r,r*.192);
   ball(x+.237*r,y+.146*r,z+.769*r,r*.062,r*.062,.014,'#8ddbff');
 }
 function screen(x,y,z,w,h,c){
   box(x,y,z,w,h,.105,.05,ink);
   mat('glass',()=>box(x,y,z+.053,w-.12,h-.12,.04,.019,c));
   if(id===112){
     // Equalizador colorido do tocador.
     [.18,.29,.14,.34,.4,.28,.13,.2,.39,.24,.13].forEach((h0,i)=>{
       const x0=x+(i-5)*.087,y0=y+.205;
       box(x0,y0-h0*.5,z+.079,.053,h0,.014,0,i<4?sky:i<7?'#89ffc9':'#ffa290');
     });
   } else if(id===66||id===110||id===120){
     const pixel=.053;
     ['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((row,i)=>{
       for(const hit of row.matchAll(/1+/g)){
         const w0=hit[0].length*pixel;
         box(x+pixel*(hit.index-3.5)+w0*.5,y+pixel*(i-2.5),z+.083,w0,pixel,.014,0,i<2?'#ff98b5':'#ff315d');
       }
     });
   }
   const x0=x-.5*w+.09,y0=y-.5*h+.09,d=Math.min(w,h)-.18;
   poly([[x0,y0+d*.48],[x0+d*.38,y0],[x0+d*.76,y0],[x0,y0+d*.92]],z+.075,.007,c===navy?'#414969':'#94ffe3');
 }
 // Óculos. As hastes se dobram em direção ao fundo.
 if(id===19||id===32||id===119){
   const heart=id===32,green=id===119,col=heart?'#f5284c':green?'#98e717':'#201c29',lensColor=id===19?'#9fcade':'#272044',rx=green?.412:.388,ry=green?.35:.388;
   const heartPath=[[0,-.26],[.11,-.36],[.21,-.39],[.305,-.374],[.4,-.303],[.456,-.175],[.434,-.025],[.334,.128],[.15,.31],[0,.414],[-.15,.31],[-.334,.128],[-.434,-.025],[-.456,-.175],[-.4,-.303],[-.305,-.374],[-.21,-.39],[-.11,-.36]];
   tube([[-.17,-.03,.22],[-.085,-.107,.23],[.085,-.107,.23],[.17,-.03,.22]],.068,col);
   for(const s of pair){
     tube([[s*.933,-.135,.2],[s*.87,-.146,-.45],[s*.77,-.119,-.655],[s*.69,.063,-.82]],.065,col);
     box(s*.939,-.118,.225,.15,.187,.193,.062,col);
     peg(s*.957,-.122,.324,.035,gold);
     group(s*.481,0,.223,0,s*.064,s*.088,()=>{
       if(heart){
         poly(heartPath,0,.163,col);
         mat('glass',()=>poly(heartPath.map(([x,y])=>[x*.793,y*.766]),.086,.048,lensColor));
         poly(heartPath.map(([x,y])=>[x*.802,y*.773]),-.084,.024,lensColor);
       } else {
         ring(0,0,0,rx,ry,.074,col);
         mat('glass',()=>ball(0,0,0,rx-.032,ry-.033,.068,lensColor));
       }
       if(heart)cord([...heartPath,heartPath[0]].map(([x,y])=>[x*.89,y*.88,.084]),.019,'#ff8293');
       else mat('gold',()=>cord(Array.from({length:25},(_,i)=>[(rx-.062)*Math.cos(i*PI/12),(ry-.062)*Math.sin(i*PI/12),.043]),.0155,green?'#fff088':'#bc8858'));
       const h=heart?.117:.059;
       rot(-.155,-.148,h,.72,()=>ball(0,0,0,.041,.117,.015,id===19?white:'#aea4ed'));
       ball(-.05,-.221,h,.028,.028,.016,white);
     });
   }
   return;
 }
 // Câmeras. Objetiva com anéis sobrepostos, vidro e reflexos próprios.
 if([20,29,65,109].includes(id)){
   const slr=id===20,instant=id===29,lime=id===109;
   const c=slr?'#272130':instant?'#fff5dd':lime?'#a639ed':'#ffcc11';
   const base=slr?silver:instant?ruby:lime?'#7820c4':'#ff9614',lx=lime?.213:instant?.082:.054;
   mat(slr?'leather':'enamel',()=>box(0,0,-.067,1.93,1.32,.635,.204,c));
   if(slr){
     mat('steel',()=>{
       box(0,-.46,-.045,1.943,.34,.661,.106,silver);
       box(0,.563,-.05,1.938,.184,.65,.072,silver);
       poly([[-.398,-.446],[-.214,-.879],[.214,-.879],[.398,-.446]],-.007,.592,silver);
       box(0,-.852,-.02,.357,.093,.39,.033,graphite);
       box(0,-.728,.291,.338,.123,.054,.026,graphite);
       box(0,-.728,.324,.266,.065,.034,.016,white);
     });
     mat('leather',()=>{
       box(-.77,.083,.197,.342,.812,.337,.131,'#342734');
       stitch([[-.681,-.235,.358],[-.681,.42,.358]],.014,'#d2a065',.086);
       stitch([[-.855,-.235,.358],[-.855,.42,.358]],.013,'#8d6e68',.086);
     });
     mat('gold',()=>{
       box(0,-.297,.266,1.75,.036,.046,.013,'#ffce81');
       disk(.737,.119,.255,.102,.058,'#ffc86e');
       disk(.737,.119,.282,.075,.029,'#9b4829');
     });
     ball(.737,.119,.31,.055,.055,.026,ruby);
     mat('steel',()=>{
       rod(.567,-.584,-.044,.567,-.75,-.044,.202,'#939095');
       rod(.567,-.735,-.044,.567,-.774,-.044,.17,'#fff4db');
       for(let i=-3;i<=3;i++)box(.567+.049*i,-.696,-.045+Math.sqrt(.202**2-(.049*i)**2),.018,.094,.012,0,'#474956');
     });
     for(const s of pair){
       box(s*.964,-.242,0,.113,.156,.14,.045,mid);
       ring(s*.982,-.169,.026,.074,.123,.028,gold);
     }
   } else if(instant){
     box(0,.568,-.035,2.001,.374,.744,.156,ruby);
     box(0,.373,.005,1.998,.212,.727,.094,white);
     box(0,.589,.349,1.422,.132,.094,.045,wine);
     box(0,.586,.397,1.331,.067,.035,.017,ink);
     [ruby,'#ffb000','#4bd15f','#389aff'].forEach((cc,i)=>box(-.28+i*.139,.327,.314,.142,.303,.125,.025,cc));
     box(.533,-.643,0,.486,.206,.371,.078,ruby);
     disk(-.699,.013,.262,.132,.06,wine);
     disk(-.699,.013,.307,.106,.059,ruby);
   } else {
     box(0,.563,-.071,1.861,.216,.596,.105,base);
     box(-.743,.021,.135,.435,1.189,.487,.203,c);
     for(let t=0;t<3;t++)box(-.734,.087+t*.099,.366,.22,.04,.045,.019,base);
     box(.37,-.628,-.058,.952,.278,.553,.13,c);
     if(lime){
       disk(-.666,-.209,.379,.13,.058,base);
       disk(-.666,-.209,.418,.102,.056,'#f5ceff');
     }
   }
   const f=slr?.305:.273;
   box(.669,-.419,f,.336,.26,.088,.04,graphite);
   mat('glass',()=>box(.669,-.419,f+.052,.235,.17,.061,.03,id===65?'#cae8ff':navy));
   ball(.626,-.454,f+.09,.048,.031,.012,silver);
   if(!slr){
     const fx=instant?-.652:lime?-.248:-.364,fy=instant?-.365:-.502;
     box(fx,fy,.26,.411,.288,.112,.053,bronze);
     box(fx,fy,.302,.339,.217,.061,.03,cream);
     box(fx,fy,.336,.272,.075,.017,.008,white);
   }
   rod(-.637,-.593,-.044,-.637,-.698,-.044,.192,slr?graphite:base);
   rod(-.637,-.684,-.044,-.637,-.762,-.044,.152,slr?silver:instant?ruby:gold);
   lens(lx,instant?-.126:.105,.252,instant?.451:lime?.537:.513,lime?'#c5f017':slr?'#e1d9d3':'#fff0da',lime?'#7b48d6':'#168eff');
   return;
 }
 if(id===22||id===31){
   const cat=id===31,c=cat?'#ff4b99':'#00c9d2',soft=cat?'#ff9dc5':'#6af2ec',dark=cat?'#ac1759':'#007d90';
   const head=arc(0,.078,-.059,.824,-PI,0,24);
   const pad=arc(0,.078,-.066,.754,-PI+.265,-.265,20);
   mat('leather',()=>{
     cord(head,.133,c,12);
     cord(pad,.109,soft,10);
     stitch(head.map(([x,y])=>[x,y,.075]),.011,cat?'#ffe9e3':'#d5fff6',.108);
   });
   mat('gold',()=>cord(arc(0,.078,.018,.922,-PI+.074,-.074,24),.021,'#ffcb82'));
   for(const s of pair){
     if(cat)rot(s*.61,-.667,0,s*.292,()=>{
       const outline=[[-.307,-.019],[-.093,-.418],[-.058,-.45],[.058,-.45],[.093,-.418],[.307,-.019],[.277,.077],[-.277,.077]];
       poly(outline,-.062,.216,c);
       mat('felt',()=>poly([[-.217,-.028],[-.025,-.342],[.025,-.342],[.217,-.028]],.053,.044,'#ffcfad'));
       cord(outline.concat([outline[0]]).map(([x,y])=>[x,y,.038]),.032,'#ff72b1');
     });
     rot(s*.817,-.014,-.054,-.079*s,()=>{
       box(0,0,0,.321,.246,.337,.062,cat?soft:cream);
       mat('gold',()=>box(0,-.014,0,.337,.077,.355,.031,'#ffba5f'));
     });
     group(s*.586,.402,.072,0,-s*.55,.35*s,()=>{
       const span=(a,b,r,cc)=>rod(a*s,0,0,b*s,0,0,r,cc);
       const seam=(at,rr,thick,col)=>group(at*s,0,0,0,PI*.5,0,()=>cord(arc(0,0,0,rr,0,PI*2,24),thick,col));
       span(-.085,.286,.441,dark);
       span(.08,.251,.473,cat?'#fff5ee':'#fff1c9');
       span(.187,.328,.449,c);
       ball(s*.301,0,0,.145,.42,.421,c);
       mat('gold',()=>{
         seam(.174,.469,.028,'#ffcc84');
         seam(.389,.277,.025,'#ffd188');
       });
       ball(s*.417,0,0,.05,.225,.225,soft);
       mat('felt',()=>ball(-s*.119,0,0,.105,.293,.293,dark));
       mat('leather',()=>{
         group(-s*.174,0,0,0,PI*.5,0,()=>ring(0,0,0,.303,.303,.146,cat?'#ff8ac4':'#24dce1'));
         seam(-.142,.443,.016,cat?'#ffd8eb':'#aafff9');
       });
     });
   }
   return;
 }
 // Mostradores com marcadores em relevo. Uma mesma escala nos dois relógios analógicos.
 function dial(z,r,rim){
   disk(0,0,z-.091,r,.175,rim);
   disk(0,0,z-.019,r*.898,.068,cream);
   mat('gold',()=>{
     ring(0,0,z+.009,r*.876,r*.876,r*.054,rim);
     cord(arc(0,0,z+.015,r*.797,0,PI*2,32),r*.018,'#ce934a');
     cord(arc(0,0,z+.054,r*.871,PI,PI*1.6,10),r*.017,'#fff3b8');
   });
   for(let i=0;i<12;i++){
     const a=i*PI/6,main=i%3===0;
     rot(Math.sin(a)*r*.686,-Math.cos(a)*r*.686,z+.024,a,()=>box(0,0,0,main?.053:.035,r*(main?.185:.123),.036,.014,'#4c3034'));
   }
   rod(0,0,z+.053,-.321*r,-.212*r,z+.053,r*.069,'#402736');
   rod(0,0,z+.081,.413*r,-.36*r,z+.081,r*.052,'#402736');
   rod(0,0,z+.114,-.169*r,.565*r,z+.114,r*.023,ruby);
   disk(0,0,z+.127,.112*r,.077,bronze);
   ball(0,0,z+.171,.083*r,.083*r,.049,gold);
 }
 if(id===41||id===42){
   const smart=id===42,c=smart?'#ff2635':'#a74a21',shade=smart?'#b3153a':'#673222';
   rot(0,0,0,.256,()=>{
     box(0,0,-.39,.605,1.965,.193,.093,shade);
     for(const s of pair){
       box(0,s*.966,-.106,.612,.256,.594,.113,c);
       mat(smart?'enamel':'leather',()=>box(0,s*.684,.069,.612,.635,.261,.112,c));
       if(smart){
         for(const t of [.706,.884])box(0,s*t,.194,.537,.046,.036,.016,shade);
       } else {
         for(const side of pair)stitch([[side*.204,s*.613,.2],[side*.204,s*.926,.2]],.013,'#ffc489',.085);
         box(0,s*.54,.118,.79,.171,.235,.056,gold);
       }
     }
     if(smart){
       box(0,0,.136,1.299,1.269,.44,.19,graphite);
       box(0,0,.237,1.25,1.221,.318,.149,silver);
       box(0,0,.384,1.063,1.011,.129,.063,ink);
       mat('glass',()=>box(0,0,.446,.931,.638,.065,.032,'#07334b'));
       for(const s of pair)for(const y of [-.243,.243])box(.666*s,y,.147,.123,.241,.207,.056,ruby);
       const c2='#84fff9';
       // 12:11 em segmentos digitais.
       for(const x of [-.292,.182,.377])box(x,0,.486,.048,.297,.029,.014,c2);
       for(const y of [-.129,0,.129])box(-.12,y,.486,.143,.045,.029,.014,c2);
       for(const s of pair){
         box(-.12-.055*s,.063*s,.486,.04,.119,.029,.014,c2);
         disk(.056,.063*s,.486,.024,.027,c2);
       }
       box(0,.397,.45,.287,.05,.031,.015,ruby);
     } else {
       mat('gold',()=>{
         disk(0,0,.153,.693,.313,bronze);
         disk(0,0,.181,.705,.229,gold);
         rod(.636,0,.179,.775,0,.179,.107,bronze);
         rod(.72,0,.179,.8,0,.179,.098,gold);
       });
       dial(.418,.679,gold);
     }
   });
   return;
 }
 if(id===43||id===44){
   const pink=id===44,c=pink?'#ff5199':'#02bb72',shade=pink?'#be1761':'#007c57',accent=pink?'#ff95c2':'#60eda4';
   rot(0,0,0,.176,()=>{
     box(0,0,0,1.263,2.023,.255,.126,shade);
     mat('leather',()=>{
       box(0,0,.028,1.235,1.993,.272,.133,c);
       const seam=[[-.474,-.8],[-.474,.775],[-.445,.837],[-.399,.86],[.399,.86],[.445,.837],[.474,.775],[.474,-.775],[.445,-.837],[.399,-.86],[-.474,-.86]];
       stitch(seam.map(([x,y])=>[x,y,.165]),.01,pink?'#ffd0df':'#acf5c2',.088);
     });
     box(0,0,-.117,1.173,1.91,.068,.033,ink);
     box(.637,-.331,.013,.039,.264,.126,.018,accent);
     box(.637,-.652,.013,.039,.19,.126,.018,accent);
     box(0,.985,-.012,.194,.06,.054,.023,ink);
     box(pink?-.285:-.206,-.604,.157,pink?.516:.687,.689,.158,.078,shade);
     box(pink?-.285:-.206,-.604,.183,pink?.507:.677,.688,.161,.08,accent);
     for(const [x,y] of (pink?[[-.344,-.757],[-.344,-.454]]:[[-.368,-.759],[-.368,-.445],[-.055,-.599]])){
       disk(x,y,.267,.151,.068,shade);
       disk(x,y,.302,.135,.053,ink);
       mat('steel',()=>cord(arc(x,y,.322,.133,0,PI*2,14),.012,'#bdd2e7'));
       mat('glass',()=>ball(x,y,.326,.093,.093,.034,'#19235c'));
       cord(arc(x,y,.346,.071,.36,2,5),.014,'#3aa9fa');
       ball(x-.032,y-.033,.36,.035,.035,.013,'#aec6ff');
     }
     disk(pink?-.134:-.056,pink?-.609:-.818,.27,.065,.044,gold);
     disk(pink?-.134:-.056,pink?-.609:-.818,.295,.046,.019,white);
     if(pink){
       for(let i=0;i<6;i++)rot(.045,.263,.179,PI*i/3,()=>ball(0,-.228,0,.128,.185,.078,white));
       ball(.045,.263,.239,.16,.16,.095,gold);
     }else{
       // Um selo de viagem gravado na capa.
       mat('gold',()=>{
         cord(arc(.012,.134,.165,.253,0,PI*2,24),.019,'#e6cd82');
         rot(.012,.134,.174,.58,()=>poly([[-.04,-.151],[-.024,-.197],[0,-.218],[.024,-.197],[.04,-.151],[.04,-.065],[.194,.039],[.194,.092],[.04,.039],[.031,.128],[.092,.17],[.092,.203],[0,.181],[-.092,.203],[-.092,.17],[-.031,.128],[-.04,.039],[-.194,.092],[-.194,.039],[-.04,-.065]],0,.03,'#ffdf99'));
       });
       box(.197,.727,.166,.471,.054,.028,.013,accent);
       box(.306,.625,.166,.254,.043,.029,.013,accent);
     }
   });
   return;
 }
 if(id===60){
   mat('gold',()=>{
     ring(0,-.897,0,.232,.213,.077,bronze);
     ring(0,-.897,.041,.231,.209,.061,gold);
     box(0,-.807,.028,.267,.234,.237,.084,gold);
     disk(0,.081,-.044,.913,.328,bronze);
     disk(0,.081,.054,.911,.232,gold);
     disk(0,.081,.144,.81,.085,'#9e581e');
   });
   disk(0,.081,.179,.737,.058,cream);
   mat('gold',()=>{
     ring(0,.081,.167,.825,.825,.054,butter);
     cord(arc(0,.081,.218,.83,PI,PI*1.56,12),.017,'#fff3cf');
     cord(arc(0,.081,.209,.716,0,PI*2,32),.013,'#e2ac60');
   });
   rot(0,.081,0,0,()=>{
     for(let i=0;i<16;i++){
       const a=i*PI/8,main=i%4===0;
       rot(.653*Math.sin(a),-.653*Math.cos(a),.211,a,()=>box(0,0,0,main?.064:.034,main?.138:.066,.029,.011,'#693432'));
     }
     for(let i=0;i<8;i++){
       const d=i%2===0?.566:.405;
       rot(0,0,0,i*PI/4,()=>poly([[-.119,-.104],[0,-d],[.119,-.104]],.214,.022,i%2===0?'#723636':'#be7638'));
     }
     rot(0,0,0,.69,()=>{
       poly([[0,-.697],[.169,0],[0,.697],[-.169,0]],.26,.071,wine);
       poly([[0,-.677],[.16,0],[-.16,0]],.294,.033,'#ff1428');
       poly([[0,.677],[.16,0],[-.16,0]],.294,.033,'#235ec3');
       poly([[0,-.677],[0,0],[-.16,0]],.311,.013,'#ff7031');
       poly([[0,.677],[0,0],[-.16,0]],.311,.013,'#69c5ff');
     });
     disk(0,0,.321,.152,.078,bronze);
     ball(0,0,.358,.121,.121,.075,gold);
   });
   return;
 }
 if(id===66||id===110){
   const red=id===110,c=red?'#ff263b':'#2460e9',shade=red?'#c60937':'#123aa9',w=red?2.123:1.676,h=red?1.339:2.013;
   box(0,0,-.073,w,h,.438,.186,shade);
   box(0,0,.029,w,h,.392,.173,c);
   screen(0,red?-.077:-.359,.23,red?1.035:1.356,red?.882:.91,red?navy:'#41dfb3');
   const ctrl=(x,y,t)=>rot(x,y,.251,0,()=>{
     box(0,0,0,.208*t,.547*t,.109,.046,ink);
     box(0,0,0,.547*t,.208*t,.109,.046,ink);
     box(0,0,.046,.157*t,.483*t,.098,.036,white);
     box(0,0,.045,.483*t,.157*t,.098,.036,white);
   });
   const button=(x,y,r,col)=>{
     disk(x,y,.244,r+.022,.058,ink);
     disk(x,y,.296,r,.064,col);
     ball(x,y,.327,r,r,.041,col);
   };
   if(red){
     ctrl(-.761,-.034,.936);
     button(.757,-.216,.096,'#aee624');button(.757,.161,.096,'#aee624');
     button(.594,-.029,.096,'#179cff');button(.921,-.029,.096,gold);
     for(const s of pair)box(.208*s,.471,.243,.271,.117,.085,.042,silver);
   }else{
     ctrl(-.424,.448,1);
     button(.246,.517,.132,butter);
     button(.535,.325,.132,ruby);
     for(let i=0;i<3;i++) disk(.142*(i-1),.782,.224,.038,.021,navy);
   }
   return;
 }
 if(id===67){
   const orange='#ff8013',rubber='#302c3b';
   box(0,0,-.033,1.024,.311,.556,.108,rubber);
   rod(0,-.289,-.069,0,.238,.093,.219,graphite);
   rod(0,-.144,-.031,0,.113,.052,.229,gold);
   for(const s of pair){
     group(.529*s,0,0,-.765,.14*s,0,()=>{
       disk(0,0,-.566,.302,.528,rubber);
       disk(0,0,-.414,.331,.19,cream);
       disk(0,0,-.136,.38,.543,orange);
       disk(0,0,.192,.442,.413,orange);
       disk(0,0,.396,.451,.112,gold);
       disk(0,0,.502,.489,.251,orange);
       disk(0,0,.628,.425,.138,rubber);
       mat('steel',()=>{
         ring(0,0,.693,.36,.36,.054,graphite);
         stitch(arc(0,0,.705,.411,0,PI*2,30),.017,'#afa4a4',.103);
       });
       mat('glass',()=>{
         ball(0,0,.672,.329,.329,.104,'#004fba');
         ball(0,.036,.696,.286,.265,.103,'#128eed');
         ball(.047,.175,.739,.165,.067,.044,sky);
       });
       shine(-.108,-.104,.789,.098);
     });
   }
   return;
 }
 if(id===68){
   const half=[[0,1.14],[.13,1.127],[.254,1.086],[.369,1.026],[.465,.924],[.518,.817],[.536,.7],[.527,.59],[.484,.49],[.417,.393],[.388,.323],[.388,.236],[.418,.114],[.423,.025],[.388,-.063],[.318,-.135],[.197,-.197],[.079,-.212],[0,-.212]];
   const body=half.concat(half.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
   rot(0,0,0,.619,()=>{
     mat('wood',()=>{
       poly(body,-.031,.343,'#bb1031');
       poly(body,.137,.064,'#ffbb80');
       poly(body.map(([x,y])=>[x*.952,.46+.952*(y-.46)]),.169,.053,'#f7203e');
     });
     disk(0,.305,.202,.207,.025,'#88232a');
     disk(0,.305,.217,.184,.022,cream);
     disk(0,.305,.228,.153,.02,'#451f24');
     mat('gold',()=>{
       cord(arc(0,.305,.211,.221,0,PI*2,20),.014,'#ffdc8d');
       cord(body.concat([body[0]]).map(([x,y])=>[x*.946,.46+.946*(y-.46),.19]),.015,'#ffd897');
     });
     mat('wood',()=>{
       box(0,-.481,.077,.249,1.164,.218,.07,'#713326');
       box(0,-.416,.19,.272,.984,.089,.032,'#572526');
     });
     box(0,-1.082,.065,.383,.452,.218,.092,ruby);
     box(0,-.911,.244,.297,.061,.056,.026,cream);
     for(let i=0;i<=6;i++)box(0,-.796+.124*i,.231,.267,.022,.015,.007,'#fbc274');
     for(const s of pair){
       for(const y of [-1.18,-1.025]){
         rod(.155*s,y,.064,.252*s,y,.064,.033,gold);
         ball(.247*s,y,.064,.06,.076,.063,gold);
         disk(.103*s,y,.183,.048,.058,gold);
       }
     }
     box(0,.747,.209,.444,.134,.095,.032,'#7f3a24');
     box(0,.731,.257,.332,.029,.027,.013,cream);
     for(let i=0;i<4;i++){
       const x=.063*(i-1.5);
       rod(x,.779,.269,x,-.91,.271,.0124,white);
       rod(x,-.91,.271,Math.sign(x)*.103,Math.abs(x)>.06?-1.025:-1.18,.21,.011,cream);
     }
   });
   return;
 }
 if(id===108){
   box(0,.16,-.066,2.021,1.43,.627,.232,'#d9530d');
   box(0,.16,.011,2.001,1.398,.61,.228,'#ff8013');
   mat('wood',()=>box(0,.141,.238,1.891,1.269,.203,.1,'#ff8c10'));
   mat('gold',()=>{
     const line=[[-.738,-.442],[.738,-.442],[.847,-.389],[.892,-.285],[.892,.57],[.847,.666],[.738,.711],[-.738,.711],[-.847,.666],[-.892,.57],[-.892,-.285],[-.847,-.389],[-.738,-.442]];
     cord(line.map(([x,y])=>[x,y,.329]),.019,'#ffdb84');
   });
   for(let i=0;i<5;i++){
     const y=-.208+.182*i;
     box(-.376,y+.02,.338,.858,.118,.047,.023,'#ffb029');
     box(-.376,y,.351,.847,.089,.055,.026,'#712911');
   }
   const x=.497,y=.006;
   disk(x,y,.352,.311,.09,'#843114');
   mat('steel',()=>disk(x,y,.417,.275,.123,silver));
   for(let i=-4;i<=4;i++)rot(x,y,.35,.345*i,()=>box(0,-.34,0,.018,.049,.019,0,'#63372c'));
   disk(x,y,.491,.237,.068,white);
   disk(x,y,.525,.201,.042,'#e4d8ca');
   rot(x,y,0,.528,()=>box(0,-.161,.55,.042,.114,.033,.015,'#c94920'));
   for(const t of [.33,.669]){
     disk(t,.476,.345,.131,.047,'#8d3a11');
     disk(t,.476,.402,.101,.112,silver);
     ball(t,.476,.453,.093,.094,.031,cream);
   }
   for(const s of pair) box(.653*s,.876,-.052,.253,.124,.372,.061,graphite);
   ball(-.622,-.542,-.031,.148,.137,.141,graphite);
   rod(-.624,-.58,-.031,.196,-.845,-.031,.062,silver);
   rod(.18,-.839,-.031,.774,-1.031,-.031,.042,silver);
   peg(.774,-1.031,-.031,.097,'#f8e6da');
   return;
 }
 if(id===111){
   // Estojo aberto e dois fones encaixados em suportes.
   group(0,-.54,-.411,.11,0,0,()=>{
     box(0,0,0,1.914,1.109,.556,.274,'#e62444');
     box(0,.023,.184,1.764,.947,.281,.135,'#ff9caa');
     box(0,.023,.218,1.677,.858,.263,.129,'#ffdcda');
     for(const s of pair)ball(.426*s,.018,.337,.351,.334,.066,'#e49baa');
   });
   box(0,.147,-.35,1.025,.258,.303,.101,wine);
   for(const s of pair){
     rot(.423*s,-.106,.11,s*.239,()=>{
       box(-.123*s,.179,.122,.297,.749,.298,.137,'#efeaf7');
       ball(0,-.091,.061,.314,.324,.298,white);
       ball(-.041*s,-.093,.315,.122,.074,.043,ink);
       ball(.202*s,-.204,.235,.036,.042,.032,graphite);
     });
   }
   box(0,.609,.073,1.941,.899,1.038,.354,'#da0e3d');
   box(0,.594,.109,1.95,.86,1.041,.349,'#ff3151');
   box(0,.305,.098,1.965,.306,1.062,.152,'#ff546e');
   box(0,.194,.074,1.876,.158,.981,.079,white);
   mat('gold',()=>box(0,.388,.63,.558,.074,.045,.022,'#ffc16a'));
   disk(0,.594,.631,.081,.021,wine);
   ball(0,.594,.651,.051,.051,.027,butter);
   return;
 }
 if(id===112){
   rot(0,0,0,.094,()=>{
     box(0,0,-.047,1.59,2.073,.336,.16,'#007d8f');
     box(0,0,.02,1.556,2.051,.343,.154,'#04c9c5');
     box(.784,-.43,-.002,.069,.303,.163,.032,silver);
     box(-.283,-1.031,.012,.302,.053,.161,.025,white);
     screen(0,-.487,.201,1.284,.843,navy);
     disk(0,.469,.193,.478,.064,'#008f9d');
     disk(0,.469,.232,.447,.057,white);
     ring(0,.469,.263,.198,.198,.015,'#d5bcab');
     disk(0,.469,.266,.177,.035,'#e0d4cb');
     for(const s of pair){
       for(const x of [.28,.344])poly([[s*(x-.034),.421],[s*(x-.034),.517],[s*(x+.029),.469]],.263,.013,mid);
     }
     poly([[-.079,.726],[-.079,.813],[.002,.77]],.264,.014,mid);
     for(const x of [.036,.084])box(x,.768,.266,.025,.086,.016,.007,mid);
   });
   return;
 }
 if(id===118){
   const blue='#1689fb';
   ring(0,-.685,-.016,.411,.376,.048,gold);
   rod(0,-.683,-.032,0,-.894,-.032,.075,bronze);
   box(0,-.861,-.035,.278,.104,.207,.047,gold);
   for(const s of pair){
     rod(s*.388,.627,-.014,s*.567,.937,.059,.102,bronze);
     ball(s*.559,.918,.053,.113,.124,.121,gold);
     rot(.502*s,-.656,-.053,.608*s,()=>{
       rod(0,.172,0,0,-.238,0,.074,bronze);
       ball(0,-.309,0,.123,.109,.114,gold);
       ball(0,-.056,0,.349,.257,.279,blue);
       rod(0,.026,0,0,.122,0,.362,sea);
       mat('gold',()=>rod(0,.071,0,0,.111,0,.366,'#ffca70'));
     });
   }
   disk(0,.104,-.048,.826,.493,sea);
   disk(0,.104,.091,.821,.377,blue);
   ring(0,.104,.262,.739,.739,.084,blue);
   rot(0,.104,0,0,()=>dial(.36,.708,sea));
   return;
 }
 if(id===120){
   const pink='#f62289',dark='#b81766';
   group(0,0,-.186,.27,0,0,()=>{
     box(0,-.534,-.024,1.203,1.144,.258,.128,dark);
     box(0,-.533,.043,1.191,1.122,.226,.11,pink);
     screen(0,-.546,.158,.926,.795,navy);
     box(0,-1,.156,.293,.046,.04,.018,wine);
   });
   group(0,0,-.186,.502,0,0,()=>{
     box(0,.605,-.024,1.199,1.271,.282,.138,dark);
     box(0,.592,.039,1.188,1.234,.232,.114,rose);
     box(0,.284,.167,.475,.256,.103,.051,white);
     box(0,.284,.213,.253,.139,.046,.022,dark);
     box(0,.284,.236,.198,.094,.036,.018,pink);
     for(let i=0;i<3;i++)for(let j=-1;j<=1;j++){
       box(j*.313,.559+.185*i,.151,.256,.149,.085,.042,dark);
       box(j*.313,.552+.185*i,.191,.24,.129,.08,.039,white);
     }
     box(0,1.109,.153,.239,.044,.034,.015,wine);
   });
   rod(-.565,0,-.063,.565,0,-.063,.116,dark);
   rod(-.251,0,-.063,.251,0,-.063,.125,rose);
   for(const s of pair)rod(.283*s,0,-.063,.541*s,0,-.063,.125,pink);
   return;
 }
 if(id===121){
   rot(0,0,0,.066,()=>{
     box(.1,0,-.194,1.642,2.009,.14,.066,'#6415ac');
     box(.1,0,-.006,1.587,1.904,.352,.121,'#ffe9b5');
     box(.1,0,.186,1.641,2.006,.178,.089,'#8e25d2');
     box(.1,0,.236,1.562,1.936,.106,.053,'#9427e8');
     box(.1,0,.265,1.434,1.807,.064,.031,'#c473ff');
     mat('leather',()=>box(.1,0,.271,1.371,1.752,.067,.033,'#8113cb'));
     stitch([[-.391,-.786,.309],[.707,-.786,.309],[.707,.786,.309],[-.391,.786,.309],[-.391,-.786,.309]],.013,'#f6adff',.089);
     mat('gold',()=>{
       // Duas notas douradas prensadas na capa do compositor.
       rot(.062,.003,.314,-.102,()=>{
         for(const s of pair){
           const y=-.064*s;
           ball(.19*s-.058,.234+y,0,.123,.09,.034,'#ffca60');
           box(.19*s+.041,y,.005,.049,.477,.036,.012,'#ffdf85');
         }
         poly([[-.174,-.212],[.251,-.352],[.251,-.226],[-.174,-.086]],.009,.043,'#ffcb63');
       });
     });
     for(let i=0;i<5;i++){
       const y=-.698+.347*i;
       disk(-.508,y,.302,.104,.042,'#5f1b87');
       group(-.722,y,0,PI*.5,0,0,()=>ring(0,0,0,.229,.34,.069,gold));
     }
     box(.588,0,.329,.198,2.012,.097,.048,'#e198ff');
     box(.588,0,-.261,.198,2,.066,.033,'#bd71e1');
     for(const s of pair)box(.588,.974*s,.046,.199,.109,.658,.054,'#e198ff');
   });
 }
}

function modelPlush(id,k){
  const {box,ball,rod,tube,ring,disk,poly,group}=k;
  const b=ball, dark='#311829', cocoa='#512932', ivory='#fff1ce', snow='#fffaf0', blush='#ff8293', gold='#ffb00e';
  const both=fn=>{fn(-1);fn(1)};
  const tilt=(x,y,z,a,fn)=>group(x,y,z,0,0,a,fn);
  const oval=(x,y,z,w,h,d,a,c)=>tilt(x,y,z,a,()=>b(0,0,0,w,h,d,c));
  const mat=k.mat, cord=k.cord, stitch=k.stitch;
  const ovalPath=(x,y,z,u,v,n=18)=>Array.from({length:n+1},(_,i)=>{
    const a=i*2*Math.PI/n;
    return [x+u*Math.cos(a),y+v*Math.sin(a),z];
  });
  function eye(x,y,z,r=.083) {
    mat('glass',()=>{
      b(x,y,z,r,r*1.13,r*.81,'#331718');
      b(x,y-.11*r,z+.34*r,r*.875,r*.915,r*.51,'#200f16');
      b(x-.29*r,y-.42*r,z+.758*r,r*.306,r*.306,r*.18,'#ffffff');
      b(x+.35*r,y+.363*r,z+.75*r,r*.132,r*.135,r*.105,'#ffdfb7');
    });
  }
  const eyes=(dx,y,z,r)=>both(s=>eye(s*dx,y,z,r));
  const cheeks=(dx,y,z,r=.09)=>both(s=>b(s*dx,y,z,r,r*.68,.035,blush));
  const happy=(x,y,z,a=.11)=>cord([[x-a,y,z-.01],[x-a*.55,y-a*.53,z],[x,y-a*.7,z+.003],[x+a*.55,y-a*.53,z],[x+a,y,z-.01]],a*.245,dark);
  function grin(x,y,z,w=.13) {
    cord([[x-w,y,z-.01],[x-w*.54,y+w*.39,z],[x,y+w*.47,z+.003],[x+w*.54,y+w*.39,z],[x+w,y,z-.01]],.022,cocoa);
  }
  function muzzle(y,z,r,c,nose=dark){
    b(0,y,z,r,r*.816,r*.55,c);
    const p=(u,v,h)=>[u*r,y+v*r,z+h*r];
    mat('felt',()=>{
      cord([p(0,-.3,.525),p(0,.04,.558)],.017,dark);
      both(s=>cord([p(0,.04,.558),p(.113*s,.206,.541),p(.235*s,.29,.512),p(.374*s,.297,.478),p(.48*s,.246,.462),p(.57*s,.108,.441)],.016,dark));
    });
    mat('leather',()=>{
      b(...p(0,-.37,.47),r*.323,r*.18,r*.199,nose);
      b(...p(0,-.302,.491),r*.22,r*.158,r*.172,nose);
      b(...p(-.103,-.428,.65),r*.089,r*.044,r*.024,'#f6c1a8');
    });
  }
  function ribbon(x,y,z,f,c,shade){
    mat('satin',()=>group(x,y,z,0,0,0,()=>{
      both(s=>{
        const cut=(points,h,d,col)=>poly(points.map(([u,v])=>[u*f*s,v*f]),h*f,d*f,col);
        cut([[.008,.04],[.13,.045],[.262,.302],[.175,.298],[.114,.371]],-.079,.056,shade);
        cut([[.014,.05],[.124,.053],[.251,.29],[.17,.289],[.119,.353]],-.054,.03,c);
        oval(.119*s*f,.175*f,-.048*f,.048*f,.147*f,.024*f,-.425*s,c);
        oval(s*.189*f,-.018*f,0,.198*f,.139*f,.099*f,-s*.16,shade);
        oval(s*.193*f,-.029*f,.006*f,.185*f,.132*f,.114*f,-s*.179,c);
        oval(s*.189*f,.013*f,.106*f,.114*f,.027*f,.017*f,s*.18,shade);
        oval(s*.183*f,-.038*f,.101*f,.114*f,.045*f,.026*f,-s*.24,c);
      });
      b(0,0,.073*f,.092*f,.11*f,.087*f,shade);
      b(0,-.009*f,.087*f,.083*f,.101*f,.092*f,c);
    }));
  }
  function paws(fur,pad,toes=false){
    both(s=>{
      b(s*.415,.682,.291,.299,.305,.297,fur);
      tilt(s*.415,.691,.542,-s*.225,()=>{
        mat('felt',()=>{
          b(0,toes?.051:0,0,toes?.154:.187,toes?.122:.217,.084,pad);
          if(toes)for(let h=-1;h<=1;h++)b(h*.094,-.109+Math.abs(h)*.028,.023,.042,.054,.042,pad);
          else stitch(ovalPath(0,0,.043,.153,.178),.0085,'#b96f45',.067);
        });
      });
    });
  }
  function sit(fur,belly,arm,foot,pad,toes=false){
    b(0,.4,-.04,.525,.56,.455,fur);
    b(0,.44,.263,.365,.428,.183,belly);
    both(s=>oval(s*.465,.268,.092,.181,.336,.222,-s*.414,arm));
    paws(foot,pad,toes);
  }
  function draw(){
  if(id===10||id===36||id===13){
    const panda=id===13, face=panda?snow:'#ec933d', limb=panda?'#3f2c3a':'#da7c2e';
    sit(panda?'#392837':limb,panda?snow:'#f8b561',limb,limb,panda?'#ee988d':'#ffdc9c',panda);
    both(s=>{
      b(s*.489,-.731,-.038,.277,.265,.205,limb);
      b(s*.489,-.739,.063,.18,.172,.114,panda?'#5a3b4d':'#9d4b23');
      b(s*.489,-.736,.096,.15,.139,.095,panda?'#6b4950':'#c77037');
      stitch(ovalPath(s*.489,-.731,.113,.187,.181),.009,panda?'#ac8990':'#ffbd76',.084);
    });
    b(0,-.354,.017,.686,.576,.521,face);
    if(panda)both(s=>oval(s*.281,-.356,.455,.163,.22,.081,-.61*s,'#382735'));
    else mat('felt',()=>stitch(Array.from({length:13},(_,i)=>{
      const a=.42+i*.074;
      return [0,-.354-.576*Math.cos(a),.017+.517*Math.sin(a)];
    }),.008,'#ba6428',.062));
    eyes(.255,-.409,panda?.535:.483,.083);
    muzzle(-.238,.481,.253,panda?snow:'#ffe9bd','#431916');
    if(!panda)ribbon(0,.121,.539,1.165,id===10?'#f72237':'#22aaff',id===10?'#a20820':'#1248bf');
    return true;
  }
  if(id===11||id===48){
    const rose=id===48, fur=rose?'#ff8fbe':'#fffaf7', pad=rose?'#ffdbb3':'#fe879c';
    sit(fur,rose?'#ffc0d9':'#fff3e4',fur,fur,pad,id===11);
    both(s=>{
      tilt(s*.304,-.793,-.028,s*.266,()=>{
        b(0,0,0,.18,.439,.145,fur);
        b(0,-.034,.101,.106,.333,.057,rose?'#ffd1ac':'#ff849e');
      });
      if(rose)oval(s*.559,-1.016,.087,.139,.296,.128,-s*.52,fur);
      else{
        oval(s*.62,-.513,.112,.179,.613,.164,-s*.314,fur);
        oval(s*.646,-.459,.228,.109,.474,.067,-s*.313,'#ff9cae');
      }
    });
    b(0,-.34,.024,.578,.473,.476,fur);
    stitch(Array.from({length:10},(_,i)=>{
      const a=.393+i*.085;
      return [0,-.34-.473*Math.cos(a),.024+.475*Math.sin(a)];
    }),.007,rose?'#c74f78':'#c79e90',.063);
    eyes(.224,-.357,.471,.082);
    cheeks(.322,-.222,.398,.089);
    muzzle(-.218,.456,.205,'#fff3e6','#d7355b');
    if(rose)ribbon(0,.148,.548,1.036,'#ad62f8','#6323b0');
    return true;
  }
  if(id===12){
    const fur='#ff9d25',ginger='#aa4116';
    oval(-.64,.49,-.148,.183,.505,.169,-.33,fur);
    oval(-.749,.176,-.142,.184,.189,.168,-.33,ivory);
    oval(-.663,.449,-.139,.185,.072,.175,-.31,ginger);
    b(0,.419,0,.531,.505,.419,fur);
    b(0,.397,.202,.351,.43,.221,ivory);
    both(s=>{
      tilt(s*.285,.467,.309,-s*.26,()=>{
        b(0,0,0,.141,.348,.141,fur);
        b(0,.243,.012,.158,.15,.152,ivory);
        b(0,-.078,.013,.146,.053,.136,ginger);
      });
      b(s*.479,.665,.331,.203,.23,.216,ivory);
      b(s*.479,.708,.528,.093,.098,.048,'#f68380');
      for(let i=-1;i<=1;i++)b(s*.479+i*.062,.588+Math.abs(i)*.023,.523,.028,.035,.027,'#f68380');
      both(t=>cord([[s*.301,-.173+t*.039,.543],[s*.507,-.183+t*.077,.44]],.012,'#73311b'));
      tilt(s*.452,-.679,-.014,s*.52,()=>{
        b(0,0,0,.231,.364,.192,fur);
        b(0,-.065,.134,.136,.214,.089,'#ff8477');
      });
    });
    b(0,-.331,.056,.704,.526,.493,fur);
    b(0,-.131,.34,.416,.247,.209,ivory);
    both(s=>{
      happy(s*.265,-.305,.515,.117);
      for(let t=0;t<2;t++)group(.566*s,-.218+t*.115,.322,0,.725*s,(-.16+t*.32)*s,()=>b(0,0,0,.153,.033,.052,ginger));
    });
    for(let t=-1;t<=1;t++)group(t*.157,-.681,.414,.73,t*.19,t*.141,()=>b(0,0,0,.044,.157,.051,ginger));
    muzzle(-.177,.497,.167,ivory,'#a52e38');
    return true;
  }
  if(id===14){
    const y='#ffd00d';
    b(.024,.277,-.013,.849,.558,.566,y);
    oval(.683,.183,-.04,.245,.431,.296,.504,y);
    b(-.335,-.386,.012,.544,.539,.521,y);
    eye(-.426,-.411,.526,.114);
    b(-.804,-.207,.212,.267,.104,.264,'#e34b07');
    oval(-.83,-.293,.217,.31,.116,.28,.177,'#ff7611');
    oval(.302,.275,.483,.427,.241,.174,-.344,'#ffba07');
    oval(.387,.218,.527,.354,.157,.151,-.365,'#ffdb24');
    oval(.361,.322,.575,.259,.091,.117,-.3,'#ffc408');
    b(-.618,-.737,.274,.087,.047,.045,'#fff2ac');
    return true;
  }
  if(id===45){
    const y='#ffcd0d',seam='#f69e00';
    const pts=Array.from({length:10},(_,i)=>{const a=(i*2-5)*Math.PI/10,r=i%2?.552:.99;return [r*Math.cos(a),r*Math.sin(a)]});
    function arc(s){
      const line=[];
      for(let i=0;i<10;i++){
        const p=pts[(i+9)%10],r=pts[i],q=pts[(i+1)%10],a=i%2?.17:.222;
        for(let t=0;t<5;t++){
          const f=t/4,u=a*(1-f)**2,v=a*f*f;
          line.push([(p[0]*u+r[0]*(1-u-v)+q[0]*v)*s,(p[1]*u+r[1]*(1-u-v)+q[1]*v)*s]);
        }
      }
      return line;
    }
    poly(arc(1.045),0,.261,seam);
    poly(arc(1),0,.35,y);
    stitch(arc(.913).map(([u,v])=>[u,v,.176]),.012,'#c56b07',.086);
    for(let i=0;i<5;i++){
      const a=i*2*Math.PI/5;
      tilt(0,0,0,a,()=>{b(0,-.348,0,.291,.484,.201,y)});
    }
    b(0,0,0,.591,.59,.328,y);
    both(s=>happy(s*.281,-.067,.302,.103));
    cheeks(.389,.112,.245,.105);
    b(0,.116,.306,.143,.125,.033,'#961f42');
    b(0,.163,.335,.104,.067,.023,'#ff6e8a');
    oval(-.069,-.719,.22,.027,.068,.02,.5,'#fff4ae');
    return true;
  }
  if(id===46){
    const g='#75c826',base='#559f21',lime='#98e535',sp='#ff710b';
    b(.48,.437,-.122,.539,.246,.265,g);
    oval(.815,.4,-.13,.282,.148,.151,-.494,g);
    const spikes=[[.013,-.855,.182],[.328,-.707,.179],[.494,-.446,.179],[.512,-.146,.143],[.551,.082,.127],[.723,.207,.107],[.881,.207,.079]];
    for(const [x,y,r] of spikes)oval(x,y,-.083,r*.911,r*1.1,r*.825,.461,sp);
    b(-.076,.261,-.047,.572,.604,.484,g);
    b(-.255,.317,.284,.392,.501,.195,'#ffde8c');
    for(let j=0;j<3;j++)b(-.267,.1+j*.214,.401,.284,.115,.085,'#ffeba3');
    both(s=>{
      b(-.25+s*.402,.627,.292,.285,.287,.307,base);
      b(-.264+s*.402,.659,.573,.147,.18,.06,'#ffe596');
      oval(-.252+s*.346,.158,.353,.154,.263,.135,s*.57,g);
    });
    b(-.186,-.438,.006,.661,.54,.55,g);
    b(-.497,-.358,.227,.446,.331,.35,lime);
    eye(-.1,-.47,.544,.098);
    b(.046,-.286,.485,.107,.074,.03,blush);
    both(s=>b(-.661+.082*s,-.451,.528,.027,.031,.028,'#3c581c'));
    grin(-.557,-.296,.571,.153);
    return true;
  }
  if(id===47){
    const blue='#138bf3',surf='#23d9ff',deep='#0962d0';
    oval(.595,.106,-.045,.216,.442,.225,.491,blue);
    both(s=>oval(.722+s*.138,-.272,-.103,.148,.287,.172,s*.676,blue));
    b(-.17,.058,.016,.794,.647,.534,blue);
    b(-.263,.368,.061,.662,.348,.447,'#fff1d9');
    
    both(s=>happy(-.36+s*.248,-.007,s<0?.466:.56,.089));
    b(-.736,.126,.396,.087,.059,.028,blush);
    b(-.006,.144,.539,.096,.071,.032,blush);
    grin(-.354,.037,.552,.101);
    oval(.284,.423,.404,.179,.322,.155,-.723,deep);
    oval(.256,.386,.439,.157,.296,.15,-.723,blue);
    oval(-.714,.544,-.086,.202,.141,.118,-.194,deep);
    for(let s=-1;s<=1;s++){
      cord([[-.284,-.553,.005],[-.284+s*.087,-.735,.003],[-.284+s*.217,-.832-Math.abs(1-Math.abs(s))*.149,.003]],.046,surf);
      oval(-.284+s*.285,-.873-(s===0?.157:0),.003,.102,.149,.105,s*1.114,surf);
    }
    return true;
  }
  if(id===61||id===62||id===94){
    const c=id===61?'#25acfa':id===62?'#fc569e':'#ff796d', trim=id===61?'#007cd2':id===62?'#d42073':'#d6454a';
    const at=a=>[.668*Math.sin(a),-.632*Math.cos(a),0];
    const path=Array.from({length:17},(_,i)=>at((i-8)*.318));
    tube(path,.361,c);
    for(const f of [.439,.9]) {
      const curve=Array.from({length:49},(_,i)=>{
        const a=(i-24)*.106;
        return [f*Math.sin(a),-(f-.036)*Math.cos(a),.279];
      });
      stitch(curve,.011,trim,.091);
    }
    box(0,.56,.146,.543,.223,.207,.085,trim);
    box(0,.554,.253,.419,.195,.08,.038,c);
    mat('gold',()=>disk(0,.552,.311,.082,.065,id===94?ivory:gold));
    if(id===94){
      for(let i=-4;i<=4;i++)rod(...at(i*.557-.129),...at(i*.557+.129),.381,'#ffceb9');
    }else if(id===62){
      for(let j=-5;j<=5;j++){
        const a=j*.443,d=j%2?.087:-.086;
        const [x,y]=at(a);
        b(x+d*Math.sin(a),y-d*Math.cos(a),.337,.096,.096,.038,'#fff2fb');
      }
      for(let j=-4;j<=4;j++){
        const a=j*.443,d=j%2?-.211:.211;
        const [x,y]=at(a);
        tilt(x,y,0,a,()=>group(0,-d,.266,d>0?.656:-.659,0,0,()=>b(0,0,0,.065,.064,.038,'#ffe2f3')));
      }
    }else{
      for(let j=-2;j<=2;j++){
        const [x,y]=at(j*1.023);
        b(x,y-.038,.336,.105,.119,.069,snow);
        both(s=>b(x+s*.116,y+.009,.33,.099,.079,.071,snow));
        b(x,y+.024,.342,.161,.069,.068,snow);
      }
    }
    return true;
  }
  if(id===98){
    const fur='#ae6133',light='#ffda9e',mask='#814325';
    b(0,.404,-.05,.633,.524,.464,fur);
    b(0,.436,.177,.416,.383,.251,'#ce804c');
    both(s=>{
      oval(s*.591,.372,.041,.204,.44,.21,-s*.378,fur);
      b(s*.359,.688,.381,.271,.288,.282,fur);
      b(s*.362,.711,.611,.195,.203,.096,light);
      for(let i=-1;i<=1;i++)b(s*.687+i*.067,.677-Math.abs(i)*.028,.17,.052,.085,.074,light);
    });
    tilt(0,-.308,.07,-.178,()=>{
      b(0,0,0,.77,.561,.476,fur);
      for(let i=-1;i<=1;i++)oval(i*.095,-.498,0,.064,.144,.069,i*.59,fur);
      b(0,.038,.209,.662,.423,.341,light);
      both(s=>{
        oval(s*.366,.027,.433,.264,.153,.103,s*.583,mask);
        eye(s*.25,-.036,.548,.082);
      });
      b(0,.116,.5,.308,.202,.102,light);
      b(0,.057,.592,.117,.078,.059,dark);
      grin(0,.164,.599,.162);
    });
    return true;
  }
  if(id===99){
    const leaf='#5cae19',lime='#a9dd25',moss='#327d1e';
    b(.155,-.104,-.04,.746,.59,.597,moss);
    b(.149,.125,-.035,.776,.354,.614,'#ffdc74');
    b(.152,-.395,.017,.434,.322,.532,leaf);
    b(.188,-.22,.377,.347,.272,.211,'#67bf26');
    both(s=>b(.159+s*.452,-.161,.214,.271,.284,.242,leaf));
    b(.151,.065,0,.781,.175,.648,moss);
    for(let j=-2;j<=2;j++)b(.15+j*.284,.056,.54-Math.pow(j,2)*.049,.193,.127,.111,leaf);
    both(s=>{
      oval(.588,.392,.394*s,.273,.16,.188,.525,lime);
      oval(-.311,.441,.434*s,.314,.17,.214,.485,lime);
    });
    b(-.629,.156,.292,.459,.435,.446,lime);
    both(s=>eye(-.653+s*.209,.139,.688,.073));
    both(s=>b(-.651+s*.265,.253,.646,.069,.049,.05,'#ff966b'));
    grin(-.644,.242,.726,.119);
    return true;
  }
  if(id===100){
    const violet='#b33feb',pink='#fa89c6';
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4, x=Math.sin(a),z=Math.cos(a);
      group(.638*x,.426,.638*z,0,a,0,()=>{
        group(0,0,0,-.13,0,0,()=>{
          b(0,0,0,.236,.205,.406,violet);
          b(0,.089,.111,.207,.147,.302,pink);
          if(z>.6)for(let j=-1;j<=1;j++)b(j*.102,.108,.384-Math.abs(j)*.039,.047,.042,.035,'#e455a3');
        });
      });
    }
    b(0,-.182,0,.677,.657,.617,'#bd52f5');
    eyes(.287,-.132,.566,.099);
    cheeks(.428,.003,.456);
    b(0,.021,.582,.143,.125,.045,dark);
    b(0,.064,.623,.096,.059,.029,'#ff658d');
    return true;
  }
  if(id===101){
    const honey='#f4a126', chocolate='#8a4219',cream='#ffe0a5';
    oval(.643,.535,-.191,.367,.137,.141,-.312,honey);
    sit(honey,cream,honey,cream,cream);
    both(s=>{
      oval(.214*s,.52,.409,.174,.345,.19,-.13*s,honey);
      b(.231*s,.798,.50,.196,.162,.178,cream);
      tilt(.613*s,-.289,.099,-s*.298,()=>{
        b(0,0,0,.247,.539,.23,chocolate);
        b(.023*s,.21,.025,.254,.297,.25,chocolate);
      });
    });
    mat('leather',()=>b(0,.117,.091,.506,.119,.402,'#f8212b'));
    mat('gold',()=>{
    disk(0,.173,.523,.123,.082,'#d1780c');
    disk(0,.173,.571,.094,.03,'#ffca24');
    tilt(0,.173,.594,.21,()=>{
      b(0,0,0,.055,.017,.009,'#fffaaf');
      both(s=>both(t=>b(.047*s,.014*t,0,.017,.017,.01,'#fff6ac')));
    });
    });
    b(0,-.39,.058,.574,.563,.502,honey);
    eyes(.235,-.465,.531,.087);
    b(0,-.133,.575,.125,.166,.073,'#e94056');
    b(0,-.257,.469,.337,.222,.191,cream);
    mat('leather',()=>b(0,-.331,.637,.138,.089,.078,'#431d14'));
    both(s=>cord([[0,-.298,.666],[.045*s,-.228,.662],[.117*s,-.199,.65],[.186*s,-.216,.627],[.231*s,-.251,.609]],.019,cocoa));
    return true;
  }
  if(id===102){
    const blue='#214ea5',wing='#13357c';
    b(0,.329,-.025,.623,.602,.495,blue);
    b(0,.412,.218,.501,.476,.318,snow);
    both(s=>{
      oval(.623*s,.228,.019,.182,.422,.184,-.602*s,wing);
      oval(.424*s,.825,.321,.249,.136,.258,s*.254,'#ff8318');
      for(let j=-1;j<2;j++)oval(.416*s+j*.108,.808+Math.abs(j)*.018,.485,.095,.127,.103,j*.368,gold);
    });
    b(0,-.311,0,.686,.626,.532,'#2556bd');
    both(s=>oval(s*.216,-.233,.344,.298,.338,.207,-s*.34,snow));
    eyes(.255,-.244,.553,.086);
    cheeks(.352,-.111,.517,.081);
    b(0,-.074,.52,.144,.091,.127,'#ed6c0c');
    b(0,-.151,.543,.174,.113,.154,gold);
    return true;
  }
  if(id===104){
    const lime='#c1eb22',dot='#b239dd';
    b(0,.21,0,.829,.804,.829,lime);
    b(0,-.126,0,.766,.891,.766,lime);
    b(0,-.423,0,.63,.676,.63,lime);
    for(const [y,r,spots,offset,ar] of [[-.826,.499,4,.244,-.696],[-.317,.741,5,-.372,-.249],[.19,.81,6,.106,0],[.688,.648,5,-.573,.689]]){
      for(let j=0;j<spots;j++){
        const a=j*2*Math.PI/spots+offset,w=j%2?.236:.138;
        group(Math.sin(a)*r,y,Math.cos(a)*r,-ar,a,0,()=>b(0,0,0,w,w*1.112,.065,dot));
      }
    }
    return true;
  }
  }
  let made;
  mat([14,104].includes(id)?'enamel':[45,61,62,94].includes(id)?'cloth':'fur',()=>{made=draw()});
  return made;
}

function modelWear(id,k) {
  const {box,ball,rod,tube,ring,disk,poly,group,mat,cord,stitch}=k;
  const {PI,sin,cos,sqrt}=Math;
  const milk='#fff8e9', white='#fffdf7', ink='#2b2642', gold='#ffbc18', scarlet='#f51e30', blue='#1c89fa', aqua='#06cacc';
  const two=[-1,1];
  function hoop(x,y,z,w,d,r,c){ group(x,y,z,PI/2,0,0,()=>ring(0,0,0,w,d,r,c)); }
  function column(x,y,z,r,h,c){ rod(x,y-h/2,z,x,y+h/2,z,r,c); }
  function daisy(x,y,z,s){
    for(let j=0;j<6;j++){
      const a=j*PI/3;
      group(x-cos(a)*s*.55,y-sin(a)*s*.55,z,0,0,a,()=>ball(0,0,0,s*.48,s*.30,s*.29,white));
    }
    ball(x,y,z+s*.2,s*.375,s*.375,s*.33,gold);
  }
  function star(x,y,z,r,c){
    poly(Array.from({length:10},(_,i)=>{
      const a=i*PI/5, q=(i%2?.50:1)*r;
      return [x+sin(a)*q,y-cos(a)*q];
    }),z,.049,c);
  }
  const fabric=[78,80,81,96].includes(id)?'felt':[17,18,35,93,95].includes(id)?'satin':[51,52,89,91,92].includes(id)?'enamel':'cloth';
  mat(fabric,()=>{
  if(id===15||id===34||id===82){
    const sun=id===82, straw=sun?'#269de8':'#f2b758', light=sun?'#66cdff':'#ffdc87', dark=sun?'#1669ba':'#c57a29';
    const bow=sun?milk:id===15?'#e90e35':'#0768f1', knot=id===15?'#ff3451':'#2392ff';
    const crease=sun?'#ffc872':id===15?'#960729':'#063ca5', shine=id===15?'#ff6573':'#50beff';
    group(0,.075,0,-.306,.05,0,()=>{
      mat(sun?'cloth':'straw',()=>{
        // Rolled brim, concentric picks and a smooth, rounded crown.
        ball(0,.178,0,1.03,.101,.998,straw);
        hoop(0,.18,0,.999,.967,.043,dark);
        hoop(0,.153,0,1.004,.971,.034,light);
        for(let i=0;i<3;i++)hoop(0,.137-.015*i,0,.924-i*.098,.895-i*.096,.012,light);
        column(0,-.008,0,.626,.277,straw);
        ball(0,-.103,0,.63,.531,.63,straw);
        for(let i=1;i<=6;i++){
          const a=i*.212, r=.624*cos(a);
          hoop(0,-.103-.526*sin(a),0,r,r,.013,light);
        }
      });
      mat('satin',()=>{
        column(0,-.011,0,.643,.204,bow);
        hoop(0,-.11,0,.634,.634,.018,sun?white:knot);
        hoop(0,.074,0,.636,.636,.022,crease);
        group(.232,-.019,.614,.405,.345,-.09,()=>{
          if(sun){
            for(let i=0;i<2;i++)group(.216,-.122+i*.166,.018,0,0,i*.74-.79,()=>ball(0,0,0,.216,.083,.075,'#61af28'));
            daisy(0,0,.115,.312);
          }else{
            for(const s of two) {
              // Notched tails sit over the brim, behind the silk loops.
              group(s*.072,.081,.077,.67,.25*s,-s*.47,()=>{
                poly([[-.072,-.101],[.09,-.11],[.138,.389],[.001,.327],[-.108,.437]],0,.047,bow);
                cord([[-.059,0,.026],[-.092,.389,.026]],.011,knot);
                cord([[.041,-.04,.024],[.087,.312,.023]],.016,crease);
              });
              group(0,.005,.139,.092,s*.27,-s*.219,()=>{
                poly([[.025,-.062],[.329,-.227],[.414,-.236],[.468,-.202],[.494,-.128],[.498,.105],[.476,.169],[.427,.197],[.349,.185],[.029,.066]].map(([x,y])=>[s*x,y]),-.012,.116,bow);
                ball(.355*s,-.014,.018,.145,.22,.105,bow);
                group(.25*s,-.083,.054,0,0,-s*.33,()=>ball(0,0,0,.218,.093,.076,knot));
                group(.247*s,.06,.049,0,0,s*.22,()=>ball(0,0,0,.219,.074,.071,bow));
                group(.245*s,-.002,.109,0,0,-s*.04,()=>ball(0,0,0,.145,.031,.024,crease));
                cord([[.108*s,-.092,.098],[.231*s,-.144,.117],[.342*s,-.177,.111],[.398*s,-.166,.096]],.013,shine);
              });
            }
            box(0,.004,.233,.219,.263,.188,.079,crease);
            box(0,-.007,.244,.205,.24,.202,.074,knot);
          }
        });
      });
    });
    return;
  }
  if(id===16||id===33||id===79){
    const visor=id===79;
    const base=visor?'#ffbb10':id===16?scarlet:'#0eabff', seam=visor?white:id===16?'#ff7463':'#79eaff', edge=visor?'#df7708':id===16?'#b70c27':'#0857c9';
    group(0,-.02,-.17,visor?-.42:-.353,-.406,0,()=>{
      if(!visor){
        ball(0,-.223,0,.837,.574,.837,base);
        column(0,-.04,0,.844,.382,base);
        hoop(0,.114,0,.805,.804,.046,edge);
        for(let i=0;i<6;i++){
          const a=(i-2.5)*PI/3;
          const pts=[];
          for(let j=0;j<7;j++){
            const b=j*.277;
            pts.push([.848*sin(a)*sin(b),-.223-.579*cos(b),.848*cos(a)*sin(b)]);
          }
          pts.push([.839*sin(a),-.19,.839*cos(a)],[.839*sin(a),.106,.839*cos(a)]);
          cord(pts,.015,edge);
          if(i>0&&i<5)stitch(pts.map(([x,y,z])=>[x+.038*cos(a),y,z-.038*sin(a)]),.01,seam,.086);
        }
        ball(0,-.81,0,.132,.073,.13,edge);
        ball(0,-.822,0,.121,.072,.12,base);
        for (let j=-1;j<=1;j++) group(.533*sin(j*1.06),-.64,.516*cos(j*1.06),.85,j*1.06,0,()=>{
          ball(0,0,0,.066,.065,.043,edge);
          ball(0,0,.026,.037,.037,.027,ink);
        });
        hoop(0,.136,0,.828,.828,.039,edge);
      }else{
        for (let i=0;i<5;i++)hoop(0,-.28+.075*i,0,.753,.707,.072,i===0||i===4?milk:base);
        box(.721,-.13,.3,.16,.378,.143,.045,edge);
      }
      group(0,visor?.064:.208,.805,-.182,0,0,()=>{
        ball(0,.027,0,.831,.086,.641,edge);
        ball(0,-.016,0,.844,.085,.653,base);
        const rim=[];
        for(let i=-9;i<=9;i++)rim.push([.784*sin(i*.161),-.05,.606*cos(i*.161)]);
        cord(rim,visor?.032:.014,visor?white:edge);
        stitch(rim.map(([x,y,z])=>[x*.92,y-.013,z*.92]),.013,seam,.112);
      });
    });
    return;
  }
  if(id===17||id===18||id===35){
    const col=id===17?['#ffbf02','#ffde29','#e88804']:id===18?['#14c768','#58e66d','#148943']:['#f42035','#ff5260','#bb1538'];
    const [body,light,edge]=col;
    group(-.033,0,0,0,0,.49,()=>{
      const hook=[];
      for(let j=0;j<=10;j++)hook.push([.176-.176*cos(j*.337),-.946-.176*sin(j*.337),0]);
      hook.unshift([0,-.55,0]);
      mat('wood',()=>{
        cord(hook,.081,'#b45d28',10);
        column(0,.967,0,.071,.237,'#a74e23');
        ball(0,1.082,0,.071,.061,.071,'#db7733');
      });
      mat('gold',()=>{
        column(0,-.715,0,.098,.104,gold);
        column(0,.936,0,.08,.067,gold);
        column(.345,-.918,0,.084,.061,gold);
      });
      poly([[-.065,.943],[-.317,.53],[-.311,.231],[-.206,-.087],[-.363,-.59],[0,-.691],[.363,-.59],[.206,-.087],[.311,.231],[.317,.53],[.065,.943]],0,.154,body);
      ball(0,.343,0,.311,.517,.252,body);
      for(let i=-2;i<=2;i++) {
        group(i*.092,-.369+Math.abs(i)*.025,.137-i*i*.026,0,0,i*.143,()=>{
          box(0,0,0,.183,.6,.193,.086,i%2?body:light);
        });
        cord([[i*.064,-.093,.16-.021*i*i],[i*.129,.312,.236-.035*i*i],[i*.118,.53,.212-.03*i*i],[i*.017,.891,.04]],.069,i%2?body:light,9);
      }
      box(0,-.084,0,.523,.194,.526,.078,edge);
      box(0,-.077,.012,.534,.147,.549,.069,body);
      disk(.086,-.078,.286,.077,.041,'#bb7624');
      mat('gold',()=>disk(.086,-.078,.311,.064,.032,gold));
      stitch([[-.224,-.119,.252],[-.158,-.119,.287],[.157,-.119,.287],[.221,-.119,.252]],.011,milk,.072);
      cord([[-.305,-.589,.17],[-.175,-.641,.231],[0,-.666,.233],[.175,-.641,.231],[.305,-.589,.17]],.018,edge);
      if(id!==17){
        for(const [x,y,z] of [[-.198,-.472,.224],[0,-.38,.238],[.187,-.525,.219],[-.126,.123,.242],[.13,.247,.286],[-.114,.414,.276],[.106,.536,.244],[-.029,.701,.181]]){
          ball(x,y,z,.061,.069,.039,white);
        }
      }
    });
    return;
  }
  if(id===49){
    for(const s of two) group(.433*s,.092*s,.056*s,-.33,.02,.31+.062*s,()=>{
      box(0,0,-.139,.75,1.58,.333,.162,'#e5cdd3');
      box(0,-.022,-.094,.765,1.58,.313,.155,white);
      box(0,-.045,.057,.742,1.447,.471,.231,scarlet);
      ball(0,-.552,.045,.363,.27,.267,scarlet);
      ball(0,.427,.135,.399,.345,.258,'#c51629');
      ball(0,.596,.184,.396,.295,.274,white);
      ball(0,-.5,.299,.298,.3,.081,'#6e142b');
      ring(0,-.489,.325,.295,.274,.07,'#f34944');
      box(0,-.035,.309,.429,.814,.222,.105,'#dc1527');
      for(const t of two)ball(.257*t,.019,.264,.114,.44,.105,scarlet);
      for(let i=0;i<4;i++){
        const y=-.214+i*.167;
        mat('steel',()=>{
          disk(-.233,y,.36,.065,.038,'#d4c4ab');
          disk(.233,y+.025,.36,.065,.038,'#d4c4ab');
        });
        cord([[-.234,y,.38],[-.133,y-.023,.422],[0,y-.034,.435],[.13,y+.002,.419],[.233,y+.025,.38]],.048,white);
      }
      for(const t of two)stitch([[.293*t,-.255,.341],[.311*t,.067,.344],[.273*t,.329,.338]],.012,'#ffc2ae',.094);
      cord([[-.343,.518,.3],[-.218,.461,.38],[0,.445,.42],[.218,.461,.38],[.343,.518,.3]],.018,'#d8baba');
    });
    return;
  }
  if(id===52){
    for(const s of two) group(.495*s,0,0,-.15,0,-.115*s,()=>{
      const pink='#ff469e', soft='#ff92c2';
      for(let j=0;j<2;j++){
        const z=-.084+.095*j,col=j?soft:'#be206a';
        box(0,.014,z,.741,1.245,.171,.085,col);
        ball(0,-.398,z,.45,.602,.094,col);
        ball(0,.532,z,.388,.435,.089,col);
      }
      for(const y of [-.184,.196,.591])box(0,y,.091,.731,.156,.045,.02,'#ffb8d9');
      for(const t of two){
        tube([[.339*t,.29,.054],[.365*t,.043,.204],[.25*t,-.19,.254],[0,-.429,.277]],.075,pink);
      }
      rod(0,-.426,.082,0,-.426,.274,.071,pink);
      mat('satin',()=>daisy(0,-.436,.329,.258));
      cord([[-.399,-.404,.059],[-.357,-.638,.06],[-.227,-.852,.055],[0,-.935,.05],[.227,-.852,.055],[.357,-.638,.06],[.399,-.404,.059]],.019,'#ffe0e8');
    });
    return;
  }
  if(id===50||id===88||id===90){
    const high=id===50, roller=id===90;
    const body=high?'#00bebb':roller?'#5acc27':'#ff6e0a', dark=high?'#007787':roller?'#167543':'#db3b12', trim=high?milk:roller?'#fffacf':aqua;
    const top=high?-.762:roller?-.684:-.443;
    group(0,roller?-.196:.107,0,-.26,-.27,-.103,()=>{
      box(.005,.364,0,1.937,.252,.831,.125,roller?ink:milk);
      box(0,.406,0,1.937,.061,.832,.029,roller?'#574577':high?ink:'#e8ae76');
      box(-.02,.165,0,1.839,.485,.773,.222,body);
      box(.466,(top+.234)/2,0,.879,.234-top,.773,.215,body);
      box(.021,-.046,0,.777,.462,.748,.184,body);
      const slope=Math.atan2(top+.074,.755);
      group(-.181,top*.49+.061,0,0,0,slope,()=>{
        box(0,0,0,Math.hypot(.755,top+.074)+.276,.396,.739,.184,body);
        box(0,-.17,0,1.021,.146,.486,.07,dark);
        for(let i=0;i<4;i++){
          const x=-.353+i*.208;
          disk(x,-.083,.327,.075,.056,dark);
          mat('gold',()=>disk(x,-.083,.366,.053,.034,gold));
          tube([[x,-.075,.388],[x,-.226,.265],[x,-.258,0],[x,-.204,-.297],[x,-.081,-.369]],.048,trim);
        }
      });
      box(.42,top+.049,0,.931,.176,.812,.085,body);
      ball(.446,top-.045,0,.372,.047,.301,ink);
      hoop(.446,top-.032,0,.408,.333,.075,high?dark:trim);
      box(.866,top-.073,0,.141,.313,.207,.063,dark);
      stitch([[-.638,.287,.41],[-.371,.284,.414],[.78,.287,.415]],.014,roller?'#b498cf':'#c88753',.102);
      stitch([[.812,top+.159,.345],[.788,top+.281,.38],[.774,.189,.382]],.014,trim,.087);
      if(high){
        mat('leather',()=>{
          disk(.408,-.294,.385,.18,.043,dark);
          disk(.408,-.294,.406,.151,.043,milk);
          star(.408,-.294,.423,.132,body);
        });
        ball(-.719,.129,0,.314,.245,.411,white);
        box(-.795,.364,0,.484,.241,.865,.111,white);
        for(const x of [.389,.692]){
          disk(x,.089,.384,.075,.041,milk);
          disk(x,.089,.411,.042,.021,ink);
        }
      }else{
        tube([[.014,.218,.376],[.281,.126,.394],[.616,-.148,.39],[.857,-.196,.338]],.064,trim);
        ball(-.859,.256,0,.172,.187,.407,roller?'#9bdc30':aqua);
      }
      if(roller){
        for(const x of [-.563,.568]){
          box(x,.54,0,.321,.221,.635,.056,ink);
          for(const s of two){
            disk(x,.766,s*.344,.303,.236,'#f49411');
            disk(x,.766,s*.396,.27,.218,'#ffd428');
            disk(x,.766,s*.496,.128,.064,ink);
            disk(x,.766,s*.536,.067,.035,milk);
          }
        }
      }
    });
    return;
  }
  if(id===51||id===89){
    const rain=id===51, body=rain?'#ffca06':'#c447f4',sole=rain?'#188637':'#8615ab', rim=rain?'#f69800':'#9828c7',light=rain?'#ffec34':'#ea7bff';
    group(0,0,0,-.24,-.21,-.051,()=>{
      box(.248,-.127,0,.985,1.563,.846,.42,body);
      hoop(.244,-.812,0,.487,.408,.095,body);
      ball(.244,-.907,0,.481,.052,.416,rain?'#924717':'#4b1b74');
      hoop(.244,-.907,0,.487,.407,.055,light);
      box(-.096,.454,0,1.647,.663,.875,.319,body);
      ball(-.531,.431,0,.471,.351,.451,body);
      ball(.558,.476,0,.242,.309,.446,body);
      box(-.084,.658,0,1.84,.145,.935,.072,rim);
      box(-.077,.762,0,1.891,.174,.958,.085,sole);
      for(let i=0;i<7;i++)if(i!==4)box(-.847+i*.254,.858,0,.195,.127,.894,.043,sole);
      cord([[-.935,.635,.434],[-.896,.643,.461],[.713,.643,.461],[.776,.635,.431]],.022,light);
      if(rain){
        for(const y of [-.594,-.362]){
          hoop(.248,y,0,.482,.42,.068,'#36ad29');
          hoop(.248,y-.039,0,.486,.423,.031,'#82d630');
        }
      }else{
        for(const [x,y,z] of [[-.031,-.545,.422],[.375,-.578,.423],[.162,-.297,.422],[.569,-.246,.411],[-.108,-.028,.416],[.328,-.027,.419],[-.341,.234,.376],[.075,.24,.435],[.528,.25,.403],[-.657,.447,.426],[-.203,.493,.434],[.274,.481,.438],[.641,.45,.417]]){
          ball(x,y,z,.08,.079,.042,milk);
        }
        box(.51,-.56,.386,.546,.175,.131,.061,sole);
        box(.435,-.559,.451,.262,.259,.074,.041,gold);
        box(.435,-.559,.496,.137,.139,.045,.019,sole);
        box(.507,-.557,.532,.143,.054,.048,.018,gold);
      }
    });
    return;
  }
  if(id===78){
    group(0,.011,0,-.126,0,.104,()=>{
      const hot='#ec0e2a',red='#ff3644';
      ball(0,.082,0,.835,.695,.655,'#be0c22');
      for(let i=-5;i<=5;i++){
        const a=i*.309;
        const rib=[];
        for(let j=0;j<=5;j++){
          const b=.24+j*.265;
          rib.push([.759*sin(a)*sin(b),.189-.765*cos(b),.571*cos(a)*sin(b)]);
        }
        cord(rib,.114,i%2?hot:red,9);
      }
      box(0,.486,0,1.894,.523,1.197,.258,'#ce122d');
      for(let i=-6;i<=6;i++) {
        const q=i*.144;
        box(q,.491,.477-.252*Math.pow(i/6,4),.173,.502,.352,.086,i%2?hot:red);
      }
      mat('fur',()=>{
      ball(0,-.708,0,.421,.353,.365,hot);
      for(let i=0;i<10;i++)ball(.323*cos(i*.628),-.711+.242*sin(i*.628),.117,.135,.134,.157,i%3?red:'#ff5a62');
      ball(0,-.711,.204,.254,.21,.215,red);
      });
      mat('leather',()=>{
        box(.451,.481,.649,.354,.243,.063,.029,'#8e1e1a');
        box(.451,.476,.665,.333,.217,.061,.029,'#d07837');
        star(.451,.476,.695,.092,'#ffde85');
      });
    });
    return;
  }
  if(id===80){
    function section(y,height,front){
      const c='#36c18d',pale='#fff1c4';
      const count=front?5:7, pitch=height/count;
      box(0,y,0,1.008,height,.232,.109,'#269b70');
      for(let i=0;i<count;i++)box(0,y+(i-(count-1)/2)*pitch,.029,1.04,pitch+.03,.233,.074,i%2?pale:c);
    }
    group(.038,-.056,-.168,0,0,.44,()=>{
      section(0,1.524,false);
      for(let i=-3;i<=3;i++){
        const x=i*.151;
        cord([[i*.133,.73,.021],[x,.871,.075],[x+.036,.979,.055]],.058,i%2?'#39c18d':'#52d39b');
        ball(x+.036,.979,.055,.058,.058,.06,'#52d39b');
      }
    });
    group(.31,-.22,.109,-.161,0,-.366,()=>{
      section(0,1.25,true);
      box(0,-.531,-.089,1.036,.401,.507,.189,'#41cb93');
      box(0,.596,-.114,1.047,.338,.465,.168,'#21ba80');
      box(0,.718,-.109,.842,.144,.266,.071,'#107755');
      box(0,.751,-.098,.69,.108,.155,.054,'#54d994');
      stitch([[-.443,.533,.112],[.443,.533,.112]],.015,'#ffecbd',.1);
    });
    return;
  }
  if(id===81){
    for(const s of two)group(.463*s,0,.029*s,-.073,0,s*.075,()=>{
      ball(0,-.149,0,.45,.75,.33,'#8627c4');
      group(s*.384,.071,.038,0,0,-s*.47,()=>ball(0,0,0,.185,.394,.184,'#b35cf7'));
      for(let i=0;i<5;i++){
        const y=-.628+i*.225;
        const z=.318*sqrt(1-((y+.149)/.757)**2);
        for(const t of two)group(.087*t,y,z,0,0,.57*t,()=>ball(0,0,0,.086,.188,.063,i%2?'#d888ff':'#c75df8'));
      }
      box(0,.55,0,.854,.419,.642,.197,'#6d1d98');
      for(let i=-2;i<=2;i++)box(i*.155,.53,.176-i*i*.024,.185,.41,.358,.09,'#ba67ff');
    });
    return;
  }
  if(id===91){
    group(0,.049,0,-.118,.227,0,()=>{
      tube([[-.731,-.079,.14],[-.561,.604,.305],[-.293,.824,.412],[.32,.824,.412],[.591,.537,.313],[.766,-.136,.113]],.079,ink);
      for(const s of two)tube([[s*.594,.524,.318],[s*.254,.126,.596],[s*.268,-.078,.698]],.069,'#54384b');
      box(.176,.829,.428,.336,.233,.242,.065,scarlet);
      box(.119,.824,.52,.167,.136,.098,.028,ink);
      ball(0,-.245,0,.974,.578,.828,'#5f1329');
      ball(0,-.28,.01,1.019,.674,.853,'#ff203b');
      ball(0,-.035,.019,.976,.356,.805,'#ec132b');
      const band=[];
      for(let i=-4;i<=4;i++){
        const a=i*.347;
        band.push([.94*sin(a),.102-.152*cos(2*a),.823*cos(a)]);
      }
      cord(band,.06,'#be1229');
      for(const s of two)mat('steel',()=>disk(.671*s,.117,.632,.067,.043,'#ffb737'));
      for(let i=0;i<2;i++) {
        const x=-.214+i*.178;
        const path=[];
        for(let j=0;j<=7;j++){
          const a=j*.268;
          path.push([x,-.28-.606*cos(a),.744*sin(a)]);
        }
        cord(path,.14,milk,10);
      }
      for(const s of two)for(let j=0;j<2;j++) {
        const a=s*(.544+j*.401);
        group(.907*sin(a),-.549+.148*j,.784*cos(a),.356,a,.649*s,()=>{
          ball(0,0,.002,.114,.226,.061,'#bd132b');
          ball(0,0,.042,.082,.192,.063,'#45152c');
        });
      }
    });
    return;
  }
  if(id===92){
    const rim='#00d7c6', deep='#067183', glass='#7ee6fb';
    group(-.163,-.024,0,0,.032,-.038,()=>{
      ring(0,-.141,-.316,.781,.418,.074,deep);
      for(const s of two){
        group(.374*s,0,0,0,0,.122*s,()=>{
          box(.376*s,0,-.034,.199,.411,.298,.095,gold);
          box(0,0,-.037,.848,.878,.366,.18,deep);
          mat('glass',()=>ball(0,0,.11,.389,.368,.155,glass));
          ring(0,0,.153,.355,.361,.063,rim);
          tube([[-.178,-.027,.236],[-.077,-.182,.23]],.035,white);
          ball(-.019,-.223,.235,.039,.039,.025,white);
        });
      }
      tube([[-.46,-.401,.115],[0,-.356,.158],[.46,-.401,.115]],.061,rim);
      poly([[-.227,.41],[-.108,.103],[0,.031],[.108,.103],[.227,.41]],.093,.224,'#f1f2ec');
      tube([[-.228,.336,.187],[0,.054,.224],[.228,.336,.187]],.067,deep);
    });
    tube([[.819,-.741,-.078],[.985,-.456,-.021],[1.017,.097,.062],[.952,.448,.188],[.813,.64,.215],[.561,.722,.247]],.114,rim);
    tube([[.766,-.834,-.086],[.911,-.598,-.061]],.129,gold);
    box(.994,.147,.094,.298,.193,.286,.062,gold);
    tube([[.609,.698,.253],[.448,.733,.272],[.347,.685,.288],[.325,.602,.288]],.094,white);
    return;
  }
  if(id===93){
    group(0,.425,0,-.126,0,-.18,()=>{
      for(let i=-6;i<=6;i++) {
        const a=i*.211;
        group(0,0,i*.007,0,0,a,()=>{
          poly([[-.133,-1.121],[0,-1.171],[.133,-1.121],[.055,-.414],[-.055,-.414]],.006,.074,i%2?'#b655e9':'#de86f8');
          rod(0,-.319,.042,0,-1.143,.042,.024,i%2?'#f2cdfd':'#edbaff');
          if(i%2===0 || Math.abs(i)===5)rod(0,.102,.072,0,Math.abs(i)===6?-1.151:-.527,.072,.034,'#f4a747');
        });
      }
      disk(0,0,.101,.122,.188,'#c36821');
      mat('gold',()=>disk(0,0,.2,.081,.074,gold));
    });
    return;
  }
  if(id===95){
    group(0,.139,0,-.041,0,.057,()=>{
      ring(.103,-.27,-.269,.844,.444,.078,'#293b8d');
      for(const s of two)group(.432*s,.017,0,0,0,.227*s,()=>{
        ball(0,0,-.056,.544,.45,.193,'#213583');
        ball(0,0,.061,.52,.437,.211,'#2864e2');
        ring(0,0,.058,.475,.398,.053,'#598cfc');
        const hem=[];
        for(let i=-9;i<=9;i++)hem.push([s*.419*cos(.202*i),.34*sin(.202*i),.184]);
        stitch(hem,.014,'#9eccff',.101);
      });
      box(0,-.11,.019,.911,.592,.38,.184,'#245ddd');
      star(-.511,-.086,.276,.211,gold);
      star(-.792,.062,.24,.089,'#ffdd4a');
      star(-.119,.031,.226,.095,gold);
      star(.361,-.16,.258,.11,'#ffde56');
      star(.597,.066,.269,.216,gold);
    });
    return;
  }
  if(id===96){
    group(0,0,0,-.724,.19,.134,()=>{
      for(let i=0;i<3;i++) {
        const y=.373-i*.357;
        box(0,y,0,1.696-i*.051,.468,1.35,.226,i%2?'#359a27':'#90db46');
        for(const z of [-.348,.305])box(0,y,z,1.704-i*.048,.496,.286,.128,milk);
      }
      tube([[-.593,-.24,.582],[.527,-.247,.582],[.652,-.157,.58],[.657,-.017,.58],[.54,.079,.58],[-.332,.079,.58],[-.432,.154,.58],[-.431,.277,.58],[-.361,.353,.58],[.487,.353,.58]],.125,'#87cf43');
      tube([[-.519,-.243,.692],[.577,-.243,.692],[.646,-.115,.692],[.573,.062,.692],[-.346,.062,.692]],.027,'#56a928');
    });
    return;
  }
  if(id===97){
    group(0,.074,0,-.776,.087,.11,()=>{
      for(let i=0;i<2;i++){
        const y=.245-i*.425,shirt=i?'#ffbc05':'#1273e4',edge=i?'#d78010':'#1852b5';
        box(0,y,0,1.728,.437,1.548,.19,edge);
        box(0,y-.081,.038,1.75,.359,1.511,.177,shirt);
        for(const t of two)box(t*.718,y-.106,-.274,.346,.292,.984,.125,shirt);
      }
      box(0,-.437,.024,.184,.074,1.229,.036,'#f3980a');
      mat('enamel',()=>{for(const z of [-.206,.099,.408])column(0,-.478,z,.056,.064,milk);});
      mat('cloth',()=>{
        box(.408,-.456,.084,.448,.046,.43,.022,'#ffcb19');
        box(.408,-.474,-.106,.455,.046,.086,.022,'#ffdf51');
        stitch([[.214,-.48,-.078],[.214,-.48,.24],[.406,-.48,.279],[.6,-.48,.24],[.6,-.48,-.078]],.012,milk,.091);
        for(const x of [-.079,.079])stitch([[x,-.475,-.233],[x,-.475,.575]],.011,'#ffe471',.082);
      });
      ball(0,-.445,-.5,.386,.086,.208,'#a64b0e');
      hoop(0,-.535,-.481,.361,.189,.077,'#ffb609');
      for(const s of two)group(.236*s,-.564,-.299,-.344,.261*s,0,()=>{
        box(0,0,0,.362,.124,.505,.062,'#ffd132');
        box(0,.05,0,.383,.069,.521,.034,'#dd7e00');
      });
    });
  }
  });
}

function modelToys(id,k){
  const {box,ball,rod,tube,ring,disk,poly,group,mat,cord,stitch}=k;
  const cream='#fff4d7',white='#fffdf8',gold='#ffb612',lemon='#ffdb1d',red='#f12639',wine='#bc1937',orange='#ff7914',dark='#25263b',silver='#cfdce9',steel='#818fa8',blue='#1671ee',navy='#143969',glass='#45caff',aqua='#b3faff',green='#12ad62',lime='#a5dc14';
  const sides=[-1,1], pi=Math.PI, turn=2*pi;
  const cyl=(a,b,r,c)=>rod(0,a,0,0,b,0,r,c);
  const rim=(y,r,w,c)=>group(0,y,0,pi/2,0,0,()=>ring(0,0,0,r,r,w,c));
  // Hand-painted five-point motif, split into convex facets.
  function star(x,y,z,r,c){
    const pt=(i,f)=>[x+r*f*Math.sin(i*pi/5),y-r*f*Math.cos(i*pi/5)];
    for(let i=0;i<10;i+=2)poly([[x,y],pt(i-1,.47),pt(i,1),pt(i+1,.47)],z,.012,c);
  }
  const windowPane=(x,y,z,w,h)=>{
    box(x,y,z,w+.055,h+.055,.066,.033,navy);
    mat('glass',()=>box(x,y,z+.026,w,h,.075,.037,'#29a7ee'));
    group(x,y,z+.064,0,0,0,()=>{
      poly([[-.42*w,-.34*h],[-.09*w,-.34*h],[-.41*w,.28*h]],.002,.009,aqua);
      poly([[-.01*w,-.34*h],[.12*w,-.34*h],[-.25*w,.34*h],[-.37*w,.34*h]],.002,.009,'#93ecff');
    });
  };
  const porthole=(x,y,z,r)=>{
    mat('gold',()=>{
      disk(x,y,z,r*1.24,.105,orange);
      ring(x,y,z+.056,r,r,.044,lemon);
    });
    mat('glass',()=>{
      ball(x,y,z+.055,r*.91,r*.91,.062,blue);
      ball(x-r*.27,y-r*.33,z+.11,r*.32,r*.2,.018,aqua);
    });
  };
  const wheels=(xs,y,z,r,c)=>{
    for(const s of sides)for(const x of xs){
      disk(x,y,z*s,r,.16,dark);
      mat('steel',()=>disk(x,y,(z+.081)*s,r*.66,.034,silver));
      disk(x,y,(z+.105)*s,r*.48,.022,c);
      disk(x,y,(z+.122)*s,r*.23,.023,c===gold?cream:steel);
      if(s>0)for(let i=0;i<5;i++){
        const a=i*turn/5;
        disk(x+Math.cos(a)*r*.352,y+Math.sin(a)*r*.352,z+.118,.015,.009,c===gold?wine:steel);
      }
    }
  };
  if([37,69,113,116].includes(id)){
    const palette={
      37:['#1b58e7',silver,steel,'#133bb1'],
      69:['#9a23da','#ba40f0',gold,'#7110a8'],
      113:['#b4de05','#ff961d',orange,'#80ba00'],
      116:['#36dcf4',blue,navy,'#0aa3cd']
    };
    const [body,cap,band,base]=palette[id], water=id===116;
    const r=water?.54:.485, top=water?-.44:-.5, lid=water?.365:id===113?.375:.428;
    mat('enamel',()=>{
      cyl(top,.79,r,body);
      ball(0,top,0,r,.235,r,body);
      ball(0,.79,0,r,.155,r,body);
    });
    mat(id===69?'gold':'steel',()=>{
      cyl(.785,.93,r+.004,id===37?silver:id===69?gold:base);
      rim(.915,r-.042,.046,id===37?silver:id===69?gold:base);
    });
    cyl(-.755,-.524,lid-.04,band);
    cyl(-.725,-.603,lid+.023,band);
    cyl(-.958,-.742,lid,cap);
    ball(0,-.957,0,lid,.085,lid,cap);
    rim(-.746,lid-.022,.038,cap);
    const badge=id===69?'#ffd767':id===113?'#faffd8':id===37?'#77b9ff':aqua;
    if(!water)mat(id===69?'gold':'enamel',()=>{
      for(const y of [.706,-.478])rim(y,r-.009,.017,badge);
      for(let i=-4;i<=4;i++)group(0,0,0,0,i*.286,0,()=>{
        cord([[0,-.916,lid],[0,-.802,lid]],.012,id===69?'#e986ff':id===37?white:'#ffcd55');
      });
      if(id===69){
        star(0,.11,r+.008,.167,badge);
        star(-.158,-.135,.47,.054,cream);
        star(.152,.307,.47,.05,cream);
      }
      if(id===113){
        ball(-.052,.169,.479,.108,.139,.022,cream);
        ball(.052,.169,.479,.108,.139,.022,cream);
        group(.068,-.011,.49,0,0,-.5,()=>ball(0,0,0,.09,.046,.015,'#14864d'));
      }
    });
    if(id===37){
      cyl(-.121,.141,r+.009,white);
      rim(-.685,lid+.014,.022,navy);
      cyl(-1.042,-1.032,.313,'#ecf2ff');
      tube([[.366,-.566,0],[.635,-.566,0],[.752,-.449,0],[.752,.288,0],[.627,.402,0],[.397,.402,0]],.09,base);
    }else if(water){
      ring(.49,-.846,0,.238,.195,.061,blue);
      for(let i=0;i<12;i++){
        const a=i*turn/12;
        rod(lid*Math.cos(a),-.94,lid*Math.sin(a),lid*Math.cos(a),-.774,lid*Math.sin(a),.021,'#3c9bff');
      }
      rim(-.166,.518,.036,aqua);
      rim(.804,.513,.036,aqua);
      for(const [x,y,s] of [[-.201,.112,.062],[.18,.26,.092],[.061,.62,.043],[-.123,.438,.053]])
        group(x,y,Math.sqrt(r*r-x*x),0,Math.asin(x/r),0,()=>ring(0,0,.003,s,s,.017,aqua));
      box(-.32,.255,.437,.045,.672,.022,.011,aqua);
    }else{
      const strap=id===69;
      tube(strap?[[.4,-.653,0],[.573,-.606,0],[.824,.04,0],[.789,.235,0],[.676,.281,0],[.593,.185,0],[.573,-.606,0]]:[[.32,-.76,0],[.554,-.715,0],[.789,-.537,0],[.788,-.357,0],[.695,-.277,0],[.604,-.347,0],[.457,-.692,0]],.053,strap?base:orange);
      disk(.537,strap?-.587:-.709,.044,.076,.07,strap?gold:lemon);
      if(strap)rim(-.604,.449,.021,lemon);
    }
    return;
  }
  if(id===38){
    // Yellow biplane with a banked wing and a two-bladed propeller.
    group(0,0,0,-.16,.646,-.06,()=>{
      mat('wood',()=>ball(-.02,.036,0,.84,.29,.284,'#ffbc0d'));
      mat('glass',()=>{
        ball(-.204,-.17,0,.262,.217,.174,blue);
        ball(-.222,-.211,.046,.206,.173,.143,glass);
      });
      ball(.697,-.173,0,.194,.368,.066,lemon);
      box(.704,.043,0,.37,.099,.88,.049,lemon);
      for(const s of sides){
        disk(.707,-.305,.065*s,.118,.016,red);
        star(.707,-.305,.079*s,.093,cream);
      }
      mat('steel',()=>rod(-.694,0,0,-.65,0,0,.238,silver));
      for(const y of [-.49,.214]){
        box(-.17,y,0,.454,.104,2.08,.052,lemon);
        for(const s of sides)for(const d of [.694,.802])
          box(-.17,y-.003,d*s,.463,.113,d>.7?.073:.126,.009,d>.7?cream:red);
        for(const s of sides)cord([[-.014,y-.054,.252*s],[-.014,y-.054,.98*s]],.008,'#df8f03');
      }
      for(const s of sides){
        for(const x of [-.288,-.072])rod(x,-.466,.827*s,x,.186,.741*s,.031,'#b55d23');
        rod(-.28,.157,0,-.412,.492,.31*s,.044,steel);
        disk(-.412,.49,.305*s,.149,.123,dark);
        disk(-.412,.49,.364*s,.081,.032,orange);
        disk(-.412,.49,.386*s,.036,.022,cream);
      }
      rod(-.827,0,0,-.674,0,0,.251,red);
      rod(-.859,0,0,-.819,0,0,.218,wine);
      group(-.918,0,0,.32,0,0,()=>{
        for(const s of sides){
          mat('wood',()=>ball(0,.316*s,0,.072,.322,.13,cream));
          ball(0,.579*s,0,.048,.068,.084,red);
          cord([[0,.433*s,.114],[0,.52*s,.093]],.016,orange);
        }
        ball(-.035,0,0,.117,.115,.115,orange);
        ball(-.084,0,0,.081,.084,.084,lemon);
      });
    });
    return;
  }
  if(id===53||id===54){
    const bus=id===54;
    group(0,0,0,-.052,.528,0,()=>{
      box(0,.296,0,1.929,.402,.865,.135,bus?navy:wine);
      if(bus){
        box(0,-.112,0,2.014,.999,.962,.172,blue);
        box(0,-.411,0,2.026,.497,.97,.137,cream);
        box(0,-.625,0,1.913,.152,.876,.076,white);
        for(let i=-1;i<=1;i++)windowPane(i*.577,-.371,.48,.412,.349);
        box(0,-.093,.481,1.76,.073,.018,.009,gold);
        for(const x of [-.81,.81])box(x,.093,.477,.061,.275,.035,.01,navy);
        for(let i=-1;i<=1;i++)box(.636+i*.079,.116,.482,.038,.126,.022,.003,navy);
        star(0,.154,.489,.148,cream);
        wheels([-.606,.608],.408,.464,.231,gold);
      }else{
        box(0,.103,0,1.969,.646,1.007,.234,red);
        box(.118,-.297,0,1.226,.666,.934,.285,red);
        box(.121,-.591,0,.888,.162,.678,.081,red);
        for(const x of [-.133,.365])windowPane(x,-.33,.452,.37,.328);
        box(.289,-.045,.503,.159,.043,.043,.021,silver);
        for(const s of sides)ball(-.437,-.157,.522*s,.102,.085,.066,cream);
        disk(.013,.165,.504,.196,.028,wine);
        disk(.013,.165,.523,.168,.02,cream);
        poly([[-.074,.065],[.105,.065],[.105,.121],[-.074,.121]],.54,.012,red);
        poly([[.046,.12],[.105,.12],[.018,.273],[-.052,.273]],.54,.012,red);
        for(const s of sides){
          box(-.688,-.216,.19*s,.391,.021,.09,.006,cream);
          box(.118,-.672,.19*s,.736,.014,.089,.004,cream);
        }
        wheels([-.576,.588],.369,.49,.261,silver);
      }
      group(bus?-1.002:-.488,bus?-.372:-.327,0,0,-pi/2,0,()=>{
        windowPane(0,0,-.022,bus?.779:.714,bus?.358:.321);
        if(bus)box(0,0,.048,.04,.362,.042,.017,navy);
      });
      group(bus?-1:-.96,.071,0,0,-pi/2,0,()=>{
        box(0,.237,0,.95,.133,.144,.059,cream);
        box(0,.064,.013,.418,.222,.126,.062,steel);
        for(const y of [.026,.108])box(0,y,.078,.334,.033,.025,.012,dark);
        for(const s of sides){
          mat('steel',()=>disk(.32*s,-.023,.026,.113,.071,silver));
          mat('glass',()=>ball(.32*s,-.023,.063,.09,.09,.05,'#ffe868'));
        }
      });
    });
    return;
  }
  if(id===55){
    group(0,0,0,-.018,.502,0,()=>{
      mat('wood',()=>{
        box(0,.271,0,1.928,.347,.739,.089,'#087640');
        box(0,.181,0,1.961,.115,.824,.057,lemon);
        box(.573,-.246,0,.767,.986,.789,.114,green);
        box(.573,-.748,0,.939,.193,.958,.096,red);
      });
      windowPane(.58,-.393,.394,.427,.396);
      rod(-.91,-.137,0,.294,-.137,0,.354,green);
      for(const x of [-.579,-.101])rod(x,-.137,0,x+.069,-.137,0,.364,gold);
      rod(-.94,-.137,0,-.897,-.137,0,.311,'#076342');
      rod(-1.023,-.137,0,-.925,-.137,0,.185,lemon);
      rod(-.636,-.372,0,-.636,-.793,0,.142,dark);
      rod(-.636,-.76,0,-.636,-.895,0,.221,gold);
      rod(-.636,-.905,0,-.636,-.894,0,.155,dark);
      wheels([-.51,.025,.587],.447,.401,.241,gold);
      mat('steel',()=>rod(-.51,.489,.547,.587,.489,.547,.036,silver));
      for(const x of [-.51,.025,.587])disk(x,.489,.568,.054,.032,red);
      star(.575,-.055,.409,.122,cream);
      rod(-.025,-.439,0,-.025,-.623,0,.1,red);
      ball(-.025,-.629,0,.113,.095,.113,gold);
      group(-.985,.405,0,0,-pi/2,0,()=>{
        poly([[-.299,-.2],[.299,-.2],[.455,.227],[-.455,.227]],0,.215,red);
        for(let j=-1;j<=1;j++)box(j*.184,.01,.107,.062,.278,.027,.013,wine);
      });
    });
    return;
  }
  if(id===56){
    mat('leather',()=>{
      ball(0,0,0,.99,.99,.99,white);
      // The twelve red patches are centred on the vertices of an icosahedron.
      const patch=(angle,seams)=>{
        const pts=[];
        for(let i=0;i<5;i++){
          const a=angle+i*turn/5, x=Math.cos(a),y=Math.sin(a);
          pts.push([x*.326,y*.326]);
          // Tilt the five faces over the sphere to avoid raised, flat edges.
          group(0,0,1.014,0,.184,a+pi/5,()=>{
            poly([[0,0],[.269,-.192],[.269,.192]],-.018,.036,red);
          });
          if(seams)cord([[.301*x,.301*y,.942],[.453*x,.453*y,.881],[.61*x,.61*y,.78],[.681*x,.681*y,.718]],.016,'#8f7d77');
        }
        if(seams)cord([...pts,pts[0]].map(([x,y])=>[x,y,.964]),.012,'#be1128');
      };
      patch(-pi/2,true);
      for(let i=0;i<5;i++){
        group(0,0,0,0,0,-pi/2+i*turn/5,()=>{
          group(0,0,0,0,Math.acos(1/Math.sqrt(5)),0,()=>patch(pi,true));
          group(0,0,0,0,-pi+Math.acos(1/Math.sqrt(5)),0,()=>patch(0,false));
        });
      }
      group(0,0,0,0,pi,0,()=>patch(pi/2,false));
    });
    return;
  }
  if(id===72){
    mat('leather',()=>ball(0,0,0,.98,.98,.98,'#ff7a13'));
    group(0,0,0,.28,-.287,-.32,()=>{
      for(const a of [[pi/2,0],[0,pi/2]])group(0,0,0,...a,0,()=>ring(0,0,0,.966,.966,.041,'#312236'));
      for(const s of sides){
        const path=[];
        for(let i=0;i<=28;i++){
          const t=i*turn/28,x=.285+.439*Math.cos(t)**2,r=Math.sqrt(.969**2-x*x);
          path.push([s*x,r*Math.sin(t),r*Math.cos(t)]);
        }
        cord(path,.042,'#312236');
        cord(path.map(([x,y,z])=>[x+s*.04,y,z]),.023,'#c85614');
      }
    });
    return;
  }
  if(id===57){
    // Four paper folds with a river, lanes and a raised enamel map pin.
    for(let i=0;i<4;i++){
      const sign=i%2?1:-1;
      group((i-1.5)*.497,.1,0,0,sign*.385,0,()=>{
        box(0,0,0,.542,1.396,.065,.032,cream);
        box(0,0,.033,.465,1.232,.018,.009,i%2?'#8acb41':'#aae544');
        poly([[-.233,-.614],[.233,-.614],[.233,-.29+.084*sign],[-.233,-.29-.084*sign]],.047,.021,glass);
        cord([[-.215,-.31-.084*sign,.064],[.214,-.31+.084*sign,.064]],.019,aqua);
        cord([[-.134,-.25,.066],[.101,.544,.066]],.021,cream);
        if(i<2)stitch([[-.226,.197-.166*sign,.104],[.226,.197+.166*sign,.104]],.035,wine,.138);
        tube([[-.231,.05+.133*sign,.062],[.231,.05-.133*sign,.062]],.034,cream);
        tube([[-.231,.382-.145*sign,.061],[.231,.382+.145*sign,.061]],.038,cream);
        if(i===2||i===3)cord([[-.221,.402+.16*sign,.09],[.221,.402-.16*sign,.09]],.062,glass);
      });
    }
    mat('enamel',()=>{
      group(.317,-.552,.259,0,0,0,()=>{
        disk(0,0,0,.34,.154,red);
        poly([[-.292,.175],[.29,.175],[0,.612]],0,.151,red);
        disk(0,0,.08,.176,.03,wine);
        disk(0,0,.103,.131,.042,cream);
      });
    });
    return;
  }
  if(id===58){
    box(0,0,-.155,1.493,1.922,.114,.057,navy);
    box(.034,0,-.01,1.357,1.848,.218,.083,cream);
    mat('leather',()=>{
      box(-.017,0,.117,1.451,1.926,.106,.052,'#1742b3');
      box(-.688,0,0,.19,1.899,.35,.095,'#183587');
    });

    stitch([[-.585,-.888,.173],[.638,-.888,.173],[.638,.888,.173],[-.585,.888,.173]],.011,'#99baf8',.083);
    mat('gold',()=>{
      for(const s of sides){
        box(.027,.842*s,.174,1.139,.031,.024,.012,gold);
        box(.03+.565*s,0,.174,.033,1.695,.024,.012,gold);
        box(.532,.786*s,.182,.191,.184,.051,.025,gold);
      }
      group(.009,-.106,.193,0,0,0,()=>{
        ring(0,0,0,.451,.451,.038,gold);
        ring(0,0,0,.196,.437,.023,gold);
        for(const y of [-.184,.167])box(0,y,0,.819,.046,.042,.021,gold);
        box(0,0,0,.045,.869,.044,.022,gold);
      });
      box(0,.567,.187,.699,.051,.035,.017,gold);
    for(let i=-1;i<=1;i++)star(i*.186,-.684,.186,.074,'#ffdc59');
    });
    poly([[-.52,.682],[-.205,.682],[-.205,1.18],[-.36,1.069],[-.52,1.18]],-.048,.059,red);
    return;
  }
  if(id===59){
    // Triangular wings, underside keel and crease.
    group(0,0,0,.172,0,.655,()=>{
      for(const s of sides){
        group(0,0,0,0,-s*.208,0,()=>{
          poly([[0,-1.278],[s*.929,.695],[0,.423]],.08,.087,s===1?'#acea15':'#d6f11d');
          tube([[0,-1.225,.127],[s*.913,.684,.127]],.021,'#faff95');
          poly([[s*.56,.196],[s*.699,.245],[s*.799,.466],[s*.421,.349]],.127,.012,'#ecff94');
          stitch([[s*.162,.433,.14],[s*.83,.623,.14]],.014,'#70ab19',.09);
        });
      }
      group(0,0,.056,0,pi/2,0,()=>poly([[0,-1.266],[.586,.813],[0,.427]],0,.066,'#559604'));
      poly([[0,-1.278],[-.181,.48],[.006,.895],[.068,.433]],.117,.044,'#639c08');
      tube([[0,-1.22,.134],[.063,.433,.146]],.017,'#fcffb7');
    });
    return;
  }
  if(id===70||id===114){
    group(0,0,0,-.214,0,0,()=>{
      if(id===70){
        const pink='#fc548b', sleeve='#ffb779';
        cyl(-.661,.821,.531,pink);
        cyl(.701,.895,.491,'#e93c76');
        rim(.85,.475,.042,pink);
        cyl(-.416,.38,.608,sleeve);
        rim(-.398,.598,.027,cream);
        rim(.371,.595,.027,cream);
        for(let i=0;i<10;i++){
          const a=(i-4.5)*.265;
          group(0,0,0,0,a,0,()=>{for(const y of [-.302,.282])box(0,y,.607,.087,.033,.022,.002,orange)});
        }
        group(0,-.006,.61,0,0,.56,()=>{
          ball(0,0,0,.144,.213,.042,'#753421');
          cord([[-.014,-.172,.026],[.019,-.08,.043],[.002,0,.047],[-.024,.083,.041],[.008,.174,.027]],.017,'#ffd097');
        });
        cyl(-.775,-.614,.692,white);
        rim(-.615,.649,.048,cream);
        cyl(-.957,-.76,.575,cream);
        rim(-.94,.537,.043,white);
        ball(.302,-.956,.134,.131,.025,.072,'#6c402f');
      }else{
        group(-.223,0,0,0,0,0,()=>{
          const lav='#c275ec';
          ring(.826,-.051,0,.365,.436,.123,lav);
          cyl(-.689,.51,.686,lav);
          ball(0,.498,0,.687,.275,.687,lav);
          cyl(.673,.767,.498,'#914ecd');
          cyl(-.699,-.686,.62,'#8035ac');
          rim(-.682,.631,.063,'#e9aeff');
          for(const s of sides)ball(s*.134,-.156,.676,.189,.185,.041,cream);
          poly([[-.302,-.088],[.302,-.088],[0,.308]],.676,.068,cream);
          rim(.488,.667,.021,'#eca4ff');
          rim(-.444,.679,.016,'#faeaff');
          for(const s of sides)star(.415*s,-.092,.566,.071,'#ffde8c');
        });
      }
    });
    return;
  }
  if(id===103){
    group(0,0,0,0,0,.506,()=>{
      ball(0,-.094,0,.451,.883,.451,red);
      ball(0,-.648,0,.346,.419,.346,cream);
      rim(-.599,.34,.021,wine);
      for(const s of sides){
        group(s*.449,.416,0,0,0,-.483*s,()=>{
          ball(0,0,0,.163,.399,.125,cream);
          ball(-.062*s,.23,0,.109,.208,.109,cream);
        });
      }
      cyl(.561,.738,.304,wine);
      cyl(.664,.793,.268,steel);
      ball(0,.89,0,.228,.34,.211,orange);
      ball(-.018,.962,.113,.143,.224,.137,lemon);
      ball(0,.552,.34,.091,.315,.143,white);
      porthole(0,-.134,.424,.212);
      mat('steel',()=>{for(let i=0;i<8;i++)disk(.215*Math.sin(i*pi/4),-.134+.215*Math.cos(i*pi/4),.518,.018,.012,white);});
      rim(.342,.385,.021,gold);
    });
    return;
  }
  if(id===105){
    group(0,.17,0,.049,.144,0,()=>{
      ball(-.086,.026,0,.903,.547,.524,lemon);
      group(-.55,.026,0,0,pi/2,0,()=>ring(0,0,0,.443,.464,.019,gold));
      for(const s of sides)ball(.922,.024+.204*s,0,.127,.243,.089,red);
      rod(.685,.026,0,.923,.026,0,.088,wine);
      disk(.912,.025,.044,.088,.125,orange);
      rod(-.059,-.443,0,-.059,-.614,0,.274,orange);
      tube([[-.079,-.565,0],[-.079,-.871,0],[-.188,-.972,0],[-.398,-.972,0]],.112,gold);
      rod(-.481,-.972,0,-.337,-.972,0,.159,orange);
      ball(-.482,-.972,0,.054,.122,.122,glass);
      for(let j=-1;j<=1;j++){
        const a=j*.494;
        group(-.086+.89*Math.sin(a),.015,.513*Math.cos(a),0,a*.636,0,()=>porthole(0,0,0,.136));
      }
      for(let i=-1;i<=1;i++)disk(-.106+.142*i,.354,.413,.036,.017,orange);
      mat('steel',()=>rod(.726,.026,0,.852,.026,0,.102,silver));
    });
    return;
  }
  if(id===106){
    const wood='#ad5130';
    group(0,0,0,-.132,0,0,()=>{
      mat('wood',()=>{
        poly([[-1,.348],[1,.348],[.827,.697],[.664,.816],[-.618,.816],[-.83,.706]],0,.577,red);
        box(0,.344,0,2.014,.093,.642,.046,cream);
        box(0,.302,0,1.816,.076,.494,.038,wood);
        rod(.054,-.951,0,.054,.286,0,.052,wood);
      });
      ball(.054,-.938,0,.091,.091,.091,gold);
      mat('cloth',()=>{
        poly([[-.019,-.816],[-.019,.192],[-.898,.192]],0,.086,white);
        poly([[.13,-.769],[.13,.189],[.893,.189]],0,.085,cream);
      });
      for(const s of sides){
        const x=s<0?-.059:.173;
        stitch([[x,-.69,.051],[s*.816,.152,.051],[x,.152,.051],[x,-.69,.051]],.012,'#bc7957',.076);
      }
      poly([[.137,-.078],[.68,-.078],[.74,.007],[.137,.007]],.052,.011,'#42bae7');
      star(-.302,-.076,.054,.139,red);
      cord([[-.77,.703,.291],[.77,.703,.291]],.019,'#f9bc72');
      poly([[.099,-.907],[.557,-.834],[.099,-.723]],0,.036,red);
      for(const x of [-.392,0,.392]){disk(x,.56,.295,.101,.038,cream);disk(x,.56,.316,.066,.033,blue);}
    });
    return;
  }
  if(id===107){
    group(0,0,0,-.267,0,.301,()=>{
      mat('wood',()=>{
        ball(0,.193,0,.777,.548,.777,green);
        ball(0,.59,0,.268,.372,.268,red);
        ball(0,.707,0,.176,.336,.176,wine);
        cyl(-.044,.181,.905,gold);
        rim(.068,.844,.123,lemon);
        ball(0,-.018,0,.876,.312,.876,red);
        rim(-.207,.681,.058,red);
        ball(0,-.259,0,.535,.191,.535,blue);
      });
      rim(-.357,.349,.044,glass);
      for(let i=0;i<12;i++)group(0,0,0,0,i*turn/12,0,()=>{
        ball(0,.062,.947,.051,.057,.03,cream);
      });
      cyl(-.808,-.412,.149,red);
      ball(0,-.832,0,.268,.193,.268,red);
      rim(-.787,.204,.033,wine);
    });
    return;
  }
  if(id===115||id===122){
    const kit=id===122,body=kit?'#fff2e2':'#ff7613',top=kit?white:'#ff9923',line=kit?'#c8ac9b':'#df4a0c',clip=kit?'#65bd15':lime;
    group(0,.109,0,-.105,0,0,()=>{
      box(0,.159,0,1.895,.939,.903,.214,body);
      box(0,-.096,0,1.957,.106,.932,.052,line);
      box(0,-.32,0,1.943,.436,.912,.173,top);
      box(0,-.152,0,1.995,.092,.99,.046,kit?cream:gold);
      tube([[-.41,-.514,0],[-.355,-.699,0],[-.271,-.806,0],[.271,-.806,0],[.355,-.699,0],[.41,-.514,0]],.102,clip);
      for(const s of sides)rod(.414*s,-.481,0,.414*s,-.557,0,.139,line);
      for(const x of kit?[-.56,.56]:[0]){
        const w=kit?.284:.461;
        box(x,-.102,.49,w+.041,.371,.108,.053,line);
        box(x,-.125,.531,w,.346,.121,.06,clip);
        box(x,-.198,.593,w*.761,.032,.018,.009,'#defb7d');
      }
      if(kit){
        box(0,.256,.462,.584,.205,.061,.03,clip);
        box(0,.256,.463,.205,.584,.062,.031,clip);
      }else{
        for(let i=-1;i<=1;i++)star(i*.365,.301,.462,i===0?.14:.083,cream);
      }
      for(const s of sides)disk(.692*s,.376,.452,.045,.018,kit?silver:gold);
    });
    return;
  }
  if(id===117){
    group(0,.321,0,-.123,0,-.051,()=>{
      const pink='#ff5469';
      mat('cloth',()=>{
        box(0,.046,0,1.935,.846,.704,.202,'#d52249');
        box(0,.059,.093,1.944,.798,.693,.203,pink);
        box(0,.047,.374,1.733,.697,.215,.106,'#e03755');
        box(0,.057,.398,1.658,.634,.209,.104,'#ff6975');
        box(0,-.342,-.034,1.557,.095,.312,.047,'#912043');
      });

      stitch([[-.68,-.179,.505],[.658,-.179,.505],[.728,-.119,.505],[.728,.223,.505],[.662,.291,.505],[-.66,.291,.505],[-.711,.232,.505]],.014,cream,.09);
      star(.314,.061,.515,.171,cream);
      star(.518,-.045,.515,.069,lemon);
      for(const [x,a,c] of [[.044,.393,blue],[.389,.522,lemon]]){
        group(x,-.355,-.034,0,0,a,()=>{
          cyl(-.731,.037,.112,c);
          cyl(-.752,-.691,.113,c===blue?navy:orange);
          poly([[-.11,-.747],[.113,-.747],[.022,-.953],[-.022,-.953]],0,.14,'#ffdb9f');
          poly([[-.052,-.891],[0,-1.001],[.052,-.891]],0,.082,c===blue?navy:orange);
          rod(-.035,-.682,.102,-.035,-.019,.102,.013,white);
        });
      }
      mat('gold',()=>{
        tube([[-.891,.07,.377],[-.817,-.191,.363],[-.653,-.302,.307],[.672,-.302,.307],[.817,-.191,.363],[.891,.07,.377]],.034,gold);
        for(let i=-5;i<=5;i++)box(i*.121,-.293,.317,.067,.103,.085,.026,lemon);
        disk(-.776,-.196,.435,.091,.095,orange);
        ring(-.79,-.016,.523,.076,.149,.036,gold);
        box(-.79,-.121,.553,.11,.169,.06,.03,lemon);
      });
    });
  }
}

function modelBodas(id,{group,ring,ball,mat,cord}){
 if(id!==123)return;
 group(0,0,0,-.44,.02,0,()=>{
  mat('gold',()=>{
   ring(0,0,-.053,.392,.392,.087,'#d5800b');
   ring(0,0,.005,.395,.395,.095,'#ffb71c');
   ring(0,0,.054,.395,.395,.081,'#ffe075');
   ring(0,0,.101,.397,.397,.040,'#ffc645');
   for(const offset of [-.055,.085])cord(Array.from({length:53},(_,j)=>[.476*Math.sin(j*Math.PI/26),.476*Math.cos(j*Math.PI/26),offset]),.009,'#fff4ac');
  });
  for(let i=-2;i<=2;i++){
   const x=.395*Math.sin(.21*i),y=-.395*Math.cos(.21*i);
   mat('gold',()=>ball(x,y,.129,.044,.044,.025,'#b85c0c'));
   mat('glass',()=>ball(x,y,.143,.033,.033,.025,i?'#fff9cf':'#fff'));
  }
 })
}
