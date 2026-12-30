'use strict';
window.sidekinMuted=()=>{
  try{
    const previous=localStorage.getItem('ploc1-mute')==='true';
    const settings=JSON.parse(localStorage.getItem('ploc1-mix')||'{}');
    return Boolean((settings.musicOff??previous)||(settings.soundOff??previous)||settings.music===0||settings.sound===0);
  }catch{return true}
};
