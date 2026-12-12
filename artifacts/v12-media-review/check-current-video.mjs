import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:480,height:854}});
await page.goto('about:blank');
for(let i=1;i<=6;i++){
 const url=pathToFileURL(process.cwd()+'/public/media/video/scene10-owner/'+i+'.mp4').href;
 await page.goto(url);
 const outcome=await page.evaluate(async()=>{const v=document.querySelector('video'); if(!v)return {error:'video unavailable'};v.muted=true;try{await v.play()}catch(e){return {error:String(e)}};await new Promise(resolve=>setTimeout(resolve,1400));return {time:v.currentTime,duration:v.duration,width:v.videoWidth,height:v.videoHeight,paused:v.paused,error:v.error?.code??null}});
 console.log(JSON.stringify({video:i,...outcome}));
 await page.screenshot({path:`artifacts/v12-media-review/current-video-${i}.png`});
}
await browser.close();
