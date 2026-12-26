export function visitElement(node) {
 const attr=node.localName==='label'?'for':node.matches('input,textarea,select,button')?'form':null;
 const id=attr&&node.getAttribute(attr); if(!id) return 'na';
 const count=[...node.getRootNode().querySelectorAll('[id]')].filter(n=>n.id===id).length;
 return count>1?'fail':count===1?'pass':'na';
}
