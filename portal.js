'use strict';
const $=id=>document.getElementById(id), app=$('app'),cfg=window.config,demo=!!cfg.demo;
const services=[
['Estratégia digital','Diagnóstico de perfil com plano de ação, consultoria de até 60 minutos ou calendário editorial de 30 dias.','Qual perfil quer analisar? Que dificuldade gostaria de resolver e o que já tentou?'],
['Criação de Instagram','Bio, foto com a marca existente, destaques e três publicações iniciais.','O perfil já existe? O que precisa aparecer nas três primeiras publicações?'],
['Gestão de redes sociais','Planejamento, legendas, programação e relatório. Os planos Essencial, Estratégica e Completa incluem 6, 8 ou 12 conteúdos de feed e 4, 8 ou 12 stories por mês, respectivamente. Os Reels entram no total do feed. A captação presencial é orçada à parte. Para atendimento remoto, podemos combinar peças estáticas.','Quais canais, frequência e formatos prefere? Quem vai aprovar os conteúdos?'],
['Design e manual de marca','Pacotes de 5, 10 ou 15 artes, templates editáveis e manuais para identidades visuais existentes.','Quantas peças e quais formatos precisa? Já tem logo, cores e fontes definidas?'],
['Vídeos, campanhas e lançamentos','Planejamento, roteiros, captação presencial em Fortaleza e edição de vídeos curtos. Trabalho com comunicação orgânica, sem gestão de tráfego pago.','Quando e onde será a captação? Quem vai aparecer e quantos vídeos você precisa?'],
['Sites, catálogos e Link na Bio','Landing pages, sites institucionais, portfólios, catálogos com pedidos por WhatsApp e páginas de links personalizadas. Domínio, hospedagem e licenças são cobrados separadamente.','Quais páginas, botões, produtos ou integrações precisa? Informe links de destino e se já possui domínio.'],
['Cobertura de eventos','Captação e stories em tempo real. A proposta detalha a duração da cobertura e os custos de deslocamento.','Informe data, endereço, horários, momentos principais e restrições de imagem. Quem aprova os stories?']];
const fields={marca:'Nome da marca e segmento',contato:'Seu nome, cidade e contato',links:'Site e redes sociais',publico:'O que você oferece e para quem?',objetivo:'O que quer alcançar? Como vamos medir o resultado?',prazo:'Prazo desejado',orcamento:'Faixa de orçamento (opcional)',voz:'Tom de voz, referências e materiais autorizados (links)'};
let token='',brief=null,items=[],busy=false;
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const ready=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(cfg.url)&&cfg.key.startsWith('sb_publishable_');
const notify=s=>{if($('msg'))$('msg').textContent=s};
async function api(path,body,method='POST'){
 const headers={'Content-Type':'application/json',apikey:cfg.key};
 if(token)headers.Authorization='Bearer '+token;
 if(path.startsWith('/rest'))headers.Prefer='return=representation';
 const r=await fetch(cfg.url+path,{headers,method,body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(20000)});
 if(r.status===429)throw Error('Aguarde um pouco antes de tentar de novo.');
 if(!r.ok)throw Error(r.status===401?'Acesso inválido ou expirado. Entre novamente.':'Não foi possível concluir. Confira os dados ou contate Ellen.');
 return r.status===204?null:r.json()
}
async function run(fn){if(busy)return;busy=true;notify('Aguarde…');try{await fn()}catch(e){notify(e instanceof TypeError?'Confira a conexão e tente de novo.':e.message)}finally{busy=false}}
function home(){
 app.innerHTML='<div class="hero"><h1>Para marcas<br>que querem ser<br>lembradas.</h1><p>Sou Ellen de Sousa. Planejo sua comunicação, produzo conteúdo e crio sites para aproximar sua marca das pessoas.</p><a class="btn" href="#servicos">Conhecer serviços ↓</a></div><section id="servicos"><h2>Como posso ajudar?</h2>'+services.map(([s,d])=>'<details><summary>'+s+'</summary><p>'+d+'</p></details>').join('')+'<p>Orçamentos personalizados sob consulta. Pagamento por Pix ou cartão.</p>'+(/^55\d{10,11}$/.test(cfg.whatsapp)?'<a class="btn" href="https://wa.me/'+cfg.whatsapp+'">Solicitar orçamento ↗</a>':'')+'</section>';
 if(location.hash==='#servicos')$('servicos').scrollIntoView();else scrollTo(0,0)
}
function login(modo='entrar',endereco=''){
 if(demo||!ready)return loginAnterior();
 const normal=modo==='entrar', definir=modo==='senha', validar=modo==='codigo';
 const titulo=normal?'Área do cliente':definir?'Defina sua senha':validar?'Confirme seu e-mail':'Criar ou recuperar senha';
 const dica=normal?'Entre com seu e-mail cadastrado e sua senha.':definir?'Use pelo menos 12 caracteres e escolha uma senha exclusiva para este site.':validar?'Se o e-mail estiver cadastrado, digite o código recebido. Confira também o spam.':'Enviaremos um código para confirmar sua identidade. Nos próximos acessos, basta usar sua senha.';
 const acao=normal?'Entrar':definir?'Salvar senha e entrar':validar?'Confirmar código':'Receber código';
 app.innerHTML='<section class="card login"><h1>'+titulo+'</h1><p>'+dica+'</p><form id="auth" method="post"><label>E-mail<input name="email" type="email" autocomplete="username" required '+(definir||validar?'readonly':'')+'></label>'+
 (normal?'<label>Senha<input name="password" type="password" autocomplete="current-password" required></label>':'')+
 (validar?'<label>Código do e-mail<input name="code" inputmode="numeric" autocomplete="one-time-code" required></label>':'')+
 (definir?'<label>Nova senha<input type="password" name="password" minlength="12" autocomplete="new-password" required></label><label>Confirme a senha<input type="password" name="repeat" minlength="12" autocomplete="new-password" required></label>':'')+
 '<button style="width:100%">'+acao+'</button></form><p role="status" id="msg"></p><button class="alt" style="width:100%" id="trocar">'+(normal?'Criar ou recuperar senha':'Voltar ao login')+'</button></section>';
 const f=$('auth'); f.elements.email.value=endereco;
 $('trocar').onclick=()=>{if(busy)return;if(token)return sair();login(normal?'recuperar':'entrar',f.elements.email.value.trim())};
 f.onsubmit=e=>{e.preventDefault();run(async()=>{
 const email=f.elements.email.value.trim(),password=f.elements.password?.value;
 if(definir&&password!==f.elements.repeat.value)return notify('As senhas não coincidem. Confira os dois campos.');
 if(definir&&password.trim().length<12)return notify('Use pelo menos 12 caracteres sem contar espaços nas pontas.');
 try{
 if(modo==='recuperar'){
  await api('/auth/v1/otp',{email,create_user:false});
  if(f.isConnected)login('codigo',email);return
 }
 if(definir){
  if(!token)return login();
  await api('/auth/v1/user',{password},'PUT');
  if(!f.isConnected)return;
  f.reset();notify('Senha salva. Abrindo sua conta…');return await abrirConta()
 }
 const auth=normal?await api('/auth/v1/token?grant_type=password',{email,password}):await api('/auth/v1/verify',{email,token:f.elements.code.value.trim(),type:'email'});
 if(!f.isConnected)return;
 if(!auth?.access_token)throw Error('Sessão indisponível.');
 token=auth.access_token;f.reset();
 if(normal)return await abrirConta();
 return login('senha',email)
 }catch(err){
 if(!f.isConnected)return;
 if(err instanceof TypeError||err.name==='TimeoutError')return notify('Confira sua conexão e tente novamente.');
 if(err.message.includes('Aguarde um pouco'))return notify(err.message);
 notify(normal?'Confira o e-mail e a senha. No primeiro acesso, escolha Criar ou recuperar senha.':validar?'Código inválido ou expirado. Confira o código ou solicite outro.':definir?'Não foi possível salvar. Tente uma senha diferente ou volte ao login para pedir outro código.':'Não foi possível solicitar o código. Confira o convite e tente novamente em instantes.')
 }
 })}
}
function loginAnterior(){
 app.innerHTML='<section class="card login"><h1>Área do cliente</h1>'+(demo?'<p>Demonstração com dados fictícios. As respostas ficam apenas na memória desta aba até sair ou recarregar. Não use dados reais.</p><button id="enter">Explorar como cliente</button>':'<p>O acesso privado ainda não foi configurado.</p>')+'<p role="status" id="msg"></p></section>';
 if(demo){$('enter').onclick=()=>{token='demo';items=[{id:'1',titulo:'Post de apresentação',descricao:'Texto para revisão — Conheça a coleção de verão da nossa loja.'}];dashboard()};return}
 if(!ready)return;
}

// O banco valida a identidade em cada chamada. Nenhuma chave administrativa no navegador.
let perfil='';
function sair(){
 $('financeiro')?.remove();
 if(token&&!demo)api('/auth/v1/logout').catch(()=>{});
 token='';perfil='';brief=null;items=[];
 if(location.hash==='#cliente') login();
 scrollTo(0,0)
}
async function abrirConta(){
 try{
  perfil=await api('/rest/v1/rpc/ellen_acesso',{});
  if(location.hash!=='#cliente')return sair();
  if(perfil==='admin')return await painel();
  if(perfil!=='cliente'){sair();return notify('Acesso restrito. Solicite a liberação do cadastro a Ellen.')}
  const [bs,as]=await Promise.all(['briefings','aprovacoes'].map(t=>api('/rest/v1/'+t+'?select=*',null,'GET')));
  if(location.hash!=='#cliente')return sair();
  brief=bs[0];items=as;dashboard()
 }catch(e){sair();notify('Não foi possível validar as permissões da conta. Confira a configuração do painel com Ellen.')}
}
const gerir=(acao,dados={})=>api('/rest/v1/rpc/ellen_painel',{acao,dados});
const reais=n=>Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const linkSeguro=u=>/^https:\/\/[^\s]+$/i.test(u||'')?'<a style="text-decoration:underline" target="_blank" rel="noopener noreferrer" href="'+esc(u)+'">Abrir link ↗</a>':'';
async function painel(selecionado='',aviso=''){
 const sessao=token;
 const atual=()=>sessao===token&&perfil==='admin'&&location.hash==='#cliente';
 const clientes=await gerir('clientes');
 const c=clientes.find(x=>x.conta===selecionado||x.email===selecionado)||clientes[0];
 const cliente=c?.conta;
 const info=c?await gerir('consultar',{cliente}):null;
 if(!atual())return;
 const bloco=(titulo,corpo,aberto=false)=>'<details '+(aberto?'open':'')+'><summary>'+titulo+'</summary>'+corpo+'</details>';
 const opcoes=clientes.map(x=>'<option value="'+esc(x.conta)+'" '+(x===c?'selected':'')+'>'+esc(x.nome)+(x.ativo?'':' · suspenso')+'</option>').join('');
 const cadastro='<form id="cad"><p>Informe o e-mail do cliente. Endereços novos receberão um convite. Para atualizar uma marca, repita o e-mail cadastrado.</p><label>Marca ou cliente<input name="nome" required maxlength="100"></label><label>E-mail do cliente<input type="email" name="email" required></label><button>Salvar cliente</button></form>';
 app.innerHTML='<section class="card" style="overflow-wrap:anywhere"><div class="bar"><strong>✳ &nbsp; GESTÃO PRIVADA</strong><button class="alt" id="exit">Sair</button></div><h1>Meus clientes</h1><p>'+clientes.filter(x=>x.ativo).length+' com acesso ativo · '+clientes.filter(x=>!x.ativo).length+' com acesso suspenso</p><p role="status" id="msg"></p>'+bloco('Cadastrar ou atualizar cliente',cadastro,!c)+(c?'<label>Selecionar cliente<select id="escolha">'+opcoes+'</select></label><div id="ficha"></div>':'<p>Cadastre o primeiro cliente para gerenciar projetos, contratos e pagamentos.</p>')+'</section>';
 $('exit').onclick=()=>{if(!busy)sair()};notify(aviso); botaoFin(clientes);
 const refazer=async (id,texto)=>{if(!atual())return;try{await painel(id,texto);scrollTo(0,0)}catch(e){sair();notify('Entre novamente para conferir o resultado.')}};
 const enviar=(id,fn)=>{$(id).onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));run(()=>fn(d))}};
 enviar('cad',async d=>{
  if(!d.nome.trim())return notify('Informe o nome da marca.');
  const mail=d.email.trim().toLowerCase(),marca=d.nome.trim();
  if(!confirm('Salvar '+marca+' com o e-mail '+mail+'? Se for uma conta nova, enviaremos um convite para esse endereço.'))return;
  const vincular=()=>api('/rest/v1/rpc/ellen_vincular',{mail,marca});
  let estado=await vincular(),convidado=false;
  if(estado==='novo'){
   try{await api('/functions/v1/convidar-cliente',{email:mail});convidado=true;estado=await vincular()}
   catch(e){return notify(convidado?'Convite enviado. Salve o mesmo e-mail novamente para concluir o cadastro.':'Não foi possível confirmar o convite. Confira o endereço e tente salvar novamente.')}
  }
  if(estado==='titular')return notify('Sua conta de gestão não pode ser usada como cliente.');
  if(!['salvo','pendente'].includes(estado))return notify('Confira o nome e o e-mail do cliente.');
  await refazer(mail,convidado?'Convite enviado para '+mail+'. O acesso depende da confirmação do e-mail.':estado==='pendente'?'Cadastro salvo. Falta confirmar o e-mail.':'Cadastro salvo.')
 });
 if(!c)return;
 $('escolha').onchange=e=>{if(busy){e.target.value=cliente;return}run(()=>refazer(e.target.value,''))};
 const {brief:b,materiais,registros}=info;
 const resposta=(k,label)=>b?.[k]?'<strong>'+esc(label)+'</strong><p>'+esc(b[k])+'</p>':'';
 const ficha=b?'<article>'+Object.entries(fields).map(([k,v])=>resposta(k,v)).join('')+services.map(([s],i)=>resposta('det'+i,s)).join('')+'</article>':'<p>Nenhum briefing enviado. Os rascunhos ficam com o cliente.</p>';
 const campoLink='<label>Link HTTPS (opcional)<input type="url" name="link" maxlength="1600" pattern="https://.+" placeholder="https://"></label>';
 const titulo='<label>Título<input name="titulo" maxlength="180" required></label>';
 const materiaisHTML=(c.ativo?'<form id="mat">'+titulo+'<label>Descrição<textarea maxlength="4000" name="descricao"></textarea></label>'+campoLink+'<p>Confira o acesso ao link antes de publicar. O material ficará disponível na área deste cliente.</p><button>Publicar para aprovação</button></form>':'<p>Acesso suspenso.</p>')+materiais.map(m=>'<article><strong>'+esc(m.titulo)+'</strong><p>'+esc(m.descricao)+'</p>'+linkSeguro(m.link)+'<p>'+esc(m.decisao||'Aguardando decisão')+'</p><p>'+esc(m.comentario)+'</p></article>').join('');
 const total=t=>registros.reduce((s,r)=>s+(r.feito&&r.tipo===t?Number(r.valor):0),0);
 const gestao='<p>Visível só para você. Use a aba Financeiro para lançar receitas e despesas.</p><form id="reg"><label>Tipo<select name="tipo" id="tipo"><option>Entrega</option><option>Contrato</option></select></label>'+titulo+'<label>Prazo ou vencimento<input type="date" name="prazo" required></label><label id="dinheiro" hidden>Valor em reais<input id="valor" type="number" name="valor" min="0.01" step="0.01" max="9999999999.99"></label>'+campoLink+'<button>Registrar</button></form>'+registros.map((r,i)=>'<article><small>'+esc(r.tipo)+' · '+esc(r.prazo.split('-').reverse().join('/'))+' · '+(r.feito?'Concluído':'Em aberto')+'</small><h3>'+esc(r.titulo)+'</h3><div class="bar">'+(r.valor?'<strong>'+reais(r.valor)+'</strong>':'')+linkSeguro(r.link)+'<button class="alt" data-estado="'+i+'">'+(r.feito?'Reabrir':r.tipo==='Receita'?'Marcar como recebido':r.tipo==='Despesa'?'Marcar como pago':'Concluir')+'</button></div></article>').join('');
 $('ficha').innerHTML='<div class="bar"><p><strong>'+esc(c.nome)+'</strong><br>'+esc(c.email)+'</p><button id="acesso" class="alt">'+(c.ativo?'Suspender acesso':'Reativar acesso')+'</button></div>'+bloco('Briefing',ficha,true)+bloco('Aprovações · '+materiais.length,materiaisHTML)+bloco('Entregas e contratos',gestao)+'<button id="atualizar" class="alt">Atualizar ficha</button>';
 $('atualizar').onclick=()=>run(()=>refazer(cliente,''));
 $('tipo').onchange=()=>{const financeiro=['Receita','Despesa'].includes($('tipo').value);$('dinheiro').hidden=!financeiro;$('valor').required=financeiro};
 const mudar=async(acao,d,msg)=>{await gerir(acao,{...d,cliente});await refazer(cliente,msg)};
 $('acesso').onclick=()=>{if(confirm((c.ativo?'Suspender':'Reativar')+' o acesso de '+c.email+'?'))run(()=>mudar('acesso',{ativo:!c.ativo},'Acesso atualizado.'))};
 if(c.ativo)enviar('mat',d=>{if(confirm('Publicar para '+c.nome+' ('+c.email+')?'))return mudar('material',d,'Material disponível na área do cliente.')});
 enviar('reg',d=>mudar('registro',d,'Registro salvo.'));
 document.querySelectorAll('[data-estado]').forEach(el=>el.onclick=()=>{const r=registros[Number(el.dataset.estado)];run(()=>mudar('estado',{id:r.id,feito:!r.feito},'Status atualizado.'))});
}
function dashboard(){
 const data=brief?.respostas||{},locked=!!brief?.enviado;
 app.innerHTML=(demo?'<div class="notice">Demonstração local · Use dados fictícios</div>':'')+'<section class="card"><div class="bar"><strong>Área do cliente</strong><button class="alt" id="exit">Sair</button></div><h2>Meu briefing</h2><p>Preencha os campos com * e escolha os serviços. Compartilhe apenas links autorizados. Nunca informe senhas.</p><progress id="progress" max="100"></progress> <small id="count"></small><form id="brief"><fieldset '+(locked?'disabled':'')+'>'+Object.entries(fields).map(([k,label])=>'<label>'+label+(['marca','contato','publico','objetivo'].includes(k)?' *':'')+'<textarea name="'+k+'" maxlength="1600" '+(['marca','contato','publico','objetivo'].includes(k)?'required':'')+'>'+esc(data[k])+'</textarea></label>').join('')+'<h3>Serviços *</h3>'+services.map(([s,,q],i)=>'<label><input style="display:inline;width:auto" type="checkbox" name="s'+i+'" '+(data['s'+i]?'checked':'')+'> '+s+'</label><div id="q'+i+'"><label>'+q+' *<textarea name="det'+i+'" maxlength="1600">'+esc(data['det'+i])+'</textarea></label></div><br>').join('')+'</fieldset>'+(locked?'<strong>Briefing enviado. Para alterar, fale com Ellen.</strong>':'<div class="bar"><button type="button" class="alt" id="save">Salvar rascunho</button><button>Enviar briefing</button></div>')+'</form><p id="msg" role="status"></p><h2 id="reviews">Aprovações</h2><div id="list"></div></section>';
 $('exit').onclick=()=>{if(!busy)sair()};
 if(!demo)botaoFin(null);
 const f=$('brief');
 function sync(){let selected=0;services.forEach((_,i)=>{const active=f.elements['s'+i].checked;selected+=Number(active);$('q'+i).hidden=!active;f.elements['det'+i].disabled=!active;f.elements['det'+i].required=active});
 const req=[...f.querySelectorAll('[required]')];const n=Math.round(100*(req.filter(x=>x.value.trim()).length+Number(!!selected))/(req.length+1));$('progress').value=n;$('count').textContent=n+'% dos campos obrigatórios';return selected}
 sync();f.oninput=sync;
 function save(enviado){run(async()=>{
 if(enviado&&(!sync()||[...f.querySelectorAll('[required]')].some(x=>!x.value.trim())))return notify('Escolha um serviço e preencha os campos obrigatórios.');
 if(enviado&&!confirm('Enviar o briefing? Depois do envio, a edição ficará bloqueada.'))return notify('Envio cancelado.');
 const row={respostas:Object.fromEntries(new FormData(f)),enviado};
 const saved=demo?row:(await api('/rest/v1/briefings'+(brief?'?enviado=eq.false':''),row,brief?'PATCH':'POST'))[0];
 if(!saved)throw Error('Atualização não confirmada. Entre novamente.');
 brief=saved;if(enviado)dashboard();notify(enviado?'Envio confirmado.':'Rascunho salvo.')
 })}
 if(!locked){$('save').onclick=()=>save(false);f.onsubmit=e=>{e.preventDefault();save(true)}}
 if(!items.length)$('list').textContent='Nenhum material para revisar no momento.';
 items.forEach(it=>{
 const a=document.createElement('article');$('list').append(a);
 a.innerHTML='<h3>'+esc(it.titulo)+'</h3><p>'+esc(it.descricao)+'</p>'+(/^https:\/\//.test(it.link)?'<a target="_blank" rel="noopener noreferrer" href="'+esc(it.link)+'">Ver material ↗</a>':'')+(it.decisao?'<strong> '+esc(it.decisao)+'</strong><p>'+esc(it.comentario)+'</p>':'<label>Comentários<textarea maxlength="2000"></textarea></label><div class="bar"><button>Aprovar</button><button class="alt">Pedir ajustes</button></div><p role="status"></p>');
 a.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{const comentario=a.querySelector('textarea').value.trim(),decisao=i?'Ajustes solicitados':'Aprovado';if(i&&!comentario){a.lastChild.textContent='Descreva o ajuste desejado.';return}if(!confirm('Confirmar sua decisão?'))return;run(async()=>{const row={decisao,comentario};if(!demo&&!(await api('/rest/v1/aprovacoes?id=eq.'+encodeURIComponent(it.id),row,'PATCH')).length)throw Error('Revise o status entrando novamente.');Object.assign(it,row);a.querySelector('label').remove();a.querySelector('.bar').remove();a.lastChild.textContent=decisao+(comentario?' — '+comentario:'');notify('Decisão registrada.')})})
 })
}
function route(){$('financeiro')?.remove();if(token)sair();if(location.hash==='#cliente'){login();scrollTo(0,0)}else home()}
window.onhashchange=route;route()


// Os valores financeiros são inteiros em centavos. O banco aplica o perfil em cada operação.
function botaoFin(clientes){
 const abrir=document.createElement('button');
 abrir.textContent=clientes?'Financeiro':'Meus pagamentos';
 abrir.className='alt';abrir.id='irFin';
 $('exit').before(abrir);
 abrir.onclick=()=>{if(!busy&&!$('financeiro')) financeiro(clientes)};
}
function financeiro(clientes){
 const admin=!!clientes,sessao=token, moeda=n=>reais(n/100), data=s=>s.slice(0,10).split('-').reverse().join('/');
 const rpc=(acao,dados={})=>api('/rest/v1/rpc/ellen_financeiro',{acao,dados});
 const dlg=document.createElement('dialog');dlg.id='financeiro';dlg.setAttribute('aria-label','Financeiro');
 dlg.innerHTML=`<style>
 #financeiro{width:min(1050px,96%);height:92dvh;max-height:96dvh;overflow:auto;border:0;border-radius:20px;color:#302124;background:#fffcf8;padding:0;overflow-wrap:anywhere}
 #financeiro::backdrop{background:#281014ae}#financeiro .cab{position:sticky;top:0;background:#861b2a;color:white;padding:16px 4%;z-index:2}
 #financeiro .cab button{background:white;color:#861b2a}#financeiro .miolo{padding:0 4% 36px}
 #financeiro button{padding:9px 15px;font-size:14px}#financeiro .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,185px),1fr));gap:12px;align-items:end}
 #financeiro .nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:10px;margin:20px 0}
 #financeiro .num{padding:16px;border-radius:14px;background:#f4e9df}#financeiro .num b{font-size:21px;display:block;color:#721827}
 #financeiro .num:last-child{background:#302124;color:white}#financeiro .num:last-child b,#financeiro .num:last-child small{color:white}
 #financeiro .num small{font-size:13px}#financeiro summary{font-size:17px;letter-spacing:-.02em}
 #financeiro details{padding:16px 0}#financeiro .line{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between}
 #financeiro .badge{color:#861b2a;background:#f9e5e5;padding:4px 10px;font-size:13px;border-radius:15px}#financeiro .pago{background:#dcefe5;color:#205638}
 #financeiro form{background:#f7f0e9;padding:18px;border-radius:12px;margin:12px 0}#financeiro input,#financeiro select{min-width:0;max-width:100%;margin:4px 0 8px}
 #financeiro .miolo label{font-size:14px}#financeiro .mov{padding:14px 0;border-bottom:1px dotted #cebfb6}#financeiro h2{margin:18px 0}
 #financeiro .link{background:none;color:#861b2a;text-decoration:underline;padding:6px}#finAviso{margin:0;font-size:14px}#finAviso:not(:empty){padding-top:7px}
 @media(max-width:530px){#financeiro .nums{grid-template-columns:1fr 1fr}#financeiro .num{padding:10px}#financeiro .num b{font-size:16px}}
 </style>
 <div class="cab"><div class="line"><strong>✳ &nbsp; ${admin?'Financeiro':'Meus pagamentos'}</strong><button id="fecharFin">Voltar</button></div><div role="status" id="finAviso"></div></div>
 <div class="miolo"><div id="finTela"></div></div>`;
 document.body.append(dlg);dlg.showModal();
 let linhas=[],hoje,mes='',filtro='',estado='',ocupado=false,aberta='';
 const avisar=t=>dlg.querySelector('#finAviso').textContent=t;
 const fechar=()=>{if(!ocupado){dlg.close();dlg.remove()}};
 $('fecharFin').onclick=fechar;dlg.oncancel=e=>{e.preventDefault();fechar()};
 const valido=()=>dlg.isConnected&&sessao===token;
 async function agir(fn){
  if(ocupado||!valido())return;
  ocupado=true;avisar('Aguarde…');
  try{await fn()}catch(e){if(valido())avisar(e.local||'Não foi possível confirmar. Atualize a lista antes de tentar de novo ou entre novamente.')}
  finally{ocupado=false}
 }
 const falha=local=>{throw {local}};
 const valor=s=>Math.round(Number(s)*100);
 const soma=(a,fn)=>a.reduce((v,x)=>v+fn(x),0);
 const pago=r=>soma(r.pagamentos,p=>p.cancelado?0:p.valor);
 const saldo=r=>r.valor-pago(r);
 const status=r=>r.cancelado?'Cancelado':!saldo(r)?'Pago':r.prazo<hoje?'Em atraso':pago(r)?'Parcial':'Em aberto';
 const periodo=d=>!mes||d.startsWith(mes);
 const recibo=(r,p)=>{
  const tag=document.createElement('div');tag.id='reciboES';
  tag.innerHTML=`<style>@page{size:A4;margin:22mm}#reciboES{display:none}@media print{body>*:not(#reciboES){display:none!important}body{background:white!important}#reciboES{display:block;font:12pt/1.65 Georgia,serif;overflow-wrap:anywhere}#reciboES h1{font-size:30pt;color:#861b2a}#reciboES img{width:160px}}</style>
  <img src="logo.png" alt="Ellen de Sousa"><hr><h1>Recibo de pagamento</h1>
  <p>Recebi de <b>${esc(p.pagador||r.nome)}</b> a quantia de <b>${moeda(p.valor)}</b> em ${data(p.dia)}, por ${esc(p.meio)}, referente a <b>${esc(r.titulo)}</b>.</p>
  <p>Vencimento em ${data(r.prazo)}. Este recibo cobre apenas o valor indicado acima.</p>
  <p style="margin-top:40px">Ellen de Sousa · Estratégia e Comunicação<br>Fortaleza, CE</p><hr><small>Registro ${esc(p.id)}<br>Emitido em ${data(hoje)} · Este recibo não substitui nota fiscal.</small>`;
  document.body.append(tag);dlg.close();const nome=document.title;document.title='Recibo-'+p.id.slice(0,8);
  try{window.print()}finally{document.title=nome;tag.remove();if(valido())dlg.showModal()}
 };
 const baixar=(blob,nome)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)};
 const opcoes=admin?clientes.map(c=>'<option value="'+esc(c.conta)+'">'+esc(c.nome)+' · '+esc(c.email)+'</option>').join(''):'';
 const select=(a)=>a.map(s=>'<option>'+esc(s)+'</option>').join('');
 const dinheiro='type="number" inputmode="decimal" step="0.01" min="0.01" required';
 async function atualizar(msg=''){
  const info=await rpc('listar');if(!valido())return;
  hoje=info.hoje;linhas=info.linhas;desenhar();avisar(msg)
 }
 async function mudar(acao,dados,msg){
  await rpc(acao,dados);if(!valido())return;
  if(acao==='criar'){mes='';estado='';filtro=dados.cliente||'';aberta='';dlg.scrollTop=0}
  else aberta=dados.id;
  try{await atualizar(msg)}catch{falha('Salvo. Feche e abra o financeiro para atualizar os dados.')}
 }
 function desenhar(){
  const base=linhas.filter(r=>!filtro||r.cliente===filtro);
  const ativos=base.filter(r=>!r.cancelado);
  const venc=ativos.filter(r=>periodo(r.prazo));
  const receitas=venc.filter(r=>r.tipo==='Receita');
  const caixa=t=>soma(ativos.filter(r=>r.tipo===t),r=>soma(r.pagamentos,p=>!p.cancelado&&periodo(p.dia)?p.valor:0));
  const entradas=caixa('Receita'),saidas=caixa('Despesa');
  const indicadores=admin?[['Receita prevista',soma(receitas,r=>r.valor)],['Recebido',entradas],['A receber no prazo',soma(receitas,r=>r.prazo>=hoje?saldo(r):0)],['Em atraso',soma(receitas,r=>r.prazo<hoje?saldo(r):0)],['Despesas a pagar',soma(venc,r=>r.tipo==='Despesa'?saldo(r):0)],['Despesas pagas',saidas],['Resultado de caixa',entradas-saidas]]:[['Pagamentos feitos',entradas],['Em atraso',soma(receitas,r=>r.prazo<hoje?saldo(r):0)],['Total pendente',soma(receitas,saldo)]];
  const visiveis=base.filter(r=>(periodo(r.prazo)||r.pagamentos.some(p=>!p.cancelado&&periodo(p.dia)))&&(estado?status(r)===estado:!r.cancelado));
  $('finTela').innerHTML=`<h2>${admin?'Visão geral':'Suas cobranças'}</h2><div class="grid">
  ${admin?'<label>Cliente<select id="finCliente"><option value="">Todos os clientes</option>'+opcoes+'</select></label>':''}
  <label>Mês de referência<input id="finMes" type="month" value="${esc(mes)}"></label><div><button id="limpar" class="link">Todos os meses</button> <button class="link" id="atualizarFin">Atualizar</button></div></div>
  <div class="nums">${indicadores.map(([nome,v])=>'<div class="num"><small>'+nome+'</small><b>'+moeda(v)+'</b></div>').join('')}</div>
  <small>Previsões e pendências usam o vencimento. O caixa usa a data de cada pagamento. Sem mês selecionado, os totais incluem todo o histórico.</small>
  ${admin?`<details id="novoFin"><summary>＋ Novo lançamento</summary><form id="criarFin">
  <div class="grid"><label>Tipo<select name="tipo"><option>Receita</option><option>Despesa</option></select></label>
  <label>Cliente<select name="cliente" required><option value="">Selecione um cliente</option>${opcoes}</select></label></div>
  <label>Descrição<input name="titulo" required maxlength="170" placeholder="Ex. Gestão de redes sociais"></label>
  <div class="grid"><label>Frequência<select name="modo"><option value="Unica">Única</option><option>Parcelado</option><option value="Mensal">Mensalidade</option></select></label>
  <label hidden id="qtdFin">Quantidade de meses<input type="number" name="vezes" min="1" max="60" required value="1"></label>
  <label><span id="rotValor">Valor total (R$)</span><input name="valor" max="999999999.99" ${dinheiro}></label>
  <label>Primeiro vencimento<input name="prazo" type="date" value="${hoje}" min="2000-01-01" max="2100-12-31" required></label></div>
  <p><small>Parcelado divide o total. Mensalidade repete o valor a cada mês. O lançamento registra a cobrança sem movimentar dinheiro ou enviar mensagens.</small></p><button>Salvar lançamento</button></form></details>`:''}
  <div class="line"><h3>Histórico</h3>${admin?'<button class="alt" id="csvFin">Exportar CSV</button>':''}</div>
  <label>Filtrar histórico<select id="finStatus"><option value="">Todos os ativos</option>${select(['Em aberto','Parcial','Em atraso','Pago',...(admin?['Cancelado']:[])])}</select></label>
  <div id="listaFin">${visiveis.map(linha).join('')||'<p>Nenhum lançamento para estes filtros.</p>'}</div>`;
  $('limpar').onclick=()=>{mes='';desenhar()};$('atualizarFin').onclick=()=>agir(()=>atualizar('Dados atualizados.'));
  $('finMes').onchange=e=>{mes=e.target.value;desenhar()};$('finStatus').value=estado;$('finStatus').onchange=e=>{estado=e.target.value;desenhar()};
  if(admin){
   $('finCliente').value=filtro;$('finCliente').onchange=e=>{filtro=e.target.value;desenhar()};
   $('csvFin').onclick=()=>exportar(visiveis);
   const f=$('criarFin'),el=f.elements;el.cliente.value=filtro;
   el.tipo.onchange=()=>{el.cliente.required=el.tipo.value==='Receita';el.cliente.options[0].textContent=el.cliente.required?'Selecione um cliente':'Despesa geral'};
   el.modo.onchange=()=>{const unico=el.modo.value==='Unica';$('qtdFin').hidden=unico;el.vezes.min=unico?1:2;el.vezes.value=unico?1:2;$('rotValor').textContent=el.modo.value==='Mensal'?'Valor mensal (R$)':'Valor total (R$)'};
   f.onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f));d.valor=valor(d.valor);d.vezes=Number(d.vezes);
    if(!d.titulo.trim()||d.modo==='Parcelado'&&d.valor<d.vezes)return avisar('Confira a descrição e o valor de cada parcela.');
    if(confirm('Registrar '+d.vezes+' lançamento(s) para '+el.cliente.selectedOptions[0].textContent+' no total de '+moeda(d.valor*(d.modo==='Mensal'?d.vezes:1))+'?'))agir(()=>mudar('criar',d,'Lançamento salvo. Abra o item para registrar o pagamento.'))}
  }
  visiveis.forEach(conectar)
 }
 function linha(r){
  const falta=saldo(r),id=r.id;
  return `<details id="f${id}" ${aberta===id?'open':''}><summary><span>${esc(r.titulo)} · ${moeda(r.valor)}</span> <span class="badge ${status(r)==='Pago'?'pago':''}">${status(r)}</span><br><small>${admin?esc(r.nome)+' · '+r.tipo+' · ':''}Venc. ${data(r.prazo)}${!r.cancelado?' · Falta '+moeda(falta):''}</small></summary>
  ${r.pagamentos.map((p,i)=>`<div class="mov"><strong>${moeda(p.valor)}</strong> · ${data(p.dia)} · ${esc(p.meio)}
  ${p.cancelado?' · Registro estornado':`<div class="line">${r.tipo==='Receita'?'<button class="link" data-pdf="'+i+'">Recibo · Salvar PDF</button>':''}${admin?'<button class="link" data-estornar="'+i+'">Estornar registro</button>':''}</div>`}</div>`).join('')}
  ${admin&&falta>0&&!r.cancelado?`<form class="pagar"><div class="grid"><label>Valor pago (R$)<input ${dinheiro} name="valor" max="${falta/100}" value="${(falta/100).toFixed(2)}"></label><label>Data do pagamento<input type="date" min="2000-01-01" name="dia" max="${hoje}" value="${hoje}" required></label><label>Forma<select name="meio">${select(['Pix','Dinheiro','Cartão','Boleto','Transferência','Outro'])}</select></label></div><p><small>Para um pagamento parcial, informe apenas o valor pago.</small></p><button>Registrar pagamento</button></form>`:''}
  ${r.anexos.map((a,i)=>'<p><button class="link" data-arquivo="'+i+'">Baixar comprovante '+(i+1)+' · '+data(a.criado)+' · '+(a.por==='admin'?'Ellen':'Cliente')+'</button></p>').join('')}
  ${!r.cancelado?`<form class="prova"><label>Comprovante · PDF, PNG ou JPG até 2 MB<input type="file" required accept="application/pdf,image/png,image/jpeg"></label><p><small>${r.tipo==='Receita'?'Visível para Ellen e para o cliente desta cobrança.':'Visível apenas para você.'} O envio do arquivo não confirma o pagamento.</small></p><button class="alt">Anexar comprovante</button></form>`:''}
  ${admin&&!pago(r)&&!r.cancelado?'<button class="link cancelar">Cancelar lançamento</button>':''}</details>`
 }
 function conectar(r){
  const box=$('f'+r.id),id=r.id;
  const f=box.querySelector('.pagar');
  if(f){const chave=crypto.randomUUID();f.onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f));d.valor=valor(d.valor);
   if(confirm('Confirmar '+moeda(d.valor)+' por '+d.meio+' em '+data(d.dia)+' para '+r.titulo+'?'))agir(()=>mudar('pagar',{id,chave,...d},'Pagamento registrado.'))}}
  const cancel=box.querySelector('.cancelar');if(cancel)cancel.onclick=()=>{if(confirm('Cancelar apenas este lançamento? O histórico administrativo será mantido.'))agir(()=>mudar('cancelar',{id},'Lançamento cancelado.'))};
  box.querySelectorAll('[data-pdf]').forEach(b=>b.onclick=()=>recibo(r,r.pagamentos[b.dataset.pdf]));
  box.querySelectorAll('[data-estornar]').forEach(b=>b.onclick=()=>{const p=r.pagamentos[b.dataset.estornar];if(confirm('Desfazer o registro de '+moeda(p.valor)+'? Isso não devolve dinheiro nem invalida cópias já baixadas.'))agir(()=>mudar('estornar',{id,baixa:p.id},'Registro estornado.'))});
  const prova=box.querySelector('.prova');
  if(prova)prova.onsubmit=e=>{e.preventDefault();const file=prova.querySelector('input').files[0];agir(async()=>{
   if(!file||!file.size||file.size>2097152||!['application/pdf','image/png','image/jpeg'].includes(file.type))falha('Selecione um PDF, JPG ou PNG de até 2 MB.');
   const base64=await new Promise((ok,no)=>{let fr=new FileReader();fr.onload=()=>ok(fr.result.split(',')[1]);fr.onerror=no;fr.readAsDataURL(file)});
   if(valido())await mudar('anexar',{id,base64,formato:file.type},'Comprovante anexado.')
  })};
  box.querySelectorAll('[data-arquivo]').forEach(b=>b.onclick=()=>agir(async()=>{
   const a=r.anexos[b.dataset.arquivo];const obj=await rpc('baixar',{id,anexo:a.id});if(!valido())return;
   const ext={'image/png':'png','image/jpeg':'jpg','application/pdf':'pdf'}[obj.formato];if(!ext)falha('Formato desconhecido.');
   baixar(new Blob([Uint8Array.from(atob(obj.base64),c=>c.charCodeAt(0))],{type:obj.formato}),'Comprovante-'+a.id+'.'+ext);avisar('')
  }))
 }
 function exportar(rows){
  const br=n=>(n/100).toFixed(2).replace('.',',');
  const linhasCSV=[['Cliente','Tipo','Descrição','Vencimento','Valor original','Em aberto hoje','Situação','Data paga','Forma','Valor pago no período','Registro']];
  for(const r of rows){
   const ps=r.pagamentos.filter(p=>!p.cancelado&&periodo(p.dia));
   (ps.length?ps:[null]).forEach((p,i)=>linhasCSV.push([r.nome,r.tipo,r.titulo,data(r.prazo),i?'':br(r.valor),i?'':br(r.cancelado?0:saldo(r)),status(r),p?data(p.dia):'',p?.meio||'',p?br(p.valor):'0,00',r.id]))
  }
  const campo=x=>'"'+String(x).replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"';
  baixar(new Blob(['\ufeff'+linhasCSV.map(l=>l.map(campo).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}),'Financeiro-'+(mes||'historico')+'.csv')
 }
 agir(()=>atualizar())
}
