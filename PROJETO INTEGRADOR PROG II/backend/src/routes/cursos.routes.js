import { Router } from 'express';
import { exigirProfessor } from '../middleware/auth.js';

import {
  listarCursos,
  cadastrarCurso,
  atualizarCurso,
  excluirCurso
} from '../controllers/curso.controller.js';

const router = Router();

router.get('/', listarCursos);
router.post('/', exigirProfessor, cadastrarCurso);
router.put('/:id', exigirProfessor, atualizarCurso);
router.delete('/:id', exigirProfessor, excluirCurso);

export default router;