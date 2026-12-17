# Planner Inteligente — MVP inicial

Aplicação web privada para registrar demandas por voz ou texto, interpretar o conteúdo com IA e acompanhar tarefas.

## O que já está implementado
- Tela de login/cadastro por e-mail e senha (Supabase Auth).
- Captura de voz em português via Web Speech API, quando suportada pelo navegador.
- Campo de texto como alternativa.
- Interpretação da demanda via OpenAI API (chave mantida no servidor).
- Persistência de tarefas no Supabase com Row Level Security.
- Dashboard com abertas, atrasadas e concluídas.
- Filtro por status, atualização de status e exclusão.

## Pré-requisitos
- Node.js 20+
- Projeto Supabase
- Chave da API da OpenAI
- Conta Vercel para publicação

## Configuração local
1. Instale Node.js 20 ou superior.
2. Na pasta do projeto, execute `npm install`.
3. Copie `.env.example` para `.env.local` e preencha as três variáveis.
4. No Supabase, abra SQL Editor e execute `supabase/schema.sql`.
5. Em Authentication > URL Configuration, configure a URL local `http://localhost:3000` e, depois, a URL publicada.
6. Em Authentication > Providers, mantenha Email habilitado. Para cadastro individual, desabilite novos cadastros depois de criar a conta ou configure convite/allowlist antes de produção.
7. Execute `npm run dev` e abra `http://localhost:3000`.

## Publicação
- Envie o projeto para um repositório Git privado.
- Importe o repositório na Vercel.
- Cadastre as variáveis do `.env.local` nas Environment Variables da Vercel.
- Publique e configure a URL no Supabase Auth.

## Segurança e próximos passos antes de uso real
- Nunca coloque `OPENAI_API_KEY` no navegador ou no repositório.
- Configure confirmação de e-mail, senha forte e recuperação de senha.
- Para uso estritamente individual, desabilite cadastro público no Supabase após criar a conta.
- A interpretação da IA é uma sugestão; revise os campos antes de inserir informações importantes.
- A captura de voz depende do suporte do navegador e normalmente exige HTTPS em produção.
- Implementar tela de revisão antes de salvar, edição de tarefa, responsáveis, recorrência, anexos, exportação e notificações.
- Não registre dados pessoais ou assistenciais de pacientes neste MVP. Antes de qualquer uso institucional, faça avaliação de segurança, LGPD e governança.
