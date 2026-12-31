import { invoke } from '@tauri-apps/api/core';
import { useCallback, useEffect, useState } from 'react';
import { Home, Blocks, Compass, Gauge, Settings, Search, Play, Plus, Cpu, MemoryStick, HardDrive, Sparkles, Newspaper, UserRound, Download, ChevronRight } from 'lucide-react';

type Instance={id:string;name:string;version:string;loader:string;ram_mb:number|null};
type Info={cpu:string;threads:number;ram_total_mb:number;ram_available_mb:number};
const gb=(mb:number)=>(mb/1024).toFixed(1)+' GB';
const nav = [{label:'Inicio',icon:Home},{label:'Biblioteca',icon:Blocks},{label:'Explorar',icon:Compass},{label:'Optimización',icon:Gauge},{label:'Configuración',icon:Settings}];
export default function App(){
 const [page,setPage]=useState('Inicio'); const [selected,setSelected]=useState('');
 const [instances,setInstances]=useState<Instance[]>([]); const [info,setInfo]=useState<Info|null>(null); const [message,setMessage]=useState('');
 const [query,setQuery]=useState('');
 const current=instances.find(p=>p.id===selected) ?? instances[0];
 const run=(cmd:string,args?:Record<string,unknown>,ok='')=>invoke(cmd,args).then(()=>setMessage(ok)).catch(e=>setMessage(String(e)));
 const reload=useCallback(()=>{invoke<Instance[]>('list_instances').then(l=>{setInstances(l);setMessage('')}).catch(e=>setMessage(String(e)))},[]);
 useEffect(()=>{reload();invoke<Info>('system_info').then(setInfo).catch(()=>{});window.addEventListener('focus',reload);return()=>window.removeEventListener('focus',reload)},[reload]);
 const play=()=>current&&run('launch',{id:current.id},'Abriendo '+current.name+'…');
 const grid=<section className="packgrid">{instances.map(p=><button className={'pack '+(current?.id===p.id?'chosen':'')} key={p.id} onClick={()=>setSelected(p.id)}><div className="packart" style={{background:'linear-gradient(135deg,#5b3d70,#201a38)'}}><b>{p.name.slice(0,3).toUpperCase()}</b><span>{p.loader}</span></div><div className="packinfo"><b>{p.name}</b><small>{p.version} · {p.loader}{p.ram_mb?' · '+gb(p.ram_mb):''}</small></div></button>)}</section>;
 return <div className="app">
  <aside className="sidebar"><div className="brand"><div className="brandmark">C</div><div><b>CachoCraft</b><small>GAME CENTER</small></div></div>
   <div className="navlabel">MENÚ PRINCIPAL</div>{nav.map(n=><button className={'nav '+(page===n.label?'active':'')} onClick={()=>setPage(n.label)} key={n.label}><n.icon size={18}/>{n.label}</button>)}
   <div className="sidebottom"><div className="user"><div className="avatar"><UserRound size={18}/></div><div><b>Jugador</b><small>Perfil local</small></div></div><small className="version">CACHOCRAFT · PROTOTIPO 0.1</small></div>
  </aside>
  <main className="main"><header><div><span className="eyebrow">TU CENTRO DE JUEGO</span><h1>{page}</h1></div><div className="topright"><span className="status">{message||instances.length+' instancias'}</span><button className="iconbtn"><Settings size={18}/></button></div></header>
  {page==='Inicio'? <><section className="hero"><div className="hero-copy"><span className="pill"><Sparkles size={13}/> TU PRÓXIMA AVENTURA</span><h2>Volvé a tu<br/><em>mundo.</em></h2><p>Todo tu Minecraft, tus modpacks y tus aventuras en un solo lugar.</p><button className="play" disabled={!current} onClick={play}><Play size={17} fill="currentColor"/> {current?'Jugar '+current.name:'Sin instancias'}</button></div><div className="hero-art"><div className="orb orb1"/><div className="orb orb2"/><div className="block">▦</div><span className="hero-caption">MINECRAFT · MODDED</span></div></section>
  <section className="sectionhead"><div><span className="eyebrow">ACCESO RÁPIDO</span><h3>Tu biblioteca</h3></div><button className="textbtn" onClick={()=>setPage('Biblioteca')}>Ver todo <ChevronRight size={15}/></button></section>
  {grid}
  <section className="lower"><div className="panel"><div className="paneltitle"><span>ESTADO DEL EQUIPO</span><Gauge size={17}/></div><div className="metrics"><div><Cpu/><small>HILOS</small><b>{info?.threads??'—'}</b></div><div><MemoryStick/><small>RAM</small><b>{info?gb(info.ram_total_mb):'—'}</b></div><div><HardDrive/><small>LIBRE</small><b>{info?gb(info.ram_available_mb):'—'}</b></div></div><p>{info?.cpu??'Leyendo equipo…'}</p></div><div className="panel news"><div className="paneltitle"><span>ACTUALIZACIONES</span><Newspaper size={17}/></div><h4>Tu próxima aventura empieza acá.</h4><p>En futuras versiones vas a poder consultar noticias, actualizaciones y novedades de tus modpacks.</p><button className="textbtn" onClick={()=>setPage('Explorar')}>Explorar modpacks <ChevronRight size={15}/></button></div></section>
  </>: <section className="placeholder"><div className="placeholdericon"><Blocks size={28}/></div><h2>{page}</h2><p>Esta sección forma parte de la arquitectura de CachoCraft. La conexión real con los servicios se implementará por etapas.</p>{page==='Explorar'&&<div className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar modpacks (próximamente)"/></div>}{page==='Biblioteca'&&<>{grid}<button className="play" disabled={!current} onClick={play}><Play size={17}/> Jugar</button><button className="textbtn" disabled={!current} onClick={()=>current&&run('open_folder',{id:current.id})}>Abrir carpeta</button><button className="textbtn" onClick={reload}>Actualizar lista</button></>}{(page==='Biblioteca'||page==='Explorar')&&<button className="play" onClick={()=>run('open_prism')}><Plus size={17}/> Instalar modpacks</button>}{page==='Optimización'&&<div className="metricnote"><Cpu/> Ajustes seguros y reversibles, según el hardware detectado.</div>}</section>}
  <footer><span>CACHOCRAFT <b>●</b> HECHO PARA JUGAR</span><span>Motor: Prism Launcher (GPL-3.0)</span></footer>
 </main>
 </div>
}