import { keys,identifier,finite,list,validateJob,receipt } from './contract.mjs';
export function run(job) {
  validateJob(job);const t=job.task;keys(t,['kind','inputs','nodes','outputs','overrides'],'task');
  if(t.kind!=='scenario')throw Error('Scenario task required');
  const values=new Map(),units=new Map(),steps=[];
  const put=(id,value,unit)=>{identifier(id);if(values.has(id))throw Error('Duplicate node');values.set(id,finite(value));units.set(id,unit);};
  for(const i of list(t.inputs,'inputs')){keys(i,['id','value','unit','min','max'],'input');const unit=i.unit??'1';if(typeof unit!=='string'||! /^[A-Za-z0-9_/*^-]{1,40}$/.test(unit))throw Error('Invalid unit');finite(i.value);if(i.min!==undefined)finite(i.min);if(i.max!==undefined)finite(i.max);if(i.min!==undefined&&i.max!==undefined&&i.min>i.max)throw Error('Invalid bounds');if(i.value<(i.min??-Infinity)||i.value>(i.max??Infinity))throw Error('Input outside bounds');put(i.id,i.value,unit);}
  if(t.overrides!==undefined){keys(t.overrides,t.inputs.map(i=>i.id),'overrides');for(const [id,v]of Object.entries(t.overrides)){const i=t.inputs.find(i=>i.id===id);finite(v);if(v<(i.min??-Infinity)||v>(i.max??Infinity))throw Error('Override outside bounds');values.set(id,v);}}
  const nodes=list(t.nodes,'nodes');const ids=new Set(values.keys());for(const n of nodes){keys(n,['id','op','args'],'node');identifier(n.id);if(ids.has(n.id))throw Error('Duplicate node');ids.add(n.id);if(!['add','subtract','multiply','divide','min','max'].includes(n.op))throw Error('Unsupported operation');if(list(n.args,'args',2).length!==2)throw Error('Two arguments required');n.args.forEach(identifier);}
  const remaining=[...nodes];while(remaining.length){const index=remaining.findIndex(n=>n.args.every(id=>values.has(id)));if(index<0)throw Error('Cyclic or missing dependency');const n=remaining.splice(index,1)[0],[a,b]=n.args.map(id=>values.get(id)),[ua,ub]=n.args.map(id=>units.get(id));let value,unit;
    if(['add','subtract','min','max'].includes(n.op)){if(ua!==ub)throw Error('Incompatible units');unit=ua;value=n.op==='add'?a+b:n.op==='subtract'?a-b:n.op==='min'?Math.min(a,b):Math.max(a,b);}
    else if(n.op==='multiply'){value=a*b;unit=ua==='1'?ub:ub==='1'?ua:`${ua}*${ub}`;}
    else {if(b===0)throw Error('Division by zero');value=a/b;unit=ua===ub?'1':ub==='1'?ua:`${ua}/${ub}`;}
    put(n.id,value,unit);steps.push({id:n.id,operation:n.op,inputs:n.args,result:value,unit});
  }
  const outputs=list(t.outputs,'outputs').map(id=>{identifier(id);if(!values.has(id))throw Error('Unknown output');return{id,value:values.get(id),unit:units.get(id)};});
  return receipt('CP-PRODUCT-011',job,{outputs,steps,modelState:'CALCULATED_NOT_EXECUTED',warning:'A numeric model is not a validated prediction or permission to act.'});
}
