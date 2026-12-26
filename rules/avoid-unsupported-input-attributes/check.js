export function visitField(node){if(node.localName!=='input'||node.type!=='number')return 'na';return ['maxlength','minlength','pattern'].some(a=>node.hasAttribute(a))?'fail':'pass';}
