# Motoboys 24H

App PWA (React + Vite + TypeScript + Tailwind + Supabase) para empresas solicitarem motoboys e motoboys aceitarem corridas em tempo real.

## 1. Rodar no seu computador

1. Instale o **Node.js 18+** (https://nodejs.org, versão LTS).
2. Abra o terminal dentro desta pasta e rode:
   ```bash
   npm install
   ```
3. Copie `.env.example` para `.env` e preencha com os dados do Supabase (Project Settings > API):
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-anon-publica
   ```
4. Rode `npm run dev` e abra o endereço mostrado (normalmente http://localhost:5173).

> Antes disso, execute o script SQL da Etapa 1 no SQL Editor do Supabase.

## 2. Subir para o GitHub

1. Crie uma conta em https://github.com e clique em **New repository**. Nome: `motoboys24h`. Deixe **Private** e **não** marque "Add a README". Clique em **Create repository**.
2. No terminal, dentro da pasta do projeto:
   ```bash
   git init
   git add .
   git commit -m "Motoboys 24H: primeira versão"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/motoboys24h.git
   git push -u origin main
   ```
   O arquivo `.env` **não** sobe (está no `.gitignore`). Isso é proposital.

## 3. Publicar na Vercel

1. Entre em https://vercel.com com a conta do GitHub.
2. Clique em **Add New... > Project** e escolha o repositório `motoboys24h` (**Import**).
3. A Vercel detecta **Vite** sozinha. Em **Environment Variables**, adicione:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Clique em **Deploy**. Em 1 a 2 minutos você recebe o link (`https://motoboys24h.vercel.app`).
5. A cada `git push` na branch `main`, a Vercel publica a atualização sozinha.

## 4. Ajustes finais no Supabase

- **Authentication > URL Configuration**: em **Site URL** coloque o link da Vercel e adicione-o também em **Redirect URLs**.
- **Authentication > Sign In / Providers > Email**: reative **Confirm email** antes de abrir para clientes reais.

## 5. Instalar no celular (PWA)

- **Android (Chrome):** abra o link, toque nos três pontinhos e em **Instalar aplicativo**.
- **iPhone (Safari):** toque em Compartilhar e em **Adicionar à Tela de Início**.

Notificação sonora: o motoboy precisa tocar em **Ativar som / Ficar online** (o celular só libera áudio depois de um toque) e manter o app aberto.

## 6. Testar

1. Crie uma conta **Empresa** e, em outro navegador (ou aba anônima), uma conta **Motoboy**.
2. Empresa: aba **Perfil** > capture as coordenadas da loja > Salvar.
3. Motoboy: aba **Perfil** > cadastre a chave PIX > Salvar. Aba **Corridas** > **Ativar som / Ficar online**.
4. Empresa: aba **Solicitar** > calcule e publique. O motoboy ouve o alerta.
5. Motoboy aceita, inicia a rota e marca como entregue. A empresa copia o PIX e marca como paga.

## Estrutura

```
src/
  lib/        supabase, tipos, Haversine/OSRM, som, upload, formatação, hook de tempo real
  context/    AuthContext (sessão e perfil)
  components/ Layout, ImagePicker, StatusBadge
  pages/      Login, company/*, courier/*
public/       logo.svg e ícones do PWA
```

`npm run typecheck` verifica os tipos do TypeScript (o deploy não depende dele).
