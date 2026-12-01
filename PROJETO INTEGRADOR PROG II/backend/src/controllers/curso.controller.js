import {
  listar,
  cadastrar,
  atualizar,
  excluir
} from '../models/curso.model.js';

export async function listarCursos(req, res) {
  try {
    const registros = await listar();
    res.json(registros);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao consultar cursos.' });
  }
}

export async function cadastrarCurso(req, res) {
  try {
    const curso = await cadastrar({ ...req.body, professor_id: req.professorId });
    res.status(201).json(curso);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao cadastrar curso.' });
  }
}

export async function atualizarCurso(req, res) {
  try {
    const curso = await atualizar(req.params.id, req.body, req.professorId);

    if (!curso) {
      return res.status(404).json({ mensagem: 'Curso não encontrado.' });
    }

    res.json(curso);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao atualizar curso.' });
  }
}

export async function excluirCurso(req, res) {
  try {
    const curso = await excluir(req.params.id, req.professorId);

    if (!curso) {
      return res.status(404).json({ mensagem: 'Curso não encontrado.' });
    }

    res.json({ mensagem: 'Curso excluído com sucesso.' });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao excluir curso.' });
  }
}