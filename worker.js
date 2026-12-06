import {createProcessor} from './worker-core.js';
self.onmessage=createProcessor((message,transfer)=>self.postMessage(message,transfer));
