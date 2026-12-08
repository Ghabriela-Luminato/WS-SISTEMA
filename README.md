# Controle de Dados WS

## Preview


### Tela de Login
![Login](./screenshots/login.png)

### Dashboard
![Dashboard](./screenshots/dashboard.png)

### Ordens de Serviço
![Ordens de Serviço](./screenshots/ordens-servico.png)

### Pré-Impressão
![Pré-Impressão](./screenshots/pre-impressao.png)

### Impressão
![Impressão](./screenshots/impressao.png)

### Corte
![Corte](./screenshots/corte.png)

### Expedição
![Expedição](./screenshots/expedicao.png)

### Avaliação dos Processos
![Avaliação](./screenshots/avaliacao.png)

### Perfil de Usuário
![Perfil](./screenshots/perfil.png)

---

## Sobre o Projeto

O **Controle de Dados WS** é um sistema web desenvolvido durante minha participação no **Grupo de Projeto (GP) do SENAI**.

O projeto tem como objetivo auxiliar na organização e no gerenciamento dos processos internos de uma gráfica, proporcionando maior controle sobre as ordens de serviço e o acompanhamento das etapas de produção.

A aplicação permite acompanhar o andamento dos pedidos, organizar as atividades dos setores e visualizar informações importantes por meio de um dashboard.

O desenvolvimento foi realizado utilizando React, JavaScript e CSS, com integração ao Supabase para armazenamento e gerenciamento dos dados.

Além da programação, participei da construção da interface e da organização das páginas e componentes da aplicação.

---

## Tecnologias Utilizadas

- **React 19** – Desenvolvimento da interface.
- **Vite** – Ambiente de desenvolvimento e build.
- **JavaScript (ES6+)** – Lógica e funcionalidades.
- **CSS3** – Estilização e responsividade.
- **React Router DOM** – Navegação entre páginas.
- **Supabase** – Banco de dados e armazenamento.
- **Chart.js** – Criação de gráficos e indicadores.
- **React Icons** – Ícones da interface.
- **LocalStorage** – Armazenamento local de informações.

---

## Funcionalidades

### Autenticação e Usuários
- Sistema de login.
- Cadastro e gerenciamento de usuários.
- Identificação de usuários por setor.
- Controle de acesso administrativo por código.
- Edição de informações do perfil.
- Personalização de foto de perfil.
- Ativação e desativação de usuários.

### Dashboard
- Painel principal com indicadores.
- Visualização de informações da produção.
- Gráficos para acompanhamento dos dados.
- Resumo das atividades do sistema.

### Ordens de Serviço
- Cadastro de ordens de serviço.
- Consulta e gerenciamento dos pedidos.
- Edição e exclusão de registros.
- Pesquisa de ordens.
- Acompanhamento do andamento dos serviços.

### Controle de Produção

O sistema possui páginas específicas para acompanhar as etapas de produção:

- Pré-Impressão.
- Impressão.
- Corte.
- Expedição.

### Avaliação
- Acompanhamento dos processos.
- Consulta ao histórico de atividades.
- Registro das movimentações realizadas.

### Interface
- Layout organizado e intuitivo.
- Menu lateral de navegação.
- Cabeçalho com identificação do sistema.
- Páginas separadas por funcionalidade.
- Interface adaptável a diferentes tamanhos de tela.

---

## Organização do Processo Produtivo

O sistema foi estruturado para acompanhar as principais etapas do fluxo de produção de uma gráfica.

| Etapa | Descrição |
|---|---|
| Ordem de Serviço | Cadastro e gerenciamento dos pedidos. |
| Pré-Impressão | Acompanhamento dos serviços nessa etapa. |
| Impressão | Controle dos trabalhos de impressão. |
| Corte | Acompanhamento dos serviços de corte. |
| Expedição | Controle dos pedidos encaminhados para entrega. |
| Avaliação | Consulta e acompanhamento do histórico dos processos. |

---

## Banco de Dados – Supabase

O projeto utiliza o **Supabase** para armazenar e consultar informações.

Foram estruturadas três tabelas principais:

| Tabela | Finalidade |
|---|---|
| `usuarios` | Armazenamento dos dados dos usuários. |
| `ordens` | Armazenamento das ordens de serviço. |
| `historico` | Registro das atividades realizadas. |

O sistema também utiliza o LocalStorage como alternativa para armazenamento local quando o Supabase não está configurado ou disponível para determinadas consultas.

### Configuração do Supabase

1. Crie um projeto no Supabase.
2. Acesse as configurações do projeto e obtenha a URL e a chave de acesso.
3. Crie um arquivo `.env` na raiz do projeto.
4. Adicione as seguintes variáveis:

```env
VITE_SUPABASE_URL=sua_url_supabase
VITE_SUPABASE_ANON_KEY=sua_chave_anon
```

5. Acesse o SQL Editor do Supabase.
6. Execute o conteúdo do arquivo `supabase-migration.sql` para criar as tabelas necessárias.

**Observação:** as políticas de acesso do SQL fornecido são permissivas e precisam ser revisadas antes de utilizar o sistema em produção com dados reais.

---

## Como Executar o Projeto

### Pré-requisitos

- Node.js instalado.
- npm instalado.
- Conta e projeto no Supabase (para utilizar o banco de dados remoto).

### 1. Clone o repositório

```bash
git clone URL_DO_REPOSITORIO
```

### 2. Entre na pasta do projeto

```bash
cd WS-SISTEMA-main
```

### 3. Instale as dependências

```bash
npm install
```

### 4. Configure o Supabase

Crie o arquivo `.env` e configure as variáveis de ambiente conforme explicado anteriormente.

### 5. Execute o projeto

```bash
npm run dev
```

### 6. Acesse pelo navegador

```text
http://localhost:5173
```

---

## Outros Comandos

Para verificar erros de código utilizando ESLint:

```bash
npm run lint
```

Para gerar a versão de produção:

```bash
npm run build
```

Para visualizar a versão de produção localmente:

```bash
npm run preview
```

---

## Estrutura do Projeto

```text
WS-SISTEMA-main/
│
├── screenshots/          # Capturas de tela do sistema
│   ├── login.png
│   ├── dashboard.png
│   ├── ordens-servico.png
│   ├── pre-impressao.png
│   ├── impressao.png
│   ├── corte.png
│   ├── expedicao.png
│   ├── avaliacao.png
│   └── perfil.png
│
├── src/
│   │
│   ├── assets/           # Imagens e logotipo
│   │
│   ├── components/       # Componentes reutilizáveis
│   │   ├── Header.jsx
│   │   ├── Sidebar.jsx
│   │   └── KPI.jsx
│   │
│   ├── lib/              # Configuração do Supabase
│   │   └── supabase.js
│   │
│   ├── pages/            # Páginas do sistema
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── OrdemServico.jsx
│   │   ├── PreImpressao.jsx
│   │   ├── Impressao.jsx
│   │   ├── Corte.jsx
│   │   ├── Expedicao.jsx
│   │   ├── Avaliacao.jsx
│   │   └── Perfil.jsx
│   │
│   ├── routes/           # Configuração das rotas
│   │   └── AppRoutes.jsx
│   │
│   ├── services/         # Serviços e operações de dados
│   │   ├── authService.js
│   │   └── osService.js
│   │
│   ├── styles/           # Arquivos CSS
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── supabase-migration.sql
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── eslint.config.js
├── .gitignore
└── README.md
```

---

## Considerações Finais

O desenvolvimento deste projeto durante minha participação no **GP do SENAI** foi uma oportunidade de colocar em prática conhecimentos de programação e desenvolvimento web, trabalhando na construção de uma solução voltada para uma necessidade real.

Durante o projeto, pude desenvolver e aprimorar habilidades como:

- Desenvolvimento de aplicações com React.
- Criação e reutilização de componentes.
- Organização de páginas e rotas.
- Integração com banco de dados.
- Manipulação e armazenamento de informações.
- Desenvolvimento de interfaces com CSS.
- Estruturação de funcionalidades.
- Resolução de problemas e trabalho em equipe.

O **Controle de Dados WS** representa uma experiência importante na minha trajetória de aprendizado e desenvolvimento na área de tecnologia.

---

## Desenvolvido por

**Ghabriela de Oliveira Santos Luminato**

Projeto desenvolvido durante minha participação no **Grupo de Projeto (GP) do SENAI**.