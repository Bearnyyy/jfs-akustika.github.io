import assert from 'node:assert/strict';
import {example} from './dsp.js';
const messages=[];globalThis.self={postMessage:(m)=>messages.push(m)};await import('./worker.js');const send=m=>self.onmessage({data:m});
send({kind:'load',rev:1,samples:example()});assert.equal(messages.at(-1).kind,'loaded');assert.equal(messages.at(-1).components.length,512);
send({kind:'reconstruct',rev:1,id:1,count:12});assert.equal(messages.at(-1).kind,'reconstructed');assert.equal(messages.at(-1).samples.length,65536);
send({kind:'stft',rev:1,id:2,count:12,window:128});const a=messages.at(-1);assert.equal(a.kind,'spectrogram');assert.equal(a.bins,65);assert.equal(a.values.length,a.frames*a.bins);
send({kind:'stft',rev:1,id:3,count:0,window:4096});const b=messages.at(-1);assert.equal(b.bins,2049);assert.equal(b.count,0);assert.ok(b.values.every(Number.isFinite));
const n=messages.length;send({kind:'reconstruct',rev:0,id:9,count:512});assert.equal(messages.length,n);console.log('Worker protocol tests passed.');
