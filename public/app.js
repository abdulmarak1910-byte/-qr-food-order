const params = new URLSearchParams(location.search);
const table = Number(params.get("table"));
const validTable = Number.isInteger(table) && table >= 1 && table <= 20;
document.getElementById("tableLabel").textContent = validTable ? "โต๊ะ " + table : "กรุณาสแกน QR โต๊ะ";
const cart = new Map();
let menu = [];
const money = n => "฿" + Number(n).toLocaleString("th-TH");
async function loadMenu() {
  const res = await fetch("/api/menu"); menu = await res.json();
  const root = document.getElementById("menu");
  root.innerHTML = menu.map(p => `<article class="food-card"><h3>${p.name}</h3><p>${p.description}</p><div class="food-foot"><strong class="price">${money(p.price)}</strong><div class="qty-controls"><button aria-label="เพิ่ม ${p.name}" onclick="changeQty('${p.id}',-1)">−</button><span id="qty-${p.id}">0</span><button aria-label="เพิ่ม ${p.name}" onclick="changeQty('${p.id}',1)">+</button></div></div></article>`).join("");
}
window.changeQty = (id, delta) => {
  const qty = Math.max(0, Math.min(20, (cart.get(id) || 0) + delta));
  if (qty) cart.set(id, qty); else cart.delete(id);
  document.getElementById("qty-" + id).textContent = qty;
  renderCart();
};
function renderCart() {
  const entries = [...cart.entries()];
  document.getElementById("cartCount").textContent = entries.reduce((n,[,q])=>n+q,0) + " รายการ";
  document.getElementById("cartItems").innerHTML = entries.length ? entries.map(([id,q])=>{const p=menu.find(x=>x.id===id);return `<div class="cart-row"><span>${p.name} <small>× ${q}</small></span><strong>${money(p.price*q)}</strong></div>`}).join("") : '<p class="muted">ยังไม่มีรายการอาหาร</p>';
  document.getElementById("total").textContent = money(entries.reduce((sum,[id,q])=>sum+menu.find(x=>x.id===id).price*q,0));
  document.getElementById("submitOrder").disabled = !entries.length || !validTable;
}
document.getElementById("submitOrder").addEventListener("click", async () => {
  const btn = document.getElementById("submitOrder"), msg = document.getElementById("message");
  btn.disabled = true; msg.textContent = "กำลังส่งรายการ...";
  try {
    const res = await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({table,items:[...cart].map(([id,qty])=>({id,qty})),note:document.getElementById("orderNote").value})});
    const data = await res.json(); if(!res.ok) throw new Error(data.error || "ส่งรายการไม่สำเร็จ");
    cart.clear(); menu.forEach(p=>document.getElementById("qty-"+p.id).textContent="0");
    document.getElementById("orderNote").value=""; renderCart(); msg.textContent="รับรายการแล้ว ขอบคุณครับ";
  } catch(e) { msg.textContent=e.message; btn.disabled=false; }
});
loadMenu().then(renderCart).catch(()=>document.getElementById("menu").textContent="โหลดเมนูไม่สำเร็จ กรุณาลองใหม่");
