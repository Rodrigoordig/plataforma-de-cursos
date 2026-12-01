# Plataforma de Cursos

Aplicação web para gerenciamento de cursos, professores, alunos e matrículas.

## Tecnologias
- Frontend: HTML5, CSS3 e JavaScript.
- Backend: Node.js e Express.
- Banco de dados: PostgreSQL.

## Requisitos
- Node.js 18 ou superior.
- PostgreSQL.

## Configuração
1. Crie um banco PostgreSQL (por exemplo, `plataforma_cursos`).
2. Execute o script `database.sql` no banco criado.
3. Entre na pasta `backend` e instale as dependências:

   ```bash
   cd backend
   npm install
   ```

4. Copie `.env.example` para `.env` e preencha os dados de acesso ao PostgreSQL e uma chave secreta forte.
5. Inicie o servidor:

   ```bash
   npm run dev
   ```

6. Acesse `http://localhost:3001`.

## Variáveis de ambiente
`PORT`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` e `SESSION_SECRET`.

## Funcionalidades
- Cadastro e autenticação de alunos e professores.
- Cadastro, consulta, edição e exclusão de cursos.
- Matrícula de alunos em cursos, com prevenção de duplicidade.
- Consulta de matrículas e dashboard com totais.
- Controle de acesso por perfil nas operações de cursos e matrículas.

## Banco de dados
O arquivo `database.sql` cria as tabelas `alunos`, `professores`, `cursos` e `matriculas`, incluindo as relações e a restrição de matrícula única.


### Perfil do aluno

Na área do aluno, é possível atualizar o próprio nome e e-mail. A API exige autenticação e permite alterar somente o cadastro associado ao token de acesso.
