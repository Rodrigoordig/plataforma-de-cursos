import pool from '../config/database.js';

export async function listar() {
  const resultado = await pool.query(
    `SELECT c.*, p.nome AS professor
     FROM cursos c
     LEFT JOIN professores p ON p.id = c.professor_id
     ORDER BY c.id`
  );

  return resultado.rows;
}

export async function cadastrar(dados) {
  const { nome, descricao, duracao, nivel, professor_id } = dados;

  const resultado = await pool.query(
    `INSERT INTO cursos (nome, descricao, duracao, nivel, professor_id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [nome, descricao, duracao, nivel, professor_id]
  );

  return resultado.rows[0];
}

export async function atualizar(id, dados, professor_id) {
  const { nome, descricao, duracao, nivel } = dados;

  const resultado = await pool.query(
    `UPDATE cursos
     SET nome = $1, descricao = $2, duracao = $3, nivel = $4
     WHERE id = $5 AND professor_id = $6
     RETURNING *`,
    [nome, descricao, duracao, nivel, id, professor_id]
  );

  return resultado.rows[0];
}

export async function excluir(id, professor_id) {
  const resultado = await pool.query(
    'DELETE FROM cursos WHERE id = $1 AND professor_id = $2 RETURNING *',
    [id, professor_id]
  );

  return resultado.rows[0];
}