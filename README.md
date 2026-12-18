# Catita Imóveis – Autodeclaração Fiscal

```
site/formulario_proprietario.html   -> formulário público (vai para o GitHub Pages)
email/email_comunicado_catita.html  -> modelo de e-mail (mala direta)
apps_script/Code.gs                 -> recebe os dados e grava na planilha Google
interno/painel_interno_catita.html  -> painel da equipe (NÃO vai para o GitHub)
```

Fluxo: proprietário recebe o e-mail -> abre o formulário -> os dados caem na planilha -> a equipe consulta na planilha ou no painel.

## 1. Planilha + Apps Script (uma vez só)

1. Crie uma planilha em sheets.google.com (ex.: "Autodeclarações Catita").
2. Menu **Extensões > Apps Script**, apague o conteúdo e cole todo o `apps_script/Code.gs`.
3. Ícone de engrenagem (**Configurações do projeto**) > **Propriedades do script** > Adicionar:
   `PAINEL_TOKEN` = uma senha longa (é a senha do painel interno).
4. **Implantar > Nova implantação > App da Web**: Executar como **Eu**; Quem tem acesso **Qualquer pessoa**. Autorize quando o Google pedir.
5. Copie a URL que termina em `/exec`.

> Ao alterar o `Code.gs` depois, use **Implantar > Gerenciar implantações > Editar > Nova versão**, senão a URL continua com o código antigo.

## 2. Colocar a URL nos arquivos

Em `site/formulario_proprietario.html` e `interno/painel_interno_catita.html`, troque
`COLE_AQUI_A_URL_DO_APPS_SCRIPT` pela URL `/exec`.

## 3. Publicar o formulário (GitHub Pages)

Publique **somente** `site/`, `email/` e `apps_script/` no repositório. O `.gitignore` já exclui `interno/`, CSVs e os arquivos originais.
No GitHub: Settings > Pages > Branch `main`, pasta `/ (root)`.
O endereço fica algo como `https://rcordeiro7.github.io/Catita-Imoveis/site/formulario_proprietario.html`

## 4. E-mail

Na ferramenta de disparo, troque `{{nome}}` e `{{link_formulario_proprietario}}` por coluna da lista. O link de cada proprietário:

`https://rcordeiro7.github.io/Catita-Imoveis/site/formulario_proprietario.html?contrato=1024`

O formulário já preenche o contrato (e o nome, com `&nome=...`) a partir do link. Envie primeiro um teste para você mesmo.

## 5. Painel interno

Abra `interno/painel_interno_catita.html` direto no computador (duplo clique). Ele pede o `PAINEL_TOKEN` uma vez por sessão e lista os dados por grupo, com download em CSV. A planilha em si também serve de painel.

## Cuidados

- Os dados têm CPF/CNPJ: mantenha a planilha **privada** (só a equipe) e não publique o CSV.
- A URL `/exec` é pública por necessidade (o formulário precisa dela), mas só aceita gravar; ler dados exige o `PAINEL_TOKEN`.
- Se trocar a senha, mude `PAINEL_TOKEN` nas propriedades do script.

