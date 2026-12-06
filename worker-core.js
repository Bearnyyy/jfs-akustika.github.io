import {analyze,reconstruct,stft} from './dsp.js';

export function createProcessor(postMessage){
  let samples,analysis,rev=-1,cache=new Map(),specCache=new Map();
  function limited(target,key,value,max){target.set(key,value);while(target.size>max)target.delete(target.keys().next().value);return value}
  function getRecon(count){return cache.get(count)||limited(cache,count,reconstruct(analysis,count),4)}
  return ({data:m})=>{
    try{
      if(m.kind==='load'){
        rev=m.rev;samples=m.samples;analysis=analyze(samples,m.preset);cache.clear();specCache.clear();
        const spectrum=analysis.spectrum.slice();
        postMessage({kind:'loaded',rev,n:analysis.n,preset:analysis.preset,components:analysis.components,spectrum},[spectrum.buffer]);
        return;
      }
      if(m.rev!==rev||!analysis)return;
      if(m.kind==='reconstruct'){
        const data=getRecon(m.count).slice();
        postMessage({kind:'reconstructed',rev,id:m.id,count:m.count,samples:data},[data.buffer]);
      }else if(m.kind==='stft'){
        const key=`${m.count}:${m.window}`,a=specCache.get(key)||limited(specCache,key,stft(m.count===0?samples:getRecon(m.count),m.window),4),values=a.values.slice();
        postMessage({...a,values,kind:'spectrogram',rev,id:m.id,count:m.count},[values.buffer]);
      }
    }catch(error){postMessage({kind:'error',rev,message:String(error)})}
  };
}
