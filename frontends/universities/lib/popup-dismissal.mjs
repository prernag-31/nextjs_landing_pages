// Only application forms: video/document dialogs keep their existing dismissal behavior.
const selector='#banner-form-popup, #popup-modal, #bvPop, dialog#pop, dialog#uniPop';
export function installFormPopupPolicy(doc) {
 const isOpen=el=>el.tagName==='DIALOG'?el.open:!el.hidden&&!el.classList.contains('hidden')&&el.getClientRects().length>0;
 const block=event=>{event.preventDefault();event.stopImmediatePropagation();};
 const cancel=event=>{if(event.target.matches?.(selector))block(event);};
 const keydown=event=>{if(event.key==='Escape'&&[...doc.querySelectorAll(selector)].some(isOpen))block(event);};
 const click=event=>{if(event.target.matches?.(selector)&&isOpen(event.target))block(event);};
 doc.addEventListener('cancel',cancel,true);
 doc.addEventListener('keydown',keydown,true);
 doc.addEventListener('click',click,true);
 return ()=>{doc.removeEventListener('cancel',cancel,true);doc.removeEventListener('keydown',keydown,true);doc.removeEventListener('click',click,true);};
}
