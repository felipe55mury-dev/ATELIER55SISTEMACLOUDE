import { useState, useEffect } from "react";

// ═══════════════════════════════════════════════════════════
// DADOS INICIAIS
// ═══════════════════════════════════════════════════════════

const CLIENTES_INIT = [
  { id: 1, nome: "Ana Paula Silva",      cpf: "529.982.247-25", whatsapp: "(11) 99999-0001", rua: "Rua das Flores", numero: "123", complemento: "Apto 4", bairro: "Centro", cidade: "São Paulo", dataNascimento: "1995-06-15" },
  { id: 2, nome: "Carlos Eduardo Souza", cpf: "153.509.460-56", whatsapp: "(11) 99999-0002", rua: "Av. Paulista",    numero: "1000", complemento: "", bairro: "Bela Vista", cidade: "São Paulo", dataNascimento: "1988-03-22" },
  { id: 3, nome: "Mariana Oliveira",     cpf: "315.819.070-10", whatsapp: "(11) 99999-0003", rua: "Rua Augusta",    numero: "500",  complemento: "Casa", bairro: "Consolação", cidade: "São Paulo", dataNascimento: "1992-12-05" },
];

const TRAJES_INIT = [
  { id: 1, codigo: "MA001", nome: "Smoking Preto Clássico",    categoria: "Masculino", tamanho: "P",  valor: 320, status: "Disponível", ajustes: ["Bainha da calça","Ajuste de manga","Ajuste de cintura"] },
  { id: 2, codigo: "MA002", nome: "Smoking Preto Clássico",    categoria: "Masculino", tamanho: "M",  valor: 320, status: "Alugado",    ajustes: ["Bainha da calça","Ajuste de manga","Ajuste de cintura"] },
  { id: 3, codigo: "MA003", nome: "Smoking Preto Clássico",    categoria: "Masculino", tamanho: "G",  valor: 320, status: "Disponível", ajustes: ["Bainha da calça","Ajuste de manga","Ajuste de cintura"] },
  { id: 4, codigo: "MA004", nome: "Terno Azul Marinho",        categoria: "Masculino", tamanho: "M",  valor: 280, status: "Disponível", ajustes: ["Bainha da calça","Ajuste de manga"] },
  { id: 5, codigo: "FE001", nome: "Vestido de Debutante Rosa", categoria: "Feminino",  tamanho: "PP", valor: 450, status: "Disponível", ajustes: ["Bainha","Ajuste de busto","Alça"] },
  { id: 6, codigo: "FE002", nome: "Vestido de Debutante Rosa", categoria: "Feminino",  tamanho: "P",  valor: 450, status: "Disponível", ajustes: ["Bainha","Ajuste de busto","Alça"] },
  { id: 7, codigo: "FE003", nome: "Vestido Longo Dourado",     categoria: "Feminino",  tamanho: "M",  valor: 380, status: "Manutenção", ajustes: ["Bainha","Ajuste de busto"] },
];

const CAMISAS_INIT   = [
  { id: 1, codigo: "CA001", nome: "Camisa Branca Social", tamanhos: ["P","M","G","GG"], valor: 60 },
  { id: 2, codigo: "CA002", nome: "Camisa Preta Social",  tamanhos: ["P","M","G"],      valor: 60 },
];
const CALCADOS_INIT  = [
  { id: 1, codigo: "SA001", nome: "Sapato Preto Clássico", numeracoes: ["38","39","40","41","42","43","44"], valor: 80 },
  { id: 2, codigo: "SA002", nome: "Sapato Marrom Oxford",  numeracoes: ["39","40","41","42","43"],           valor: 80 },
];
const GRAVATAS_INIT  = [
  { id: 1, codigo: "GR001", nome: "Gravata Preta Slim",      valor: 30 },
  { id: 2, codigo: "GR002", nome: "Gravata Azul Marinho",    valor: 30 },
  { id: 3, codigo: "GR003", nome: "Gravata Borboleta Preta", valor: 35 },
];

const FICHAS_INIT = [
  {
    id: 1, numeroContrato: "001/2025", status: "Retirado",
    cliente: CLIENTES_INIT[0],
    evento: { nome: "Debutante 15 Anos", data: "2025-03-11" },
    dataRetirada: "2025-03-10", dataDevolucao: "2025-03-17",
    traje: { id: 2, codigo: "MA002", nome: "Smoking Preto Clássico", tamanho: "M", valor: 320, ajustesSelecionados: ["Bainha da calça","Ajuste de manga"], observacao: "" },
    camisa: null, calcado: null, gravata: null,
    totalPecas: 320, sinal: 100, formaSinal: "PIX", observacaoGeral: "",
  },
  {
    id: 2, numeroContrato: "002/2025", status: "Atrasado",
    cliente: CLIENTES_INIT[1],
    evento: { nome: "Festa à Fantasia", data: "2025-03-09" },
    dataRetirada: "2025-03-08", dataDevolucao: "2025-03-10",
    traje: { id: 5, codigo: "FE001", nome: "Vestido de Debutante Rosa", tamanho: "PP", valor: 450, ajustesSelecionados: ["Bainha"], observacao: "" },
    camisa: null, calcado: null, gravata: null,
    totalPecas: 450, sinal: 150, formaSinal: "Dinheiro", observacaoGeral: "Ligar para cobrar",
  },
];

// ═══════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════
const fmt    = (v) => Number(v||0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const fmtDt  = (d) => d ? d.split("-").reverse().join("/") : "—";
const hoje   = () => new Date().toISOString().split("T")[0];

function proximaSegunda(d) {
  if (!d) return "";
  const dt = new Date(d + "T12:00:00");
  const diff = dt.getDay() === 1 ? 7 : (8 - dt.getDay()) % 7 || 7;
  dt.setDate(dt.getDate() + diff);
  return dt.toISOString().split("T")[0];
}

function isBloqueado(trajeId, dataRet, fichas) {
  if (!dataRet) return false;
  const ret = new Date(dataRet + "T12:00:00");
  return fichas.some(f => {
    if (f.traje?.id !== trajeId) return false;
    const ini = new Date(f.dataRetirada + "T12:00:00");
    const fim = new Date(f.dataDevolucao + "T12:00:00");
    ini.setDate(ini.getDate() - 5); fim.setDate(fim.getDate() + 5);
    return ret >= ini && ret <= fim;
  });
}

function validarCPF(cpf) {
  const c = cpf.replace(/\D/g,"");
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
  let s = 0; for (let i=0;i<9;i++) s+=parseInt(c[i])*(10-i);
  let r=(s*10)%11; if(r===10||r===11) r=0; if(r!==parseInt(c[9])) return false;
  s=0; for(let i=0;i<10;i++) s+=parseInt(c[i])*(11-i);
  r=(s*10)%11; if(r===10||r===11) r=0; return r===parseInt(c[10]);
}

const maskCPF   = v => v.replace(/\D/g,"").slice(0,11).replace(/(\d{3})(\d)/,"$1.$2").replace(/(\d{3})(\d)/,"$1.$2").replace(/(\d{3})(\d{1,2})$/,"$1-$2");
const maskPhone = v => v.replace(/\D/g,"").slice(0,11).replace(/(\d{2})(\d)/,"($1) $2").replace(/(\d{5})(\d{1,4})$/,"$1-$2");

const FORMAS_PAG = ["Dinheiro","PIX","Cartão de Débito","Cartão de Crédito","Boleto"];
const CATEGORIAS = ["Masculino","Feminino","Infantil","Fantasia","Noiva","Debutante"];
const STATUS_TRAJE = ["Disponível","Alugado","Manutenção"];
const STATUS_FICHA = ["Reserva","Retirado","Devolvido","Atrasado","Cancelado"];

const COR = {
  Disponível: { bg:"#d1fae5", txt:"#065f46" }, Alugado: { bg:"#fee2e2", txt:"#991b1b" }, Manutenção: { bg:"#fef3c7", txt:"#92400e" },
  Reserva:    { bg:"#f3e8ff", txt:"#6b21a8" }, Retirado: { bg:"#dbeafe", txt:"#1e40af" },
  Devolvido:  { bg:"#d1fae5", txt:"#065f46" }, Atrasado: { bg:"#fee2e2", txt:"#991b1b" }, Cancelado: { bg:"#f1f5f9", txt:"#64748b" },
};

function Badge({ label }) {
  const c = COR[label] || { bg:"#f1f5f9", txt:"#475569" };
  return <span style={{ background:c.bg, color:c.txt, padding:"3px 12px", borderRadius:20, fontSize:12, fontWeight:700 }}>{label}</span>;
}

function Toast({ t }) {
  if (!t) return null;
  return <div style={{ position:"fixed", top:24, right:24, zIndex:9999, background: t.tipo==="erro"?"#991b1b":"#1a2744", color:"#fff", padding:"14px 24px", borderRadius:10, boxShadow:"0 4px 24px rgba(0,0,0,0.3)", fontSize:14, fontWeight:500 }}>{t.msg}</div>;
}

// ═══════════════════════════════════════════════════════════
// APP PRINCIPAL
// ═══════════════════════════════════════════════════════════
export default function App() {
  const [aba, setAba]         = useState("dashboard");
  const [clientes, setClientes] = useState(CLIENTES_INIT);
  const [trajes, setTrajes]   = useState(TRAJES_INIT);
  const [fichas, setFichas]   = useState(FICHAS_INIT);
  const [toast, setToast]     = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const showToast = (msg, tipo="ok") => { setToast({msg,tipo}); setTimeout(()=>setToast(null),3000); };

  const nav = [
    { id:"dashboard",  icon:"◈", label:"Dashboard" },
    { id:"fichas",     icon:"📋", label:"Fichas de Aluguel" },
    { id:"caixa",      icon:"💳", label:"Caixa" },
    { id:"trajes",     icon:"👔", label:"Trajes" },
    { id:"clientes",   icon:"👥", label:"Clientes" },
    { id:"financeiro", icon:"💰", label:"Financeiro" },
  ];

  const atrasados = fichas.filter(f=>f.status==="Atrasado");

  return (
    <div style={{ display:"flex", height:"100vh", fontFamily:"'Georgia', serif", background:"#0d0d14", overflow:"hidden" }}>
      <Toast t={toast} />

      {/* ── SIDEBAR ── */}
      <div style={{ width: sidebarOpen ? 230 : 64, background:"#0d0d14", borderRight:"1px solid #1e2035", display:"flex", flexDirection:"column", transition:"width 0.2s", flexShrink:0 }}>
        {/* Logo */}
        <div style={{ padding: sidebarOpen ? "28px 24px 24px" : "28px 16px 24px", borderBottom:"1px solid #1e2035" }}>
          {sidebarOpen ? (
            <>
              <div style={{ color:"#c9a96e", fontSize:20, fontWeight:700, letterSpacing:2 }}>ATELIER</div>
              <div style={{ color:"#3d3d5c", fontSize:10, letterSpacing:3, marginTop:2 }}>GESTÃO DE TRAJES</div>
            </>
          ) : (
            <div style={{ color:"#c9a96e", fontSize:18, fontWeight:700, textAlign:"center" }}>A</div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:"12px 0" }}>
          {nav.map(n => {
            const ativo = aba === n.id;
            const badge = n.id==="caixa" && fichas.filter(f=>f.status==="Reserva").length;
            return (
              <div key={n.id} onClick={()=>setAba(n.id)} style={{
                display:"flex", alignItems:"center", gap:12,
                padding: sidebarOpen ? "11px 24px" : "11px 0",
                justifyContent: sidebarOpen ? "flex-start" : "center",
                cursor:"pointer",
                background: ativo ? "rgba(201,169,110,0.08)" : "transparent",
                borderLeft: ativo ? "2px solid #c9a96e" : "2px solid transparent",
                color: ativo ? "#c9a96e" : "#4a4a6a",
                transition:"all 0.15s",
              }}>
                <span style={{ fontSize:16, flexShrink:0 }}>{n.icon}</span>
                {sidebarOpen && <span style={{ fontSize:13, fontWeight: ativo?700:400, fontFamily:"system-ui" }}>{n.label}</span>}
                {sidebarOpen && badge > 0 && <span style={{ marginLeft:"auto", background:"#c9a96e", color:"#0d0d14", borderRadius:10, fontSize:11, fontWeight:700, padding:"1px 7px" }}>{badge}</span>}
              </div>
            );
          })}
        </nav>

        {/* Toggle */}
        <div onClick={()=>setSidebarOpen(o=>!o)} style={{ padding:"16px", borderTop:"1px solid #1e2035", cursor:"pointer", textAlign:"center", color:"#3d3d5c", fontSize:18 }}>
          {sidebarOpen ? "←" : "→"}
        </div>
      </div>

      {/* ── MAIN ── */}
      <div style={{ flex:1, overflow:"auto", background:"#f5f3ee" }}>
        {aba==="dashboard"  && <Dashboard fichas={fichas} trajes={trajes} clientes={clientes} setAba={setAba} />}
        {aba==="fichas"     && <Fichas fichas={fichas} setFichas={setFichas} clientes={clientes} trajes={trajes} showToast={showToast} />}
        {aba==="caixa"      && <Caixa fichas={fichas} setFichas={setFichas} showToast={showToast} />}
        {aba==="trajes"     && <Trajes trajes={trajes} setTrajes={setTrajes} showToast={showToast} />}
        {aba==="clientes"   && <ClientesPage clientes={clientes} setClientes={setClientes} fichas={fichas} showToast={showToast} />}
        {aba==="financeiro" && <Financeiro fichas={fichas} />}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════
function Dashboard({ fichas, trajes, clientes, setAba }) {
  const atrasados = fichas.filter(f=>f.status==="Atrasado");
  const naFila    = fichas.filter(f=>f.status==="Reserva");
  const disponiveis = trajes.filter(t=>t.status==="Disponível");
  const receitaMes = fichas.reduce((s,f)=>s+f.totalPecas,0);
  const sinais     = fichas.reduce((s,f)=>s+(f.sinal||0),0);

  return (
    <div style={pg}>
      <div style={pgHeader}>
        <h1 style={h1}>Dashboard</h1>
        <p style={sub}>Visão geral da sua loja</p>
      </div>

      {atrasados.length > 0 && (
        <div style={{ background:"#fff5f5", border:"1px solid #fecaca", borderRadius:12, padding:"14px 20px", marginBottom:24, display:"flex", alignItems:"center", gap:12 }}>
          <span style={{ fontSize:20 }}>⚠️</span>
          <span style={{ fontFamily:"system-ui", fontSize:14, color:"#991b1b", fontWeight:600 }}>
            {atrasados.length} aluguel(is) em atraso — {atrasados.map(a=>a.cliente.nome).join(", ")}
          </span>
          <button onClick={()=>setAba("fichas")} style={{ marginLeft:"auto", background:"#991b1b", color:"#fff", border:"none", borderRadius:8, padding:"6px 14px", fontSize:12, cursor:"pointer", fontWeight:600 }}>Ver</button>
        </div>
      )}

      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:28 }}>
        {[
          { label:"Trajes Disponíveis", val:disponiveis.length,           cor:"#c9a96e", sub:`de ${trajes.length} total` },
          { label:"Aluguéis Ativos",    val:fichas.filter(f=>f.status==="Retirado").length, cor:"#1e40af", sub:"retirados" },
          { label:"Na Fila do Caixa",   val:naFila.length,                cor:"#6b21a8", sub:"aguardando" },
          { label:"Receita do Mês",     val:fmt(receitaMes),              cor:"#065f46", sub:`sinais: ${fmt(sinais)}` },
        ].map((c,i)=>(
          <div key={i} style={{ background:"#fff", borderRadius:14, padding:"22px 24px", boxShadow:"0 2px 12px rgba(0,0,0,0.06)", borderTop:`3px solid ${c.cor}` }}>
            <div style={{ fontSize:28, fontWeight:700, color:c.cor, fontFamily:"system-ui" }}>{c.val}</div>
            <div style={{ fontWeight:600, color:"#0f172a", fontSize:14, marginTop:4, fontFamily:"system-ui" }}>{c.label}</div>
            <div style={{ fontSize:12, color:"#94a3b8", marginTop:2, fontFamily:"system-ui" }}>{c.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
        <div style={{ background:"#fff", borderRadius:14, padding:"24px", boxShadow:"0 2px 12px rgba(0,0,0,0.06)" }}>
          <div style={{ fontWeight:700, color:"#0f172a", marginBottom:16, fontFamily:"system-ui" }}>Últimas Fichas</div>
          {fichas.slice(-4).reverse().map(f=>(
            <div key={f.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:"1px solid #f8fafc" }}>
              <div>
                <div style={{ fontWeight:600, color:"#0f172a", fontSize:14, fontFamily:"system-ui" }}>{f.cliente.nome}</div>
                <div style={{ fontSize:12, color:"#94a3b8", fontFamily:"system-ui" }}>{f.traje?.nome}</div>
              </div>
              <Badge label={f.status} />
            </div>
          ))}
        </div>

        <div style={{ background:"#fff", borderRadius:14, padding:"24px", boxShadow:"0 2px 12px rgba(0,0,0,0.06)" }}>
          <div style={{ fontWeight:700, color:"#0f172a", marginBottom:16, fontFamily:"system-ui" }}>Status do Acervo</div>
          {["Disponível","Alugado","Manutenção"].map(s=>{
            const n = trajes.filter(t=>t.status===s).length;
            const pct = Math.round(n/trajes.length*100);
            const c = COR[s];
            return (
              <div key={s} style={{ marginBottom:14 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4, fontFamily:"system-ui", fontSize:13 }}>
                  <span style={{ color:"#475569" }}>{s}</span>
                  <span style={{ fontWeight:700, color:c.txt }}>{n} ({pct}%)</span>
                </div>
                <div style={{ background:"#f1f5f9", borderRadius:4, height:6 }}>
                  <div style={{ background:c.txt, borderRadius:4, height:6, width:`${pct}%`, transition:"width 0.5s" }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// FICHAS DE ALUGUEL
// ═══════════════════════════════════════════════════════════
const PECA0 = { traje_id:"", ajustesSelecionados:[], observacao:"" };
const CAM0  = { camisa_id:"", tamanho:"" };
const CALC0 = { calcado_id:"", numeracao:"" };
const GRAV0 = { gravata_id:"" };

function Fichas({ fichas, setFichas, clientes, trajes, showToast }) {
  const [subtela, setSubtela] = useState("lista");
  const [filtroStatus, setFiltroStatus] = useState("Todos");
  const [busca, setBusca] = useState("");
  const [fichaAberta, setFichaAberta] = useState(null);

  // Form
  const [clienteBusca, setClienteBusca] = useState("");
  const [clienteSel, setClienteSel]     = useState(null);
  const [eventoBusca, setEventoBusca]   = useState("");
  const [eventoSel, setEventoSel]       = useState(null);
  const [dataRetirada, setDataRetirada] = useState("");
  const [dataDevolucao, setDataDevolucao] = useState("");
  const [pTraje,  setPTraje]  = useState({...PECA0});
  const [pCamisa, setPCamisa] = useState({...CAM0});
  const [pCalcado,setPCalcado]= useState({...CALC0});
  const [pGravata,setPGravata]= useState({...GRAV0});
  const [obsGeral, setObsGeral] = useState("");
  const [sinal, setSinal]       = useState("");
  const [formaSinal, setFormaSinal] = useState("PIX");
  const [statusForm, setStatusForm] = useState("Reserva");
  const [editandoId, setEditandoId] = useState(null);

  useEffect(() => { if (dataRetirada) setDataDevolucao(proximaSegunda(dataRetirada)); }, [dataRetirada]);

  const trajeSel  = trajes.find(t=>t.id===Number(pTraje.traje_id));
  const camSel    = CAMISAS_INIT.find(c=>c.id===Number(pCamisa.camisa_id));
  const calcSel   = CALCADOS_INIT.find(c=>c.id===Number(pCalcado.calcado_id));
  const gravSel   = GRAVATAS_INIT.find(g=>g.id===Number(pGravata.gravata_id));
  const total     = (trajeSel?.valor||0)+(camSel?.valor||0)+(calcSel?.valor||0)+(gravSel?.valor||0);
  const ajustesPendentes = trajeSel?.ajustes?.length>0 && pTraje.ajustesSelecionados.length===0;

  const resetForm = () => {
    setClienteBusca(""); setClienteSel(null); setEventoBusca(""); setEventoSel(null);
    setDataRetirada(""); setDataDevolucao(""); setPTraje({...PECA0});
    setPCamisa({...CAM0}); setPCalcado({...CALC0}); setPGravata({...GRAV0});
    setObsGeral(""); setSinal(""); setFormaSinal("PIX"); setStatusForm("Reserva"); setEditandoId(null);
  };

  const salvar = () => {
    if (!clienteSel) return showToast("Selecione um cliente","erro");
    if (!dataRetirada) return showToast("Informe a data de retirada","erro");
    if (!pTraje.traje_id) return showToast("Selecione o traje principal","erro");
    if (ajustesPendentes) return showToast("Selecione ao menos um ajuste do traje","erro");
    const ficha = {
      id: editandoId || Date.now(),
      numeroContrato: editandoId ? fichas.find(f=>f.id===editandoId)?.numeroContrato : `${String(fichas.length+1).padStart(3,"0")}/2025`,
      cliente: clienteSel, evento: eventoSel, dataRetirada, dataDevolucao, status: statusForm,
      traje: { id:trajeSel.id, codigo:trajeSel.codigo, nome:trajeSel.nome, tamanho:trajeSel.tamanho, valor:trajeSel.valor, ajustesSelecionados:pTraje.ajustesSelecionados, observacao:pTraje.observacao },
      camisa:  camSel  ? { ...pCamisa, info:camSel }  : null,
      calcado: calcSel ? { ...pCalcado, info:calcSel } : null,
      gravata: gravSel ? { ...pGravata, info:gravSel } : null,
      totalPecas: total, sinal: Number(sinal)||0, formaSinal, observacaoGeral: obsGeral,
    };
    if (editandoId) { setFichas(p=>p.map(f=>f.id===editandoId?ficha:f)); showToast("Ficha atualizada!"); }
    else { setFichas(p=>[...p, ficha]); showToast("Ficha criada! Traje reservado."); }
    resetForm(); setSubtela("lista");
  };

  const lista = fichas.filter(f=>{
    const q=busca.toLowerCase();
    return (f.cliente.nome.toLowerCase().includes(q)||f.numeroContrato.includes(q)) &&
           (filtroStatus==="Todos"||f.status===filtroStatus);
  });

  const fichaAtual = fichaAberta ? fichas.find(f=>f.id===fichaAberta) : null;

  if (subtela==="form") return (
    <div style={pg}>
      <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:28 }}>
        <button onClick={()=>{resetForm();setSubtela("lista");}} style={btnSec}>← Voltar</button>
        <div><h1 style={h1}>Nova Ficha de Aluguel</h1></div>
      </div>
      <div style={{ maxWidth:680, display:"grid", gap:16 }}>

        <Secao n="1" title="Cliente" cor="#1e40af">
          <BuscaItem lista={clientes} busca={clienteBusca} setBusca={setClienteBusca} selecionado={clienteSel}
            onSel={c=>{setClienteSel(c);setClienteBusca("");}} onLimpar={()=>setClienteSel(null)}
            renderItem={c=><><div style={{fontWeight:600}}>{c.nome}</div><div style={{fontSize:12,color:"#94a3b8"}}>{c.whatsapp}</div></>}
            renderSel={c=><><span style={{fontWeight:700}}>✅ {c.nome}</span><span style={{fontSize:13,color:"#64748b",marginLeft:16}}>📱 {c.whatsapp}</span></>}
            placeholder="Digite o nome do cliente..." />
        </Secao>

        <Secao n="2" title="Data de Retirada" cor="#7c3aed">
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
            <div><label style={lbl}>Retirada *</label><input style={inp} type="date" value={dataRetirada} onChange={e=>setDataRetirada(e.target.value)}/></div>
            <div><label style={lbl}>Devolução (automática)</label>
              <div style={{...inp,background:"#f0fdf4",color:"#065f46",fontWeight:600,display:"flex",alignItems:"center"}}>
                {dataDevolucao ? `📅 ${fmtDt(dataDevolucao)} · próxima segunda` : <span style={{color:"#94a3b8"}}>—</span>}
              </div>
            </div>
          </div>
        </Secao>

        <Secao n="3" title="Evento" cor="#d97706" opcional>
          <BuscaItem lista={[{id:1,nome:"Formatura Medicina USP",data:"2025-03-15"},{id:2,nome:"Casamento João & Maria",data:"2025-04-20"},{id:3,nome:"Debutante Letícia",data:"2025-03-22"}]}
            busca={eventoBusca} setBusca={setEventoBusca} selecionado={eventoSel}
            onSel={e=>{setEventoSel(e);setEventoBusca("");}} onLimpar={()=>setEventoSel(null)}
            renderItem={e=><><div style={{fontWeight:600}}>{e.nome}</div><div style={{fontSize:12,color:"#94a3b8"}}>{fmtDt(e.data)}</div></>}
            renderSel={e=><><span style={{fontWeight:700}}>🎉 {e.nome}</span><span style={{fontSize:13,color:"#64748b",marginLeft:16}}>{fmtDt(e.data)}</span></>}
            placeholder="Digite o nome do evento..." />
        </Secao>

        <Secao n="4" title="Traje Principal" cor="#dc2626">
          {!dataRetirada ? (
            <div style={{textAlign:"center",padding:20,color:"#94a3b8",fontFamily:"system-ui",fontSize:14}}>⬆️ Preencha a data de retirada primeiro</div>
          ) : (
            <>
              <div style={{marginBottom:12}}><input style={inp} placeholder="🔍 Filtrar trajes..." onChange={e=>{}} /></div>
              {["Masculino","Feminino","Infantil","Fantasia","Noiva","Debutante"].map(cat=>{
                const lista = trajes.filter(t=>t.categoria===cat);
                if(!lista.length) return null;
                return (
                  <div key={cat} style={{marginBottom:14}}>
                    <div style={{fontSize:11,fontWeight:700,color:"#94a3b8",letterSpacing:1,marginBottom:8,fontFamily:"system-ui"}}>{cat.toUpperCase()}</div>
                    {lista.map(t=>{
                      const bloq = isBloqueado(t.id, dataRetirada, fichas);
                      const sel  = pTraje.traje_id===t.id;
                      return (
                        <div key={t.id} onClick={()=>!bloq&&setPTraje({traje_id:t.id,ajustesSelecionados:[],observacao:""})}
                          style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"11px 14px",borderRadius:10,cursor:bloq?"not-allowed":"pointer",marginBottom:6,
                            border:sel?"2px solid #dc2626":`1px solid ${bloq?"#e2e8f0":"#e2e8f0"}`,
                            background:sel?"#fff1f2":bloq?"#f8fafc":"#fff",opacity:bloq?0.5:1}}>
                          <div style={{display:"flex",alignItems:"center",gap:10}}>
                            <span style={{background:sel?"#dc2626":bloq?"#e2e8f0":"#f1f5f9",color:sel?"#fff":bloq?"#94a3b8":"#475569",borderRadius:6,padding:"3px 10px",fontSize:12,fontWeight:700,fontFamily:"system-ui"}}>{t.tamanho}</span>
                            <div><div style={{fontWeight:600,color:bloq?"#94a3b8":"#0f172a",fontSize:14,fontFamily:"system-ui"}}>{t.nome}</div>
                            <div style={{fontSize:11,color:"#94a3b8",fontFamily:"monospace"}}>{t.codigo}</div></div>
                          </div>
                          <div style={{textAlign:"right",fontFamily:"system-ui"}}>
                            {bloq ? <span style={{fontSize:12,color:"#94a3b8",fontWeight:600}}>🔒 Indisponível</span>
                                  : <><div style={{fontWeight:700,color:sel?"#dc2626":"#0f172a"}}>{fmt(t.valor)}</div>{sel&&<div style={{fontSize:11,color:"#dc2626"}}>✓ Selecionado</div>}</>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
              {trajeSel?.ajustes?.length>0 && (
                <div style={{marginTop:12}}>
                  <label style={{...lbl,color:ajustesPendentes?"#dc2626":"#374151"}}>
                    ✂️ Ajustes {ajustesPendentes&&<span style={{fontWeight:400,fontSize:12}}>— obrigatório</span>}
                  </label>
                  <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
                    {trajeSel.ajustes.map(aj=>{
                      const on = pTraje.ajustesSelecionados.includes(aj);
                      return <button key={aj} onClick={()=>setPTraje(f=>({...f,ajustesSelecionados:on?f.ajustesSelecionados.filter(a=>a!==aj):[...f.ajustesSelecionados,aj]}))}
                        style={{padding:"6px 14px",borderRadius:20,fontSize:13,cursor:"pointer",fontWeight:500,fontFamily:"system-ui",
                          border:on?"2px solid #dc2626":"2px solid #fca5a5",background:on?"#fee2e2":"#fff",color:on?"#991b1b":"#f87171"}}>{aj}</button>;
                    })}
                  </div>
                  {ajustesPendentes&&<div style={{marginTop:6,fontSize:12,color:"#dc2626",fontFamily:"system-ui"}}>⚠️ Selecione ao menos um ajuste</div>}
                </div>
              )}
              {trajeSel&&<div style={{marginTop:12}}><label style={lbl}>Observação do traje</label>
                <input style={inp} placeholder="Ex: cliente prefere bainha com dobra..." value={pTraje.observacao} onChange={e=>setPTraje(f=>({...f,observacao:e.target.value}))}/></div>}
            </>
          )}
        </Secao>

        <Secao n="5" title="Peças Adicionais" cor="#059669" opcional>
          <div style={{marginBottom:12}}>
            <label style={{...lbl,color:"#059669"}}>👔 Camisa</label>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              <select style={inp} value={pCamisa.camisa_id} onChange={e=>setPCamisa({camisa_id:e.target.value,tamanho:""})}>
                <option value="">Sem camisa</option>
                {CAMISAS_INIT.map(c=><option key={c.id} value={c.id}>{c.nome} — {fmt(c.valor)}</option>)}
              </select>
              {camSel&&<select style={inp} value={pCamisa.tamanho} onChange={e=>setPCamisa(f=>({...f,tamanho:e.target.value}))}>
                <option value="">Tamanho...</option>{camSel.tamanhos.map(t=><option key={t}>{t}</option>)}
              </select>}
            </div>
          </div>
          <div style={{marginBottom:12}}>
            <label style={{...lbl,color:"#059669"}}>👞 Calçado</label>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              <select style={inp} value={pCalcado.calcado_id} onChange={e=>setPCalcado({calcado_id:e.target.value,numeracao:""})}>
                <option value="">Sem calçado</option>
                {CALCADOS_INIT.map(c=><option key={c.id} value={c.id}>{c.nome} — {fmt(c.valor)}</option>)}
              </select>
              {calcSel&&<select style={inp} value={pCalcado.numeracao} onChange={e=>setPCalcado(f=>({...f,numeracao:e.target.value}))}>
                <option value="">Numeração...</option>{calcSel.numeracoes.map(n=><option key={n}>{n}</option>)}
              </select>}
            </div>
          </div>
          <div>
            <label style={{...lbl,color:"#059669"}}>🎀 Gravata</label>
            <select style={inp} value={pGravata.gravata_id} onChange={e=>setPGravata({gravata_id:e.target.value})}>
              <option value="">Sem gravata</option>
              {GRAVATAS_INIT.map(g=><option key={g.id} value={g.id}>{g.nome} — {fmt(g.valor)}</option>)}
            </select>
          </div>
        </Secao>

        <Secao n="6" title="Pagamento e Observações" cor="#64748b">
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:14}}>
            <div><label style={lbl}>Valor do Sinal (R$)</label>
              <input style={inp} type="number" placeholder="0,00" value={sinal} onChange={e=>setSinal(e.target.value)}/></div>
            <div><label style={lbl}>Forma do Sinal</label>
              <select style={inp} value={formaSinal} onChange={e=>setFormaSinal(e.target.value)}>
                {FORMAS_PAG.map(f=><option key={f}>{f}</option>)}
              </select>
            </div>
          </div>
          <label style={lbl}>Observações gerais</label>
          <textarea style={{...inp,height:68,resize:"vertical"}} placeholder="Anotações sobre este aluguel..." value={obsGeral} onChange={e=>setObsGeral(e.target.value)}/>
        </Secao>

        {trajeSel&&(
          <div style={{background:"#1a2744",borderRadius:14,padding:"20px 24px"}}>
            <div style={{fontSize:11,fontWeight:700,color:"#4a6fa5",letterSpacing:1,marginBottom:12,fontFamily:"system-ui"}}>RESUMO</div>
            {[trajeSel&&{l:trajeSel.nome,v:trajeSel.valor},camSel&&{l:camSel.nome,v:camSel.valor},calcSel&&{l:calcSel.nome,v:calcSel.valor},gravSel&&{l:gravSel.nome,v:gravSel.valor}].filter(Boolean).map((r,i)=>(
              <div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:14,color:"#94a3b8",marginBottom:6,fontFamily:"system-ui"}}><span>{r.l}</span><span>{fmt(r.v)}</span></div>
            ))}
            <div style={{display:"flex",justifyContent:"space-between",fontSize:18,fontWeight:800,color:"#c9a96e",borderTop:"1px solid #2a3a5c",paddingTop:10,marginTop:4,fontFamily:"system-ui"}}>
              <span>Total</span><span>{fmt(total)}</span>
            </div>
            {sinal>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:13,color:"#64748b",marginTop:6,fontFamily:"system-ui"}}><span>Sinal</span><span style={{color:"#4ade80"}}>{fmt(sinal)}</span></div>}
            {sinal>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:13,color:"#64748b",fontFamily:"system-ui"}}><span>Restante na retirada</span><span style={{color:"#fbbf24"}}>{fmt(total-Number(sinal))}</span></div>}
          </div>
        )}

        <button onClick={salvar} disabled={ajustesPendentes} style={{width:"100%",padding:16,border:"none",borderRadius:12,background:ajustesPendentes?"#94a3b8":"#c9a96e",color:ajustesPendentes?"#fff":"#0d0d14",fontSize:15,fontWeight:700,cursor:ajustesPendentes?"not-allowed":"pointer",fontFamily:"system-ui"}}>
          {ajustesPendentes?"⚠️ Selecione os ajustes do traje":"✅ Criar Ficha e Reservar Traje"}
        </button>
      </div>
    </div>
  );

  return (
    <div style={pg}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
        <div><h1 style={h1}>Fichas de Aluguel</h1><p style={sub}>{fichas.length} fichas registradas</p></div>
        <button onClick={()=>setSubtela("form")} style={btnPrimary}>+ Nova Ficha</button>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:10,marginBottom:20}}>
        {["Todos",...STATUS_FICHA].map(s=>(
          <div key={s} onClick={()=>setFiltroStatus(s)}
            style={{background:filtroStatus===s?(COR[s]?.bg||"#1e2035"):"#fff",border:`1px solid ${filtroStatus===s?(COR[s]?.txt||"#c9a96e"):"#e2e8f0"}`,borderRadius:10,padding:"12px 14px",cursor:"pointer",textAlign:"center"}}>
            <div style={{fontSize:18,fontWeight:700,color:COR[s]?.txt||"#0f172a",fontFamily:"system-ui"}}>{s==="Todos"?fichas.length:fichas.filter(f=>f.status===s).length}</div>
            <div style={{fontSize:11,color:"#64748b",fontFamily:"system-ui"}}>{s}</div>
          </div>
        ))}
      </div>

      <div style={{background:"#fff",borderRadius:12,padding:"12px 16px",marginBottom:12,boxShadow:"0 1px 6px rgba(0,0,0,0.05)"}}>
        <input placeholder="🔍 Buscar por cliente ou contrato..." value={busca} onChange={e=>setBusca(e.target.value)}
          style={{width:"100%",border:"none",outline:"none",fontSize:14,background:"transparent",fontFamily:"system-ui",color:"#0f172a",boxSizing:"border-box"}}/>
      </div>

      <div style={{display:"grid",gridTemplateColumns:fichaAtual?"1fr 420px":"1fr",gap:20}}>
        <div style={{background:"#fff",borderRadius:14,boxShadow:"0 2px 12px rgba(0,0,0,0.06)",overflow:"hidden"}}>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead><tr style={{background:"#f8fafc"}}>
              {["Contrato","Cliente","Traje","Evento","Retirada","Devolução","Total","Status",""].map(h=>(
                <th key={h} style={{padding:"12px 14px",textAlign:"left",fontSize:11,color:"#94a3b8",fontWeight:700,letterSpacing:0.5,borderBottom:"1px solid #f1f5f9",fontFamily:"system-ui"}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {lista.map((f,i)=>(
                <tr key={f.id} onClick={()=>setFichaAberta(fichaAberta===f.id?null:f.id)}
                  style={{borderBottom:"1px solid #f8fafc",background:fichaAberta===f.id?"#f0f9ff":i%2===0?"#fff":"#fafafa",cursor:"pointer"}}>
                  <td style={{padding:"12px 14px",fontFamily:"monospace",fontSize:12,color:"#6b21a8",fontWeight:700}}>#{f.numeroContrato}</td>
                  <td style={{padding:"12px 14px",fontWeight:600,color:"#0f172a",fontSize:13,fontFamily:"system-ui"}}>{f.cliente.nome}</td>
                  <td style={{padding:"12px 14px",fontSize:12,color:"#475569",fontFamily:"system-ui"}}>{f.traje?.nome}<br/><span style={{fontFamily:"monospace",color:"#94a3b8",fontSize:11}}>{f.traje?.codigo}</span></td>
                  <td style={{padding:"12px 14px",fontSize:12,color:"#475569",fontFamily:"system-ui"}}>{f.evento?.nome||"—"}</td>
                  <td style={{padding:"12px 14px",fontSize:12,color:"#475569",fontFamily:"system-ui"}}>{fmtDt(f.dataRetirada)}</td>
                  <td style={{padding:"12px 14px",fontSize:12,fontFamily:"system-ui",color:f.status==="Atrasado"?"#991b1b":"#475569",fontWeight:f.status==="Atrasado"?700:400}}>{fmtDt(f.dataDevolucao)}</td>
                  <td style={{padding:"12px 14px",fontWeight:700,color:"#0f172a",fontFamily:"system-ui"}}>{fmt(f.totalPecas)}</td>
                  <td style={{padding:"12px 14px"}}><Badge label={f.status}/></td>
                  <td style={{padding:"12px 14px"}} onClick={e=>e.stopPropagation()}>
                    <select style={{fontSize:12,border:"1px solid #e2e8f0",borderRadius:7,padding:"4px 8px",cursor:"pointer",fontFamily:"system-ui"}}
                      value={f.status} onChange={e=>setFichas(p=>p.map(x=>x.id===f.id?{...x,status:e.target.value}:x))}>
                      {STATUS_FICHA.map(s=><option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {fichaAtual&&(
          <div style={{background:"#fff",borderRadius:14,boxShadow:"0 2px 16px rgba(0,0,0,0.08)",overflow:"hidden",alignSelf:"start"}}>
            <div style={{background:"#1a2744",padding:"20px 22px"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div>
                  <div style={{color:"#4a6fa5",fontSize:11,marginBottom:4,fontFamily:"system-ui"}}>#{fichaAtual.numeroContrato}</div>
                  <div style={{color:"#fff",fontWeight:700,fontSize:17,marginBottom:8,fontFamily:"system-ui"}}>{fichaAtual.cliente.nome}</div>
                  <Badge label={fichaAtual.status}/>
                </div>
                <button onClick={()=>setFichaAberta(null)} style={{background:"rgba(255,255,255,0.1)",border:"none",color:"#fff",width:30,height:30,borderRadius:"50%",cursor:"pointer",fontSize:16}}>×</button>
              </div>
            </div>
            <div style={{padding:"18px 22px",fontFamily:"system-ui"}}>
              {[
                {l:"Traje", v:`${fichaAtual.traje?.nome} · ${fichaAtual.traje?.tamanho}`},
                {l:"Código", v:fichaAtual.traje?.codigo},
                {l:"Evento", v:fichaAtual.evento?.nome||"—"},
                {l:"Retirada", v:fmtDt(fichaAtual.dataRetirada)},
                {l:"Devolução", v:fmtDt(fichaAtual.dataDevolucao)},
              ].map((r,i)=>(
                <div key={i} style={{marginBottom:10}}>
                  <div style={{fontSize:10,fontWeight:700,color:"#94a3b8",letterSpacing:1}}>{r.l.toUpperCase()}</div>
                  <div style={{fontSize:14,color:"#0f172a",fontWeight:500,marginTop:2}}>{r.v}</div>
                </div>
              ))}
              {fichaAtual.traje?.ajustesSelecionados?.length>0&&(
                <div style={{background:"#fffbeb",borderRadius:9,padding:"10px 14px",marginTop:8,marginBottom:10,border:"1px solid #fde68a"}}>
                  <div style={{fontSize:10,fontWeight:700,color:"#92400e",letterSpacing:1,marginBottom:4}}>✂️ AJUSTES</div>
                  <div style={{fontSize:13,color:"#78350f"}}>{fichaAtual.traje.ajustesSelecionados.join(", ")}</div>
                </div>
              )}
              {fichaAtual.observacaoGeral&&(
                <div style={{background:"#f0f9ff",borderRadius:9,padding:"10px 14px",marginBottom:10,border:"1px solid #bae6fd"}}>
                  <div style={{fontSize:10,fontWeight:700,color:"#0369a1",letterSpacing:1,marginBottom:4}}>💬 OBS</div>
                  <div style={{fontSize:13,color:"#0c4a6e"}}>{fichaAtual.observacaoGeral}</div>
                </div>
              )}
              <div style={{background:"#f8fafc",borderRadius:10,padding:"14px",marginTop:8}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{color:"#64748b",fontSize:13}}>Total</span><span style={{fontWeight:700,color:"#0f172a"}}>{fmt(fichaAtual.totalPecas)}</span></div>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{color:"#64748b",fontSize:13}}>Sinal</span><span style={{fontWeight:700,color:"#065f46"}}>{fmt(fichaAtual.sinal)}</span></div>
                <div style={{display:"flex",justifyContent:"space-between",background:"#fef3c7",borderRadius:8,padding:"8px 10px"}}><span style={{color:"#92400e",fontSize:13,fontWeight:600}}>Restante</span><span style={{fontWeight:800,color:"#92400e"}}>{fmt(fichaAtual.totalPecas-(fichaAtual.sinal||0))}</span></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// CAIXA
// ═══════════════════════════════════════════════════════════
function Caixa({ fichas, setFichas, showToast }) {
  const [pagModal, setPagModal] = useState(null);
  const [pagForm, setPagForm]   = useState({ valor:"", forma:"PIX" });
  const [contrato, setContrato] = useState(null);

  const fila  = fichas.filter(f=>f.status==="Reserva");
  const pagos = fichas.filter(f=>f.status==="Retirado"&&f.sinal>0);

  const confirmar = () => {
    if (!pagForm.valor||isNaN(pagForm.valor)||Number(pagForm.valor)<=0) return showToast("Informe o valor","erro");
    const vPago = Number(pagForm.valor);
    const atualizado = { ...pagModal, sinal:vPago, formaSinal:pagForm.forma, status:"Retirado",
      restante: pagModal.totalPecas - vPago };
    setFichas(p=>p.map(f=>f.id===pagModal.id?atualizado:f));
    setPagModal(null); setContrato(atualizado);
    showToast("Pagamento confirmado! Contrato pronto.");
  };

  if (contrato) return (
    <div style={pg}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
        <h1 style={h1}>🖨️ Contrato Pronto</h1>
        <div style={{display:"flex",gap:12}}>
          <button onClick={()=>setContrato(null)} style={btnSec}>← Voltar ao Caixa</button>
          <button onClick={()=>window.print()} style={btnPrimary}>🖨️ Imprimir</button>
        </div>
      </div>
      {[{via:"1ª Via — Cliente",cor:"#1e40af"},{via:"2ª Via — Loja",cor:"#065f46"}].map((v,i)=>(
        <div key={i} style={{background:"#fff",borderRadius:16,padding:"36px 40px",marginBottom:20,boxShadow:"0 2px 16px rgba(0,0,0,0.08)",border:`2px solid ${v.cor}20`}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:24,paddingBottom:20,borderBottom:`2px solid ${v.cor}`}}>
            <div><div style={{fontSize:22,fontWeight:800,color:"#0f172a",letterSpacing:2,fontFamily:"Georgia"}}>ATELIER</div><div style={{fontSize:11,color:"#64748b",fontFamily:"system-ui"}}>Aluguel de Trajes</div></div>
            <div style={{textAlign:"right",fontFamily:"system-ui"}}>
              <div style={{background:v.cor,color:"#fff",borderRadius:7,padding:"3px 14px",fontSize:12,fontWeight:700,marginBottom:4}}>{v.via}</div>
              <div style={{fontSize:12,color:"#64748b"}}>Contrato Nº <strong>{contrato.numeroContrato}</strong></div>
              <div style={{fontSize:12,color:"#64748b"}}>Data: {fmtDt(hoje())}</div>
            </div>
          </div>
          <div style={{textAlign:"center",marginBottom:24,fontFamily:"system-ui"}}><strong style={{letterSpacing:2,fontSize:15}}>CONTRATO DE ALUGUEL DE TRAJE</strong></div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:0,marginBottom:20}}>
            {[
              {l:"CLIENTE",v:contrato.cliente.nome},{l:"WHATSAPP",v:contrato.cliente.whatsapp},
              {l:"TRAJE",v:contrato.traje?.nome},{l:"CÓDIGO / TAMANHO",v:`${contrato.traje?.codigo} · ${contrato.traje?.tamanho}`},
              {l:"EVENTO",v:contrato.evento?.nome||"—"},{l:"DATA DO EVENTO",v:fmtDt(contrato.evento?.data)},
              {l:"RETIRADA",v:fmtDt(contrato.dataRetirada)},{l:"DEVOLUÇÃO",v:fmtDt(contrato.dataDevolucao)},
            ].map((r,i)=>(
              <div key={i} style={{padding:"11px 14px",borderBottom:"1px solid #f1f5f9",borderRight:i%2===0?"1px solid #f1f5f9":"none",background:i%4<2?"#fafafa":"#fff"}}>
                <div style={{fontSize:10,fontWeight:700,color:"#94a3b8",letterSpacing:1,fontFamily:"system-ui"}}>{r.l}</div>
                <div style={{fontSize:14,fontWeight:600,color:"#0f172a",fontFamily:"system-ui"}}>{r.v}</div>
              </div>
            ))}
          </div>
          <div style={{background:"#f8fafc",borderRadius:10,padding:"16px 20px",marginBottom:20}}>
            {[{l:"Valor Total",v:fmt(contrato.totalPecas),bold:true},{l:`Sinal Pago · via ${contrato.formaSinal}`,v:fmt(contrato.sinal),cor:"#065f46"}].map((r,i)=>(
              <div key={i} style={{display:"flex",justifyContent:"space-between",marginBottom:8,fontFamily:"system-ui"}}>
                <span style={{color:"#475569",fontSize:14}}>{r.l}</span>
                <span style={{fontWeight:700,fontSize:r.bold?18:16,color:r.cor||"#0f172a"}}>{r.v}</span>
              </div>
            ))}
            <div style={{display:"flex",justifyContent:"space-between",padding:"10px 14px",background:"#fef3c7",borderRadius:8,fontFamily:"system-ui"}}>
              <span style={{color:"#92400e",fontWeight:600,fontSize:14}}>Saldo a pagar na retirada ({fmtDt(contrato.dataRetirada)})</span>
              <span style={{fontWeight:800,fontSize:18,color:"#92400e"}}>{fmt(contrato.totalPecas-contrato.sinal)}</span>
            </div>
          </div>
          <div style={{fontSize:11,color:"#64748b",lineHeight:1.7,marginBottom:24,fontFamily:"system-ui"}}>
            <strong>Cláusulas:</strong> O locatário responsabiliza-se pela conservação do traje. Devolução obrigatória na data acordada, limpo e em perfeitas condições. Atrasos implicam multa diária. Danos serão cobrados conforme avaliação da loja.
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:60}}>
            {[{l:contrato.cliente.nome,s:"Locatário(a)"},{l:"Atelier",s:"Locador(a)"}].map((r,i)=>(
              <div key={i} style={{textAlign:"center"}}>
                <div style={{borderTop:"1px solid #0f172a",paddingTop:8,marginTop:48}}>
                  <div style={{fontSize:13,fontWeight:600,color:"#0f172a",fontFamily:"system-ui"}}>{r.l}</div>
                  <div style={{fontSize:11,color:"#64748b",fontFamily:"system-ui"}}>{r.s}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div style={pg}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
        <div><h1 style={h1}>Caixa</h1><p style={sub}>Clientes aguardando pagamento do sinal</p></div>
      </div>
      {fila.length===0?(
        <div style={{background:"#fff",borderRadius:16,padding:"60px 20px",textAlign:"center",boxShadow:"0 2px 12px rgba(0,0,0,0.06)"}}>
          <div style={{fontSize:48,marginBottom:12}}>✅</div>
          <div style={{fontSize:18,fontWeight:600,color:"#0f172a",fontFamily:"system-ui"}}>Fila vazia</div>
        </div>
      ):(
        <div style={{display:"grid",gap:14,marginBottom:28}}>
          {fila.map(f=>(
            <div key={f.id} style={{background:"#fff",borderRadius:14,padding:"22px 26px",boxShadow:"0 2px 12px rgba(0,0,0,0.07)",border:"2px solid #fef3c7",display:"flex",justifyContent:"space-between",alignItems:"center",gap:20}}>
              <div style={{flex:1}}>
                <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:6}}>
                  <Badge label="Reserva"/>
                  <span style={{color:"#94a3b8",fontSize:12,fontFamily:"system-ui"}}>#{f.numeroContrato}</span>
                </div>
                <div style={{fontSize:20,fontWeight:700,color:"#0f172a",marginBottom:4,fontFamily:"system-ui"}}>{f.cliente.nome}</div>
                <div style={{fontSize:13,color:"#64748b",fontFamily:"system-ui"}}>👔 {f.traje?.nome} · {f.traje?.tamanho} {f.evento&&`· 🎉 ${f.evento.nome}`}</div>
                <div style={{fontSize:12,color:"#94a3b8",marginTop:4,fontFamily:"system-ui"}}>📅 Retirada: {fmtDt(f.dataRetirada)}</div>
              </div>
              <div style={{textAlign:"right"}}>
                <div style={{fontSize:28,fontWeight:800,color:"#0f172a",fontFamily:"system-ui"}}>{fmt(f.totalPecas)}</div>
                <button onClick={()=>{setPagModal(f);setPagForm({valor:f.sinal||f.totalPecas,forma:"PIX"});}} style={{...btnPrimary,marginTop:10,width:"100%"}}>
                  Receber Pagamento
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {pagos.length>0&&(
        <>
          <h2 style={{fontSize:15,color:"#64748b",fontWeight:600,marginBottom:12,fontFamily:"system-ui"}}>✅ Pagos hoje</h2>
          <div style={{display:"grid",gap:10}}>
            {pagos.map(f=>(
              <div key={f.id} style={{background:"#f0fdf4",borderRadius:12,padding:"14px 18px",border:"1px solid #bbf7d0",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div><div style={{fontWeight:600,color:"#052e16",fontFamily:"system-ui"}}>{f.cliente.nome}</div>
                <div style={{fontSize:12,color:"#4d7c5f",fontFamily:"system-ui"}}>{f.traje?.nome}</div></div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontWeight:700,color:"#065f46",fontFamily:"system-ui"}}>{fmt(f.sinal)} · {f.formaSinal}</div>
                  <button onClick={()=>setContrato(f)} style={{fontSize:12,background:"#dbeafe",color:"#1e40af",border:"none",borderRadius:7,padding:"5px 12px",cursor:"pointer",marginTop:4,fontFamily:"system-ui"}}>🖨️ Reimprimir</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {pagModal&&(
        <div style={{position:"fixed",inset:0,background:"rgba(13,13,20,0.7)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:100,padding:20}}>
          <div style={{background:"#fff",borderRadius:20,padding:36,width:"100%",maxWidth:440,boxShadow:"0 24px 60px rgba(0,0,0,0.3)"}}>
            <h2 style={{margin:"0 0 6px",color:"#0f172a",fontSize:20,fontWeight:700,fontFamily:"Georgia"}}>💳 Receber Pagamento</h2>
            <p style={{margin:"0 0 20px",color:"#64748b",fontSize:14,fontFamily:"system-ui"}}>{pagModal.cliente.nome} · {pagModal.traje?.nome}</p>
            <div style={{background:"#f8fafc",borderRadius:10,padding:"14px 18px",marginBottom:20,fontFamily:"system-ui"}}>
              <div style={{fontSize:24,fontWeight:800,color:"#0f172a"}}>Total: {fmt(pagModal.totalPecas)}</div>
            </div>
            <div style={{marginBottom:16}}>
              <label style={lbl}>Valor Recebido (R$) *</label>
              <input style={{...inp,fontSize:20,fontWeight:700,textAlign:"center"}} type="number" placeholder="0,00" value={pagForm.valor} onChange={e=>setPagForm(f=>({...f,valor:e.target.value}))}/>
            </div>
            <div style={{marginBottom:20}}>
              <label style={lbl}>Forma de Pagamento</label>
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
                {FORMAS_PAG.map(fp=>(
                  <button key={fp} onClick={()=>setPagForm(f=>({...f,forma:fp}))} style={{padding:"9px 6px",border:`2px solid ${pagForm.forma===fp?"#c9a96e":"#e2e8f0"}`,borderRadius:8,background:pagForm.forma===fp?"#fef9ee":"#fff",color:pagForm.forma===fp?"#92400e":"#475569",fontSize:12,cursor:"pointer",fontWeight:pagForm.forma===fp?700:400,fontFamily:"system-ui"}}>{fp}</button>
                ))}
              </div>
            </div>
            {pagForm.valor&&Number(pagForm.valor)<pagModal.totalPecas&&(
              <div style={{background:"#fef3c7",borderRadius:9,padding:"10px 14px",marginBottom:16,display:"flex",justifyContent:"space-between",fontFamily:"system-ui"}}>
                <span style={{fontSize:13,color:"#92400e"}}>Restante na retirada:</span>
                <span style={{fontWeight:700,color:"#92400e"}}>{fmt(pagModal.totalPecas-Number(pagForm.valor))}</span>
              </div>
            )}
            <div style={{display:"flex",gap:12}}>
              <button onClick={()=>setPagModal(null)} style={btnSec}>Cancelar</button>
              <button onClick={confirmar} style={{...btnPrimary,flex:2}}>Confirmar e Gerar Contrato →</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// TRAJES
// ═══════════════════════════════════════════════════════════
function Trajes({ trajes, setTrajes, showToast }) {
  const [modal, setModal]   = useState(false);
  const [form, setForm]     = useState({});
  const [editId, setEditId] = useState(null);
  const [busca, setBusca]   = useState("");
  const [filtroStatus, setFiltroStatus] = useState("Todos");
  const [confirmDel, setConfirmDel] = useState(null);

  const VAZIO = { nome:"", codigo:"", categoria:"Masculino", tamanho:"", valor:"", status:"Disponível", ajustes:"" };

  const abrirNovo  = () => { setForm({...VAZIO}); setEditId(null); setModal(true); };
  const abrirEdit  = t  => { setForm({...t, ajustes:(t.ajustes||[]).join(", ")}); setEditId(t.id); setModal(true); };

  const salvar = () => {
    if (!form.nome.trim()) return showToast("Informe o nome","erro");
    if (!form.valor||isNaN(form.valor)) return showToast("Informe o valor","erro");
    const t = { ...form, id:editId||Date.now(), valor:Number(form.valor), ajustes: form.ajustes ? form.ajustes.split(",").map(a=>a.trim()).filter(Boolean) : [] };
    if (editId) { setTrajes(p=>p.map(x=>x.id===editId?t:x)); showToast("Traje atualizado!"); }
    else { setTrajes(p=>[...p,t]); showToast("Traje cadastrado!"); }
    setModal(false);
  };

  const lista = trajes.filter(t=>(t.nome.toLowerCase().includes(busca.toLowerCase())||t.codigo.toLowerCase().includes(busca.toLowerCase()))&&(filtroStatus==="Todos"||t.status===filtroStatus));

  return (
    <div style={pg}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
        <div><h1 style={h1}>Trajes</h1><p style={sub}>{trajes.length} peças no acervo</p></div>
        <button onClick={abrirNovo} style={btnPrimary}>+ Novo Traje</button>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:22}}>
        {["Disponível","Alugado","Manutenção"].map(s=>(
          <div key={s} style={{background:COR[s].bg,borderRadius:12,padding:"16px 20px"}}>
            <div style={{fontSize:28,fontWeight:700,color:COR[s].txt,fontFamily:"system-ui"}}>{trajes.filter(t=>t.status===s).length}</div>
            <div style={{fontSize:13,color:COR[s].txt,fontFamily:"system-ui"}}>{s}</div>
          </div>
        ))}
      </div>
      <div style={{display:"flex",gap:12,marginBottom:14}}>
        <input style={{...inp,flex:1}} placeholder="🔍 Buscar por nome ou código..." value={busca} onChange={e=>setBusca(e.target.value)}/>
        <select style={inp} value={filtroStatus} onChange={e=>setFiltroStatus(e.target.value)}>
          <option>Todos</option>{STATUS_TRAJE.map(s=><option key={s}>{s}</option>)}
        </select>
      </div>
      <div style={{background:"#fff",borderRadius:14,boxShadow:"0 2px 12px rgba(0,0,0,0.06)",overflow:"hidden"}}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr style={{background:"#f8fafc"}}>
            {["Código","Nome","Cat.","Tam.","Valor","Status","Ajustes",""].map(h=>(
              <th key={h} style={{padding:"12px 14px",textAlign:"left",fontSize:11,color:"#94a3b8",fontWeight:700,letterSpacing:0.5,borderBottom:"1px solid #f1f5f9",fontFamily:"system-ui"}}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {lista.map((t,i)=>(
              <tr key={t.id} style={{borderBottom:"1px solid #f8fafc",background:i%2===0?"#fff":"#fafafa"}}>
                <td style={{padding:"13px 14px",fontFamily:"monospace",fontSize:12,color:"#6b21a8",fontWeight:700}}>{t.codigo}</td>
                <td style={{padding:"13px 14px",fontWeight:600,color:"#0f172a",fontFamily:"system-ui"}}>{t.nome}</td>
                <td style={{padding:"13px 14px",fontSize:13,color:"#475569",fontFamily:"system-ui"}}>{t.categoria}</td>
                <td style={{padding:"13px 14px",fontSize:13,fontFamily:"system-ui"}}><span style={{background:"#f1f5f9",borderRadius:6,padding:"2px 8px",fontWeight:700,color:"#475569"}}>{t.tamanho}</span></td>
                <td style={{padding:"13px 14px",fontWeight:700,color:"#0f172a",fontFamily:"system-ui"}}>{fmt(t.valor)}</td>
                <td style={{padding:"13px 14px"}}><Badge label={t.status}/></td>
                <td style={{padding:"13px 14px",fontSize:12,color:"#94a3b8",fontFamily:"system-ui"}}>{(t.ajustes||[]).join(", ")||"—"}</td>
                <td style={{padding:"13px 14px"}}>
                  <div style={{display:"flex",gap:6}}>
                    <button onClick={()=>abrirEdit(t)} style={{background:"#ede9fe",color:"#6b21a8",border:"none",borderRadius:7,padding:"5px 10px",fontSize:12,cursor:"pointer",fontWeight:600,fontFamily:"system-ui"}}>Editar</button>
                    <button onClick={()=>setConfirmDel(t)} style={{background:"#fee2e2",color:"#991b1b",border:"none",borderRadius:7,padding:"5px 10px",fontSize:12,cursor:"pointer",fontWeight:600,fontFamily:"system-ui"}}>Excluir</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal&&(
        <div style={{position:"fixed",inset:0,background:"rgba(13,13,20,0.6)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:100,padding:20}}>
          <div style={{background:"#fff",borderRadius:18,padding:34,width:"100%",maxWidth:500,boxShadow:"0 20px 60px rgba(0,0,0,0.25)"}}>
            <h2 style={{margin:"0 0 22px",color:"#0f172a",fontSize:19,fontWeight:700,fontFamily:"Georgia"}}>{editId?"✏️ Editar":"✨ Novo"} Traje</h2>
            <div style={{display:"grid",gap:14}}>
              <div><label style={lbl}>Nome *</label><input style={inp} value={form.nome||""} onChange={e=>setForm(f=>({...f,nome:e.target.value}))} placeholder="Ex: Smoking Preto Clássico"/></div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
                <div><label style={lbl}>Código</label><input style={inp} value={form.codigo||""} onChange={e=>setForm(f=>({...f,codigo:e.target.value}))} placeholder="MA001"/></div>
                <div><label style={lbl}>Tamanho</label><input style={inp} value={form.tamanho||""} onChange={e=>setForm(f=>({...f,tamanho:e.target.value}))} placeholder="M"/></div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
                <div><label style={lbl}>Categoria</label>
                  <select style={inp} value={form.categoria||"Masculino"} onChange={e=>setForm(f=>({...f,categoria:e.target.value}))}>
                    {CATEGORIAS.map(c=><option key={c}>{c}</option>)}
                  </select>
                </div>
                <div><label style={lbl}>Valor (R$) *</label><input style={inp} type="number" value={form.valor||""} onChange={e=>setForm(f=>({...f,valor:e.target.value}))} placeholder="0,00"/></div>
              </div>
              <div><label style={lbl}>Status</label>
                <select style={inp} value={form.status||"Disponível"} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
                  {STATUS_TRAJE.map(s=><option key={s}>{s}</option>)}
                </select>
              </div>
              <div><label style={lbl}>Ajustes (separados por vírgula)</label>
                <input style={inp} value={form.ajustes||""} onChange={e=>setForm(f=>({...f,ajustes:e.target.value}))} placeholder="Ex: Bainha da calça, Ajuste de manga"/>
              </div>
            </div>
            <div style={{display:"flex",gap:12,marginTop:24}}>
              <button onClick={()=>setModal(false)} style={btnSec}>Cancelar</button>
              <button onClick={salvar} style={{...btnPrimary,flex:1}}>{editId?"Salvar":"Cadastrar"}</button>
            </div>
          </div>
        </div>
      )}
      {confirmDel&&(
        <div style={{position:"fixed",inset:0,background:"rgba(13,13,20,0.6)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:100,padding:20}}>
          <div style={{background:"#fff",borderRadius:18,padding:34,width:"100%",maxWidth:400,textAlign:"center"}}>
            <div style={{fontSize:40,marginBottom:12}}>🗑️</div>
            <h3 style={{fontFamily:"Georgia",color:"#0f172a"}}>Excluir {confirmDel.nome}?</h3>
            <div style={{display:"flex",gap:12,marginTop:20}}>
              <button onClick={()=>setConfirmDel(null)} style={btnSec}>Cancelar</button>
              <button onClick={()=>{setTrajes(p=>p.filter(t=>t.id!==confirmDel.id));setConfirmDel(null);showToast("Removido","erro");}} style={{flex:1,padding:"12px",border:"none",borderRadius:10,background:"#dc2626",color:"#fff",fontWeight:600,cursor:"pointer",fontFamily:"system-ui"}}>Excluir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// CLIENTES
// ═══════════════════════════════════════════════════════════
function ClientesPage({ clientes, setClientes, fichas, showToast }) {
  const [modal, setModal]   = useState(false);
  const [form, setForm]     = useState({});
  const [editId, setEditId] = useState(null);
  const [busca, setBusca]   = useState("");
  const [cpfErro, setCpfErro] = useState("");
  const [fichaAberta, setFichaAberta] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);

  const VAZIO = { nome:"", cpf:"", whatsapp:"", rua:"", numero:"", complemento:"", bairro:"", cidade:"", dataNascimento:"" };

  const abrirNovo = () => { setForm({...VAZIO}); setEditId(null); setCpfErro(""); setModal(true); };
  const abrirEdit = c => { setForm({...c}); setEditId(c.id); setCpfErro(""); setModal(true); setFichaAberta(null); };

  const salvar = () => {
    if (!form.nome.trim()) return showToast("Informe o nome","erro");
    if (!form.cpf||form.cpf.length<14) return showToast("CPF incompleto","erro");
    if (!validarCPF(form.cpf)) { setCpfErro("CPF inválido"); return; }
    setCpfErro("");
    if (editId) { setClientes(p=>p.map(c=>c.id===editId?{...c,...form}:c)); showToast("Cliente atualizado!"); }
    else { setClientes(p=>[...p,{...form,id:Date.now()}]); showToast("Cliente cadastrado!"); }
    setModal(false);
  };

  const lista = clientes.filter(c=>c.nome.toLowerCase().includes(busca.toLowerCase())||c.cpf.includes(busca));
  const fichaCliente = fichaAberta ? clientes.find(c=>c.id===fichaAberta) : null;
  const historico = fichaCliente ? fichas.filter(f=>f.cliente.id===fichaCliente.id||f.cliente.nome===fichaCliente.nome) : [];

  const calcIdade = d => { if(!d) return null; const h=new Date(),n=new Date(d); let i=h.getFullYear()-n.getFullYear(); if(h.getMonth()-n.getMonth()<0||(h.getMonth()-n.getMonth()===0&&h.getDate()<n.getDate())) i--; return i; };

  return (
    <div style={pg}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
        <div><h1 style={h1}>Clientes</h1><p style={sub}>{clientes.length} clientes cadastrados</p></div>
        <button onClick={abrirNovo} style={btnPrimary}>+ Novo Cliente</button>
      </div>
      <div style={{background:"#fff",borderRadius:12,padding:"12px 16px",marginBottom:14,boxShadow:"0 1px 6px rgba(0,0,0,0.05)"}}>
        <input placeholder="🔍 Buscar por nome ou CPF..." value={busca} onChange={e=>setBusca(e.target.value)}
          style={{width:"100%",border:"none",outline:"none",fontSize:14,background:"transparent",fontFamily:"system-ui",color:"#0f172a",boxSizing:"border-box"}}/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:fichaCliente?"1fr 400px":"1fr",gap:20}}>
        <div style={{background:"#fff",borderRadius:14,boxShadow:"0 2px 12px rgba(0,0,0,0.06)",overflow:"hidden"}}>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead><tr style={{background:"#f8fafc"}}>
              {["Nome","CPF","WhatsApp","Nascimento","Aluguéis",""].map(h=>(
                <th key={h} style={{padding:"12px 14px",textAlign:"left",fontSize:11,color:"#94a3b8",fontWeight:700,letterSpacing:0.5,borderBottom:"1px solid #f1f5f9",fontFamily:"system-ui"}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {lista.map((c,i)=>{
                const nFichas = fichas.filter(f=>f.cliente.nome===c.nome).length;
                return (
                  <tr key={c.id} onClick={()=>setFichaAberta(fichaAberta===c.id?null:c.id)}
                    style={{borderBottom:"1px solid #f8fafc",background:fichaAberta===c.id?"#f0f9ff":i%2===0?"#fff":"#fafafa",cursor:"pointer"}}>
                    <td style={{padding:"13px 14px",fontWeight:600,color:"#0f172a",fontFamily:"system-ui"}}>{c.nome}</td>
                    <td style={{padding:"13px 14px",fontFamily:"monospace",fontSize:12,color:"#475569"}}>{c.cpf}</td>
                    <td style={{padding:"13px 14px",fontSize:13,color:"#475569",fontFamily:"system-ui"}}>{c.whatsapp}</td>
                    <td style={{padding:"13px 14px",fontSize:13,color:"#475569",fontFamily:"system-ui"}}>{fmtDt(c.dataNascimento)}{calcIdade(c.dataNascimento)&&<span style={{color:"#94a3b8",fontSize:11}}> ({calcIdade(c.dataNascimento)} anos)</span>}</td>
                    <td style={{padding:"13px 14px",textAlign:"center",fontWeight:700,color:"#c9a96e",fontFamily:"system-ui"}}>{nFichas}</td>
                    <td style={{padding:"13px 14px"}} onClick={e=>e.stopPropagation()}>
                      <div style={{display:"flex",gap:6}}>
                        <button onClick={()=>abrirEdit(c)} style={{background:"#e0f2fe",color:"#0369a1",border:"none",borderRadius:7,padding:"5px 10px",fontSize:12,cursor:"pointer",fontWeight:600,fontFamily:"system-ui"}}>Editar</button>
                        <button onClick={()=>setConfirmDel(c)} style={{background:"#fee2e2",color:"#991b1b",border:"none",borderRadius:7,padding:"5px 10px",fontSize:12,cursor:"pointer",fontWeight:600,fontFamily:"system-ui"}}>Excluir</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {fichaCliente&&(
          <div style={{background:"#fff",borderRadius:14,boxShadow:"0 2px 16px rgba(0,0,0,0.08)",overflow:"hidden",alignSelf:"start"}}>
            <div style={{background:"#1a2744",padding:"20px 22px"}}>
              <div style={{display:"flex",justifyContent:"space-between"}}>
                <div>
                  <div style={{fontSize:20,fontWeight:700,color:"#fff",fontFamily:"system-ui"}}>{fichaCliente.nome}</div>
                  <div style={{fontSize:13,color:"#4a6fa5",marginTop:4,fontFamily:"system-ui"}}>📱 {fichaCliente.whatsapp}</div>
                </div>
                <button onClick={()=>setFichaAberta(null)} style={{background:"rgba(255,255,255,0.1)",border:"none",color:"#fff",width:30,height:30,borderRadius:"50%",cursor:"pointer",fontSize:16}}>×</button>
              </div>
            </div>
            <div style={{padding:"18px 22px",fontFamily:"system-ui"}}>
              {[{l:"CPF",v:fichaCliente.cpf},{l:"Endereço",v:[fichaCliente.rua,fichaCliente.numero,fichaCliente.complemento].filter(Boolean).join(", ")},{l:"Bairro / Cidade",v:[fichaCliente.bairro,fichaCliente.cidade].filter(Boolean).join(" — ")},{l:"Nascimento",v:fmtDt(fichaCliente.dataNascimento)}].map((r,i)=>(
                <div key={i} style={{marginBottom:10}}>
                  <div style={{fontSize:10,fontWeight:700,color:"#94a3b8",letterSpacing:1}}>{r.l.toUpperCase()}</div>
                  <div style={{fontSize:14,color:"#0f172a",fontWeight:500,marginTop:2}}>{r.v||"—"}</div>
                </div>
              ))}
              <div style={{borderTop:"1px solid #f1f5f9",paddingTop:14,marginTop:14}}>
                <div style={{fontSize:11,fontWeight:700,color:"#94a3b8",letterSpacing:1,marginBottom:10}}>HISTÓRICO ({historico.length})</div>
                {historico.length===0?<div style={{color:"#94a3b8",fontSize:13}}>Nenhum aluguel</div>:
                  historico.map(f=>(
                    <div key={f.id} style={{background:"#f8fafc",borderRadius:9,padding:"10px 12px",marginBottom:8,border:"1px solid #f1f5f9"}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                        <div style={{fontWeight:600,fontSize:13,color:"#0f172a"}}>{f.traje?.nome}</div>
                        <Badge label={f.status}/>
                      </div>
                      <div style={{fontSize:12,color:"#64748b",marginTop:4}}>{f.evento?.nome||"—"} · {fmtDt(f.dataRetirada)}</div>
                      <div style={{fontSize:13,fontWeight:700,color:"#c9a96e",marginTop:2}}>{fmt(f.totalPecas)}</div>
                    </div>
                  ))
                }
                {historico.length>0&&<div style={{background:"#f0f9ff",borderRadius:9,padding:"10px 14px",display:"flex",justifyContent:"space-between",marginTop:4}}>
                  <span style={{fontSize:13,color:"#0369a1",fontWeight:600}}>Total gasto</span>
                  <span style={{fontSize:15,fontWeight:700,color:"#0369a1"}}>{fmt(historico.reduce((s,f)=>s+f.totalPecas,0))}</span>
                </div>}
                <button onClick={()=>abrirEdit(fichaCliente)} style={{width:"100%",marginTop:12,padding:"9px",border:"1px solid #e2e8f0",borderRadius:9,background:"#f8fafc",color:"#475569",fontSize:13,cursor:"pointer",fontWeight:600,fontFamily:"system-ui"}}>✏️ Editar Cliente</button>
              </div>
            </div>
          </div>
        )}
      </div>

      {modal&&(
        <div style={{position:"fixed",inset:0,background:"rgba(13,13,20,0.6)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:100,padding:20}}>
          <div style={{background:"#fff",borderRadius:18,padding:34,width:"100%",maxWidth:500,boxShadow:"0 20px 60px rgba(0,0,0,0.25)",maxHeight:"90vh",overflowY:"auto"}}>
            <h2 style={{margin:"0 0 22px",color:"#0f172a",fontSize:19,fontWeight:700,fontFamily:"Georgia"}}>{editId?"✏️ Editar":"👤 Novo"} Cliente</h2>
            <div style={{display:"grid",gap:14}}>
              <div><label style={lbl}>Nome Completo *</label><input style={inp} value={form.nome||""} onChange={e=>setForm(f=>({...f,nome:e.target.value}))} placeholder="Nome completo"/></div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
                <div>
                  <label style={lbl}>CPF *</label>
                  <input style={{...inp,borderColor:cpfErro?"#f87171":form.cpf?.length===14&&validarCPF(form.cpf)?"#4ade80":"#e2e8f0"}}
                    value={form.cpf||""} onChange={e=>{setForm(f=>({...f,cpf:maskCPF(e.target.value)}));setCpfErro("");}} placeholder="000.000.000-00"/>
                  {cpfErro&&<div style={{color:"#dc2626",fontSize:12,marginTop:4,fontFamily:"system-ui"}}>⚠️ {cpfErro}</div>}
                  {!cpfErro&&form.cpf?.length===14&&validarCPF(form.cpf)&&<div style={{color:"#16a34a",fontSize:12,marginTop:4,fontFamily:"system-ui"}}>✅ CPF válido</div>}
                </div>
                <div><label style={lbl}>WhatsApp</label><input style={inp} value={form.whatsapp||""} onChange={e=>setForm(f=>({...f,whatsapp:maskPhone(e.target.value)}))} placeholder="(00) 00000-0000"/></div>
              </div>
              <div style={{fontSize:12,fontWeight:700,color:"#0369a1",fontFamily:"system-ui"}}>ENDEREÇO</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr auto",gap:14}}>
                <div><label style={lbl}>Rua / Avenida</label><input style={inp} value={form.rua||""} onChange={e=>setForm(f=>({...f,rua:e.target.value}))} placeholder="Rua das Flores"/></div>
                <div style={{minWidth:90}}><label style={lbl}>Número</label><input style={inp} value={form.numero||""} onChange={e=>setForm(f=>({...f,numero:e.target.value}))} placeholder="123"/></div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
                <div><label style={lbl}>Complemento</label><input style={inp} value={form.complemento||""} onChange={e=>setForm(f=>({...f,complemento:e.target.value}))} placeholder="Apto, casa..."/></div>
                <div><label style={lbl}>Bairro</label><input style={inp} value={form.bairro||""} onChange={e=>setForm(f=>({...f,bairro:e.target.value}))} placeholder="Bairro"/></div>
              </div>
              <div><label style={lbl}>Cidade</label><input style={inp} value={form.cidade||""} onChange={e=>setForm(f=>({...f,cidade:e.target.value}))} placeholder="Cidade"/></div>
              <div><label style={lbl}>Data de Nascimento</label><input style={inp} type="date" value={form.dataNascimento||""} onChange={e=>setForm(f=>({...f,dataNascimento:e.target.value}))}/></div>
            </div>
            <div style={{display:"flex",gap:12,marginTop:24}}>
              <button onClick={()=>setModal(false)} style={btnSec}>Cancelar</button>
              <button onClick={salvar} style={{...btnPrimary,flex:1}}>{editId?"Salvar":"Cadastrar"}</button>
            </div>
          </div>
        </div>
      )}
      {confirmDel&&(
        <div style={{position:"fixed",inset:0,background:"rgba(13,13,20,0.6)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:100,padding:20}}>
          <div style={{background:"#fff",borderRadius:18,padding:34,width:"100%",maxWidth:400,textAlign:"center"}}>
            <div style={{fontSize:40,marginBottom:12}}>🗑️</div>
            <h3 style={{fontFamily:"Georgia",color:"#0f172a"}}>Excluir {confirmDel.nome}?</h3>
            <div style={{display:"flex",gap:12,marginTop:20}}>
              <button onClick={()=>setConfirmDel(null)} style={btnSec}>Cancelar</button>
              <button onClick={()=>{setClientes(p=>p.filter(c=>c.id!==confirmDel.id));setConfirmDel(null);setFichaAberta(null);showToast("Removido","erro");}} style={{flex:1,padding:"12px",border:"none",borderRadius:10,background:"#dc2626",color:"#fff",fontWeight:600,cursor:"pointer",fontFamily:"system-ui"}}>Excluir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// FINANCEIRO
// ═══════════════════════════════════════════════════════════
function Financeiro({ fichas }) {
  const total    = fichas.reduce((s,f)=>s+f.totalPecas,0);
  const sinais   = fichas.reduce((s,f)=>s+(f.sinal||0),0);
  const aReceber = total - sinais;
  const quitados = fichas.filter(f=>f.status==="Devolvido").length;
  const atrasados= fichas.filter(f=>f.status==="Atrasado").length;

  return (
    <div style={pg}>
      <div style={{marginBottom:28}}><h1 style={h1}>Financeiro</h1><p style={sub}>Resumo do mês</p></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:28}}>
        {[
          {l:"Receita Total",     v:fmt(total),    cor:"#c9a96e", bg:"#fef9ee"},
          {l:"Sinais Recebidos",  v:fmt(sinais),   cor:"#065f46", bg:"#d1fae5"},
          {l:"A Receber",         v:fmt(aReceber), cor:"#991b1b", bg:"#fee2e2"},
          {l:"Em Atraso",         v:atrasados,     cor:"#92400e", bg:"#fef3c7"},
        ].map((c,i)=>(
          <div key={i} style={{background:c.bg,borderRadius:14,padding:"20px 24px",borderTop:`3px solid ${c.cor}`}}>
            <div style={{fontSize:i<3?22:32,fontWeight:700,color:c.cor,fontFamily:"system-ui"}}>{c.v}</div>
            <div style={{fontSize:13,color:c.cor,marginTop:4,fontFamily:"system-ui",opacity:0.8}}>{c.l}</div>
          </div>
        ))}
      </div>
      <div style={{background:"#fff",borderRadius:14,boxShadow:"0 2px 12px rgba(0,0,0,0.06)",overflow:"hidden"}}>
        <div style={{padding:"16px 20px",borderBottom:"1px solid #f1f5f9",fontWeight:700,color:"#0f172a",fontFamily:"Georgia"}}>Extrato de Aluguéis</div>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr style={{background:"#f8fafc"}}>
            {["Cliente","Traje","Total","Sinal","Saldo","Status"].map(h=>(
              <th key={h} style={{padding:"11px 14px",textAlign:"left",fontSize:11,color:"#94a3b8",fontWeight:700,letterSpacing:0.5,borderBottom:"1px solid #f1f5f9",fontFamily:"system-ui"}}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {fichas.map((f,i)=>(
              <tr key={f.id} style={{borderBottom:"1px solid #f8fafc",background:i%2===0?"#fff":"#fafafa"}}>
                <td style={{padding:"12px 14px",fontWeight:600,color:"#0f172a",fontFamily:"system-ui"}}>{f.cliente.nome}</td>
                <td style={{padding:"12px 14px",fontSize:13,color:"#475569",fontFamily:"system-ui"}}>{f.traje?.nome}</td>
                <td style={{padding:"12px 14px",fontWeight:700,color:"#0f172a",fontFamily:"system-ui"}}>{fmt(f.totalPecas)}</td>
                <td style={{padding:"12px 14px",fontWeight:700,color:"#065f46",fontFamily:"system-ui"}}>{fmt(f.sinal||0)}</td>
                <td style={{padding:"12px 14px",fontWeight:700,color:"#991b1b",fontFamily:"system-ui"}}>{fmt(f.totalPecas-(f.sinal||0))}</td>
                <td style={{padding:"12px 14px"}}><Badge label={f.status}/></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// COMPONENTES REUTILIZÁVEIS
// ═══════════════════════════════════════════════════════════
function Secao({ n, title, cor, opcional, children }) {
  return (
    <div style={{background:"#fff",borderRadius:14,overflow:"hidden",boxShadow:"0 2px 10px rgba(0,0,0,0.05)"}}>
      <div style={{background:cor,padding:"10px 20px",display:"flex",alignItems:"center",gap:10}}>
        <span style={{background:"rgba(255,255,255,0.25)",color:"#fff",width:24,height:24,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,fontFamily:"system-ui"}}>{n}</span>
        <span style={{color:"#fff",fontWeight:700,fontSize:15,fontFamily:"system-ui"}}>{title}</span>
        {opcional&&<span style={{color:"rgba(255,255,255,0.65)",fontSize:12,marginLeft:"auto",fontFamily:"system-ui"}}>opcional</span>}
      </div>
      <div style={{padding:"18px 20px"}}>{children}</div>
    </div>
  );
}

function BuscaItem({ lista, busca, setBusca, selecionado, onSel, onLimpar, renderItem, renderSel, placeholder }) {
  const filtrados = lista.filter(i=>i.nome.toLowerCase().includes(busca.toLowerCase())&&busca.length>0);
  if (selecionado) return (
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",background:"#f0f9ff",borderRadius:9,padding:"12px 16px",fontFamily:"system-ui"}}>
      <div style={{display:"flex",alignItems:"center",gap:8}}>{renderSel(selecionado)}</div>
      <button onClick={onLimpar} style={{background:"none",border:"none",color:"#94a3b8",cursor:"pointer",fontSize:20}}>×</button>
    </div>
  );
  return (
    <div style={{position:"relative"}}>
      <input style={inp} placeholder={placeholder} value={busca} onChange={e=>setBusca(e.target.value)}/>
      {filtrados.length>0&&(
        <div style={{position:"absolute",top:"100%",left:0,right:0,background:"#fff",border:"1px solid #e2e8f0",borderRadius:9,boxShadow:"0 8px 24px rgba(0,0,0,0.1)",zIndex:50,marginTop:4}}>
          {filtrados.map(i=>(
            <div key={i.id} onClick={()=>onSel(i)} style={{padding:"11px 16px",cursor:"pointer",borderBottom:"1px solid #f8fafc",fontFamily:"system-ui"}}
              onMouseEnter={e=>e.currentTarget.style.background="#f0f9ff"}
              onMouseLeave={e=>e.currentTarget.style.background="#fff"}>
              {renderItem(i)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// ESTILOS BASE
// ═══════════════════════════════════════════════════════════
const pg  = { padding:"32px 36px", maxWidth:1200, margin:"0 auto" };
const h1  = { margin:0, fontSize:26, color:"#0f172a", fontWeight:700, fontFamily:"Georgia" };
const sub = { margin:"4px 0 0", color:"#64748b", fontSize:14, fontFamily:"system-ui" };
const pgHeader = { marginBottom:28 };

const lbl = { display:"block", fontSize:13, fontWeight:600, color:"#374151", marginBottom:6, fontFamily:"system-ui" };
const inp = { width:"100%", padding:"10px 14px", border:"1px solid #e2e8f0", borderRadius:9, fontSize:14, background:"#f8fafc", color:"#0f172a", outline:"none", boxSizing:"border-box", fontFamily:"system-ui" };

const btnPrimary = { background:"#c9a96e", color:"#0d0d14", border:"none", borderRadius:10, padding:"11px 22px", fontSize:14, fontWeight:700, cursor:"pointer", fontFamily:"system-ui" };
const btnSec     = { background:"#fff", color:"#64748b", border:"1px solid #e2e8f0", borderRadius:10, padding:"11px 20px", fontSize:14, fontWeight:600, cursor:"pointer", fontFamily:"system-ui" };
