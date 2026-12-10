# Havana — catálogo

Protótipo em React + Vite para organizar os itens enviados pela Havana Tabacaria & Head Shop. A experiência separa sedas, piteiras, acessórios, tabaco e charutos; o acervo inicial usa as fotos fornecidas. Nomes e descrições são rótulos provisórios baseados no que está visível nas imagens. A disponibilidade não é indicada.

## Rodar localmente

1. Instale Node.js 20 ou superior.
2. Execute `npm install` e depois `npm run dev`.
3. Abra o endereço local informado pelo Vite.

Sem credenciais do Supabase, o site usa os dados locais para demonstração. Para habilitar o painel interno, configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com base em `.env.example`, aplique `supabase/schema.sql` e troque cada `REPLACE-WITH-ADMIN-USER-UUID` pelo UUID do usuário administrador.

O painel, acessível por **Área interna**, envia as fotos para o bucket `havana-catalogo` e os metadados para a tabela `products`. O acesso depende do login por link de e-mail e das políticas RLS do banco. Não use chave `service_role` no navegador.

## Acervo inicial

As fotos estão em `public/images/`, com nomes numéricos preservando a referência original. A imagem `755105347.jpg` contém a logo enviada e é usada no topo, no rodapé e como favicon. A grade exibe inicialmente produtos das categorias de acessórios, sedas e piteiras. Tabaco e charutos aparecem como categorias de consulta presencial, sem listagem promocional.

## Publicação e produtos fumígenos

Este protótipo não configura checkout, preços nem pedidos online. A Anvisa informa que a propaganda de produtos fumígenos derivados do tabaco é proibida, salvo a exposição no interior do ponto de venda sob requisitos específicos; a RDC nº 840/2023 também proíbe sua comercialização pela internet. Por isso, o protótipo mantém tabaco e charutos fora da grade online e indica consulta presencial. Antes de publicar ou alterar essa apresentação, confirme o formato permitido com orientação jurídica e sanitária.

- [Anvisa — Propaganda e exposição](https://www.gov.br/anvisa/pt-br/setorregulado/regularizacao/tabaco/propaganda-e-exposicao)
- [RDC Anvisa nº 840/2023](https://anvisalegis.datalegis.net/action/ActionDatalegis.php?acao=abrirTextoAto&cod_menu=8542&cod_modulo=310&link=S&numeroAto=00000840&orgao=RDC%2FDC%2FANVISA%2FMS&seqAto=000&tipo=RDC&valorAno=2023)
- [Lei nº 9.294/1996 — Planalto](https://www.planalto.gov.br/ccivil_03/leis/l9294.htm)

## Próximo passo para GitHub

O projeto ainda precisa de um repositório de destino. Crie um repositório vazio chamado `havana-catalogo` na conta GitHub conectada e envie o link, ou configure o acesso da integração GitHub para esse repositório. A conexão atual não retornou repositórios acessíveis e não oferece criação de repositório.
