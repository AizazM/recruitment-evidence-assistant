export const title = 'Recruitment Skills Evidence Assistant';
export const sample = {requiredSkills:['Python','SQL','FastAPI'],candidates:[{id:'candidate-a',resume:'Built REST APIs with FastAPI and Python; used PostgreSQL for reporting.'},{id:'candidate-b',resume:'Developed Python ETL pipelines and SQL reporting dashboards.'}]};
const aliases = {python:['python'],sql:['sql','postgresql','mysql'],fastapi:['fastapi'],pytorch:['pytorch'],docker:['docker'],langchain:['langchain'],langgraph:['langgraph'],arabic:['arabic','العربية']};
const tokens = s => new Set(s.toLowerCase().normalize('NFKC').match(/[\p{L}\p{N}+#.]+/gu)||[]);
export function run(input){
  if(!input||!Array.isArray(input.requiredSkills)||!input.requiredSkills.length||input.requiredSkills.length>30||!input.requiredSkills.every(s=>typeof s==='string'&&s.trim()&&s.length<=60))throw new Error('Provide 1–30 nonempty requiredSkills (at most 60 characters each).');
  if(!Array.isArray(input.candidates)||!input.candidates.length||input.candidates.length>50)throw new Error('Provide 1–50 candidates.');
  const ids=new Set();
  const candidates=input.candidates.map(c=>{
    if(!c||typeof c.id!=='string'||!c.id.trim()||ids.has(c.id)||typeof c.resume!=='string'||!c.resume.trim()||c.resume.length>30000)throw new Error('Candidates need unique ids and resume text (at most 30000 characters).');ids.add(c.id);
    const sentences=c.resume.split(/(?<=[.!?\n])\s+/);
    const evidence=[...new Set(input.requiredSkills.map(s=>s.trim()))].map(skill=>{
      const terms=aliases[skill.toLowerCase()]||[skill.toLowerCase()];
      const passage=sentences.find(sentence=>terms.some(term=>{const words=tokens(sentence);return term.includes(' ')?sentence.toLowerCase().includes(term):words.has(term);}));
      return {skill,status:passage?'mentioned':'not evidenced',evidence:passage||null};
    });
    return {id:c.id,evidence,questions:evidence.filter(e=>e.status==='not evidenced').map(e=>`Can you describe a project where you used ${e.skill}?`)};
  });
  return {mode:'Explicit skill mentions only; no inference of proficiency',candidates,humanReviewRequired:true,note:'Input order is preserved. Missing evidence is not evidence of inability. No ranking or hiring decision is produced.'};
}
