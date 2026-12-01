import pool from '../config/database.js';
import { criarToken } from '../middleware/auth.js';
import { gerarHashSenha, verificarSenha } from '../utils/password.js';
import {
  listar,
  cadastrar,
  buscarPorEmail,
  atualizarDadosProfissionais,
  excluir,
  atualizarSenha
} from '../models/professor.model.js';

// Listar professores
export async function listarProfessores(req, res) {
  try {
    const registros = await listar();
    res.json(registros);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({
      mensagem: 'Erro ao consultar professores.'
    });
  }
}

// Cadastrar professor
export async function cadastrarProfessor(req, res) {
  try {
    const { nome, email, senha, disciplina, formacao } = req.body;

    if (!nome || !email || !senha || !disciplina) {
      return res.status(400).json({
        mensagem: 'Preencha todos os campos.'
      });
    }

    if (String(senha).length < 6) return res.status(400).json({ mensagem: 'A senha deve ter pelo menos 6 caracteres.' });

    const professor = await cadastrar({
      nome,
      email,
      senha,
      disciplina,
      formacao
    });

    res.status(201).json(professor);

  } catch (erro) {
    if (erro.code === '23505') return res.status(409).json({ mensagem: 'Já existe um cadastro com este e-mail.' });
    console.error(erro);
    res.status(500).json({
      mensagem: 'Erro ao cadastrar professor.'
    });
  }
}

// Login do professor
export async function loginProfessor(req, res) {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({
        mensagem: 'Informe e-mail e senha.'
      });
    }

    const professor = await buscarPorEmail(email);

    if (!professor || !(await verificarSenha(senha, professor.senha))) {
      return res.status(401).json({
        mensagem: 'E-mail ou senha incorretos.'
      });
    }

    if (!professor.senha.startsWith('scrypt$')) {
      await atualizarSenha(professor.id, await gerarHashSenha(senha));
    }

    res.json({
      id: professor.id,
      tipo: 'professor',
      nome: professor.nome,
      email: professor.email,
      area: professor.disciplina,
      formacao: professor.formacao,
      token: criarToken(professor.id, 'professor')
    });

  } catch (erro) {
    console.error(erro);
    res.status(500).json({
      mensagem: 'Erro ao realizar login.'
    });
  }
}

export async function atualizarProfessor(req, res) {
  try {
    const id = Number(req.params.id);
    if (id !== req.professorId) return res.status(403).json({ mensagem: 'Você só pode alterar seu próprio cadastro.' });
    const formacao = String(req.body.formacao || '').trim();
    const disciplina = String(req.body.disciplina || '').trim();
    if (!Number.isInteger(id) || id <= 0 || !formacao || !disciplina) {
      return res.status(400).json({ mensagem: 'Informe formação e área de atuação.' });
    }
    const professor = await atualizarDadosProfissionais(id, formacao, disciplina);
    if (!professor) return res.status(404).json({ mensagem: 'Professor não encontrado.' });
    return res.json({ mensagem: 'Dados profissionais atualizados.', professor });
  } catch (erro) {
    console.error(erro);
    return res.status(500).json({ mensagem: 'Erro ao atualizar professor.' });
  }
}

export async function excluirProfessor(req, res) {
  try {
    const id = Number(req.params.id);
    if (id !== req.professorId) return res.status(403).json({ mensagem: 'Você só pode excluir seu próprio cadastro.' });
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ mensagem: 'Professor inválido.' });
    const vinculo = await pool.query(
      'SELECT id FROM cursos WHERE professor_id = $1 LIMIT 1', [id]
    );
    if (vinculo.rows.length) {
      return res.status(409).json({ mensagem: 'Não é possível excluir: este professor possui cursos vinculados.' });
    }
    const removido = await excluir(id);
    if (!removido) return res.status(404).json({ mensagem: 'Professor não encontrado.' });
    return res.json({ mensagem: 'Cadastro do professor excluído.' });
  } catch (erro) {
    console.error(erro);
    return res.status(500).json({ mensagem: 'Erro ao excluir professor.' });
  }
}
