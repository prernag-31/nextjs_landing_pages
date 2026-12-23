import {test} from 'node:test';
import assert from 'node:assert/strict';
import {installFormPopupPolicy} from '../lib/popup-dismissal.mjs';

test('form popup policy blocks Escape/backdrop/cancel, permits close controls and cleans up on navigation',()=>{
 const listeners=new Map();
 const form={tagName:'DIALOG',open:true,matches:()=>true};
 const doc={querySelectorAll:()=>[form],addEventListener:(type,fn,capture)=>{assert.equal(capture,true);listeners.set(type,fn);},removeEventListener:(type,fn,capture)=>{assert.equal(capture,true);assert.equal(listeners.get(type),fn);listeners.delete(type);}};
 const stop=installFormPopupPolicy(doc);
 const send=(type,target,key)=>{let blocked=false,stopped=false;listeners.get(type)({target,key,preventDefault(){blocked=true;},stopImmediatePropagation(){stopped=true;}});return {blocked,stopped};};
 for(const type of ['click','cancel'])assert.deepEqual(send(type,form),{blocked:true,stopped:true});
 assert.deepEqual(send('keydown',form,'Escape'),{blocked:true,stopped:true});
 const close={matches:()=>false};
 assert.deepEqual(send('click',close),{blocked:false,stopped:false});
 for(const key of ['Enter',' ','Tab','ArrowDown'])assert.deepEqual(send('keydown',close,key),{blocked:false,stopped:false});
 form.open=false;assert.deepEqual(send('keydown',close,'Escape'),{blocked:false,stopped:false});
 assert.deepEqual(send('click',{matches:()=>false}),{blocked:false,stopped:false}); // Video/document dialog is outside the selector.
 form.tagName='DIV';form.hidden=false;form.classList={contains:()=>false};form.getClientRects=()=>[{}];assert.deepEqual(send('click',form),{blocked:true,stopped:true});
 form.getClientRects=()=>[];assert.deepEqual(send('keydown',form,'Escape'),{blocked:false,stopped:false});
 stop();assert.equal(listeners.size,0);
});
