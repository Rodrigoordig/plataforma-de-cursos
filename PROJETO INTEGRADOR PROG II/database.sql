-- Banco de dados da Plataforma de Cursos
-- Execute este arquivo no banco PostgreSQL escolhido no arquivo .env.

CREATE TABLE IF NOT EXISTS alunos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(180) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS professores (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(180) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    disciplina VARCHAR(120) NOT NULL,
    formacao VARCHAR(160),
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cursos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    descricao TEXT NOT NULL,
    duracao INTEGER NOT NULL,
    nivel VARCHAR(50) DEFAULT 'Iniciante',
    professor_id INTEGER REFERENCES professores(id),
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- Matrículas dos alunos nos cursos.
CREATE TABLE IF NOT EXISTS matriculas (
    id SERIAL PRIMARY KEY,
    aluno_id INTEGER NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
    curso_id INTEGER NOT NULL REFERENCES cursos(id) ON DELETE CASCADE,
    data_matricula TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(30) NOT NULL DEFAULT 'Ativa',
    CONSTRAINT matricula_aluno_curso_unica UNIQUE (aluno_id, curso_id)
);

-- Atualização para bancos já existentes.
ALTER TABLE professores ADD COLUMN IF NOT EXISTS formacao VARCHAR(160);
