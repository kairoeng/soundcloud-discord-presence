const readSoundCloudPlayer = (() => {
const text = s => document.querySelector(s)?.textContent?.trim() || '';
const seconds = t => t.split(':').reduce((a,v)=>a*60+Number(v),0);
let lastTrack='', lastImage='';
function artwork(){
 const badge=document.querySelector('.playbackSoundBadge');
 if(!badge)return '';
 for(const el of badge.querySelectorAll('.sc-artwork, .playbackSoundBadge__avatar, img, [style*="background"]')){
  const candidate=el.currentSrc || el.src || getComputedStyle(el).backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1];
  try{const u=new URL(candidate);if(u.protocol==='https:' && u.hostname.endsWith('.sndcdn.com'))return u.href.replace(/-(?:large|t50x50|t120x120|t200x200)\.(jpg|png|webp)(?=\?|$)/,'-t500x500.$1');}catch{}
 }
 return '';
}
return function sample(){
 const titleEl=document.querySelector('.playbackSoundBadge__titleLink');
 const title=titleEl?.getAttribute('title') || titleEl?.textContent?.trim();
 const track=titleEl?.href || title || '';
 if(track!==lastTrack){lastTrack=track;lastImage='';}
 const image=artwork() || lastImage;
 if(image)lastImage=image;
 const elapsed=seconds(text('.playbackTimeline__timePassed span[aria-hidden="true"]') || text('.playbackTimeline__timePassed'));
 const duration=seconds(text('.playbackTimeline__duration span[aria-hidden="true"]') || text('.playbackTimeline__duration'));
 return {title,artist:text('.playbackSoundBadge__lightLink'),url:titleEl?.href,image,elapsed,duration,playing:!!document.querySelector('.playControl.playing')};
}
})();
function startSampling(send) {
  const sample = () => send(readSoundCloudPlayer());
  setInterval(sample,5000); sample();
}

