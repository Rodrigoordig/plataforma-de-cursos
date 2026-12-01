import { listar, cadastrar, buscarPorEmail, atualizarSenha, atualizarPerfil } from '../models/aluno.model.js';
import { gerarHashSenha, verificarSenha } from '../utils/password.js';
import { criarToken } from '../middleware/auth.js';

export async function listarAlunos(req, res) {
  try {
    const registros = await listar();
    res.json(registros);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao consultar alunos.' });
  }
}

export async function cadastrarAluno(req, res) {
  try {
    const { nome, email, senha } = req.body || {};
    if (!nome?.trim() || !email?.trim() || !senha || String(senha).length < 6) {
      return res.status(400).json({ mensagem: 'Informe nome, e-mail e senha com pelo menos 6 caracteres.' });
    }
    const aluno = await cadastrar({ nome: nome.trim(), email: email.trim().toLowerCase(), senha });
    res.status(201).json(aluno);
  } catch (erro) {
    if (erro.code === '23505') return res.status(409).json({ mensagem: 'Já existe um cadastro com este e-mail.' });
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao cadastrar aluno.' });
  }
}

export async function loginAluno(req, res) {
  try {
    const { email, senha } = req.body;

    const aluno = await buscarPorEmail(email);

    if (!aluno || !(await verificarSenha(senha, aluno.senha))) {
      return res.status(401).json({
        mensagem: 'E-mail ou senha inválidos.'
      });
    }

    if (!aluno.senha.startsWith('scrypt$')) {
      await atualizarSenha(aluno.id, await gerarHashSenha(senha));
    }

    res.json({
      id: aluno.id,
      tipo: 'aluno',
      nome: aluno.nome,
      email: aluno.email,
      token: criarToken(aluno.id, 'aluno')
    });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao realizar login.' });
  }
}
// Permite que o aluno autenticado altere seu próprio nome e e-mail.
export async function atualizarAluno(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id !== req.alunoId) {
      return res.status(403).json({ mensagem: 'Você só pode alterar seu próprio cadastro.' });
    }

    const nome = String(req.body?.nome || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();

    if (!nome || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ mensagem: 'Informe um nome e um e-mail válido.' });
    }

    const aluno = await atualizarPerfil(id, nome, email);
    if (!aluno) return res.status(404).json({ mensagem: 'Aluno não encontrado.' });

    return res.json({ mensagem: 'Cadastro atualizado com sucesso.', aluno });
  } catch (erro) {
    if (erro.code === '23505') {
      return res.status(409).json({ mensagem: 'Este e-mail já está cadastrado.' });
    }
    console.error(erro);
    return res.status(500).json({ mensagem: 'Erro ao atualizar cadastro do aluno.' });
  }
}
