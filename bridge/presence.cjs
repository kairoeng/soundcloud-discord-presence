function activity(p, now=Date.now()) {
 if(typeof p.title!=='string' || !p.title.trim()) return null;
 const clean=s=>String(s||'').slice(0,128);
 const a={type:2,status_display_type:1,details:clean(p.title),state:clean((p.playing ? '' : '⏸ На паузе · ') + (p.artist || 'SoundCloud'))};
 if(p.playing && Number.isFinite(p.elapsed)&&Number.isFinite(p.duration)&&p.duration>0&&p.elapsed>=0&&p.elapsed<=p.duration){const start=Math.floor(now/1000-p.elapsed);a.timestamps={start,end:Math.floor(start+p.duration)};}
 try{const u=new URL(p.url);if(u.protocol==='https:'&&u.hostname==='soundcloud.com')a.buttons=[{label:'Открыть в SoundCloud',url:u.href}];}catch{}
 try{const u=new URL(p.image);if(u.protocol==='https:'&&u.hostname.endsWith('.sndcdn.com'))a.assets={large_image:u.href,large_text:clean(p.title)};}catch{}
 return a;
}
module.exports={activity};