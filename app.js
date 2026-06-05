const initialDatabase={clientes:[{id:1,nome:"Ana Souza",cidade:"Juiz de Fora",idade:28},{id:2,nome:"Bruno Lima",cidade:"Belo Horizonte",idade:34},{id:3,nome:"Carla Mendes",cidade:"Rio de Janeiro",idade:22},{id:4,nome:"Diego Rocha",cidade:"Juiz de Fora",idade:41}],produtos:[{id:1,nome:"Notebook",preco:4200,estoque:8},{id:2,nome:"Mouse",preco:90,estoque:40},{id:3,nome:"Teclado",preco:180,estoque:25},{id:4,nome:"Monitor",preco:1100,estoque:12}],pedidos:[{id:1,cliente_id:1,produto_id:1,quantidade:1},{id:2,cliente_id:2,produto_id:2,quantidade:3},{id:3,cliente_id:4,produto_id:4,quantidade:2},{id:4,cliente_id:1,produto_id:3,quantidade:2},{id:5,cliente_id:3,produto_id:2,quantidade:5}]};
let database=clone(initialDatabase),activeTable="clientes",liveActiveTable="clientes",currentLesson=0,currentChallenge=0,doneLessons=new Set(),doneChallenges=new Set();
let columnTypes={clientes:{id:"integer",nome:"varchar",cidade:"varchar",idade:"integer"},produtos:{id:"integer",nome:"varchar",preco:"numeric",estoque:"integer"},pedidos:{id:"integer",cliente_id:"integer",produto_id:"integer",quantidade:"integer"}};
const lessons=[{title:"SELECT básico",description:"Busque dados de uma tabela.",content:"SELECT consulta linhas. A forma mais simples é SELECT * FROM tabela;",challenge:"Liste todos os clientes.",starter:"SELECT * FROM clientes;",expected:/select\s+\*\s+from\s+clientes/i,hint:"Use SELECT * FROM clientes;"},{title:"WHERE",description:"Filtre registros.",content:"WHERE filtra linhas. Valores de texto precisam de aspas.",challenge:"Liste clientes de Juiz de Fora.",starter:"SELECT * FROM clientes WHERE cidade = 'Juiz de Fora';",expected:/where\s+cidade/i,hint:"Use WHERE cidade = 'Juiz de Fora'."},{title:"SUM",description:"Some valores.",content:"SUM(coluna) soma uma coluna numérica.",challenge:"Some todo o estoque.",starter:"SELECT SUM(estoque) AS estoque_total FROM produtos;",expected:/sum\s*\(\s*estoque\s*\)/i,hint:"Use SUM(estoque)."},{title:"GROUP BY",description:"Agrupe e totalize.",content:"GROUP BY agrupa linhas para agregações.",challenge:"Some quantidade por produto_id.",starter:"SELECT produto_id, SUM(quantidade) AS total_vendido FROM pedidos GROUP BY produto_id;",expected:/group\s+by\s+produto_id/i,hint:"Use GROUP BY produto_id."}];

const preparations=[
  {title:'01. SELECT completo',level:'Fundamental',description:'Visualize todos os registros da tabela clientes.',query:'SELECT * FROM clientes;'},
  {title:'02. Projeção de colunas',level:'Fundamental',description:'Mostre somente nome e cidade dos clientes.',query:'SELECT nome, cidade FROM clientes;'},
  {title:'03. WHERE com texto',level:'Fundamental',description:'Filtre clientes que moram em Juiz de Fora.',query:"SELECT * FROM clientes WHERE cidade = 'Juiz de Fora';"},
  {title:'04. WHERE numérico',level:'Fundamental',description:'Liste clientes com idade maior que 30.',query:'SELECT nome, idade FROM clientes WHERE idade > 30;'},
  {title:'05. ORDER BY crescente',level:'Fundamental',description:'Ordene produtos pelo menor preço.',query:'SELECT nome, preco FROM produtos ORDER BY preco ASC;'},
  {title:'06. ORDER BY decrescente',level:'Fundamental',description:'Ordene produtos pelo maior estoque.',query:'SELECT nome, estoque FROM produtos ORDER BY estoque DESC;'},
  {title:'07. LIMIT',level:'Intermediário',description:'Retorne apenas os 2 produtos mais caros.',query:'SELECT nome, preco FROM produtos ORDER BY preco DESC LIMIT 2;'},
  {title:'08. SUM com alias',level:'Intermediário',description:'Calcule o estoque total dos produtos.',query:'SELECT SUM(estoque) AS estoque_total FROM produtos;'},
  {title:'09. AVG com alias',level:'Intermediário',description:'Calcule o preço médio dos produtos.',query:'SELECT AVG(preco) AS preco_medio FROM produtos;'},
  {title:'10. MIN e MAX',level:'Intermediário',description:'Compare o menor e o maior preço cadastrados.',query:'SELECT MIN(preco) AS menor_preco, MAX(preco) AS maior_preco FROM produtos;'},
  {title:'11. COUNT linhas',level:'Intermediário',description:'Conte quantos pedidos existem.',query:'SELECT COUNT(*) AS total_pedidos FROM pedidos;'},
  {title:'12. Expressão calculada',level:'Intermediário',description:'Calcule o valor financeiro em estoque por produto.',query:'SELECT nome, preco * estoque AS valor_em_estoque FROM produtos;'},
  {title:'13. Expressão + ORDER BY',level:'Intermediário',description:'Ordene o valor em estoque do maior para o menor.',query:'SELECT nome, preco * estoque AS valor_em_estoque FROM produtos ORDER BY valor_em_estoque DESC;'},
  {title:'14. GROUP BY + SUM',level:'Avançado',description:'Some a quantidade vendida por produto_id.',query:'SELECT produto_id, SUM(quantidade) AS total_vendido FROM pedidos GROUP BY produto_id;'},
  {title:'15. GROUP BY + COUNT',level:'Avançado',description:'Conte quantos pedidos existem por cliente_id.',query:'SELECT cliente_id, COUNT(*) AS pedidos_por_cliente FROM pedidos GROUP BY cliente_id;'},
  {title:'16. GROUP BY + AVG',level:'Avançado',description:'Calcule a quantidade média comprada por produto_id.',query:'SELECT produto_id, AVG(quantidade) AS media_quantidade FROM pedidos GROUP BY produto_id;'},
  {title:'17. UPDATE seguro',level:'Avançado',description:'Atualize o estoque de um produto usando WHERE.',query:'UPDATE produtos SET estoque = estoque - 2 WHERE id = 1;'},
  {title:'18. DELETE seguro',level:'Avançado',description:'Remova um pedido específico usando WHERE.',query:'DELETE FROM pedidos WHERE id = 5;'},
  {title:'19. Reset mental: estoque crítico',level:'Avançado',description:'Encontre produtos com estoque menor ou igual a 12.',query:'SELECT nome, estoque FROM produtos WHERE estoque <= 12 ORDER BY estoque ASC;'},
  {title:'20. Auditoria rápida',level:'Avançado',description:'Liste pedidos com quantidade maior ou igual a 2.',query:'SELECT * FROM pedidos WHERE quantidade >= 2 ORDER BY quantidade DESC;'}
];

const challenges=[
  {title:"Clientes 30+",difficulty:"Fácil",prompt:"Liste nome e idade dos clientes com idade maior que 30.",goal:"Use SELECT, WHERE numérico e apenas as colunas pedidas.",starter:"",expected:"SELECT nome, idade FROM clientes WHERE idade > 30;",hint:"Filtre a coluna idade com > 30."},
  {title:"Clientes de Juiz de Fora",difficulty:"Fácil",prompt:"Liste nome, cidade e idade dos clientes que moram em Juiz de Fora.",goal:"Use SELECT com WHERE em texto.",starter:"",expected:"SELECT nome, cidade, idade FROM clientes WHERE cidade = 'Juiz de Fora';",hint:"Texto precisa de aspas simples."},
  {title:"Produtos mais caros",difficulty:"Fácil",prompt:"Mostre todos os produtos do mais caro para o mais barato.",goal:"Use ORDER BY preco DESC.",starter:"",expected:"SELECT * FROM produtos ORDER BY preco DESC;",hint:"Ordene pela coluna preco em ordem decrescente."},
  {title:"Top 2 produtos caros",difficulty:"Médio",prompt:"Mostre nome e preço dos 2 produtos mais caros.",goal:"Use ORDER BY DESC com LIMIT 2.",starter:"",expected:"SELECT nome, preco FROM produtos ORDER BY preco DESC LIMIT 2;",hint:"Depois do ORDER BY, use LIMIT 2."},
  {title:"Estoque crítico",difficulty:"Médio",prompt:"Liste nome e estoque dos produtos com estoque menor ou igual a 12, do menor para o maior estoque.",goal:"Use WHERE <= e ORDER BY ASC.",starter:"",expected:"SELECT nome, estoque FROM produtos WHERE estoque <= 12 ORDER BY estoque ASC;",hint:"A condição é estoque <= 12."},
  {title:"Preço médio",difficulty:"Médio",prompt:"Calcule o preço médio dos produtos usando o alias preco_medio.",goal:"Use AVG(preco) AS preco_medio.",starter:"",expected:"SELECT AVG(preco) AS preco_medio FROM produtos;",hint:"AVG calcula média."},
  {title:"Faixa de preço",difficulty:"Médio",prompt:"Retorne o menor e o maior preço dos produtos com os aliases menor_preco e maior_preco.",goal:"Use MIN e MAX na mesma consulta.",starter:"",expected:"SELECT MIN(preco) AS menor_preco, MAX(preco) AS maior_preco FROM produtos;",hint:"Você pode selecionar mais de uma agregação separando por vírgula."},
  {title:"Valor total em estoque",difficulty:"Médio",prompt:"Calcule nome e valor_em_estoque de cada produto, ordenando do maior para o menor.",goal:"Use expressão preco * estoque, alias e ORDER BY.",starter:"",expected:"SELECT nome, preco * estoque AS valor_em_estoque FROM produtos ORDER BY valor_em_estoque DESC;",hint:"Multiplique preço por estoque e ordene pelo alias."},
  {title:"Pedidos por cliente",difficulty:"Avançado",prompt:"Conte quantos pedidos cada cliente_id realizou.",goal:"Use GROUP BY cliente_id com COUNT(*).",starter:"",expected:"SELECT cliente_id, COUNT(*) AS pedidos_por_cliente FROM pedidos GROUP BY cliente_id;",hint:"Agrupe por cliente_id."},
  {title:"Vendas por produto",difficulty:"Avançado",prompt:"Agrupe os pedidos por produto_id e some a quantidade vendida.",goal:"Use GROUP BY produto_id com SUM(quantidade).",starter:"",expected:"SELECT produto_id, SUM(quantidade) AS total_vendido FROM pedidos GROUP BY produto_id;",hint:"Agrupe por produto_id."},
  {title:"Média vendida por produto",difficulty:"Avançado",prompt:"Calcule a média de quantidade vendida por produto_id usando o alias media_quantidade.",goal:"Use AVG com GROUP BY.",starter:"",expected:"SELECT produto_id, AVG(quantidade) AS media_quantidade FROM pedidos GROUP BY produto_id;",hint:"AVG também funciona com GROUP BY."},
  {title:"Maior pedido por produto",difficulty:"Avançado",prompt:"Mostre a maior quantidade comprada em um único pedido para cada produto_id.",goal:"Use MAX(quantidade) agrupado por produto_id.",starter:"",expected:"SELECT produto_id, MAX(quantidade) AS maior_pedido FROM pedidos GROUP BY produto_id;",hint:"MAX retorna o maior valor do grupo."},
  {title:"Baixa de estoque",difficulty:"Difícil",prompt:"Diminua o estoque do produto id 1 em 2 unidades.",goal:"Use UPDATE com expressão e WHERE.",starter:"",expected:"UPDATE produtos SET estoque = estoque - 2 WHERE id = 1;",hint:"Use SET estoque = estoque - 2 WHERE id = 1."},
  {title:"Correção de preço",difficulty:"Difícil",prompt:"Atualize o preço do produto id 2 para 95.",goal:"Use UPDATE com WHERE específico.",starter:"",expected:"UPDATE produtos SET preco = 95 WHERE id = 2;",hint:"Não esqueça o WHERE id = 2."},
  {title:"Remover pedido cancelado",difficulty:"Difícil",prompt:"Remova o pedido com id 5.",goal:"Use DELETE FROM com WHERE.",starter:"",expected:"DELETE FROM pedidos WHERE id = 5;",hint:"DELETE FROM pedidos WHERE id = 5;"},
  {title:"Remover pedidos pequenos",difficulty:"Difícil",prompt:"Remova os pedidos com quantidade menor que 2.",goal:"Use DELETE com operador <.",starter:"",expected:"DELETE FROM pedidos WHERE quantidade < 2;",hint:"Filtre quantidade < 2."}
];
const $=id=>document.getElementById(id);function clone(o){return JSON.parse(JSON.stringify(o))}function escapeHtml(v){return String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#039;')}function setFeedback(el,msg,type=''){el.textContent=msg;el.className='feedback '+type}function normalize(sql){return sql.split('\n').filter(l=>!l.trim().startsWith('--')).join(' ').trim().replace(/;$/,'').replace(/\s+/g,' ')}function getColumns(t){return [...new Set(database[t].flatMap(r=>Object.keys(r)))]}function ensureTable(t){if(!database[t])throw Error(`Tabela "${t}" não existe.`);}function ensureColumn(t,c){if(c!=='*'&&!getColumns(t).includes(c))throw Error(`Coluna "${c}" não existe em "${t}".`);}function parseValue(v){v=v.trim();if((v.startsWith("'")&&v.endsWith("'"))||(v.startsWith('"')&&v.endsWith('"')))return v.slice(1,-1);return Number.isNaN(Number(v))?v:Number(v)}function compare(a,op,b){if(op==='=')return String(a).toLowerCase()===String(b).toLowerCase();if(op==='>')return +a>+b;if(op==='<')return +a<+b;if(op==='>=')return +a>=+b;if(op==='<=')return +a<=+b;if(op==='!='||op==='<>')return String(a).toLowerCase()!==String(b).toLowerCase();return false}function applyWhere(rows,w,t){if(!w)return rows;let m=w.match(/^(\w+)\s*(>=|<=|!=|<>|=|>|<)\s*(.+)$/i);if(!m)throw Error('WHERE inválido.');let[,c,op,val]=m;ensureColumn(t,c);return rows.filter(r=>compare(r[c],op,parseValue(val)))}function splitList(s){let a=[],cur='',q=null,d=0;for(let ch of s){if(ch==="'"||ch==='"')q=q===ch?null:(!q?ch:q);if(!q&&ch==='(')d++;if(!q&&ch===')')d--;if(ch===','&&!q&&d===0){a.push(cur.trim());cur=''}else cur+=ch}if(cur.trim())a.push(cur.trim());return a}function evalExpr(expr,row,t){let e=expr;getColumns(t).forEach(c=>e=e.replaceAll(new RegExp(`\\b${c}\\b`,'g'),row[c]));return Number(Function(`return (${e})`)().toFixed(4))}function parseItem(s){let a=s.match(/^(.+?)\s+as\s+(\w+)$/i),expr=a?a[1].trim():s.trim(),alias=a?a[2]:expr,agg=expr.match(/^(count|sum|avg|min|max)\s*\(\s*(\*|\w+)\s*\)$/i);return{expr,alias,agg:agg?agg[1].toLowerCase():null,col:agg?agg[2]:null,isExpr:!agg&&/[+\-*/]/.test(expr)}}function aggregate(fn,rows,col){if(fn==='count')return rows.length;let vals=rows.map(r=>+r[col]).filter(v=>!Number.isNaN(v));if(fn==='sum')return vals.reduce((a,b)=>a+b,0);if(fn==='avg')return +(vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(2);if(fn==='min')return Math.min(...vals);if(fn==='max')return Math.max(...vals)}

/* Core Engine Exec */
function executeSql(raw){let sql=normalize(raw);if(!sql)throw Error('Digite uma consulta SQL.');let cmd=sql.split(/\s+/)[0].toLowerCase();if(cmd==='select')return executeSelect(sql);if(cmd==='update')return executeUpdate(sql);if(cmd==='delete')return executeDelete(sql);throw Error('Comando inválido.')}function executeSelect(sql){let m=sql.match(/^select\s+(.+?)\s+from\s+(\w+)(?:\s+where\s+(.+?))?(?:\s+group\s+by\s+(\w+))?(?:\s+order\s+by\s+(\w+)(?:\s+(asc|desc))?)?(?:\s+limit\s+(\d+))?$/i);if(!m)throw Error('SELECT inválido.');let[,colsRaw,t,where,groupBy,order,dir,limit]=m;ensureTable(t);let rows=applyWhere([...database[t]],where,t),items=splitList(colsRaw).map(parseItem),out;if(groupBy){ensureColumn(t,groupBy);let map=new Map();rows.forEach(r=>{let k=r[groupBy];if(!map.has(k))map.set(k,[]);map.get(k).push(r)});out=[...map.entries()].map(([k,rs])=>{let o={};items.forEach(i=>o[i.alias]=i.agg?aggregate(i.agg,rs,i.col):k);return o})}else if(items.some(i=>i.agg)){let o={};items.forEach(i=>o[i.alias]=aggregate(i.agg,rows,i.col));out=[o]}else if(colsRaw.trim()==='*'){out=rows}else{out=rows.map(r=>{let o={};items.forEach(i=>{if(i.isExpr)o[i.alias]=evalExpr(i.expr,r,t);else{ensureColumn(t,i.expr);o[i.alias]=r[i.expr]}});return o})}if(order)out.sort((a,b)=>a[order]>b[order]?(dir?.toLowerCase()==='desc'?-1:1):a[order]<b[order]?(dir?.toLowerCase()==='desc'?1:-1):0);if(limit)out=out.slice(0,+limit);activeTable=t;return{message:`SELECT executado com sucesso. Retornou ${out.length} linha(s).`,rows:out,tableName:t}}function executeUpdate(sql){let m=sql.match(/^update\s+(\w+)\s+set\s+(\w+)\s*=\s*(.+?)\s+where\s+(.+)$/i);if(!m)throw Error('UPDATE inválido ou sem WHERE.');let[,t,c,v,w]=m;ensureTable(t);ensureColumn(t,c);let rows=applyWhere(database[t],w,t);rows.forEach(r=>r[c]=/[+\-*/]/.test(v)?evalExpr(v,r,t):parseValue(v));activeTable=t;return{message:`UPDATE executado: ${rows.length} linha(s) afetada(s).`,rows:database[t],tableName:t}}function executeDelete(sql){let m=sql.match(/^delete\s+from\s+(\w+)\s+where\s+(.+)$/i);if(!m)throw Error('DELETE inválido ou sem WHERE.');let[,t,w]=m;ensureTable(t);let rows=applyWhere(database[t],w,t);database[t]=database[t].filter(r=>!rows.includes(r));activeTable=t;return{message:`DELETE executado: ${rows.length} linha(s) removida(s).`,rows:database[t],tableName:t}}

/* UI Grid Renderers */
function renderTable(rows,target,count){if(!rows||!rows.length){target.innerHTML='<div style="padding:12px; color:var(--text-muted);">Nenhum dado retornado.</div>';if(count)count.textContent='0 linhas';return}let cols=Object.keys(rows[0]);let html='<table><thead><tr>'+cols.map(c=>`<th>${escapeHtml(c)}</th>`).join('')+'</tr></thead><tbody>';rows.forEach(r=>html+='<tr>'+cols.map(c=>`<td>${escapeHtml(r[c]??'')}</td>`).join('')+'</tr>');target.innerHTML=html+'</tbody></table>';if(count)count.textContent=`${rows.length} linha(s)`}

/* Renderização Fixa da Árvore (Sempre Aberta) */
function renderTree(){
  let tree=$('databaseTree');
  tree.innerHTML='';
  Object.keys(database).forEach(t=>{
    let node=document.createElement('div');
    node.className='db-node';
    let btn=document.createElement('button');
    btn.type='button';
    btn.className='db-table-btn';
    btn.innerHTML=`<span style="display:flex; align-items:center; gap:8px;">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line></svg>
      ${escapeHtml(t)}</span><span class="db-count">${database[t].length}</span>`;
    
    btn.onclick=()=>{
      activeTable=t;
      liveActiveTable=t;
      setActiveTab('playground');
      $('playgroundEditor').value=`SELECT * FROM ${t};`;
      runPlayground(); 
    };

    let cols=document.createElement('div');
    cols.className='db-columns'; 
    getColumns(t).forEach(c=>{
      let line=document.createElement('div');
      line.className='db-col';
      line.innerHTML=`<span>${escapeHtml(c)}</span><span class="db-type">${columnTypes[t]?.[c]||'varchar'}</span>`;
      cols.appendChild(line);
    });
    node.appendChild(btn);
    node.appendChild(cols);
    tree.appendChild(node);
  });
}

/* Renderizador do Visualizador Geral */
function renderLiveViewer(){
  let tabs=$('liveTableTabs');
  tabs.innerHTML='';
  Object.keys(database).forEach(t=>{
    let btn=document.createElement('button');
    btn.type='button';
    btn.className='live-tab-btn '+(t===liveActiveTable?'active':'');
    btn.textContent=`${t} (${database[t].length})`;
    btn.onclick=()=>{ liveActiveTable=t; renderLiveViewer(); };
    tabs.appendChild(btn);
  });
  renderTable(database[liveActiveTable],$('liveTableResult'),null);
}

function updateGlobalViews(){
  renderTree();
  renderLiveViewer();
}

function setActiveTab(tab){
  document.querySelectorAll('.tab-btn').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
  document.querySelectorAll('.tab-view').forEach(v=>v.classList.toggle('active',(tab==='lessons'&&v.id==='lessonsView')||(tab==='playground'&&v.id==='playgroundView')||(tab==='challenges'&&v.id==='challengesView')));
}

/* Tab Workflows */
function renderLessons(){let list=$('lessonList');list.innerHTML='';lessons.forEach((l,i)=>{let b=document.createElement('button');b.type='button';b.className='lesson-btn '+(i===currentLesson?'active':'');b.textContent=`${doneLessons.has(i)?'✓':'○'} ${i+1}. ${l.title}`;b.onclick=()=>{currentLesson=i;showLesson();renderLessons()};list.appendChild(b)});$('lessonScore').textContent=`${doneLessons.size}/${lessons.length}`}
function showLesson(){let l=lessons[currentLesson];$('lessonTitle').textContent=l.title;$('lessonDescription').textContent=l.description;$('lessonContent').textContent=l.content;$('lessonChallenge').textContent=l.challenge;$('sqlEditor').value=l.starter;setFeedback($('lessonFeedback'),'Pronto para execução.','')}
function runLesson(){try{let r=executeSql($('sqlEditor').value);renderTable(r.rows,$('lessonResultTable'),$('lessonRowCount'));if(lessons[currentLesson].expected.test($('sqlEditor').value)){doneLessons.add(currentLesson);setFeedback($('lessonFeedback'),'Lição concluída! ' + r.message,'ok')}else setFeedback($('lessonFeedback'),'Executou, mas ainda não atingiu o objetivo proposto.','');renderLessons();updateGlobalViews()}catch(e){setFeedback($('lessonFeedback'),e.message,'error')}}

function renderChallenges(){let list=$('challengeList');list.innerHTML='';challenges.forEach((c,i)=>{let b=document.createElement('button');b.type='button';b.className='lesson-btn '+(i===currentChallenge?'active':'');b.textContent=`${doneChallenges.has(i)?'✓':'○'} ${i+1}. ${c.title}`;b.onclick=()=>{currentChallenge=i;showChallenge();renderChallenges()};list.appendChild(b)});$('challengeScore').textContent=`${doneChallenges.size}/${challenges.length}`}
function showChallenge(){let c=challenges[currentChallenge];$('challengeTitle').textContent=c.title;$('challengeDifficulty').textContent="Nível: " + c.difficulty;$('challengePrompt').textContent=c.prompt;$('challengeGoal').textContent=c.goal;$('challengeEditor').value=c.starter;setFeedback($('challengeFeedback'),'Aguardando sua query.','')}
function runChallenge(){try{let c=challenges[currentChallenge];database=clone(initialDatabase);let user=executeSql($('challengeEditor').value);database=clone(initialDatabase);let expected=executeSql(c.expected);renderTable(user.rows,$('challengeResultTable'),$('challengeRowCount'));if(JSON.stringify(user.rows)===JSON.stringify(expected.rows)){doneChallenges.add(currentChallenge);setFeedback($('challengeFeedback'),'Correto! Desafio concluído com sucesso.','ok')}else setFeedback($('challengeFeedback'),'Resultado diferente do esperado. Verifique os critérios.','error');database=clone(initialDatabase);liveActiveTable=user.tableName||liveActiveTable;updateGlobalViews();renderChallenges()}catch(e){setFeedback($('challengeFeedback'),e.message,'error')}}

function runPlayground(){try{let r=executeSql($('playgroundEditor').value);renderTable(r.rows,$('playgroundResultTable'),$('playgroundRowCount'));setFeedback($('playgroundFeedback'), r.message,'ok');if(r.tableName)liveActiveTable=r.tableName;updateGlobalViews()}catch(e){setFeedback($('playgroundFeedback'),e.message,'error')}}

/* Setup Listeners */
function download(name,obj){let a=document.createElement('a');let url=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
function importDb(file){let r=new FileReader();r.onload=e=>{let parsed=JSON.parse(e.target.result);database=parsed.tables||parsed;liveActiveTable=Object.keys(database)[0]||'clientes';updateGlobalViews();setFeedback($('playgroundFeedback'),'Database importada com sucesso.','ok')};r.readAsText(file)}

document.querySelectorAll('.tab-btn').forEach(b=>b.onclick=()=>setActiveTab(b.dataset.tab));
function renderPreparations(){
  let list=$('preparationList');
  if(!list)return;
  list.innerHTML='';
  preparations.forEach((p)=>{
    let b=document.createElement('button');
    b.type='button';
    b.className='quick-query preparation-btn';
    b.title=p.description||'';
    b.innerHTML=`<strong>${escapeHtml(p.title)}</strong><span class="prep-meta">${escapeHtml(p.level||'Preparação')} · ${escapeHtml(p.description||'')}</span>`;
    b.onclick=()=>{
      $('playgroundEditor').value=p.query;
      runPlayground();
    };
    list.appendChild(b);
  });
}

$('runBtn').onclick=runLesson;
$('hintBtn').onclick=()=>setFeedback($('lessonFeedback'),lessons[currentLesson].hint,'');
$('playgroundRunBtn').onclick=runPlayground;
$('playgroundClearBtn').onclick=()=>{ $('playgroundEditor').value=''; $('playgroundResultTable').innerHTML=''; $('playgroundRowCount').textContent='0 linhas'; setFeedback($('playgroundFeedback'),'Editor limpo.','');};
$('playgroundResetBtn').onclick=()=>{database=clone(initialDatabase);liveActiveTable='clientes';updateGlobalViews();setFeedback($('playgroundFeedback'),'Banco de dados restaurado.','ok')};
$('challengeRunBtn').onclick=runChallenge;
$('challengeHintBtn').onclick=()=>setFeedback($('challengeFeedback'),challenges[currentChallenge].hint,'');
$('challengeNextBtn').onclick=()=>{currentChallenge=(currentChallenge+1)%challenges.length;showChallenge();renderChallenges()};
$('refreshTreeBtn').onclick=updateGlobalViews;
$('exportDbBtn').onclick=()=>download('postgres_lab_database.json',{tables:database,columnTypes});
$('importDbBtn').onclick=()=>$('importDbInput').click();
$('importDbInput').onchange=e=>{let f=e.target.files?.[0];if(f)importDb(f)};

// Nova Função para Ocultar/Mostrar o Painel Inferior
let isLivePanelCollapsed = false;
$('toggleLivePanelBtn').onclick = () => {
  isLivePanelCollapsed = !isLivePanelCollapsed;
  $('workspaceShell').classList.toggle('panel-collapsed', isLivePanelCollapsed);
  $('toggleLivePanelBtn').textContent = isLivePanelCollapsed ? '▲' : '▼';
};

// Inicialização
updateGlobalViews();
renderPreparations();
renderLessons(); showLesson();
renderChallenges(); showChallenge();
setActiveTab('playground');
runPlayground();