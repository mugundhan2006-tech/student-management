class Student {
  constructor(id, name, age, grade) {
    this.id = id;
    this.name = name;
    this.age = Number(age);
    this.grade = grade;
  }
}

class StudentManager {
  constructor(storageKey = 'sms_students') {
    this.storageKey = storageKey;
    this.students = this.load();
    this._nextId = this.students.length ? Math.max(...this.students.map(s=>s.id))+1 : 1;
  }

  add(name, age, grade){
    const s = new Student(this._nextId++, name, age, grade);
    this.students.push(s);
    this.save();
    return s;
  }

  list(){
    return this.students.slice();
  }

  find(id){
    return this.students.find(s => s.id === Number(id)) || null;
  }

  update(id, field, value){
    const s = this.find(id);
    if(!s) return null;
    if(field in s) s[field] = isNaN(s[field]) ? value : Number(value);
    this.save();
    return s;
  }

  delete(id){
    const idx = this.students.findIndex(s => s.id === Number(id));
    if(idx<0) return false;
    this.students.splice(idx,1);
    this.save();
    return true;
  }

  save(){
    try{localStorage.setItem(this.storageKey, JSON.stringify(this.students));}catch(e){console.error(e)}
  }

  load(){
    try{
      const raw = localStorage.getItem(this.storageKey);
      if(!raw) return [];
      const arr = JSON.parse(raw);
      return arr.map(o => new Student(o.id,o.name,o.age,o.grade));
    }catch(e){console.error(e);return []}
  }

  exportJSON(){
    return JSON.stringify(this.students, null, 2);
  }

  importJSON(json){
    try{
      const arr = JSON.parse(json);
      this.students = arr.map(o => new Student(o.id,o.name,o.age,o.grade));
      this._nextId = this.students.length ? Math.max(...this.students.map(s=>s.id))+1 : 1;
      this.save();
      return true;
    }catch(e){console.error(e);return false}
  }
}

// --- UI / Console-like shell ---
const manager = new StudentManager();
const consoleEl = document.getElementById('console');
const cmdInput = document.getElementById('cmdInput');
const runBtn = document.getElementById('runBtn');
const addSampleBtn = document.getElementById('addSample');
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const fileInput = document.getElementById('fileInput');

function writeln(text){
  const p = document.createElement('div');
  p.textContent = text;
  consoleEl.appendChild(p);
  consoleEl.scrollTop = consoleEl.scrollHeight;
}

function clearConsole(){consoleEl.innerHTML=''}

function showHelp(){
  writeln('Available commands: help, add, list, view, update, delete, export, import');
}

function runCommand(raw){
  const cmd = raw.trim();
  if(!cmd) return;
  const parts = cmd.split(' ');
  const op = parts[0].toLowerCase();

  if(op === 'help'){ showHelp(); return; }

  if(op === 'add'){
    // format: add name,age,grade
    const rest = cmd.slice(4).trim();
    const [name,age,grade] = rest.split(',').map(s=>s && s.trim());
    if(!name){ writeln('Invalid add. Use: add name,age,grade'); return; }
    const s = manager.add(name, age||0, grade||'N/A');
    writeln(`Added student id=${s.id} ${s.name}`);
    return;
  }

  if(op === 'list'){
    const list = manager.list();
    if(!list.length) writeln('No students');
    else list.forEach(s => writeln(`${s.id}: ${s.name} — age ${s.age} — grade ${s.grade}`));
    return;
  }

  if(op === 'view'){
    const id = parts[1];
    const s = manager.find(id);
    if(!s) writeln('Not found'); else writeln(JSON.stringify(s));
    return;
  }

  if(op === 'update'){
    const id = parts[1];
    const field = parts[2];
    const value = parts.slice(3).join(' ');
    if(!id || !field){ writeln('Usage: update id field value'); return; }
    const s = manager.update(id, field, value);
    if(!s) writeln('Not found or invalid'); else writeln(`Updated ${s.id}`);
    return;
  }

  if(op === 'delete'){
    const id = parts[1];
    if(!id){ writeln('Usage: delete id'); return; }
    if(manager.delete(id)) writeln('Deleted'); else writeln('Not found');
    return;
  }

  if(op === 'export'){
    const data = manager.exportJSON();
    const blob = new Blob([data], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'students.json';
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    writeln('Exported students.json');
    return;
  }

  if(op === 'import'){
    fileInput.click();
    return;
  }

  writeln('Unknown command — type help');
}

runBtn.addEventListener('click', ()=>{ runCommand(cmdInput.value); cmdInput.value=''; cmdInput.focus(); });
cmdInput.addEventListener('keydown', e=>{ if(e.key==='Enter'){ runBtn.click(); } });

addSampleBtn.addEventListener('click', ()=>{
  manager.add('Alice Johnson',20,'A');
  manager.add('Bob Smith',19,'B');
  manager.add('Clara Li',21,'A-');
  writeln('Added 3 sample students');
});

exportBtn.addEventListener('click', ()=> runCommand('export'));
importBtn.addEventListener('click', ()=> runCommand('import'));

fileInput.addEventListener('change', async (e)=>{
  const f = e.target.files[0];
  if(!f) return;
  const text = await f.text();
  if(manager.importJSON(text)) writeln('Imported data'); else writeln('Import failed');
  fileInput.value = '';
});

// initial greeting
clearConsole();
writeln('Student Management Console ready. Type "help".');
