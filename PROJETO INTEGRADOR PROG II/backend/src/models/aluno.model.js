import pool from '../config/database.js';
import { gerarHashSenha } from '../utils/password.js';

export async function listar() {
  const resultado = await pool.query(
    'SELECT id, nome, email, data_cadastro FROM alunos ORDER BY id'
  );

  return resultado.rows;
}

export async function cadastrar(dados) {
  const { nome, email, senha } = dados;

  const senhaHash = await gerarHashSenha(senha);
  const resultado = await pool.query(
    `INSERT INTO alunos (nome, email, senha)
     VALUES ($1, $2, $3)
     RETURNING id, nome, email, data_cadastro`,
    [nome, email, senhaHash]
  );

  return resultado.rows[0];
}

export async function buscarPorEmail(email) {
  const resultado = await pool.query(
    'SELECT * FROM alunos WHERE email = $1',
    [email]
  );

  return resultado.rows[0];
}
export async function atualizarSenha(id, senhaHash) {
  await pool.query('UPDATE alunos SET senha = $1 WHERE id = $2', [senhaHash, id]);
}

export async function atualizarPerfil(id, nome, email) {
  const resultado = await pool.query(
    `UPDATE alunos
     SET nome = $1, email = $2
     WHERE id = $3
     RETURNING id, nome, email, data_cadastro`,
    [nome, email, id]
  );
  return resultado.rows[0];
}
