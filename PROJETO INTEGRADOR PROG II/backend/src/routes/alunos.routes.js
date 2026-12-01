import { Router } from 'express';
import { exigirAluno } from '../middleware/auth.js';

import {
  listarAlunos,
  cadastrarAluno,
  loginAluno,
  atualizarAluno
} from '../controllers/aluno.controller.js';

const router = Router();

router.get('/', listarAlunos);
router.post('/', cadastrarAluno);
router.post('/login', loginAluno);
router.put('/:id', exigirAluno, atualizarAluno);

export default router;