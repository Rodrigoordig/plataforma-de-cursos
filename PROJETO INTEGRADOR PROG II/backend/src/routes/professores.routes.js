import { Router } from 'express';
import { exigirProfessor } from '../middleware/professorAuth.js';
import {
  listarProfessores,
  cadastrarProfessor,
  loginProfessor,
  atualizarProfessor,
  excluirProfessor
} from '../controllers/professor.controller.js';

const router = Router();

router.get('/', listarProfessores);
router.post('/', cadastrarProfessor);
router.post('/login', loginProfessor);
router.put('/:id', exigirProfessor, atualizarProfessor);
router.delete('/:id', exigirProfessor, excluirProfessor);

export default router;