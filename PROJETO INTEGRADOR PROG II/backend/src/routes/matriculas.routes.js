import { Router } from 'express';
import { exigirProfessor, exigirAluno } from '../middleware/auth.js';
import {
  cadastrarMatricula,
  listarMatriculasAluno,
  listarAlunosCurso,
  listarTodasMatriculas,
  excluirMatricula,
  atualizarStatusMatricula
} from '../controllers/matricula.controller.js';

const router = Router();

router.post('/', exigirAluno, cadastrarMatricula);
router.get('/', listarTodasMatriculas);
router.delete('/:id', exigirAluno, excluirMatricula);
router.put('/:id/status', exigirProfessor, atualizarStatusMatricula);
router.get('/aluno/:alunoId', exigirAluno, listarMatriculasAluno);
router.get('/curso/:cursoId/alunos', exigirProfessor, listarAlunosCurso);

export default router;
