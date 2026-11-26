import { MemoryCore } from './core.ts';
const path=process.argv[2]; if (!path?.startsWith('/')) throw new Error('Provide an absolute database path');
const db=new MemoryCore(path);
try {
 if (db.revision()!==0) throw new Error('Seed requires an empty database');
 db.put({id:'computing-center',kind:'topic',title:'算力中心',summary:'建设、设计与测算',body:'示例知识，不构成工程设计。'},0);
 db.put({id:'power',kind:'topic',title:'电力与负载',summary:'IT 负载、设施负载及能耗',body:'所有输入均须明确来源和单位。'},1);
 db.put({id:'estimate-load',kind:'skill',title:'测算计算中心负载',summary:'使用整机功率而不是只使用 GPU 功率',body:'---\nname: estimate-load\ndescription: Estimate illustrative IT and facility load\n---\n\n1. 获取服务器数量与整机功率。\n2. 加入其他 IT 设备负载。\n3. 使用明确给定的 PUE 和运行小时数。\n4. 容量系数须单独给定，不由 PUE 推断。'},2);
 db.put({id:'pue',kind:'fact',title:'PUE 是比值',summary:'设施负载与 IT 负载之比',body:'PUE 不代表冗余或供电容量系数。'},3);
 db.put({id:'design',kind:'topic',title:'设计与容量',summary:'设计参数与容量的区别',body:'本实例为合成示例，不能替代专业工程设计。'},4);
 db.put({id:'capacity-skill',kind:'skill',title:'区分容量与能耗',summary:'容量系数必须明确提供',body:'---\nname: capacity-skill\ndescription: Separate capacity from energy\n---\n\n运行能耗与设计容量属于不同量，使用明确单位和独立输入。'},5);
 db.put({id:'example-episode',kind:'episode',title:'合成示例：整机负载',summary:'避免仅统计 GPU 功率',body:'8 台服务器，每台整机 7 kW，其他设备 4 kW；IT 负载 60 kW。'},6);
 db.put({id:'example-evidence',kind:'evidence',title:'示例来源',summary:'项目规格中的合成数据',body:'PROJECT_SPEC.md 的 Controlled domain scenario；非真实设备参数。'},7);
 for(const [from,to] of [['computing-center','power'],['power','estimate-load'],['power','pue'],['computing-center','design'],['design','capacity-skill'],['design','example-episode'],['design','example-evidence']]) db.link({from,to,type:'contains'},db.revision());
 const correction=db.submitCorrection('estimate-load',{title:'整机功率纠错示例',summary:'不要只计算 GPU',error:'历史错误：仅以 GPU 的功率作为整个服务器的功率。',body:'使用整机功率并单独加上其他 IT 设备。',applicability:'all',evidence:'example-evidence'},db.revision()).value.id;
 db.put({...db.get(correction),status:'active'},db.revision());
 console.log(JSON.stringify({revision:db.revision(),status:'seeded'}));
} finally {db.close();}
