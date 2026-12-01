import pool from '../config/database.js';
import { gerarHashSenha } from '../utils/password.js';

export async function listar() {
  const resultado = await pool.query(
    'SELECT id, nome, email, disciplina, formacao, data_cadastro FROM professores ORDER BY id'
  );

  return resultado.rows;
}

export async function cadastrar(dados) {
  const { nome, email, senha, disciplina, formacao } = dados;

  const senhaHash = await gerarHashSenha(senha);
  const resultado = await pool.query(
    `INSERT INTO professores (nome, email, senha, disciplina, formacao)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, nome, email, disciplina, formacao`,
    [nome, email, senhaHash, disciplina, formacao || null]
  );

  return resultado.rows[0];
}

export async function buscarPorEmail(email) {
  const resultado = await pool.query(
    'SELECT * FROM professores WHERE email = $1',
    [email]
  );

  return resultado.rows[0];
}

export async function atualizarDadosProfissionais(id, formacao, disciplina) {
  const resultado = await pool.query(
    `UPDATE professores SET formacao = $1, disciplina = $2
     WHERE id = $3
     RETURNING id, nome, email, disciplina, formacao, data_cadastro`,
    [formacao, disciplina, id]
  );
  return resultado.rows[0];
}

export async function excluir(id) {
  const resultado = await pool.query(
    'DELETE FROM professores WHERE id = $1 RETURNING id', [id]
  );
  return resultado.rows[0];
}

export async function atualizarSenha(id, senhaHash) {
  await pool.query('UPDATE professores SET senha = $1 WHERE id = $2', [senhaHash, id]);
}
