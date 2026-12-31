<div align="center">

<img src=".github/logo.svg" alt="Logo do GitHub Portfolio Generator" width="120" height="120">

# GitHub Portfolio Generator

**Transforme qualquer perfil do GitHub num site de portfólio polido e pronto para compartilhar.**<br>
Digite um usuário e receba projetos em destaque, tecnologias principais e uma linha do tempo de experiência opcional. Feito com Next.js e a API pública do GitHub.

[![Demo ao vivo](https://img.shields.io/badge/Demo_ao_vivo-abrir-A78BFA?style=for-the-badge&logo=vercel&logoColor=white)](https://githubportifoliogenerator.vercel.app/)

[![CI](https://github.com/obrenoalvim/github-portfolio-generator/actions/workflows/ci.yml/badge.svg)](https://github.com/obrenoalvim/github-portfolio-generator/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/obrenoalvim/github-portfolio-generator?style=flat&logo=github&color=a78bfa)](https://github.com/obrenoalvim/github-portfolio-generator/stargazers)
[![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white)](#tecnologias)

[English](README.md) · **Português**

[Tecnologias](#tecnologias) · [Instalação](#instalação-e-execução-desenvolvimento) · [Personalização](#personalização-repositório-config) · [Como os repositórios são escolhidos](#como-os-repositórios-são-escolhidos) · [Perguntas frequentes](#perguntas-frequentes)

<img src=".github/social-preview.png" alt="github-portfolio-generator: Your GitHub profile, compiled to a portfolio." width="860">

</div>

---

Transforme seu perfil do GitHub em um portfólio profissional e personalizável. Este projeto em Next.js consome a API pública do GitHub para exibir informações do usuário, projetos em destaque, tecnologias principais e uma linha do tempo de experiência (opcional via configuração).

**Demo ao vivo:** [githubportifoliogenerator.vercel.app](https://githubportifoliogenerator.vercel.app/)

- Geração instantânea de portfólio em `/[username]`
- Destaque de repositórios com stars, forks, tópicos e linguagem
- Cálculo automático de principais tecnologias pelas linguagens dos repositórios
- Personalização por repositório `config` com arquivo `portfolio.json`
- Tema customizável (cores/background)
- Linha do tempo de experiências profissionais (opcional)
- UI moderna com Tailwind CSS e componentes shadcn/ui

## Tecnologias
- Next.js 15 (App Router)
- React 18 + TypeScript
- Tailwind CSS
- shadcn/ui + Radix UI
- Lucide Icons

## Pré-requisitos
- Node.js 18+ (recomendado)
- npm 9+ ou pnpm/yarn

## Instalação e execução (desenvolvimento)
```bash
# Instalar dependências
npm install

# Rodar em desenvolvimento
npm run dev

# Acesse
http://localhost:3000
```

Na página inicial, informe um username do GitHub (ex.: `octocat`) para gerar o portfólio em tempo real.

## Scripts disponíveis
- `npm run dev`: inicia o servidor de desenvolvimento
- `npm run build`: build de produção
- `npm run start`: inicia o servidor após o build
- `npm run lint`: executa o linter
- `npm test`: executa os testes

## Rotas
- `/`: Landing page com formulário para digitar o username
- `/:username`: Página do portfólio gerada a partir do perfil do GitHub

## Personalização (repositório config)
Você pode personalizar o portfólio criando no seu GitHub um repositório público chamado `config` contendo um arquivo `portfolio.json` na raiz:

Caminho buscado: `https://api.github.com/repos/<username>/config/contents/portfolio.json`

Exemplo de `portfolio.json`:
```json
{
  "theme": {
    "primaryColor": "#3B82F6"
  },
  "sections": {
    "about": "Desenvolvedor apaixonado por...",
    "skills": ["JavaScript", "React", "Node.js"],
    "featured": ["repo1", "repo2", "repo3"],
    "experience": [
      {
        "title": "Desenvolvedor Frontend",
        "company": "Empresa X",
        "period": "2022 a Atual",
        "summary": "Atuação em desenvolvimento de interfaces e design system.",
        "highlights": [
          "React + TypeScript",
          "Integração com APIs",
          "Performance e acessibilidade"
        ]
      }
    ]
  },
  "social": {
    "linkedin": "seu-usuario",
    "website": "https://seusite.com",
    "email": "voce@exemplo.com"
  }
}
```

Campos suportados:
- `theme.primaryColor`: cor de destaque (links, ícones)
- `sections.about`: texto de apresentação (sobre)
- `sections.skills`: lista de habilidades exibidas como badges
- `sections.featured`: nomes dos repositórios a destacar (diferencia maiúsculas), na ordem em que você escrever
- `sections.experience`: lista de experiências para a linha do tempo
- `social.linkedin`: seu usuário ou o endereço do seu perfil no LinkedIn
- `social.website`: URL do seu site/portfolio
- `social.email`: e-mail de contato

## Como os repositórios são escolhidos
- Busca todos os repositórios públicos do usuário via `GET /users/:username/repos?per_page=100` (paginado)
- Exclui repositórios chamados `config`, `readme` ou com o mesmo nome do usuário
- Ordena os projetos por número de stars (maior para menor)
- Exibe até 6 projetos em destaque; se `sections.featured` existir, usa exatamente os nomes listados
- Mostra tópicos do repositório (quando existirem) e métricas (stars/forks)
- Calcula as principais tecnologias a partir do campo `language` dos repositórios
- "Stars Total" soma as stars de **todos** os repositórios públicos do usuário (não só os exibidos)

Observação: forks ficam de fora, a não ser que sejam listados em `sections.featured`.

## Limites da API do GitHub
- O projeto utiliza a API pública sem autenticação por padrão (60 requisições/hora por IP)
- Em uso intenso, você pode atingir rate limit; considere adicionar autenticação no fetch (não implementado aqui por padrão)

## Build e produção
```bash
npm run build
npm run start
```

## Créditos
- [shadcn/ui](https://ui.shadcn.com/)
- [Radix UI](https://www.radix-ui.com/)
- [Lucide Icons](https://lucide.dev/)

---

## Perguntas frequentes

**Preciso entrar com o GitHub?**
Não. Ele lê dados públicos da API do GitHub sem autenticação, o que permite 60 requisições por hora por IP.

**Como personalizo meu portfólio?**
Crie um repositório público chamado `config` com um arquivo `portfolio.json` na raiz. Veja [Personalização](#personalização-repositório-config). Meu exemplo está em [obrenoalvim/config](https://github.com/obrenoalvim/config).

**Por que um dos meus repositórios não aparece?**
Repos chamados `config`, `readme` ou com o seu nome de usuário ficam de fora, e os forks também, a não ser que você liste o nome deles em `sections.featured`. Ele mostra até 6 projetos, ordenados por estrelas, a não ser que você liste nomes em `sections.featured`.

**O que acontece quando bato no rate limit?**
O GitHub recusa novas requisições até a hora virar. A autenticação não vem implementada por padrão, então espere ou adicione um token ao fetch.

## Mais ferramentas web do mesmo autor

- [**linkedin-insights**](https://github.com/obrenoalvim/linkedin-insights): transforme a exportação de analytics do LinkedIn num dashboard.
- [**github-wrapped**](https://github.com/obrenoalvim/github-wrapped): um poster estilo Spotify Wrapped para o seu ano no GitHub.
- [**status-hub**](https://github.com/obrenoalvim/status-hub): um grid só para toda página de status que você confere.

## Contribuindo

Bug ou ideia? Abra uma issue ou um PR. Veja o [CONTRIBUTING.md](CONTRIBUTING.md) e o [changelog](CHANGELOG.md).

## Licença

[MIT](LICENSE)

---

<div align="center">

Se isso transformou seu perfil num portfólio, uma ⭐ ajuda outras pessoas desenvolvedoras a encontrá-lo.

<sub>**Tópicos:** github-portfolio · portfolio-generator · developer-portfolio · github-api · portfolio-website · nextjs · react · typescript · tailwindcss · shadcn-ui</sub>

</div>
