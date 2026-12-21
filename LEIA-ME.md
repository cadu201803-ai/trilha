# Trilha: como colocar no ar

Para testar antes, abra `site/index.html` no navegador. Sem configuração, ela roda em modo de teste, sem login.

**Publique somente a pasta `site`.** O PDF do seu plano tem dados pessoais e deve ficar fora dela.

## 1. Banco e login (Supabase)

1. Crie uma conta em https://supabase.com e um projeto novo (região São Paulo).
2. Abra **SQL Editor**, cole todo o conteúdo de `banco/schema.sql` e clique em **Run**.
3. Anote o **código do administrador** que aparece no resultado. Ele serve para criar a sua conta. Não passe para ninguém.
4. Em **Authentication > Sign In / Providers > Email**, mantenha o provedor ligado e desligue **Confirm email**. O login usa um acesso personalizado, então nenhum e-mail é enviado.
5. Em **Project Settings**, copie a **Project URL** e a chave **publishable** (ou `anon`) para `site/config.js`.
   Nunca use a chave `secret` / `service_role` ali.

## 2. Publicar (Vercel)

Crie uma conta em https://vercel.com. Depois, no terminal, dentro da pasta `site`:

    npx vercel --prod

Aceite as opções padrão. No final aparece o endereço da página.

## 3. Primeira conta

**Crie a sua conta primeiro.** A primeira conta recebe os treinos A a E do PDF; as outras respondem um questionário e a Trilha monta o treino de cada uma.
Ela também é a única que vê o painel de acessos.

## Painel de acessos

Em **Perfil > Painel de acessos** você cria o login de cada pessoa, gera senha nova, suspende, reativa ou exclui.
Ao criar um acesso, aparece uma mensagem pronta com endereço, acesso e senha para você enviar.
O **acesso** é um nome que você escolhe para a pessoa, como `ana.treino`: de 3 a 30 letras ou números, sem espaços. Maiúsculas e acentos não fazem diferença.
No painel do Supabase, cada conta aparece com um e-mail interno (`ana.treino@SEU-PROJETO.supabase.co`). Ele não recebe mensagens. Se trocar a Project URL por um domínio próprio, os acessos já criados deixam de funcionar.
Não crie usuários pelo painel do Supabase: ali falta o código, e o cadastro é recusado.
Mantenha ligada no Supabase a opção de permitir novos cadastros (**Allow new users to sign up**). Sem o código, ninguém consegue se cadastrar por fora.

## Treino personalizado

Cada pessoa responde 6 etapas (perfil, nível, objetivo, dias e duração, equipamentos, dores e pontos fracos) ao criar a conta ou em **Ficha > Montar meu treino**.
O treino é montado por regras fixas em `site/builder.js`, sem inteligência artificial e sem custo. As respostas ficam no perfil, que os amigos não veem.

## Manutenção

- **Atualizar da primeira versão:** rode `banco/schema.sql` de novo no SQL Editor (nada é apagado) e publique a pasta `site` outra vez.
- **Ver o código do administrador:** `select invite_code from private.settings;`
- **Trocar o código:** `update private.settings set invite_code = 'NOVOCODIGO';` (letras maiúsculas)
- **Alguém esqueceu a senha:** clique em **Nova senha** no painel de acessos.
- **Você esqueceu a sua senha:** no SQL Editor, defina uma provisória e troque em Perfil:

      update auth.users set encrypted_password = extensions.crypt('SENHA-PROVISORIA', extensions.gen_salt('bf'))
      where email like 'seu-acesso@%';

- **Projeto pausado:** no plano gratuito, o Supabase pode pausar projetos sem uso por cerca de uma semana. Reative pelo painel.
- **Privacidade:** amigos veem nome, XP, liga, ofensiva, % da meta e a medalha final. Peso, medidas, dores e anotações ficam privados. A % e a medalha podem ser escondidas no Perfil. Você, como dono do projeto no Supabase, consegue ver todos os dados pelo painel. Avise seus amigos.
