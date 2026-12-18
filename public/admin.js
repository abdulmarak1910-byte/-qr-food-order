const loginPanel=document.getElementById("loginPanel"), dashboard=document.getElementById("dashboard");
const loginMessage=document.getElementById("loginMessage"), ordersRoot=document.getElementById("orders");
let token=null, socket=null, currentOrders=[];
const labels={new:"รับออเดอร์ใหม่",preparing:"กำลังทำ",done:"เสร็จแล้ว"};
const money=n=>"฿"+Number(n).toLocaleString("th-TH");
function showDashboard(){loginPanel.hidden=true;dashboard.hidden=false;loadOrders();socket=io();socket.on("connect",()=>socket.emit("admin:watch",token));socket.on("orders:update",orders=>{currentOrders=orders;renderOrders()});}
async function loadOrders(){const r=await fetch("/api/admin/orders",{headers:{Authorization:"Bearer "+token}});if(!r.ok){logout();return}currentOrders=await r.json();renderOrders();}
document.getElementById("loginForm").addEventListener("submit",async e=>{e.preventDefault();loginMessage.textContent="กำลังเข้าสู่ระบบ...";try{const r=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password:document.getElementById("password").value})});const d=await r.json();if(!r.ok)throw new Error(d.error);token=d.token;showDashboard()}catch(err){loginMessage.textContent=err.message}});
function renderOrders(){
  if(!currentOrders.length){ordersRoot.innerHTML='<p class="muted">ยังไม่มีรายการสั่งอาหาร</p>';return}
  ordersRoot.innerHTML=currentOrders.map(o=>`<article class="order-card"><div class="order-title"><h2>โต๊ะ ${o.table}</h2><span class="status">${labels[o.status]||o.status}</span></div><div class="order-lines">${o.items.map((i,index)=>`<div>${escapeHtml(i.name)} ${i.option?'('+escapeHtml(i.option)+')':''} × ${i.qty} — ${i.pricePending||i.price==null?'รอยืนยันราคา':money(i.price*i.qty)} ${i.pricePending||i.price==null?`<div class="order-actions"><input id="price-${o.id}-${index}" type="number" min="1" step="1" placeholder="ใส่ราคาต่อรายการ"><button class="btn btn-primary" onclick="confirmPrice('${o.id}',${index})">ยืนยันราคา</button></div>`:''}</div>`).join("")}</div>${o.note?`<div class="order-note">หมายเหตุ: ${escapeHtml(o.note)}</div>`:""}<div class="order-actions"><button class="btn btn-outline" onclick="setStatus('${o.id}','preparing')">กำลังทำ</button><button class="btn btn-outline" onclick="setStatus('${o.id}','done')">เสร็จแล้ว</button><button class="btn btn-primary" onclick="printOrder('${o.id}')">พิมพ์ใบออเดอร์</button><button class="btn btn-outline" onclick="toggleEdit('${o.id}')">แก้ไขออเดอร์</button><button class="btn btn-outline" onclick="deleteOrder('${o.id}')">ลบออเดอร์</button></div><form id="edit-${o.id}" class="edit-order" hidden onsubmit="saveEdit(event,'${o.id}')"><label>หมายเลขโต๊ะ</label><input name="table" type="number" min="1" max="20" value="${o.table}" required><label>รายการอาหาร</label>${o.items.map((i,n)=>`<div class="edit-line"><input data-name="${n}" value="${escapeHtml(i.name)}" placeholder="ชื่ออาหาร" required><input data-option="${n}" value="${escapeHtml(i.option||"")}" placeholder="ตัวเลือก"><input data-qty="${n}" type="number" min="1" max="99" value="${i.qty}" required><input data-price="${n}" type="number" min="0" step="0.01" value="${i.price==null?"":i.price}" placeholder="ราคาต่อหน่วย"></div>`).join("")}<label>หมายเหตุ</label><textarea name="note" rows="2">${escapeHtml(o.note||"")}</textarea><div class="order-actions"><button class="btn btn-primary" type="submit">บันทึกการแก้ไข</button><button class="btn btn-outline" type="button" onclick="toggleEdit('${o.id}')">ยกเลิก</button></div></form><div class="order-time">${new Date(o.created_at).toLocaleString("th-TH")}</div></article>`).join("");
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
window.confirmPrice=async(id,itemIndex)=>{const input=document.getElementById("price-"+id+"-"+itemIndex),price=Number(input?.value);if(!Number.isFinite(price)||price<=0){alert("กรุณาใส่ราคาต่อรายการให้ถูกต้อง");return}const r=await fetch("/api/admin/orders/"+encodeURIComponent(id)+"/confirm-price",{method:"PATCH",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({itemIndex,price})});const d=await r.json();if(!r.ok){alert(d.error||"ยืนยันราคาไม่สำเร็จ");return}loadOrders();};
window.setStatus=async(id,status)=>{const r=await fetch("/api/admin/orders/"+encodeURIComponent(id),{method:"PATCH",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({status})});if(!r.ok)alert("เปลี่ยนสถานะไม่สำเร็จ");else loadOrders();};
window.printOrder=id=>{const o=currentOrders.find(x=>String(x.id)===String(id));if(!o)return;const w=window.open("","_blank","width=420,height=600");if(!w){alert("กรุณาอนุญาตป๊อปอัปเพื่อพิมพ์");return}w.document.write(`<!doctype html><html lang="th"><meta charset="utf-8"><title>ใบออเดอร์โต๊ะ ${o.table}</title><style>body{font:16px sans-serif;padding:20px}h2{text-align:center}hr{border:0;border-top:1px dashed #333}p{display:flex;justify-content:space-between}</style><h2>ใบสั่งอาหาร</h2><h3>โต๊ะ ${o.table}</h3><small>${new Date(o.created_at).toLocaleString("th-TH")}</small><hr>${o.items.map(i=>`<p><span>${escapeHtml(i.name)} ${i.option?'('+escapeHtml(i.option)+')':''} × ${i.qty}</span><b>${i.pricePending||i.price==null?'รอยืนยันราคา':money(i.price*i.qty)}</b></p>`).join("")}${o.note?`<hr><b>หมายเหตุ:</b> ${escapeHtml(o.note)}`:""}<hr><p><b>รวมจำนวนเงิน</b><b>${money(o.items.reduce((s,i)=>s+(i.price==null?0:i.price*i.qty),0))}${o.items.some(i=>i.pricePending||i.price==null)?" + รอยืนยันราคา":""}</b></p><script>window.onload=()=>window.print()<\\/script></html>`);w.document.close();};
function logout(){token=null;if(socket)socket.disconnect();dashboard.hidden=true;loginPanel.hidden=false;}
document.getElementById("logout").addEventListener("click",logout);


window.toggleEdit = id => { const form = document.getElementById("edit-" + id); if (form) form.hidden = !form.hidden; };
window.saveEdit = async (event, id) => {
  event.preventDefault();
  const form = event.currentTarget;
  const items = [...form.querySelectorAll("[data-name]")].map((el, n) => ({
    name: el.value,
    option: form.querySelector('[data-option="' + n + '"]').value,
    qty: Number(form.querySelector('[data-qty="' + n + '"]').value),
    price: form.querySelector('[data-price="' + n + '"]').value
  }));
  try {
    const response = await fetch("/api/admin/orders/" + encodeURIComponent(id) + "/edit", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({ table: Number(form.elements.table.value), note: form.elements.note.value, items })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "แก้ไขไม่สำเร็จ");
    await loadOrders();
    alert("บันทึกการแก้ไขออเดอร์แล้ว");
  } catch (err) { alert(err.message); }
};
window.deleteOrder = async id => {
  if (!confirm("ยืนยันลบออเดอร์นี้ใช่ไหม? ระบบจะเก็บประวัติไว้ในฐานข้อมูล")) return;
  try {
    const response = await fetch("/api/admin/orders/" + encodeURIComponent(id), {
      method: "DELETE", headers: { Authorization: "Bearer " + token }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "ลบออเดอร์ไม่สำเร็จ");
    await loadOrders();
  } catch (err) { alert(err.message); }
};
