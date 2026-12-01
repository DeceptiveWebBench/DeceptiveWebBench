import {bundle} from '@remotion/bundler';
import {selectComposition, renderMedia, renderStill} from '@remotion/renderer';
import {mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const here=path.dirname(fileURLToPath(import.meta.url));
const out=path.resolve(process.env.OUTPUT_DIR || path.join(here,'out'));
await mkdir(out,{recursive:true});
const serveUrl=await bundle({entryPoint:path.join(here,'src/index.jsx'),publicDir:path.join(here,'public'),enableCaching:true});
const common={serveUrl,browserExecutable:process.env.CHROME_PATH||null,chromiumOptions:{gl:'swangle'},timeoutInMilliseconds:90000,logLevel:'warn'};
const composition=await selectComposition({...common,id:'TrustworthyCompletion'});
if(process.argv.includes('--stills')){
  const frames=(process.env.CHECK_FRAMES || '40,99,180,238,314,425,557,675').split(',').map(Number);
  for(const frame of frames){
    await renderStill({...common,composition,frame,scale:2/3,output:path.join(out,`frame-${frame}.png`),imageFormat:'png'});
    console.log('Still',frame);
  }
}else{
  let last=-1;
  await renderMedia({...common,composition,codec:'h264',audioCodec:'aac',audioBitrate:'112k',pixelFormat:'yuv420p',crf:19,
    concurrency:Number(process.env.RENDER_CONCURRENCY||3),imageFormat:'jpeg',jpegQuality:93,x264Preset:'fast',
    outputLocation:path.join(out,'trustworthy-completion.mp4'),
    onProgress:({renderedFrames})=>{const pct=Math.floor(10*renderedFrames/composition.durationInFrames);if(pct!==last){last=pct;console.log(`${pct*10}% of frames`);}}});
}
