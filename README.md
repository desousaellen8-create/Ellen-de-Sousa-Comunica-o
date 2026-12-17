# Ellen de Sousa — catálogo e área do cliente

## Teste local
Abra a prévia HTML separada no navegador, entre em Área do cliente e escolha Explorar como cliente. Use apenas informações fictícias. A demonstração não fala com o banco e perde os dados ao sair ou recarregar. Nunca publique a prévia como portal real.

## Publicação
1. Crie um repositório privado no GitHub e envie o conteúdo descompactado deste pacote. Na raiz devem aparecer este README, banco.sql e public. Não envie cadastros, arquivos privados, senhas ou chaves administrativas.
2. Crie um projeto Supabase exclusivo. Execute banco.sql uma única vez no SQL Editor. Em Authentication desative novos cadastros públicos e o acesso anônimo. Ative a autenticação por e-mail. Configure SMTP próprio para enviar aos clientes. No modelo Magic Link, use o código {{ .Token }} no corpo do e-mail em vez do link. Crie os usuários autorizados em Authentication > Users com e-mail conferido. Evite contas compartilhadas.
3. Edite public/config.js. Em url use a URL HTTPS do projeto Supabase sem barra final, em key use apenas a chave pública sb_publishable_ e em whatsapp seu número comercial com 55 e DDD, só dígitos. O botão de orçamento só aparece com o número configurado.
4. No Cloudflare Pages conecte o repositório GitHub, selecione a branch principal, sem framework, comando de build exit 0, diretório de saída public. Somente essa pasta é pública. Configure a URL do site no Supabase Auth. Mantenha as prévias de desenvolvimento isoladas do banco de produção.
5. Antes de receber clientes, inclua seus dados de contato e aviso de privacidade, explique o uso e a retenção das respostas. Teste com duas contas fictícias. Confirme que cada uma vê e altera somente suas próprias respostas e aprovações. Teste rascunho, saída, novo login, envio definitivo e acesso bloqueado após envio. Verifique também que um visitante sem sessão não lê respostas.

## Uso
O login é por código enviado ao e-mail cadastrado. A sessão fica em memória. Ao atualizar a página, entre novamente. Salve o rascunho antes de sair. Cada conta mantém um briefing, que aceita vários serviços. Depois do envio, apenas Ellen pode reabrir pelo painel do Supabase, alterando enviado para false.
No Table Editor, consulte briefings pelo identificador de cliente em Authentication > Users. Para pedir uma aprovação, insira uma linha em aprovacoes com o UUID correto em cliente, titulo, descricao e link HTTPS opcional. Use links privados com permissão individual, nunca links públicos para documentos confidenciais. Deixe decisao e comentario nulos. Confira a decisão no painel. Para nova versão crie outra linha. O cliente deve entrar novamente para buscar novos itens.
Esta versão não inclui e-mail automático de aviso para Ellen, upload, financeiro ou painel administrativo separado. O formulário recebe links. Os preços internos não foram publicados.

Documentação https://supabase.com/docs/guides/auth/auth-email-passwordless e https://developers.cloudflare.com/pages/configuration/git-integration/
