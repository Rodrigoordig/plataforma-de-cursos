import {
  cadastrar,
  listarPorAluno,
  listarPorCurso,
  listarTodas,
  excluir,
  atualizarStatus
} from '../models/matricula.model.js';
import pool from '../config/database.js';

export async function cadastrarMatricula(req, res) {
  try {
    const aluno_id = Number(req.alunoId);
    const curso_id = Number(req.body.curso_id);

    if (!Number.isInteger(aluno_id) || aluno_id <= 0 ||
        !Number.isInteger(curso_id) || curso_id <= 0) {
      return res.status(400).json({ mensagem: 'Informe um aluno e um curso válidos.' });
    }

    const curso = await pool.query('SELECT id FROM cursos WHERE id = $1', [curso_id]);
    if (!curso.rows.length) {
      return res.status(404).json({ mensagem: 'Curso não encontrado.' });
    }

    const aluno = await pool.query('SELECT id FROM alunos WHERE id = $1', [aluno_id]);
    if (!aluno.rows.length) {
      return res.status(404).json({ mensagem: 'Aluno não encontrado.' });
    }

    const resultado = await cadastrar(aluno_id, curso_id);
    res.status(resultado.criada ? 201 : 200).json({
      mensagem: resultado.criada ? 'Matrícula registrada com sucesso.' : 'Você já está matriculado neste curso.',
      matricula: resultado.matricula
    });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao realizar matrícula.' });
  }
}

export async function listarMatriculasAluno(req, res) {
  try {
    const aluno_id = Number(req.params.alunoId);
    if (aluno_id !== req.alunoId) return res.status(403).json({ mensagem: 'Você só pode consultar suas próprias matrículas.' });
    if (!Number.isInteger(aluno_id) || aluno_id <= 0) {
      return res.status(400).json({ mensagem: 'Aluno inválido.' });
    }
    const registros = await listarPorAluno(aluno_id);
    res.json(registros);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao consultar matrículas do aluno.' });
  }
}

export async function listarAlunosCurso(req, res) {
  try {
    const curso_id = Number(req.params.cursoId);
    const professor_id = Number(req.professorId);
    if (!Number.isInteger(curso_id) || curso_id <= 0 ||
        !Number.isInteger(professor_id) || professor_id <= 0) {
      return res.status(400).json({ mensagem: 'Curso ou professor inválido.' });
    }
    const curso = await pool.query(
      'SELECT id FROM cursos WHERE id = $1 AND professor_id = $2',
      [curso_id, professor_id]
    );
    if (!curso.rows.length) {
      return res.status(404).json({ mensagem: 'Curso não encontrado para este professor.' });
    }
    const registros = await listarPorCurso(curso_id, professor_id);
    res.json(registros);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao consultar alunos do curso.' });
  }
}


export async function listarTodasMatriculas(req, res) {
  try {
    const registros = await listarTodas();
    res.json(registros);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao consultar matrículas.' });
  }
}

export async function excluirMatricula(req, res) {
  try {
    const matricula_id = Number(req.params.id);
    const aluno_id = Number(req.alunoId);

    if (!Number.isInteger(matricula_id) || matricula_id <= 0 ||
        !Number.isInteger(aluno_id) || aluno_id <= 0) {
      return res.status(400).json({ mensagem: 'Matrícula ou aluno inválido.' });
    }

    const removida = await excluir(matricula_id, aluno_id);
    if (!removida) {
      return res.status(404).json({ mensagem: 'Matrícula não encontrada para este aluno.' });
    }

    return res.json({ mensagem: 'Matrícula excluída com sucesso.' });
  } catch (erro) {
    console.error(erro);
    return res.status(500).json({ mensagem: 'Erro ao excluir matrícula.' });
  }
}


export async function atualizarStatusMatricula(req, res) {
  try {
    const id = Number(req.params.id);
    const status = String(req.body.status || '').trim();
    if (!Number.isInteger(id) || id <= 0 || !['Ativa', 'Cancelada'].includes(status)) {
      return res.status(400).json({ mensagem: 'Informe uma matrícula válida e o status Ativa ou Cancelada.' });
    }
    const vinculo = await pool.query(
      `SELECT m.id FROM matriculas m
       INNER JOIN cursos c ON c.id = m.curso_id
       WHERE m.id = $1 AND c.professor_id = $2`,
      [id, req.professorId]
    );
    if (!vinculo.rows.length) return res.status(404).json({ mensagem: 'Matrícula não encontrada para seus cursos.' });
    const matricula = await atualizarStatus(id, status);
    if (!matricula) return res.status(404).json({ mensagem: 'Matrícula não encontrada.' });
    return res.json({ mensagem: 'Status da matrícula atualizado.', matricula });
  } catch (erro) {
    console.error(erro);
    return res.status(500).json({ mensagem: 'Erro ao atualizar status da matrícula.' });
  }
}
