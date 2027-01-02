let employees=JSON.parse(localStorage.getItem('employees')||'null')||[
{name:'Akash S',role:'HR Admin',salary:38400},
{name:'Priya R',role:'Developer',salary:52000},
{name:'Rahul K',role:'QA Engineer',salary:41000}];
let leaves=JSON.parse(localStorage.getItem('leaves')||'null')||[
{name:'Priya R',type:'Casual Leave',status:'Pending'},
{name:'Rahul K',type:'Sick Leave',status:'Pending'}];

function save(){localStorage.setItem('employees',JSON.stringify(employees));localStorage.setItem('leaves',JSON.stringify(leaves));}
function initials(n){return n.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase();}
function showPage(id,btn){document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));document.getElementById(id).classList.add('active');document.querySelectorAll('.nav').forEach(b=>b.classList.remove('active'));btn.classList.add('active');renderAll();}
function renderEmployees(){
 const q=(document.getElementById('search').value||'').toLowerCase();
 document.getElementById('employeeList').innerHTML=employees.filter(e=>e.name.toLowerCase().includes(q)).map(e=>{
  const i=employees.indexOf(e);
  return `<div class="emp"><span style="display:flex;gap:12px;align-items:center"><span style="width:44px;height:44px;border-radius:50%;background:#0f2a5c;color:white;display:grid;place-items:center;font-weight:700">${initials(e.name)}</span><span><b>${e.name}</b> <small style="background:#dcfce7;color:#15803d;padding:3px 8px;border-radius:99px">Active</small><br><small>${e.role} — ₹${e.salary.toLocaleString()}</small></span></span><span><button onclick="editEmployee(${i})">Edit</button><button onclick="deleteEmployee(${i})">Delete</button></span></div>`;
 }).join('')||'<p>No employees found</p>';
}
function addEmployee(){const name=document.getElementById('empName').value.trim(),role=document.getElementById('empRole').value.trim(),salary=+document.getElementById('empSalary').value;if(!name||!role||!salary)return alert('Fill name, role and salary');employees.push({name,role,salary});save();renderAll();alert('Employee added');}
function editEmployee(i){const name=prompt('Name',employees[i].name);if(!name)return;const role=prompt('Role',employees[i].role);const salary=+prompt('Salary',employees[i].salary);if(role&&salary){employees[i]={name,role,salary};save();renderAll();}}
function deleteEmployee(i){if(confirm('Delete employee?')){employees.splice(i,1);save();renderAll();}}
function renderLeaves(){document.getElementById('leaveList').innerHTML=leaves.map((l,i)=>`<div class="emp"><span><b>${l.name}</b><br><small>${l.type} — ${l.status}</small></span><span><button onclick="setLeave(${i},'Approved')">Approve</button><button onclick="setLeave(${i},'Rejected')">Reject</button></span></div>`).join('');document.getElementById('pendingLeave').textContent=leaves.filter(l=>l.status==='Pending').length;}
function setLeave(i,s){leaves[i].status=s;save();renderAll();}
function renderAll(){renderEmployees();renderLeaves();const total=employees.reduce((a,e)=>a+e.salary,0);document.getElementById('totalEmp').textContent=employees.length;document.getElementById('totalPay').textContent='₹'+total.toLocaleString();document.getElementById('avgPay').textContent='₹'+(employees.length?Math.round(total/employees.length).toLocaleString():0);document.getElementById('payslipList').innerHTML=employees.map(e=>`<p>👤 ${e.name} — Net ₹${e.salary.toLocaleString()}</p>`).join('');document.getElementById('reportText').textContent=`Zynex Labs PayrollIQ: ${employees.length} employees, monthly payroll ₹${total.toLocaleString()}.`;}
function calc(){const b=+document.getElementById('basic').value;const hra=b*0.4,pf=b*0.12,net=b+hra-pf;document.getElementById('result').innerHTML=`HRA: ₹${hra}<br>PF: ₹${pf}<br><b>Net Salary: ₹${net}</b>`;}
async function ask(){const q=document.getElementById('q').value;const chat=document.getElementById('chat');chat.innerHTML+=`<p><b>You:</b> ${q}</p>`;const r=await fetch('https://payrolliq-api.onrender.com/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q})});const d=await r.json();chat.innerHTML+=`<p><b>AI:</b> ${d.answer}<br><small>Source: ${d.source}</small></p>`;}
function downloadReport(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([document.getElementById('reportText').textContent],{type:'text/plain'}));a.download='payrolliq-report.txt';a.click();}
function resetData(){localStorage.clear();location.reload();}
renderAll();