"use strict";
/* SmartGroceries — smart grocery list. Sab kuch browser mein (localStorage). */
var LS_KEY = "kiranadost-v1";
var CATS = {
  "Ration":     { icon: "🌾", color: "#d97706" },
  "Sabzi-Phal": { icon: "🥬", color: "#1d7a43" },
  "Dairy":      { icon: "🥛", color: "#2563eb" },
  "Snacks":     { icon: "🍪", color: "#b45309" },
  "Ghar":       { icon: "🧼", color: "#0e7490" },
  "Masale":     { icon: "🌶️", color: "#e0522d" },
  "Doosra":     { icon: "📦", color: "#6d28d9" }
};
var QUICK = [
  ["Atta",5,"kg","Ration",240],["Chawal",5,"kg","Ration",320],["Doodh",1,"litre","Dairy",66],
  ["Dahi",1,"packet","Dairy",35],["Paneer",1,"packet","Dairy",95],["Ande",1,"dozen","Dairy",84],
  ["Tamatar",1,"kg","Sabzi-Phal",40],["Pyaaz",2,"kg","Sabzi-Phal",70],["Aloo",2,"kg","Sabzi-Phal",60],
  ["Kela",1,"dozen","Sabzi-Phal",60],["Chai patti",1,"packet","Ration",140],["Cheeni",1,"kg","Ration",45],
  ["Namak",1,"packet","Masale",28],["Haldi",1,"packet","Masale",32],["Sabun",2,"piece","Ghar",70],
  ["Biscuit",2,"packet","Snacks",60]
];
var TEMPLATES = [
  { icon:"🏠", name:"Mahina Ration", desc:"Atta, chawal, dal, tel — poore mahine ka base saaman",
    items:[["Atta",10,"kg","Ration",480],["Chawal",10,"kg","Ration",640],["Toor dal",2,"kg","Ration",320],
      ["Tel (sunflower)",5,"litre","Ration",650],["Cheeni",3,"kg","Ration",135],["Chai patti",1,"packet","Ration",260],
      ["Namak",1,"packet","Masale",28],["Haldi",1,"packet","Masale",32],["Mirchi powder",1,"packet","Masale",45],
      ["Garam masala",1,"packet","Masale",60],["Sabun",4,"piece","Ghar",140],["Detergent",1,"packet","Ghar",220]] },
  { icon:"🎓", name:"Hostel / PG", desc:"Chhoti list, bada kaam — student essentials",
    items:[["Maggi",6,"packet","Snacks",84],["Doodh",1,"litre","Dairy",66],["Bread",1,"packet","Snacks",30],
      ["Ande",1,"dozen","Dairy",84],["Biscuit",2,"packet","Snacks",60],["Chips",2,"packet","Snacks",40],
      ["Coffee",1,"packet","Snacks",120],["Shampoo",1,"packet","Ghar",99]] },
  { icon:"🎉", name:"Party Night", desc:"Dost aa rahe hain — snacks aur drinks tayyaar",
    items:[["Chips",4,"packet","Snacks",80],["Cold drink",2,"litre","Snacks",90],["Paneer",2,"packet","Dairy",190],
      ["Namkeen",2,"packet","Snacks",120],["Cake",1,"piece","Snacks",450],["Ice cream",1,"box","Snacks",180],
      ["Paper plate",1,"packet","Ghar",60]] },
  { icon:"🥗", name:"Hafta Sabzi", desc:"Ek hafte ki taazi sabzi aur phal",
    items:[["Tamatar",1,"kg","Sabzi-Phal",40],["Pyaaz",2,"kg","Sabzi-Phal",70],["Aloo",2,"kg","Sabzi-Phal",60],
      ["Bhindi",1,"kg","Sabzi-Phal",50],["Gajar",1,"kg","Sabzi-Phal",45],["Palak",2,"packet","Sabzi-Phal",30],
      ["Seb",1,"kg","Sabzi-Phal",180],["Kela",1,"dozen","Sabzi-Phal",60]] }
];
var SEED = [
  ["Atta",5,"kg","Ration",240,true],["Doodh",2,"litre","Dairy",66,false],
  ["Tamatar",1,"kg","Sabzi-Phal",40,false],["Pyaaz",2,"kg","Sabzi-Phal",70,false],
  ["Chai patti",1,"packet","Ration",140,false],["Paneer",1,"packet","Dairy",95,true]
];

var state = load();
var filter = "all";
var search = "";

function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
function mkItem(name,qty,unit,cat,price,star){
  return { id:uid(), name:name, qty:Number(qty)||1, unit:unit||"packet",
           cat:CATS[cat]?cat:"Doosra", price:Number(price)||0, done:false, star:!!star };
}
function load(){
  try{
    var raw = localStorage.getItem(LS_KEY);
    if(raw){ var s = JSON.parse(raw); if(s && Array.isArray(s.items)) return s; }
  }catch(e){}
  return { budget:3000, items: SEED.map(function(a){ return mkItem(a[0],a[1],a[2],a[3],a[4],a[5]); }) };
}
function save(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(state)); }catch(e){} }
function inr(n){ return "₹" + Math.round(n).toLocaleString("en-IN"); }
function esc(s){ return String(s).replace(/[&<>"']/g,function(c){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function lineTotal(it){ return it.qty * it.price; }
function totals(){
  var total=0, doneCount=0;
  state.items.forEach(function(it){ total += lineTotal(it); if(it.done) doneCount++; });
  return { total:total, doneCount:doneCount, count:state.items.length };
}
var toastTimer = null;
function toast(msg){
  var t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ t.classList.remove("show"); }, 2600);
}
function countUp(el, target, fmt){
  var start = null, from = 0, dur = 650;
  function step(ts){
    if(!start) start = ts;
    var p = Math.min(1,(ts-start)/dur);
    var eased = 1 - Math.pow(1-p,3);
    el.textContent = fmt(from + (target-from)*eased);
    if(p<1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function render(){
  var t = totals();
  countUp(document.getElementById("statItems"), t.count, function(v){ return Math.round(v); });
  var pct = t.count ? Math.round(t.doneCount/t.count*100) : 0;
  countUp(document.getElementById("statDone"), pct, function(v){ return Math.round(v)+"%"; });
  countUp(document.getElementById("statTotal"), t.total, inr);
  document.getElementById("progressFill").style.width = pct + "%";
  document.getElementById("progressNote").textContent =
    t.count===0 ? "List bharo, phir bazaar niklo 🛍️" :
    pct===100 ? "🎉 Sab ho gaya! Tokri full, mann khush." :
    pct>=50 ? "Aadha kaam ho gaya — bas " + (t.count-t.doneCount) + " item baki 💪" :
    t.doneCount>0 ? t.doneCount + " ho gaye, " + (t.count-t.doneCount) + " baki — chalte raho 🚶" :
    "List tayyaar hai — bazaar niklo, tick karte jao 🛍️";

  /* budget */
  var budget = Math.max(0, Number(state.budget)||0);
  var usedPct = budget>0 ? Math.min(100, t.total/budget*100) : 0;
  var fill = document.getElementById("budgetFill");
  fill.style.width = usedPct + "%";
  fill.className = "budget-fill" + (t.total<=budget ? " ok" : "");
  document.getElementById("budgetUsed").textContent = inr(t.total) + " ka saaman list mein hai";
  var left = document.getElementById("budgetLeft");
  if(budget===0){ left.textContent = "Budget set karo upar 👆"; left.className=""; }
  else if(t.total<=budget){ left.textContent = inr(budget-t.total) + " budget bacha hai ✅"; left.className=""; }
  else { left.textContent = inr(t.total-budget) + " budget se upar ⚠️"; left.className="over"; }
  var bi = document.getElementById("budgetInput");
  if(document.activeElement !== bi) bi.value = budget;

  renderList();
  renderCats(t.total);
  save();
}

function visibleItems(){
  return state.items.filter(function(it){
    if(filter==="pending" && it.done) return false;
    if(filter==="done" && !it.done) return false;
    if(filter==="star" && !it.star) return false;
    if(search && it.name.toLowerCase().indexOf(search)===-1) return false;
    return true;
  });
}

function renderList(){
  var area = document.getElementById("listArea");
  var items = visibleItems();
  document.getElementById("emptyState").hidden = state.items.length !== 0;
  if(state.items.length && !items.length){
    area.innerHTML = '<p class="hint" style="text-align:center;padding:22px 0">Is filter mein kuch nahi mila 🔎 — doosra filter try karo.</p>';
    return;
  }
  var html = "";
  Object.keys(CATS).forEach(function(cat){
    var group = items.filter(function(it){ return it.cat===cat; });
    if(!group.length) return;
    group.sort(function(a,b){ return (a.done-b.done) || (b.star-a.star); });
    var gTotal = group.reduce(function(s,it){ return s+lineTotal(it); },0);
    html += '<div class="cat-group"><div class="cat-title"><span style="color:inherit">' +
      CATS[cat].icon + " " + esc(cat) + " · " + group.length + '</span><span>' + inr(gTotal) + "</span></div>";
    group.forEach(function(it){
      html += '<div class="item' + (it.done?" done":"") + '" data-id="' + it.id + '">' +
        '<button class="check" type="button" data-act="toggle" aria-label="' + (it.done?"Wapas baki karo":"Ho gaya mark karo") + ': ' + esc(it.name) + '">' + (it.done?"✓":"") + "</button>" +
        '<div class="item-main"><div class="item-name">' + esc(it.name) +
          '<button class="star-btn' + (it.star?" on":"") + '" type="button" data-act="star" aria-label="Zaroori mark karo: ' + esc(it.name) + '">⭐</button></div>' +
          '<div class="item-meta">' + inr(it.price) + " / " + esc(it.unit) + (it.done?" · ✅ le liya":"") + "</div></div>" +
        '<div class="qty-ctrl"><button type="button" data-act="minus" aria-label="Quantity kam">−</button>' +
          "<b>" + it.qty + " " + esc(it.unit) + '</b><button type="button" data-act="plus" aria-label="Quantity zyada">+</button></div>' +
        '<div class="item-price">' + inr(lineTotal(it)) + "</div>" +
        '<button class="del-btn" type="button" data-act="del" aria-label="Hatao: ' + esc(it.name) + '">🗑️</button>' +
      "</div>";
    });
    html += "</div>";
  });
  area.innerHTML = html;
}

function renderCats(total){
  var box = document.getElementById("catBars");
  var sums = {};
  state.items.forEach(function(it){ sums[it.cat] = (sums[it.cat]||0) + lineTotal(it); });
  var cats = Object.keys(sums).filter(function(c){ return sums[c]>0; })
    .sort(function(a,b){ return sums[b]-sums[a]; });
  if(!cats.length){ box.innerHTML = ""; return; }
  box.innerHTML = cats.map(function(c){
    var pct = total>0 ? Math.round(sums[c]/total*100) : 0;
    return '<div class="cat-bar-row"><div class="cat-bar-head"><span>' + CATS[c].icon + " " + esc(c) +
      "</span><span>" + inr(sums[c]) + " · " + pct + '%</span></div>' +
      '<div class="cat-track"><div class="cat-fill" style="background:' + CATS[c].color +
      '" data-w="' + pct + '"></div></div></div>';
  }).join("");
  requestAnimationFrame(function(){
    box.querySelectorAll(".cat-fill").forEach(function(el){ el.style.width = el.getAttribute("data-w") + "%"; });
  });
  document.getElementById("catHint").textContent =
    "Sabse zyada kharcha " + cats[0] + " mein hai (" + inr(sums[cats[0]]) + "). Budget ke andar rehna hai to yahin nazar rakho 👀";
}

function addItem(name,qty,unit,cat,price,star,quiet){
  name = String(name||"").trim();
  if(!name) return false;
  var existing = null;
  state.items.forEach(function(it){
    if(it.name.toLowerCase()===name.toLowerCase() && it.unit===unit) existing = it;
  });
  if(existing){ existing.qty = Math.round((existing.qty + (Number(qty)||1))*100)/100; existing.done = false; }
  else state.items.unshift(mkItem(name,qty,unit,cat,price,star));
  if(!quiet){ render(); toast("🧺 " + name + " list mein jud gaya"); }
  return true;
}

/* quick chips + templates */
document.getElementById("quickChips").innerHTML = QUICK.map(function(q,i){
  return '<button class="chip" type="button" data-quick="' + i + '">' + esc(q[0]) + ' <span class="plus">+</span></button>';
}).join("");
document.getElementById("templates").innerHTML = TEMPLATES.map(function(t,i){
  return '<button class="tpl" type="button" data-tpl="' + i + '"><span class="tpl-icon">' + t.icon +
    "</span><b>" + esc(t.name) + "</b><span>" + esc(t.desc) + " · " + t.items.length + " items</span></button>";
}).join("");

document.getElementById("quickChips").addEventListener("click", function(e){
  var b = e.target.closest("[data-quick]"); if(!b) return;
  var q = QUICK[Number(b.getAttribute("data-quick"))];
  addItem(q[0],q[1],q[2],q[3],q[4]);
});
document.getElementById("templates").addEventListener("click", function(e){
  var b = e.target.closest("[data-tpl]"); if(!b) return;
  var tpl = TEMPLATES[Number(b.getAttribute("data-tpl"))];
  var before = state.items.length, added = 0;
  tpl.items.forEach(function(a){
    var exists = state.items.some(function(it){ return it.name.toLowerCase()===a[0].toLowerCase(); });
    if(!exists){ state.items.push(mkItem(a[0],a[1],a[2],a[3],a[4])); added++; }
  });
  render();
  toast(added ? tpl.icon + " " + tpl.name + ": " + added + " naye item jude" :
    "👍 " + tpl.name + " ke saare item pehle se list mein hain");
});

/* add form */
var qtyInput = document.getElementById("itemQty");
document.getElementById("qtyMinus").addEventListener("click", function(){
  qtyInput.value = Math.max(0.25, (Number(qtyInput.value)||1) - 0.5);
});
document.getElementById("qtyPlus").addEventListener("click", function(){
  qtyInput.value = (Number(qtyInput.value)||0) + 0.5;
});
document.getElementById("addForm").addEventListener("submit", function(e){
  e.preventDefault();
  var name = document.getElementById("itemName").value;
  addItem(name, qtyInput.value, document.getElementById("itemUnit").value,
          document.getElementById("itemCat").value, document.getElementById("itemPrice").value);
  document.getElementById("itemName").value = "";
  document.getElementById("itemName").focus();
});

/* list actions (event delegation) */
document.getElementById("listArea").addEventListener("click", function(e){
  var btn = e.target.closest("[data-act]"); if(!btn) return;
  var row = e.target.closest(".item"); if(!row) return;
  var id = row.getAttribute("data-id");
  var it = null;
  state.items.forEach(function(x){ if(x.id===id) it = x; });
  if(!it) return;
  var act = btn.getAttribute("data-act");
  if(act==="toggle"){
    it.done = !it.done;
    render();
    var t = totals();
    if(it.done && t.count && t.doneCount===t.count) toast("🎉 Poori list ho gayi — bazaar complete!");
    else if(it.done) toast("✅ " + it.name + " le liya");
  } else if(act==="star"){ it.star = !it.star; render(); }
  else if(act==="plus"){ it.qty = Math.round((it.qty+0.5)*100)/100; render(); }
  else if(act==="minus"){
    it.qty = Math.round((it.qty-0.5)*100)/100;
    if(it.qty<=0){ state.items = state.items.filter(function(x){ return x.id!==id; }); toast("🗑️ " + it.name + " hata diya"); }
    render();
  } else if(act==="del"){
    state.items = state.items.filter(function(x){ return x.id!==id; });
    render(); toast("🗑️ " + it.name + " hata diya");
  }
});

/* filters + search */
document.getElementById("filterChips").addEventListener("click", function(e){
  var b = e.target.closest("[data-filter]"); if(!b) return;
  filter = b.getAttribute("data-filter");
  document.querySelectorAll("#filterChips .chip").forEach(function(c){
    var on = c===b; c.classList.toggle("active",on); c.setAttribute("aria-pressed",on);
  });
  renderList();
});
document.getElementById("searchInput").addEventListener("input", function(e){
  search = e.target.value.trim().toLowerCase(); renderList();
});
document.getElementById("budgetInput").addEventListener("input", function(e){
  state.budget = Math.max(0, Number(e.target.value)||0); render();
});

/* share / copy / print / clear */
function listText(){
  var t = totals();
  var lines = ["🛒 *SmartGroceries — Meri grocery list*", ""];
  Object.keys(CATS).forEach(function(cat){
    var group = state.items.filter(function(it){ return it.cat===cat; });
    if(!group.length) return;
    lines.push(CATS[cat].icon + " *" + cat + "*");
    group.forEach(function(it){
      lines.push((it.done?"✅ ":"⬜ ") + it.name + " — " + it.qty + " " + it.unit + " (" + inr(lineTotal(it)) + ")" + (it.star?" ⭐":""));
    });
    lines.push("");
  });
  lines.push("💰 Andaaz total: *" + inr(t.total) + "* · Budget: " + inr(state.budget));
  return lines.join("\n");
}
document.getElementById("shareBtn").addEventListener("click", function(){
  if(!state.items.length){ toast("🧺 Pehle list mein kuch daalo"); return; }
  window.open("https://wa.me/?text=" + encodeURIComponent(listText()), "_blank", "noopener");
});
document.getElementById("copyBtn").addEventListener("click", function(){
  if(!state.items.length){ toast("🧺 List khaali hai"); return; }
  var text = listText().replace(/\*/g,"");
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(function(){ toast("📋 List copy ho gayi — kahin bhi paste karo"); },
      function(){ toast("⚠️ Copy nahi hua, WhatsApp wala button try karo"); });
  } else toast("⚠️ Is browser mein copy support nahi hai");
});
document.getElementById("printBtn").addEventListener("click", function(){ window.print(); });
document.getElementById("clearDoneBtn").addEventListener("click", function(){
  var n = state.items.filter(function(it){ return it.done; }).length;
  if(!n){ toast("✅ Abhi kuch tick nahi hua hai"); return; }
  state.items = state.items.filter(function(it){ return !it.done; });
  render(); toast("🧹 " + n + " ho gaye item saaf kar diye");
});
document.getElementById("clearAllBtn").addEventListener("click", function(){
  if(!state.items.length){ toast("🧺 List pehle se khaali hai"); return; }
  if(!window.confirm("Poori list saaf kar dein? Ye wapas nahi aayegi.")) return;
  state.items = []; render(); toast("🧺 Nayi list ke liye tokri khaali");
});

render();
