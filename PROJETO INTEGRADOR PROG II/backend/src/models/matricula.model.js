import pool from '../config/database.js';

export async function cadastrar(aluno_id, curso_id) {
  const resultado = await pool.query(
    `INSERT INTO matriculas (aluno_id, curso_id)
     VALUES ($1, $2)
     ON CONFLICT (aluno_id, curso_id) DO NOTHING
     RETURNING id, aluno_id, curso_id, data_matricula, status`,
    [aluno_id, curso_id]
  );

  if (resultado.rows[0]) return { matricula: resultado.rows[0], criada: true };

  const existente = await pool.query(
    `SELECT id, aluno_id, curso_id, data_matricula, status
     FROM matriculas WHERE aluno_id = $1 AND curso_id = $2`,
    [aluno_id, curso_id]
  );

  return { matricula: existente.rows[0], criada: false };
}

export async function listarPorAluno(aluno_id) {
  const resultado = await pool.query(
    `SELECT m.id AS matricula_id, m.data_matricula, m.status,
            c.id AS curso_id, c.nome AS curso, c.descricao,
            c.duracao, c.nivel, p.nome AS professor
     FROM matriculas m
     INNER JOIN cursos c ON c.id = m.curso_id
     LEFT JOIN professores p ON p.id = c.professor_id
     WHERE m.aluno_id = $1
     ORDER BY m.data_matricula DESC`,
    [aluno_id]
  );
  return resultado.rows;
}

export async function listarPorCurso(curso_id, professor_id) {
  const resultado = await pool.query(
    `SELECT m.id AS matricula_id, m.data_matricula, m.status,
            a.id AS aluno_id, a.nome, a.email
     FROM matriculas m
     INNER JOIN alunos a ON a.id = m.aluno_id
     INNER JOIN cursos c ON c.id = m.curso_id
     WHERE m.curso_id = $1 AND c.professor_id = $2
     ORDER BY a.nome`,
    [curso_id, professor_id]
  );
  return resultado.rows;
}


export async function listarTodas() {
  const resultado = await pool.query(
    `SELECT m.id, m.data_matricula, m.status,
            a.nome AS aluno, c.nome AS curso
     FROM matriculas m
     INNER JOIN alunos a ON a.id = m.aluno_id
     INNER JOIN cursos c ON c.id = m.curso_id
     ORDER BY m.data_matricula DESC, m.id DESC`
  );
  return resultado.rows;
}

export async function excluir(id, aluno_id) {
  const resultado = await pool.query(
    `DELETE FROM matriculas
     WHERE id = $1 AND aluno_id = $2
     RETURNING id`,
    [id, aluno_id]
  );
  return resultado.rows[0];
}


export async function atualizarStatus(id, status) {
  const resultado = await pool.query(
    `UPDATE matriculas SET status = $1 WHERE id = $2
     RETURNING id, aluno_id, curso_id, data_matricula, status`,
    [status, id]
  );
  return resultado.rows[0];
}
