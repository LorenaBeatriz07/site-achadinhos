// ====== CONFIGURE AQUI ======
const PLANILHA = "";  // cole o link CSV da sua Planilha Google (vazio = usa produtos.csv)
const TIKTOK = "https://www.tiktok.com/@achadinhosdalolo2027";
// ============================
const ICONES = {Cozinha:"🍳", "Beleza e Cuidado Pessoal":"💄", "Casa":"🏠", "Tecnologia":"💻", "Moda":"👜", "Ferramentas":"🛠️", "Brinquedos":"🧸", "Pet Shop":"🐶", "Esportes":"⚽", "Outros":"🛍️"};
let lista = [], cat = "Todos";
const $ = id => document.getElementById(id);
$("tiktok").href = TIKTOK;

function lerCSV(t){
  const linhas=[[""]]; let aspas=false;
  for(let i=0;i<t.length;i++){
    const c=t[i], l=linhas[linhas.length-1];
    if(c=='"'){ if(aspas&&t[i+1]=='"'){l[l.length-1]+='"';i++} else aspas=!aspas }
    else if(c==','&&!aspas) l.push("");
    else if(c=='\n'&&!aspas) linhas.push([""]);
    else if(c!='\r') l[l.length-1]+=c;
  }
  const cab=linhas.shift().map(x=>x.trim().toLowerCase());
  return linhas.map(l=>Object.fromEntries(cab.map((k,i)=>[k,(l[i]||"").trim()]))).filter(p=>p.nome&&p.link);
}
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const url=s=>/^https?:\/\//i.test(s)?esc(s):"#";
const num=s=>parseFloat(String(s).replace(/[^\d,]/g,"").replace(",","."))||0;
const limpo=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();

const ORDEM = ["Cozinha","Casa","Tecnologia","Ferramentas","Brinquedos","Beleza e Cuidado Pessoal","Pet Shop","Outros"];
const posicao = c => ORDEM.includes(c) ? ORDEM.indexOf(c) : ORDEM.indexOf("Outros") - 0.5;

function menu(){
    const cats=["Todos",...[...new Set(lista.map(p=>p.categoria).filter(Boolean))].sort((x,y)=>posicao(x)-posicao(y))];
  $("menu").innerHTML=cats.map(c=>`<button aria-pressed="${c==cat}" data-c="${esc(c)}">${esc(c)}</button>`).join("");
}
function mostrar(){
  const q=limpo($("busca").value.trim());
  const itens=lista.filter(p=>(q||cat=="Todos"||(cat=="Destaques"?limpo(p.destaque)=="sim":p.categoria==cat))
    &&limpo(p.nome).includes(q));
  $("titulo").textContent=q?"Resultado da busca":cat=="Todos"?"Todos os achadinhos":cat;
  $("grid").innerHTML=itens.map(p=>{
    const a=num(p.preco_antigo), n=num(p.preco), off=a>n&&n?Math.round((1-n/a)*100):0;
    return `<a class="card" href="${url(p.link)}" target="_blank" rel="sponsored noopener">
    <div class="foto">${p.imagem?`<img loading="lazy" src="${esc(p.imagem)}" alt="">`:ICONES[p.categoria]||"🛍️"}</div>
    ${off?`<span class="off">-${off}%</span>`:""}
        <h3>${esc(p.nome)}</h3>${n?`<s>${a?"R$ "+esc(p.preco_antigo):""}</s>
    <div class="preco">R$ ${esc(p.preco)}</div>`:""}<span class="btn">Ver no Mercado Livre</span></a>`
  }).join("")||"Nenhum produto encontrado. Tente outro nome.";
}
$("menu").onclick=e=>{const c=e.target.dataset.c;if(!c)return;cat=c;$("busca").value="";menu();mostrar()};
$("busca").oninput=mostrar;
fetch(PLANILHA||"produtos.csv",{cache:"no-store"})
  .then(r=>{if(!r.ok)throw 0;return r.text()})
  .then(t=>{lista=lerCSV(t).reverse();menu();mostrar()})
  .catch(()=>$("grid").textContent="Não foi possível carregar as ofertas. Atualize a página.");
