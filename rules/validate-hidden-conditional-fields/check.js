export function visitField(node){
 if(!node.form||node.form.noValidate||!node.willValidate||!node.closest('[hidden]:not([hidden="until-found" i])'))return 'na';
 if([...node.form.elements].some(e=>e.matches('button,input[type=submit],input[type=image]')&&['submit','image'].includes(e.type)&&e.formNoValidate&&!e.matches(':disabled')))return 'na';
 // The user cannot submit yet when the form or every submit button is hidden: an inactive tab or an earlier wizard step.
 const submitters=[...node.form.elements].filter(e=>e.matches('button,input[type=submit],input[type=image]')&&['submit','image'].includes(e.type)&&!e.matches(':disabled'));
 if(node.form.closest('[hidden]')||(submitters.length&&submitters.every(e=>e.closest('[hidden]'))))return 'na';
 return node.required&&node.validity.valueMissing?'fail':'pass';
}
