export function visitField(node){
 if(!node.form||node.form.noValidate||!node.willValidate||!node.closest('[hidden]:not([hidden="until-found" i])'))return 'na';
 if([...node.form.elements].some(e=>e.matches('button,input[type=submit],input[type=image]')&&['submit','image'].includes(e.type)&&e.formNoValidate&&!e.matches(':disabled')))return 'na';
 return node.required&&node.validity.valueMissing?'fail':'pass';
}
