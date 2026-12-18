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
 if(!$('vitrine')){
 const tel='5584999383761',email='desousaellen8@gmail.com';
 const depoimentos=[]; // Adicionar apenas textos autorizados, no formato {autor:'...',texto:'...'}
 const catalogo=[
 ['Estratégia','Diagnóstico de redes sociais','Analiso a bio, a identidade, o posicionamento e os conteúdos de um perfil. Você recebe um relatório, um plano de ação e uma devolutiva online.'],
 ['Estratégia','Consultoria estratégica','Em uma conversa de até 60 minutos, definimos prioridades. Depois, envio um resumo com os próximos passos.'],
 ['Estratégia','Planejamento editorial','Organizo os temas, formatos e o tom de voz da marca em um calendário de 30 dias.'],
 ['Redes sociais','Criação e otimização de Instagram','Preparo a bio, a foto de perfil com sua identidade, os destaques e três publicações iniciais.'],
 ['Redes sociais','Gestão mensal','Planejo, escrevo e programo os conteúdos. Acompanho os resultados e ajusto a pauta com você. Conheça os três planos na tela Planos.'],
 ['Design','Pacotes de artes','Escolha 5, 10 ou 15 peças estáticas para feed ou stories, nos tamanhos combinados.'],
 ['Design','Templates e materiais digitais','Crio modelos editáveis, apresentações, materiais promocionais e PDFs a partir da sua marca.'],
 ['Design','Manual de marca','Organizo o uso da sua identidade visual existente com orientações para logo, cores, fontes e aplicações.'],
 ['Conteúdo','Roteiros e legendas','Transformo as dúvidas do seu público em roteiros para vídeos curtos e textos para as redes sociais.'],
 ['Conteúdo','Produção audiovisual','Planejo, capto e edito vídeos curtos em Fortaleza. Definimos em conjunto a quantidade, o local e os formatos.'],
 ['Sites','Landing page','Uma página dedicada a uma oferta, com apresentação, benefícios e caminho direto para o contato ou formulário.'],
 ['Sites','Site institucional ou portfólio','Apresento sua história, serviços e projetos em um site adaptado ao celular e ao computador.'],
 ['Sites','Catálogo interativo','Organizo produtos ou serviços por categorias, com fichas e solicitação de pedidos ou orçamentos pelo WhatsApp.'],
 ['Campanhas e eventos','Campanhas e lançamentos','Planejo a sequência de divulgação, os textos e as peças para apresentar uma novidade ao seu público.'],
 ['Campanhas e eventos','Cobertura de eventos','Faço a captação presencial e publico stories durante o evento, de acordo com a programação e a duração contratada.']
 ];
 const planos=[['Essencial','Para manter o perfil em dia.',6,1,4,1,'Resumo mensal'],['Estratégica','Para explorar formatos e fortalecer sua marca.',8,2,8,1,'Análise mensal'],['Completa','Para uma rotina mais intensa de publicação.',12,3,12,2,'Análise mensal']];
 const faq=[['Posso contratar um único serviço?','Sim. Você pode começar por um diagnóstico, um pacote de artes ou um site, por exemplo. A gestão mensal é opcional.'],['Como recebo a proposta?','Envie seu pedido pelo WhatsApp ou e-mail. Depois de entender o projeto, preparo uma proposta com as entregas, os prazos e o investimento. Aceito Pix e cartão.'],['O atendimento é presencial ou online?','Atendo presencialmente em Fortaleza e online em todo o Brasil. Captação, cobertura e deslocamento são orçados separadamente.'],['Os planos incluem anúncios ou atendimento de mensagens?','Trabalho com comunicação orgânica. Não ofereço gestão de tráfego pago. Os planos mensais não incluem atendimento diário de mensagens ou SAC.'],['O que preciso prever para um site?','Vamos combinar as páginas, os textos e as funcionalidades. Domínio, hospedagem e licenças são cobrados à parte.'],['Como aprovo as entregas?','Após a contratação, você recebe um convite para a área do cliente. Lá pode preencher o briefing, revisar materiais, pedir ajustes e acompanhar pagamentos.']];
 const menu=[['inicio','Início'],['sobre','Sobre'],['servicos','Serviços'],['planos','Planos'],['portfolio','Portfólio'],['processo','Como trabalho'],['duvidas','Dúvidas'],['orcamento','Orçamento']];
 const nav=menu.map(([id,n])=>'<a href="#'+id+'">'+n+'</a>').join('');
 const pedir=n=>'<a class="pedido" href="#orcamento" data-serv="'+esc(n)+'">Solicitar orçamento ↗</a>';
 const wa=texto=>'https://wa.me/'+tel+'?text='+encodeURIComponent(texto);
 const vitrine=document.createElement('div');vitrine.id='vitrine';
 vitrine.innerHTML=`<style>
 body:has(#vitrine)>header,body:has(#vitrine)>footer{display:none}
 #vitrine{--vinho:#861b2a;--tinta:#2e2022;--ouro:#d8b27c;--papel:#faf3e9;color:var(--tinta);background:var(--papel);line-height:1.55}
 #vitrine section{padding:clamp(48px,7vw,108px) max(6%,calc((100% - 1190px)/2));scroll-margin-top:12px}
 #vitrine .top{background:white;display:flex;align-items:center;justify-content:space-between;gap:18px;padding:15px max(6%,calc((100% - 1190px)/2))}
 #vitrine .top img{display:block;width:163px}#vitrine .links{display:flex;flex-wrap:wrap;gap:clamp(12px,1.65vw,28px);font-size:15px;font-weight:bold}
 #vitrine a:hover{text-decoration:underline;text-underline-offset:5px}
 #vitrine .cta,#vitrine button{border-radius:40px;padding:13px 21px;font-size:15px;display:inline-block;color:white;font-weight:bold;background:var(--vinho);cursor:pointer}
 #vitrine .capa{background:linear-gradient(120deg,#6f1021,#941c2e);color:white;display:grid;grid-template-columns:1.5fr 1fr;align-items:center;gap:4%}
 #vitrine h1,#vitrine h2,#vitrine h3,#vitrine p{margin:0}
 #vitrine h1{font-size:clamp(54px,6.15vw,91px);line-height:1.01;letter-spacing:-.068em;color:white;margin:24px 0}
 #vitrine em{font-family:Georgia,serif;font-weight:400;letter-spacing:-.055em}
 #vitrine h1 em{color:#f3d4a8;font-size:1.09em}
 #vitrine h2{font-size:clamp(38px,4.3vw,66px);margin:16px 0 24px}
 #vitrine h3{font-size:25px;margin-bottom:12px}
 #vitrine .k{font-size:12px;letter-spacing:.16em;text-transform:uppercase;font-weight:bold}
 #vitrine p{max-width:58ch;font-size:17px;line-height:1.65}
 #vitrine .capa p{max-width:44ch;color:#fff1e8;font-size:18px}
 #vitrine .acoes{display:flex;gap:20px;align-items:center;flex-wrap:wrap;margin-top:28px}
 #vitrine .claro{background:var(--papel);color:var(--vinho)}
 #vitrine .arte{aspect-ratio:1;position:relative;display:grid;place-items:center}
 #vitrine .arte:before,#vitrine .arte:after{content:"";position:absolute;inset:4%;border:1px solid #f3d4a899;border-radius:100%}
 #vitrine .arte:after{inset:35% -5%;transform:rotate(-32deg);border-color:#f3d4a870}
 #vitrine .marca{font-size:clamp(155px,19vw,295px);font-weight:bold;letter-spacing:-.11em;line-height:1;transform:translate(-14%,-10%);color:var(--papel);z-index:1}
 #vitrine .estrela{position:absolute;right:9%;top:12%;width:32%;z-index:2}
 #vitrine .dupla{display:grid;grid-template-columns:1fr 1.2fr;gap:7%;align-items:start}
 #vitrine .branco{background:white}#vitrine .corpo p+p{margin-top:14px}
 #vitrine .filtros{display:flex;gap:8px;flex-wrap:wrap;margin:26px 0}
 #vitrine .filtros button{background:transparent;border:1px solid #d1bcb3;color:var(--vinho);padding:9px 16px}
 #vitrine .filtros [aria-pressed=true]{background:var(--vinho);color:white}
 #vitrine .cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:28px 0}
 #vitrine .plano{background:white;border-radius:18px;padding:clamp(20px,2.6vw,38px);display:flex;flex-direction:column}
 #vitrine .plano:nth-child(2){background:var(--vinho);color:white}
 #vitrine .plano:nth-child(2) h3,#vitrine .plano:nth-child(2) .pedido{color:white}
 #vitrine .plano h3{font-size:32px}#vitrine .plano p{font-size:16px}
 #vitrine ul{list-style:none;padding:0;margin:24px 0;flex:1}
 #vitrine li{padding:10px 0;border-top:1px solid #b899894d}
 #vitrine .pedido{display:inline-block;font-weight:bold;color:var(--vinho);text-decoration:underline;text-underline-offset:5px}
 #vitrine details{padding:18px 0}#vitrine summary{cursor:pointer;color:var(--vinho);font-weight:bold;font-size:21px}
 #vitrine details p{max-width:74ch;margin:14px 0}#vitrine .escuro{background:var(--tinta);color:var(--papel)}
 #vitrine .escuro h2,#vitrine .escuro h3{color:var(--papel)}
 #vitrine #portfolio h2{max-width:16em}
 #vitrine .cases{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;margin:38px 0 28px;align-items:start}
 #vitrine .caso{background:#fffaf3;color:var(--tinta);border-radius:18px;overflow:hidden}
 #vitrine .poster{aspect-ratio:1.62;display:grid;place-items:center;overflow:hidden;position:relative}
 #vitrine .praia{background:linear-gradient(145deg,#faecd3,#ffdfbc)}
 #vitrine .praia:after{content:"";position:absolute;inset:89% -10% -40%;border-radius:50%;background:#edb98770;box-shadow:0 -13px #fff3de88;transform:rotate(-6deg)}
 #vitrine .praia img{width:62%;height:auto;transform:translateY(-5%)}
 #vitrine .revista{background:#126269;background:radial-gradient(ellipse at 25% 20%,#33787a,#094248)}
 #vitrine .revista img{position:absolute;height:84%;width:auto;transform:rotate(6deg);box-shadow:-3px 3px #d6c9ae,-5px 5px #f7ecd6,-12px 17px 22px #062b3099}
 #vitrine .resumo{padding:clamp(21px,2.8vw,40px)}
 #vitrine .resumo .k{color:#80574b;letter-spacing:.105em}
 #vitrine .resumo h3{font-size:clamp(28px,3vw,44px);color:var(--vinho);margin:13px 0 16px}
 #vitrine .resumo p{font-size:16px}#vitrine .resumo em{letter-spacing:normal}
 #vitrine .resumo details{margin:22px 0 18px;border-bottom:1px solid #cdbbb1}
 #vitrine .resumo summary{font-size:17px}
 #vitrine .resumo .pedido,#vitrine .resumo .ampliar{background:none;color:var(--vinho);font-size:16px;padding:0;font-weight:bold;text-decoration:underline;text-underline-offset:5px}
 #vitrine .proprio summary,#vitrine .proprio a{color:#f3d4a8}
 #vitrine #capaGrande{padding:0;background:var(--papel);border:none;max-width:94vw;max-height:94dvh;border-radius:9px}
 #vitrine #capaGrande::backdrop{background:#1f1113db}#vitrine #capaGrande form{position:sticky;top:0;padding:8px;text-align:right;border-radius:0;background:var(--papel)}
 #vitrine #capaGrande button{width:auto;padding:8px 16px}#vitrine #capaGrande img{width:min(93vw,57vh);display:block}
 @media(max-width:800px){#vitrine .cases{grid-template-columns:1fr}}
 #vitrine .passo{border-top:1px solid #cebcb0;padding:20px 0}#vitrine .passo h3{font-size:22px}
 #vitrine form{background:#fff;border-radius:18px;padding:clamp(18px,3vw,38px);color:var(--tinta);min-width:0}
 #vitrine form button{width:100%}#vitrine .contato{display:block;margin:14px 0;font-weight:bold;overflow-wrap:anywhere}
 #vitrine .base{display:flex;gap:20px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:26px 6%;background:white}
 #vitrine .movel{display:none}#vitrine .movel a{display:block;padding:10px 0;font-weight:bold}
 @media(max-width:1020px){#vitrine .top .links{display:none}#vitrine .movel{display:block;border:0;padding:0}#vitrine .movel summary{font-size:15px}#vitrine .movel div{position:absolute;left:0;right:0;background:white;padding:15px 6%;z-index:5;box-shadow:0 14px 20px #43111820}#vitrine .top img{width:134px}}
 @media(max-width:800px){#vitrine .cards,#vitrine .dupla,#vitrine .capa{grid-template-columns:1fr;gap:22px}#vitrine .arte{display:none}#vitrine .top{gap:8px;padding:12px 4%}#vitrine .top img{width:clamp(95px,31vw,134px)}#vitrine .top .cta{font-size:12px;padding:10px}#vitrine h1{font-size:clamp(38px,12vw,70px)}#vitrine .capa{padding-top:62px;padding-bottom:62px}#vitrine .capa p{font-size:16px}#vitrine .k{font-size:10px}#vitrine .acoes{gap:14px}#vitrine .exemplo .amostra{font-size:32px}#vitrine .dupla>*{min-width:0}}
 
#vitrine .cases{align-items:stretch}
#vitrine a.caso:hover{text-decoration:none}
#vitrine .caso strong{display:inline-block;margin-top:22px;color:var(--vinho);border-bottom:1px solid}
#vitrine .praia{display:flex;justify-content:center;gap:1.5%}
#vitrine .praia:after{display:none}
#vitrine .praia img{width:29%;transform:rotate(-7deg);box-shadow:0 10px 18px #58230336}
#vitrine .praia img:nth-child(2){transform:translateY(-4%) scale(1.14);z-index:1}
#vitrine .praia img:last-child{transform:rotate(7deg)}
#vitrine.mostra>section{display:none}
#vitrine .historia{outline:none;padding-bottom:4vw}
#vitrine .abertura{background:#801528;color:#fffaf3;padding:clamp(40px,5vw,84px) max(6%,calc((100% - 1100px)/2)) clamp(86px,10vw,160px)}
#vitrine .abertura a{color:inherit}#vitrine article.historia{margin:0;border:0;padding:0 0 4vw;background:transparent}
#vitrine .abertura .k{color:#ffe2b6}
#vitrine .abertura h1{font-size:clamp(36px,10.6vw,128px);margin:32px 0 16px}
#vitrine .historia p{max-width:700px;margin-top:20px;font-size:clamp(17px,1.5vw,21px)}
#vitrine .abertura p{font:normal clamp(22px,2.2vw,34px)/1.33 Georgia,serif;max-width:790px;margin-top:32px}
#vitrine .texto{margin:clamp(40px,6vw,84px) auto;width:88%;max-width:740px}
#vitrine .texto .k{color:var(--vinho)}
#vitrine .gal,#vitrine .fim{display:grid;width:88%;max-width:1100px;margin:auto;gap:clamp(8px,1.4vw,22px)}
#vitrine .abertura+.gal{margin-top:max(-6vw,-90px)}
#vitrine .gal button{background:none;border-radius:0;padding:0;cursor:zoom-in;box-shadow:0 6px 18px #49211712;align-self:center}
#vitrine .gal img{display:block;width:100%}
#vitrine .tres{grid-template-columns:repeat(3,1fr)}
#vitrine .cinco{grid-template-columns:repeat(5,1fr)}
#vitrine .duas{grid-template-columns:1fr 1fr}
#vitrine .par{grid-template-columns:2.5fr 1fr}
#vitrine .fim{border-top:1px solid #dacabc;padding:32px 0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;margin-top:54px;font-weight:bold}
#zoomCase{padding:0;border:none;background:transparent;max-width:96vw;max-height:96dvh}
#zoomCase::backdrop{background:#200e11ed}
#vitrine #zoomCase button{display:block;margin:0 0 8px auto;color:#321c1c;background:white;padding:8px 16px}
#zoomCase img{display:block;max-width:95vw;max-height:82dvh;margin:auto}
@media(max-width:700px){#vitrine .duas,#vitrine .par{grid-template-columns:1fr}#vitrine .cinco,#vitrine .tres{grid-template-columns:1fr 1fr}#vitrine .gal:is(.tres,.cinco) button:first-child{grid-column:span 2}#vitrine .abertura+.gal{margin-top:-56px}}

#vitrine>[hidden]{display:none!important}
#vitrine>section{min-height:calc(100svh - 104px);padding-bottom:105px}
#vitrine .top{padding-block:10px}
#vitrine .top img{width:clamp(112px,14vw,155px)}
#vitrine .movel{display:block;position:fixed;bottom:max(18px,env(safe-area-inset-bottom));right:4%;z-index:40;border:0;padding:0}
#vitrine .movel summary{display:block;list-style:none;border-radius:48px;background:#301d21;color:white;padding:15px 24px;font-size:16px;box-shadow:0 4px 16px #250b1436}
#vitrine .movel summary::after,#vitrine .movel summary::-webkit-details-marker{display:none}
#vitrine .movel div{position:absolute;inset:auto 0 calc(100% + 10px) auto;border-radius:20px;background:white;padding:14px;width:min(284px,92vw);max-height:69dvh;overflow:auto;box-shadow:0 12px 50px #1c040a44}
#vitrine .movel a{padding:10px 15px;border-radius:10px}
#vitrine .movel a[aria-current],#vitrine .movel a:hover{background:#f7ece7;color:var(--vinho)}
#vitrine .base{padding-bottom:92px}
#vitrine .trilha{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:42px}
#vitrine .etapa{display:flex;flex-direction:column;background:white;border-radius:18px;padding:clamp(18px,2vw,36px)}
#vitrine .etapa span{font:italic 58px Georgia;color:var(--vinho);margin-bottom:26px}
#vitrine .etapa p{margin-bottom:24px;font-size:16px}
#vitrine .etapa b{margin-top:auto;border-top:1px solid #c2a5a2;padding-top:15px;font-size:14px}
#vitrine .etapa:last-child{background:var(--vinho);color:white}
#vitrine .etapa:last-child :is(span,h3){color:#ffead0}
@media(max-width:1050px){#vitrine .trilha{grid-template-columns:1fr 1fr}}
@media(max-width:620px){#vitrine .trilha{grid-template-columns:1fr}#vitrine .etapa span{font-size:38px;margin-bottom:12px}#vitrine .movel summary{padding:12px 18px}}
</style>
 <div class="top" id="inicio"><a href="#inicio"><img src="logo.png" alt="Ellen de Sousa — Estratégia e Comunicação"></a><details class="movel"><summary>☰ &nbsp; Menu</summary><div>${nav}</div></details><a class="cta" href="#cliente">Área do cliente ↗</a></div>
 <section id="capa" class="capa"><div><div class="k">Fortaleza, CE &nbsp; / &nbsp; Atendimento em todo o Brasil</div><h1>Para marcas<br>que querem ser<br><em>lembradas.</em></h1><p>Sou Ellen de Sousa. Planejo o que sua marca vai dizer, crio o conteúdo e desenvolvo o site onde seus clientes encontram o que procuram.</p><div class="acoes"><a class="cta claro" href="#servicos">Conhecer serviços ↗</a><a href="#portfolio">Ver projetos ↗</a></div></div>
 <div class="arte" aria-hidden="true"><div class="marca">e.</div><svg class="estrela" viewBox="0 0 100 100"><path d="M50 1V99 M1 50H99 M15 15L85 85 M15 85L85 15" stroke="#d8b27c" stroke-width="6"/></svg></div></section>
 <section class="dupla branco" id="sobre"><div><div class="k">Sobre mim</div><h2>Oi, eu sou <em>Ellen.</em></h2></div><div class="corpo"><p>Trabalho com comunicação digital em Fortaleza e estudo Biblioteconomia na Universidade Federal do Ceará. Minha experiência reúne varejo, comunicação universitária e projetos comunitários.</p><p>Antes de montar uma pauta ou desenhar uma página, gosto de entender o que seu cliente pergunta, onde busca informação e o que precisa saber para decidir. É daí que saem as ideias para o projeto.</p></div></section>
 <section id="servicos"><div class="k">Catálogo de serviços</div><h2>O que sua marca <em>precisa hoje?</em></h2><div class="filtros">${['Todos',...new Set(catalogo.map(s=>s[0]))].map((x,i)=>'<button type="button" aria-pressed="'+(i===0)+'">'+x+'</button>').join('')}</div>
 <div id="ofertas">${catalogo.map(([grupo,n,d])=>'<details data-grupo="'+grupo+'"><summary>'+n+'</summary><p>'+d+'</p>'+pedir(n)+'</details>').join('')}</div></section>
 <section id="planos" class="branco"><div class="k">Gestão mensal · Um perfil</div><h2>Escolha o ritmo <em>da sua marca.</em></h2><p>Todos os planos incluem planejamento mensal, legendas, programação e uma rodada de ajustes por lote.</p>
 <div class="cards">${planos.map(([nome,frase,feed,reels,stories,reunioes,rel])=>'<div class="plano" style="border:1px solid #c8ac944d"><h3>'+nome+'</h3><p>'+frase+'</p><ul><li>'+feed+' publicações no feed</li><li>Até '+reels+(reels===1?' Reel incluído':' Reels incluídos')+' nesse total</li><li>'+stories+' stories simples ou adaptados</li><li>'+reunioes+(reunioes===1?' reunião mensal':' reuniões mensais')+'</li><li>'+rel+' de desempenho</li></ul>'+pedir('Gestão '+nome)+'</div>').join('')}</div>
 <p>Investimento sob consulta. A captação presencial é orçada à parte. Para projetos remotos, podemos combinar a troca dos Reels por artes estáticas.</p></section>
 <section id="portfolio" class="escuro">
<div class="k">Portfólio &nbsp; / &nbsp; Trabalhos selecionados</div><h2>Cases de <em>sucesso.</em></h2><div class="cases"><a class="caso" href="#case-luar"><div class="poster praia"><img loading="lazy" src="luar-10.webp" alt="Conversa de uma lojista sobre reposição de estoque"><img loading="lazy" src="luar-11.webp" alt="Compre na Luar da Praia sem sair de casa"><img loading="lazy" src="luar-12.webp" alt="Da compra em dezembro à vitrine de Carnaval"></div><div class="resumo"><div class="k">01 &nbsp; / &nbsp; Social media</div><h3>Luar da Praia</h3><p>Produzo conteúdo para o Instagram da Luar da Praia, marca de moda praia de Fortaleza. Uma das minhas pautas começa com uma dúvida de lojista. Como montar a vitrine de verão?</p><strong>Ver projeto completo ↗</strong></div></a><a class="caso" href="#case-ceara"><div class="poster revista"><img loading="lazy" src="cearensidades-capa.webp" alt="Capa da revista Cearensidades"></div><div class="resumo"><div class="k">02 &nbsp; / &nbsp; Criação de marca</div><h3>Cearensidades</h3><p>Criei a identidade visual e verbal da revista Cearensidades. Do desenho do mapa ao tom das legendas, cada escolha convida o leitor a descobrir o Ceará por diferentes olhares.</p><strong>Ver projeto completo ↗</strong></div></a></div><details class="proprio"><summary>Projeto próprio · Ellen de Sousa</summary><p>Desenvolvi este site para reunir o catálogo de serviços, o pedido de orçamento e uma área privada onde cada cliente pode preencher o briefing, aprovar conteúdos e acompanhar pagamentos.</p><a class="pedido" href="#servicos">Explorar o catálogo ↗</a></details>
 </section> <section id="processo"><div class="k">Como trabalho</div><h2>Do primeiro contato <em>à entrega.</em></h2><div class="trilha">${[
['Conversa','Você me conta o que quer mudar. Analiso os canais da marca e identifico por onde começar.','Objetivos e prioridades'],
['Proposta','Apresento as entregas, o cronograma e as condições de pagamento. Com a proposta aprovada, você recebe acesso ao briefing.','Proposta e briefing'],
['Criação','Transformo as respostas em pautas, peças ou páginas. Você acompanha as versões e pede ajustes pela área do cliente.','Materiais para aprovação'],
['Entrega','Com sua aprovação, entrego os arquivos ou publico o conteúdo combinado. Nos planos mensais, analiso os resultados para planejar o próximo ciclo.','Entrega e acompanhamento']
].map(([n,d,t],i)=>'<div class="etapa"><span>0'+(i+1)+'</span><h3>'+n+'</h3><p>'+d+'</p><b>'+t+'</b></div>').join('')}</div><div class="acoes"><a class="cta" href="#orcamento">Pedir uma proposta ↗</a><a href="#portfolio">Ver projetos ↗</a></div></section>
 ${depoimentos.length?'<section id="depoimentos"><h2>Quem já trabalhou comigo</h2>'+depoimentos.map(x=>'<blockquote>'+esc(x.texto)+'<br><strong>'+esc(x.autor)+'</strong></blockquote>').join('')+'</section>':''}
 <section class="dupla branco" id="duvidas"><div><div class="k">Perguntas frequentes</div><h2>Antes de <em>começar.</em></h2></div><div>${faq.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')}</div></section>
 <section id="orcamento" class="dupla"><div><div class="k">Orçamento personalizado</div><h2>Vamos falar da <em>sua marca?</em></h2><p>Preencha o pedido ou fale comigo diretamente. Atendo em Fortaleza e online em todo o Brasil.</p><a class="contato" href="${wa('Oi, Ellen! Quero solicitar um orçamento.')}" target="_blank" rel="noopener">WhatsApp · (84) 99938-3761 ↗</a><a class="contato" href="mailto:${email}">${email}</a></div>
 <form id="pedidoPublico"><label>Seu nome<input name="pessoa" maxlength="80" required autocomplete="name"></label><label>Marca ou negócio<input name="marca" maxlength="100" required autocomplete="organization"></label><label>Serviço de interesse<select name="servico"><option>Quero ajuda para escolher</option>${catalogo.map(x=>'<option>'+x[1]+'</option>').join('')+planos.map(x=>'<option>Gestão '+x[0]+'</option>').join('')}</select></label><label>O que você quer alcançar?<textarea name="objetivo" placeholder="Conte um pouco sobre o projeto e o prazo." maxlength="650" required></textarea></label><label>Canal de contato<select name="canal"><option>WhatsApp</option><option>E-mail</option></select></label><button>Preparar mensagem ↗</button><p style="font-size:13px;margin-top:12px">Você revisa e envia a mensagem no aplicativo escolhido. O formulário não salva seus dados neste site.</p><div id="alternativa" role="status"></div></form></section>
 <article hidden id="case-luar" class="historia" tabindex="-1">
 <div class="abertura"><div class="k"><a href="#portfolio">← Cases de sucesso</a> &nbsp; / &nbsp; 01</div><h1>Luar da Praia</h1><div class="k">Social media &nbsp; / &nbsp; Instagram &nbsp; / &nbsp; Fortaleza, CE</div><p>O verão começa em dezembro. Para quem vende moda praia, a escolha do que vai para a vitrine começa bem antes.</p></div>
 <div class="gal tres"><button type="button" aria-label="Ampliar Conversa de uma lojista sobre reposição de estoque"><img loading="lazy" src="luar-10.webp" alt="Conversa de uma lojista sobre reposição de estoque"></button><button type="button" aria-label="Ampliar Compre na Luar da Praia sem sair de casa"><img loading="lazy" src="luar-11.webp" alt="Compre na Luar da Praia sem sair de casa"></button><button type="button" aria-label="Ampliar Da compra em dezembro à vitrine de Carnaval"><img loading="lazy" src="luar-12.webp" alt="Da compra em dezembro à vitrine de Carnaval"></button></div>
<div class="texto"><div class="k">01 &nbsp; / &nbsp; A pauta</div><h2>O que a lojista <em>precisa decidir?</em></h2>
<p>Na Luar da Praia, atuo como social media e produzo conteúdo para o Instagram. Para falar com quem compra no atacado, parto das dúvidas que aparecem na hora de fazer um pedido. Quais modelos escolher? Como combinar as cores? Quando repor o estoque?</p>
<p>Em uma das peças, usei uma conversa de WhatsApp para brincar com a ideia de comprar “só o básico”. Em outra, organizei o calendário da lojista em três momentos, do pedido em dezembro à vitrine de janeiro e à preparação para o Carnaval.</p></div>
<div class="texto"><div class="k">02 &nbsp; / &nbsp; Carrossel para o Instagram</div><h2>Uma vitrine em <em>cinco telas.</em></h2><p>Abri o carrossel com uma pergunta sobre quem vai usar o biquíni. A partir daí, mostrei como agrupar os modelos, combinar cores e fotografar as peças. Na última tela, convidei a lojista a montar a seleção com a equipe pelo WhatsApp.</p></div><div class="gal cinco"><button type="button" aria-label="Ampliar Quem vai comprar na sua loja?"><img loading="lazy" src="luar-01.webp" alt="Quem vai comprar na sua loja?"></button><button type="button" aria-label="Ampliar Como organizar os modelos em três grupos"><img loading="lazy" src="luar-02.webp" alt="Como organizar os modelos em três grupos"></button><button type="button" aria-label="Ampliar Como combinar cores neutras e fortes"><img loading="lazy" src="luar-03.webp" alt="Como combinar cores neutras e fortes"></button><button type="button" aria-label="Ampliar Dicas para fotografar as peças"><img loading="lazy" src="luar-04.webp" alt="Dicas para fotografar as peças"></button><button type="button" aria-label="Ampliar Convite para montar a vitrine pelo WhatsApp"><img loading="lazy" src="luar-05.webp" alt="Convite para montar a vitrine pelo WhatsApp"></button></div><div class="texto"><a class="pedido" href="https://www.instagram.com/luardapraia_oficial/" target="_blank" rel="noopener noreferrer">Conheça a Luar da Praia no Instagram ↗</a></div>
 <div class="fim"><a class="cta" href="#orcamento">Pedir orçamento ↗</a><a href="#case-ceara">Próximo projeto · Cearensidades →</a></div></article><article hidden id="case-ceara" class="historia" tabindex="-1">
 <div class="abertura"><div class="k"><a href="#portfolio">← Cases de sucesso</a> &nbsp; / &nbsp; 02</div><h1>Cearensidades</h1><div class="k">Criação de marca &nbsp; / &nbsp; Identidade visual e verbal</div><p>Como dar uma identidade a uma revista que fala de tantos Cearás? Comecei pelo território e pelas histórias que cabem dentro dele.</p></div>
 <div class="gal uma"><button type="button" aria-label="Ampliar Capa do manual de marca"><img loading="lazy" src="ce-1.webp" alt="Capa do manual de marca"></button></div>
<div class="texto"><div class="k">01 &nbsp; / &nbsp; Design da marca</div><h2>Um mapa, <em>muitos olhares.</em></h2><p>Criei a marca de Cearensidades, revista cultural desenvolvida em equipe na Universidade Federal do Ceará. Queria que o leitor reconhecesse a revista tanto em um artigo sobre economia quanto em uma história sobre culinária.</p><p>Escolhi o contorno do Ceará como símbolo. Dentro dele, as faixas de cor sugerem paisagens diferentes. Os traços inspirados na xilogravura aparecem nas ilustrações, e a tipografia Poppins acompanha o leitor dos títulos ao texto dos artigos.</p></div><div class="gal duas"><button type="button" aria-label="Ampliar Assinaturas da marca"><img loading="lazy" src="ce-3.webp" alt="Assinaturas da marca"></button><button type="button" aria-label="Ampliar Paleta de cores"><img loading="lazy" src="ce-6.webp" alt="Paleta de cores"></button><button type="button" aria-label="Ampliar Ilustrações e grafismos"><img loading="lazy" src="ce-8.webp" alt="Ilustrações e grafismos"></button><button type="button" aria-label="Ampliar Aplicações no Instagram"><img loading="lazy" src="ce-12.webp" alt="Aplicações no Instagram"></button></div>
<div class="texto"><div class="k">02 &nbsp; / &nbsp; Tom de voz</div><h2>“O que um prato conta <em>sobre um lugar?”</em></h2><p>Essa é a pergunta que escolhi para apresentar um artigo sobre o baião de dois. Antes de falar de identidade cultural, convidei o leitor a pensar em um prato que talvez conheça de casa.</p><p>Foi assim que defini a voz da revista. A escrita aproxima a pesquisa do cotidiano, situa o assunto no Ceará e dá crédito a quem escreveu. No manual, mostrei como levar esse tom para as legendas da primeira edição.</p></div><div class="gal par"><button type="button" aria-label="Ampliar Tom de voz e legenda sobre o baião de dois"><img loading="lazy" src="ce-9.webp" alt="Tom de voz e legenda sobre o baião de dois"></button><button type="button" aria-label="Ampliar Capa da primeira edição"><img loading="lazy" src="cearensidades-capa.webp" alt="Capa da primeira edição"></button></div>
 <div class="fim"><a class="cta" href="#orcamento">Pedir orçamento ↗</a><a href="#case-luar">Próximo projeto · Luar da Praia →</a></div></article><dialog id="zoomCase"><button type="button">Fechar ×</button><img alt=""></dialog><div class="base"><strong>Ellen de Sousa · Estratégia e Comunicação</strong><a href="#cliente">Área do cliente ↗</a><a href="#inicio">Início ↑</a></div>`;
 app.replaceChildren(vitrine);
 const seguintes={capa:['processo','Como trabalho'],sobre:['portfolio','Conhecer meu portfólio'],servicos:['planos','Comparar planos'],planos:['processo','Como funciona'],portfolio:['processo','Conhecer as etapas'],duvidas:['orcamento','Pedir orçamento']};
 for(const [id,[dest,texto]] of Object.entries(seguintes)){
 const link=document.createElement('a');link.href='#'+dest;link.textContent=texto+' ↗';link.style.cssText='display:inline-block;margin-top:25px;text-decoration:underline;text-underline-offset:5px;font-weight:bold';
 (id==='capa'?$('capa').firstElementChild:$(id)).append(link)
 }
 const tela=$('zoomCase');
 tela.querySelector('button').onclick=()=>tela.close();
 vitrine.querySelectorAll('.gal button').forEach(b=>b.onclick=()=>{
 const foto=b.firstElementChild,zoom=tela.querySelector('img');
 zoom.src=foto.src;zoom.alt=foto.alt;tela.setAttribute('aria-label',foto.alt);tela.showModal()
 });
 const f=$('pedidoPublico');
 vitrine.querySelectorAll('.filtros button').forEach(btn=>btn.onclick=()=>{
  vitrine.querySelectorAll('.filtros button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  vitrine.querySelectorAll('[data-grupo]').forEach(d=>{d.hidden=btn.textContent!=='Todos'&&d.dataset.grupo!==btn.textContent;d.open=false})
 });
 vitrine.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
  vitrine.querySelector('.movel').open=false;
  if(a.dataset.serv){f.elements.servico.value=a.dataset.serv;$('alternativa').replaceChildren()}
 }));
 f.oninput=()=>$('alternativa').replaceChildren();
 f.onsubmit=e=>{
  e.preventDefault();
  const v=Object.fromEntries(new FormData(f));
  if(!v.pessoa.trim()||!v.marca.trim()||!v.objetivo.trim()){$('alternativa').textContent='Preencha os campos antes de continuar.';return}
  const msg=['Oi, Ellen! Sou '+v.pessoa.trim()+', da marca '+v.marca.trim()+'.','Gostaria de um orçamento para '+v.servico+'.',v.objetivo.trim()].join('\n');
  const link=v.canal==='WhatsApp'?wa(msg):'mailto:'+email+'?subject='+encodeURIComponent('Orçamento · '+v.servico)+'&body='+encodeURIComponent(msg);
  const fallback=document.createElement('a');fallback.href=link;fallback.textContent='Abrir '+v.canal+' novamente ↗';fallback.className='pedido';fallback.target='_blank';fallback.rel='noopener noreferrer';
  $('alternativa').replaceChildren(fallback);fallback.click()
 };
 }
 const v=$('vitrine'),m=v.querySelector('.movel'),id=location.hash.slice(1);
 const telas=[...v.querySelectorAll(':scope>section,:scope>article')];
 const tela=telas.find(t=>t.id===id)||$('capa');
 telas.forEach(t=>t.hidden=t!==tela);
 m.open=false;
 const nome=tela.id==='capa'?'inicio':tela.id.startsWith('case-')?'portfolio':tela.id;
 m.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+nome)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 document.title=(tela.querySelector('h1,h2')?.innerText||'Ellen de Sousa').replaceAll('\n',' ')+' · Ellen de Sousa';
 v.onkeydown=e=>{if(e.key==='Escape'&&m.open){m.open=false;m.querySelector('summary').focus()}};
 v.onpointerdown=e=>{if(!m.contains(e.target))m.open=false};
 tela.tabIndex=-1;tela.focus({preventScroll:true});scrollTo(0,0)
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
 $('oficina')?.remove();$('financeiro')?.remove();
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
 for(const [id,t] of [['planilha','Planilha financeira'],['orcamentos','Orçamentos em PDF']]){
 const b=document.createElement('button');b.id=id;b.textContent=t;b.onclick=()=>oficina(clientes,id);$('exit').before(b)
 }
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

function salvarArquivo(blob,nome){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function propostaPDF(q){
 const pdf=['','<< /Type /Catalog /Pages 2 0 R >>','','<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>'];
 const hex=s=>Array.from(s.replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/[–—]/g,'-').replace(/…/g,'...').replace(/\s/g,' ')).map(c=>(c.charCodeAt(0)<256?c.charCodeAt(0):63).toString(16).padStart(2,'0')).join('');
 const pages=[],add=(x,y,s,size=12,title=false)=>{pages[pages.length-1]+='BT '+(title?'0.525 0.106 0.165':'0 0 0')+' rg /F'+(title?2:1)+' '+size+' Tf '+x+' '+y+' Td <'+hex(s)+'> Tj ET\n'};
 let y;
 const start=()=>{pages.push('');add(52,780,'Ellen de Sousa',22,true);add(52,761,'Estratégia e Comunicação');add(404,779,'Orçamento '+q.id,13,true);add(404,760,'Emissão '+q.dia);add(52,43,'desousaellen8@gmail.com   |   (84) 99938-3761');add(490,43,'Pág. '+pages.length);y=709};
 const ctx=document.createElement('canvas').getContext('2d');ctx.font='12px "Times New Roman",serif';
 const line=(s,bold=false)=>{
  if(y<98)start();
  if(bold)y-=9;
  for(const part of s.split('\n')){
   let buf='';
   for(const word of part.split(' ')){
    if(ctx.measureText(buf+' '+word).width>445&&buf){if(y<75)start();add(52,y,buf);y-=17;buf=''}
    for(const c of word){if(ctx.measureText(buf+c).width>455){if(y<75)start();add(52,y,buf);y-=17;buf=''}buf+=c}
    buf+=' '
   }
   if(y<75)start();add(52,y,buf,bold?15:12,bold);y-=bold?24:17
  }
 };
 start();line('Proposta comercial',true);line('Para '+q.nome);line('Validade até '+q.validade.split('-').reverse().join('/'));
 line('Serviços e entregas',true);
 for(const [titulo,n,preco] of q.itens){if(y<130)start();line(titulo);line(n+' × '+reais(preco/100)+'   =   '+reais(preco*n/100));y-=8}
 if(q.escopo)line(q.escopo);
 if(y<208)start();line('Investimento',true);
 if(q.desconto)line('Desconto de '+reais(q.desconto/100));
 line('Total   '+reais(q.total/100));line('Sinal   '+reais(q.sinal/100)+'     |     Saldo   '+reais((q.total-q.sinal)/100));
 line('Prazo e condições',true);line(q.condicoes);
 const refs=[];
 for(const content of pages){
 const n=pdf.length;refs.push(n+' 0 R');pdf.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+(n+1)+' 0 R >>','<< /Length '+content.length+' >>\nstream\n'+content+'endstream')}
 pdf[2]='<< /Type /Pages /Count '+refs.length+' /Kids ['+refs.join(' ')+'] >>';
 let out='%PDF-1.4\n',x='xref\n0 '+pdf.length+'\n0000000000 65535 f \n';
 for(let i=1;i<pdf.length;i++){x+=String(out.length).padStart(10,'0')+' 00000 n \n';out+=i+' 0 obj\n'+pdf[i]+'\nendobj\n'}
 out+=x+'trailer\n<< /Size '+pdf.length+' /Root 1 0 R >>\nstartxref\n'+out.length+'\n%%EOF';
 salvarArquivo(new Blob([out],{type:'application/pdf'}),'Orcamento-'+q.id+'.pdf')
}
async function oficina(clientes,aba){
 const sessao=token,ok=()=>token===sessao&&perfil==='admin'&&location.hash==='#cliente';
 if(!ok()||$('oficina'))return;
 const url='/rest/v1/ellen_planejamento?id=eq.1',dlg=document.createElement('dialog');dlg.id='oficina';
 dlg.innerHTML=`<style>
 #oficina{width:min(1040px,97vw);height:94dvh;max-height:96dvh;border:0;padding:0;background:#fffaf5;color:#302124;border-radius:18px}
 #oficina::backdrop{background:#29181caa}
 #oficina .bar{padding:14px 4%;background:#861b2a;color:white;position:sticky;top:0;z-index:5}
 #oficina .bar button{background:white;color:#861b2a}
 #oficina button{padding:9px 15px;font-size:14px}
 #oficina .cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr));gap:10px}
 #oficina .linha{display:grid;grid-template-columns:2fr repeat(4,1fr) auto;gap:8px;align-items:center}
 #oficina .item{grid-template-columns:3fr 1fr 1.3fr auto}
 #oficina :is(label,input,select,textarea){min-width:0;font-size:14px}
 #oficina .res{padding:16px 20px;background:#f3e6da;border-radius:14px;margin:16px 0;font-weight:bold}
 #oficina .dentro{padding:0 4% 64px}
 #oficina details{padding:16px 0}
 #oficina summary{font-size:19px}
 #oficina h2{font-size:clamp(28px,4vw,44px)}
 #oficina .av{color:#861b2a;font-weight:bold;overflow-wrap:anywhere}
 @media(max-width:800px){#oficina .linha{grid-template-columns:1fr 1fr;border-bottom:1px solid #dfcebf;padding:14px 0}#oficina .linha label:first-child{grid-column:1/-1}}
 </style><div class="bar"><strong>✳ &nbsp; Gestão privada</strong><button id="fecharOf">Voltar</button></div><div class="dentro"><p class="av" role="status" id="avOf">Carregando…</p><div id="dadosOf"></div></div>`;
 document.body.append(dlg);dlg.showModal();dlg.onclose=()=>dlg.remove();
 let sujo=false,gravando=false;
 const fechar=()=>{if(!gravando&&(!sujo||confirm('Sair sem salvar as alterações?')))dlg.close()};
 $('fecharOf').onclick=fechar;dlg.oncancel=e=>{e.preventDefault();fechar()};
 const aviso=$('avOf'),box=$('dadosOf'),msg=s=>{aviso.textContent=s;dlg.scrollTop=0};
 let row;
 try{[row]=await api(url+'&select=versao,dados',undefined,'GET');if(!row)throw Error()}catch{return msg('Planejamento indisponível. Verifique o acesso administrativo.')}
 if(!ok()||!dlg.open)return;
 const d=row.dados,p=d.params;msg('');
 const salvar=async dados=>{
 if(!ok()||gravando)return false;
 gravando=true;box.inert=true;
 try{const [r]=await api(url+'&versao=eq.'+row.versao+'&select=versao',{dados,versao:row.versao+1},'PATCH');
 if(!r){msg('Outra sessão atualizou a planilha. Reabra para conferir os dados.');return false}
 row.versao=r.versao;sujo=false;return true
 }catch{msg('Não foi possível confirmar a gravação. Reabra e confira antes de repetir.');return false}
 finally{gravando=false;box.inert=false}
 };
 const num=(n,v,min=0,max=9999999)=>'<input required type="number" step="0.01" min="'+min+'" max="'+max+'" name="'+n+'" value="'+esc(v)+'">';
 const cent=n=>Math.round(Number(n)*100);
 box.oninput=()=>sujo=true;
 if(aba==='planilha'){
 const labels=['Horas por semana','Horas faturáveis/mês','Valor por hora (R$)','Reserva (%)','Sinal (%)'];
 box.innerHTML=`<h2>Planilha financeira</h2><button id="modelo" class="alt">Baixar Excel original ↓</button><p>O Excel é uma cópia inicial. As alterações feitas aqui ficam no painel. Para ver os pagamentos registrados, abra Financeiro.</p>
 <form id="plan"><label>Mês de referência<input type="month" required name="mes" value="${p[5]}-01"></label><div id="metas" class="res"></div>
 <h3>Parâmetros</h3><div class="cols">${labels.map((l,i)=>'<label>'+l+num('p'+i,i>=3?+(p[i]*100).toFixed(2):p[i],i<3?0.01:0,[168,744,999999,99.99,100][i])+'</label>').join('')}</div>
 <h3>Custos planejados</h3><p>Sem mês final, parcelas e despesas mensais continuam no planejamento. A previsão não cria pagamentos.</p>
 <div id="custos"></div><button class="alt" type="button" id="novoCusto">+ Despesa</button>
 <h3>Referências de preço</h3><div class="cols">${d.precos.map(([n,v],i)=>'<label>'+esc(n)+num('ref'+i,v,0.01)+'</label>').join('')}</div>
 <button>Salvar planejamento</button></form>`;
 $('modelo').onclick=async()=>{try{const [r]=await api(url+'&select=modelo',undefined,'GET');if(ok()&&r.modelo)salvarArquivo(new Blob([Uint8Array.from(atob(r.modelo),c=>c.charCodeAt(0))]),'Gestao_Financeira_Ellen_de_Sousa.xlsx');else throw Error()}catch{msg('Excel indisponível. Tente novamente.')}};
 const f=$('plan'),val=n=>Number(f.elements[n].value);
 function custo([n,t,v,s,e]){
 const r=document.createElement('div');r.className='linha';
 r.innerHTML=`<label>Despesa<input required maxlength="90" value="${esc(n)}"></label><label>Tipo<select>${['Mensal','Parcela','Única'].map(a=>'<option '+(a===t?'selected':'')+'>'+a+'</option>').join('')}</select></label><label>Valor (R$)${num('custo',v)}</label><label>Início<input type="month" required value="${esc(s)}"></label><label>Fim<input type="month" value="${esc(e)}"></label><button type="button" class="alt" aria-label="Retirar despesa">×</button>`;
 r.querySelector('button').onclick=()=>{r.remove();sujo=true;calc()};$('custos').append(r)
 }
 d.custos.forEach(custo);
 $('novoCusto').onclick=()=>{custo(['','Mensal',0,f.mes.value,'']);sujo=true};
 function calc(){
 const mes=f.mes.value,params=labels.map((l,i)=>val('p'+i)/(i>=3?100:1));params.push(Number(mes.slice(0,4)));
 const custos=[...f.querySelectorAll('.linha')].map(r=>{const [n,t,v,s,e]=r.querySelectorAll('input,select');e.min=s.value;return [n.value.trim(),t.value,+v.value,s.value,e.value]});
 const total=custos.reduce((a,[n,t,v,s,e])=>a+(s<=mes&&(!e||mes<=e)&&(t!=='Única'||mes===s)?cent(v):0),0)/100;
 const meta=params[1]*params[2];
 $('metas').textContent='Meta mensal '+reais(meta)+' · Custos '+reais(total)+' · Após reserva e custos '+reais(meta*(1-params[3])-total)+(params[1]>params[0]*52/12?' · Horas acima da capacidade':'');
 return {...d,params,custos,precos:d.precos.map(([n],i)=>[n,val('ref'+i)])}
 }
 f.oninput=calc;calc();f.onsubmit=async e=>{e.preventDefault();const novo=calc();if(f.reportValidity()&&await salvar(novo))msg('Planejamento salvo.')};return
 }
 const agora=new Date(),dia=agora.toLocaleDateString('pt-BR',{timeZone:'America/Fortaleza'});
 const hoje=dia.split('/').reverse().join('-');
 box.innerHTML=`<h2>Orçamentos</h2><details><summary>Propostas salvas</summary><div id="histOrc"></div></details>
 <form id="formQ"><div class="cols"><label>Cliente ou marca<input name="nome" list="nomesQ" maxlength="120" required placeholder="Escolha ou digite"><datalist id="nomesQ">${clientes.map(c=>'<option value="'+esc(c.nome)+'"></option>').join('')}</datalist></label><label>Válido até<input type="date" required min="${hoje}" name="validade"></label></div>
 <details><summary>Calcular preço por hora</summary><p>Uso interno. A reserva e o valor por hora vêm da planilha.</p><div class="cols"><label>Horas${num('horas',1,0.01)}</label><label>Extras (R$)${num('extras',0)}</label></div><p id="sug"></p><button type="button" class="alt" id="aplicar">Usar no último item</button></details>
 <h3>Serviços</h3><datalist id="opQ">${d.precos.map(([n])=>'<option value="'+esc(n)+'"></option>').join('')}</datalist><div id="itensQ"></div><button class="alt" type="button" id="addQ">+ Serviço</button>
 <label>Escopo e entregas<textarea name="escopo" maxlength="2400"></textarea></label><div class="cols"><label>Desconto (R$)${num('desconto',0)}</label><label>Sinal (%)${num('sinal',+(p[4]*100).toFixed(2),0,100)}</label></div>
 <label>Prazo e condições de pagamento<textarea required name="condicoes" maxlength="1200"></textarea></label><div id="totalQ" class="res"></div><button>Salvar e baixar PDF ↓</button> <button type="button" id="apenas" class="alt">Só baixar PDF</button></form>`;
 const f=$('formQ'),it=$('itensQ');
 function hist(){
 $('histOrc').replaceChildren();
 if(!d.propostas.length)$('histOrc').textContent='Nenhuma proposta salva.';
 for(const q of d.propostas){const b=document.createElement('button');b.className='alt';b.textContent=q.dia+' · '+q.nome+' · '+reais(q.total/100)+' ↓';b.onclick=()=>propostaPDF(q);$('histOrc').append(b)}
 }
 hist();
 function inserir(){
 const r=document.createElement('div');r.className='linha item';
 r.innerHTML='<label>Descrição<input required list="opQ" maxlength="180"></label><label>Quantidade<input type="number" required min="1" max="999" value="1"></label><label>Unitário (R$)'+num('preco','',0.01)+'</label><button type="button" class="alt" aria-label="Remover serviço">×</button>';
 const [n,q,v]=r.querySelectorAll('input');n.oninput=()=>{const ref=d.precos.find(a=>a[0]===n.value);if(ref)v.value=ref[1]};
 r.querySelector('button').onclick=()=>{if(it.children.length>1){r.remove();sujo=true;calcular()}};
 it.append(r)
 }
 inserir();$('addQ').onclick=inserir;
 const sugerido=()=>cent((f.horas.value*p[2]+Number(f.extras.value))/(1-p[3]));
 $('aplicar').onclick=()=>{it.lastElementChild.querySelector('[name=preco]').value=sugerido()/100;sujo=true;calcular()};
 function calcular(){
 const itens=[...it.children].map(r=>{const [n,q,v]=r.querySelectorAll('input');return [n.value.trim(),+q.value,cent(v.value)]});
 const desconto=cent(f.desconto.value),total=itens.reduce((a,[n,q,v])=>a+q*v,0)-desconto,sinal=Math.round(total*f.sinal.value/100);
 $('sug').textContent='Preço sugerido '+reais(sugerido()/100);
 $('totalQ').textContent='Total '+reais(total/100)+' · Sinal '+reais(sinal/100)+' · Saldo '+reais((total-sinal)/100);
 return {nome:f.nome.value.trim(),itens,desconto,total,sinal,validade:f.validade.value,escopo:f.escopo.value.trim(),condicoes:f.condicoes.value.trim(),dia}
 }
 f.oninput=calcular;calcular();
 async function gerar(gravar){
 if(!f.reportValidity()||!ok())return;
 const q=calcular();q.id=crypto.randomUUID().slice(0,8).toUpperCase();
 if(q.total<=0||!q.nome||!q.condicoes||q.itens.some(a=>!a[0]))return msg('Confira os campos e o total. O orçamento deve ser positivo.');
 if(gravar){const propostas=[q,...d.propostas];if(!await salvar({...d,propostas}))return;d.propostas=propostas;hist();msg('Proposta salva. Você pode baixar outra cópia no histórico.')}
 propostaPDF(q)
 }
 f.onsubmit=e=>{e.preventDefault();gerar(true)};$('apenas').onclick=()=>gerar(false)
}
