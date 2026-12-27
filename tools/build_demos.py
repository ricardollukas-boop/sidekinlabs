#!/usr/bin/env python3
"""Gera as demos web em play/ a partir dos repositórios dos jogos (pasta ao lado desta).
Uso: python3 tools/build_demos.py [pasta com os repositórios]. Precisa de: pip install segno"""
import sys,shutil,json,html
from pathlib import Path
import segno
ROOT=Path(__file__).resolve().parent.parent;SRC=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT.parent;OUT=ROOT/'play'
G=[
 dict(slug='sugar-rush-jump',name='Sugar Rush Jump',id='com.sidekin.docefuga',src='sugar-rush-jump/www',icon='../../sugar-rush-jump.png',
  keys='Arrow keys or A / D to move, P to pause. On a phone, hold one side of the screen.',desc='You are a sugar cube and the jar is filling up. Jump! Play the free demo in your browser.',lock='',
  more=dict(en='More drinks to climb through, the exit at the lid, Endless Mode and the leaderboard are waiting.',pt='Faltam outros líquidos, a saída pela tampa, o Modo Infinito e o ranking.',es='Faltan otros líquidos, la salida por la tapa, el Modo Infinito y el ranking.'),
  hide='[data-sk-extra],[data-go="rank"],#rvAd,#rstBtn,#xcard,.sk.sp{display:none!important}',
  sub=[('index.html',"if(z>s.zone){","if(z>=2&&mode==='play'&&!s.demoEnd){s.demoEnd=1;p.fly=Math.max(p.fly,1);setTimeout(()=>{if(st===s&&mode==='play'){s.why='Demo ✓';endGame();SKDEMO.end()}},900)}\n    if(z>s.zone){"),
       ('index.html',"setTimeout(()=>{const S=seasonNow();if(S&&","setTimeout(()=>{const S=null;if(S&&"),
       ('index.html',"async function lbCall(fn,args){","async function lbCall(fn,args){throw new Error('demo');")]),
 dict(slug='juice-tide',name='Juice Tide',id='com.sidekinlabs.maredesucos',src='mare-de-sucos-android/app/src/main/assets',icon='../../icons/juice-tide.jpg',
  keys='Drag back with the mouse, aim and release. Or use the arrow keys and Space.',desc='Aim, bounce and blend fruit at your beach juice stand. Play the free demo in your browser.',lock='[data-do^="go-"]',
  more=dict(en='New beaches, new fruit, two- and three-fruit recipes and 12 days per beach are waiting.',pt='Faltam novas praias, novas frutas, receitas de duas e três frutas e 12 dias por praia.',es='Faltan nuevas playas, nuevas frutas, recetas de dos y tres frutas y 12 días por playa.'),
  hide='',
  sub=[('jogo.js',"sheets.map(a=>a.decode?a.decode():new Promise(","sheets.map(a=>a.decode?Promise.race([a.decode(),new Promise(ok=>{const t=setInterval(()=>{if(a.complete&&a.naturalWidth){clearInterval(t);setTimeout(ok,1200)}},150)})]):new Promise("),
       ('jogo.js',"if(k==='next'||k==='again'){","if(k==='next'&&game.s.won&&game.s.day>=3)return SKDEMO.end();\n if(k==='next'||k==='again'){")]),
 dict(slug='lost-and-found',name='Lost & Found',id='com.sidekinlabs.achadoseperdidos',src='achados-e-perdidos-android/app/src/main/assets',icon='../../icons/lost-and-found.jpg',
  keys='Use the mouse to dig through the pile. H for a hint, Z to zoom, M for the hand.',desc='Dig through the pile and return every lost item. Play the free demo in your browser.',lock='[data-op="stories"],[data-op="modes"]',
  more=dict(en='Six more levels, stories, daily challenges and rush hour are waiting.',pt='Faltam mais seis fases, as histórias, os desafios diários e o horário de pico.',es='Faltan seis niveles más, las historias, los desafíos diarios y la hora pico.'),
  hide='',
  sub=[('game.js',"unlocked=l=>l===0||!!data.stars[l-1]","unlocked=l=>l<3&&(l===0||!!data.stars[l-1])"),
       ('game.js',"case 'next':openLevel(s.l+1);break;","case 'next':if(s.l>=2){SKDEMO.end();break}openLevel(s.l+1);break;"),
       ('game.js',"if(n<0)show('map');else openLevel(n,!!data.active);break}","if(n>2){SKDEMO.end();break}if(n<0)show('map');else openLevel(n,!!data.active);break}")]),
]
PAGE='''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{name}: play the free demo</title><meta name="description" content="{desc}">
<meta property="og:title" content="{name}: play the free demo"><meta property="og:description" content="{desc}">
<link rel="icon" href="{icon}"><link rel="stylesheet" href="../play.css"></head><body>
<header><a class="home" href="../../">Sidekin Labs</a><img src="{icon}" alt="" width="36" height="36"><h1>{name}</h1><span class="tag">Demo</span>
<button id="fs" type="button">Full screen</button><a class="get" href="{store}" target="_blank" rel="noopener">Get it on Google Play</a></header>
<iframe id="g" src="game/index.html" title="{name}" allow="fullscreen; autoplay; accelerometer; gyroscope"></iframe>
<p class="keys">{keys}</p>
<script>var g=document.getElementById('g'),b=document.getElementById('fs');
if(!document.fullscreenEnabled)b.hidden=true;
b.onclick=function(){{g.requestFullscreen().then(function(){{g.contentWindow.focus()}}).catch(function(){{}})}};
g.onload=function(){{g.contentWindow.focus()}};</script></body></html>
'''
for g in G:
    d=OUT/g['slug'];shutil.rmtree(d,ignore_errors=True);shutil.copytree(SRC/g['src'],d/'game')
    for f,a,b in g['sub']:
        p=d/'game'/f;t=p.read_text('utf-8');assert t.count(a)==1,(g['slug'],f,a,t.count(a));p.write_text(t.replace(a,b),'utf-8')
    (d/'game/demo-config.js').write_text('window.SKDEMO_CFG='+json.dumps(dict(id=g['id'],lock=g['lock'],more=g['more']),ensure_ascii=False)+';\n','utf-8')
    shutil.copy(OUT/'demo.js',d/'game/demo.js')
    store=f"https://play.google.com/store/apps/details?id={g['id']}&referrer=utm_source%3Dsidekinlabs%26utm_medium%3Dwebdemo"
    segno.make(store,error='l').save(str(d/'game/qr.svg'),scale=4,border=2,light='#fff')
    p=d/'game/index.html';t=p.read_text('utf-8');assert t.count('</head>')==1
    css=f"<style>{g['hide']}</style>" if g['hide'] else ''
    t=t.replace('</head>',css+'<script src="demo-config.js"></script><script src="demo.js"></script></head>');p.write_text(t,'utf-8')
    e={k:html.escape(str(v)) for k,v in dict(name=g['name'],desc=g['desc'],icon=g['icon'],keys=g['keys'],store=store).items()}
    (d/'index.html').write_text(PAGE.format(**e),'utf-8');print('ok',g['slug'])
