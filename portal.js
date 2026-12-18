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
 $('exit').onclick=()=>{if(!busy)sair()};notify(aviso);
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
 const gestao='<p>Visível só para você. Saldo realizado deste cliente <strong>'+reais(total('Receita')-total('Despesa'))+'</strong></p><form id="reg"><label>Tipo<select name="tipo" id="tipo"><option>Entrega</option><option>Contrato</option><option>Receita</option><option>Despesa</option></select></label>'+titulo+'<label>Prazo ou vencimento<input type="date" name="prazo" required></label><label id="dinheiro" hidden>Valor em reais<input id="valor" type="number" name="valor" min="0.01" step="0.01" max="9999999999.99"></label>'+campoLink+'<button>Registrar</button></form>'+registros.map((r,i)=>'<article><small>'+esc(r.tipo)+' · '+esc(r.prazo.split('-').reverse().join('/'))+' · '+(r.feito?'Concluído':'Em aberto')+'</small><h3>'+esc(r.titulo)+'</h3><div class="bar">'+(r.valor?'<strong>'+reais(r.valor)+'</strong>':'')+linkSeguro(r.link)+'<button class="alt" data-estado="'+i+'">'+(r.feito?'Reabrir':r.tipo==='Receita'?'Marcar como recebido':r.tipo==='Despesa'?'Marcar como pago':'Concluir')+'</button></div></article>').join('');
 $('ficha').innerHTML='<div class="bar"><p><strong>'+esc(c.nome)+'</strong><br>'+esc(c.email)+'</p><button id="acesso" class="alt">'+(c.ativo?'Suspender acesso':'Reativar acesso')+'</button></div>'+bloco('Briefing',ficha,true)+bloco('Aprovações · '+materiais.length,materiaisHTML)+bloco('Entregas, contratos e financeiro',gestao)+'<button id="atualizar" class="alt">Atualizar ficha</button>';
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
function route(){if(token)sair();if(location.hash==='#cliente'){login();scrollTo(0,0)}else home()}
window.onhashchange=route;route()
