const params = new URLSearchParams(location.search);
let table = Number(params.get("table"));
let validTable = Number.isInteger(table) && table >= 1 && table <= 20;
const tableLabel = document.getElementById("tableLabel");
if (validTable) {
  tableLabel.textContent = "โต๊ะ " + table;
} else {
  tableLabel.innerHTML = '<label for="tableSelect" class="sr-only">เลือกโต๊ะ</label><select id="tableSelect" aria-label="เลือกโต๊ะสำหรับสั่งอาหาร">' +
    '<option value="">เลือกโต๊ะ 1–20</option>' +
    Array.from({length:20},(_,i)=>'<option value="'+(i+1)+'">โต๊ะ '+(i+1)+'</option>').join('') +
    '</select>';
  document.getElementById("tableSelect").addEventListener("change", e => {
    const selected = Number(e.target.value);
    validTable = Number.isInteger(selected) && selected >= 1 && selected <= 20;
    table = selected;
    tableLabel.textContent = validTable ? "โต๊ะ " + table : "เลือกโต๊ะ";
    renderCart();
  });
}
const cart = new Map();
let menu = [];
const money = n => "฿" + Number(n).toLocaleString("th-TH");
const escapeHtml = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cartKey = (id, optionIndex) => id + "::" + optionIndex;
async function loadMenu() {
  const res = await fetch("/api/menu");
  if (!res.ok) throw new Error("โหลดเมนูไม่สำเร็จ");
  menu = await res.json();
  const root = document.getElementById("menu");
  const groups = [...new Set(menu.map(p=>p.category))];
  root.innerHTML = groups.map(category => `<section class="menu-section"><h2 class="category-title">${escapeHtml(category)}</h2><div class="menu-grid">${menu.filter(p=>p.category===category).map(p => {
    const hasOptions = Array.isArray(p.options) && p.options.length;
    const optionControl = hasOptions ? `<select id="option-${p.id}" aria-label="เลือกตัวเลือกของ ${escapeHtml(p.name)}">${p.options.map((o,i)=>`<option value="${i}">${escapeHtml(o.label)} · ${money(o.price)}</option>`).join("")}</select><button class="btn btn-outline" onclick="addSelected('${p.id}')">เพิ่ม</button>` : `<div class="qty-controls"><button aria-label="ลด ${escapeHtml(p.name)}" onclick="changeQty('${p.id}',-1)">−</button><span id="qty-${p.id}">0</span><button aria-label="เพิ่ม ${escapeHtml(p.name)}" onclick="changeQty('${p.id}',1)">+</button></div>`;
    return `<article class="food-card"><h3>${escapeHtml(p.name)}</h3>${p.description?'<p>'+escapeHtml(p.description)+'</p>':''}<div class="food-foot"><strong class="price">${hasOptions?'เลือกตัวเลือก':p.price==null?'รอพนักงานยืนยันราคา':money(p.price)}</strong>${p.price==null&&!hasOptions?'<span class="muted">ส่งให้พนักงานตีราคา</span>':''}</div><div class="food-foot" style="margin-top:10px">${optionControl}</div></article>`;
  }).join("")}</div></section>`).join("");
}
window.addSelected = id => {
  const p = menu.find(x=>x.id===id);
  const optionIndex = Number(document.getElementById("option-"+id).value);
  const key = cartKey(id, optionIndex);
  const qty = Math.min(20, (cart.get(key)?.qty || 0) + 1);
  cart.set(key,{id,qty,optionIndex});
  renderCart();
};
window.changeQty = (id, delta) => {
  const p = menu.find(x=>x.id===id), key=cartKey(id,-1);
  const qty = Math.max(0, Math.min(20, (cart.get(key)?.qty || 0) + delta));
  if (qty) cart.set(key,{id,qty,optionIndex:null}); else cart.delete(key);
  const el=document.getElementById("qty-"+id); if(el)el.textContent=qty;
  renderCart();
};
function renderCart() {
  const entries = [...cart.values()];
  document.getElementById("cartCount").textContent = entries.reduce((n,x)=>n+x.qty,0) + " รายการ";
  let pending=false;
  document.getElementById("cartItems").innerHTML = entries.length ? entries.map(item=>{
    const p=menu.find(x=>x.id===item.id), option=p.options?.[item.optionIndex], price=option?option.price:p.price;
    if(price==null) pending=true;
    return `<div class="cart-row"><span>${escapeHtml(p.name)} ${option?'<small>('+escapeHtml(option.label)+')</small>':''} <small>× ${item.qty}</small></span><strong>${price==null?'รอยืนยันราคา':money(price*item.qty)}</strong></div>`;
  }).join("") : '<p class="muted">ยังไม่มีรายการอาหาร</p>';
  const total=entries.reduce((sum,item)=>{const p=menu.find(x=>x.id===item.id), option=p.options?.[item.optionIndex], price=option?option.price:p.price;return sum+(price==null?0:price*item.qty)},0);
  document.getElementById("total").textContent = money(total) + (pending?" + รายการรอยืนยันราคา":"");
  document.getElementById("submitOrder").disabled = !entries.length || !validTable;
}
document.getElementById("submitOrder").addEventListener("click", async () => {
  const btn = document.getElementById("submitOrder"), msg = document.getElementById("message");
  btn.disabled = true; msg.textContent = "กำลังส่งรายการ...";
  try {
    const items=[...cart.values()].map(({id,qty,optionIndex})=>({id,qty,...(optionIndex===null?{}:{optionIndex})}));
    const res = await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({table,items,note:document.getElementById("orderNote").value})});
    const data = await res.json(); if(!res.ok) throw new Error(data.error || "ส่งรายการไม่สำเร็จ");
    cart.clear(); menu.forEach(p=>{const el=document.getElementById("qty-"+p.id);if(el)el.textContent="0";});
    document.getElementById("orderNote").value=""; renderCart(); msg.textContent="รับรายการแล้ว ขอบคุณครับ"+(items.some(i=>menu.find(p=>p.id===i.id).price==null)?" รายการที่ไม่มีราคาจะรอพนักงานยืนยัน":"");
  } catch(e) { msg.textContent=e.message; btn.disabled=false; }
});
loadMenu().then(renderCart).catch(()=>document.getElementById("menu").textContent="โหลดเมนูไม่สำเร็จ กรุณาลองใหม่");
