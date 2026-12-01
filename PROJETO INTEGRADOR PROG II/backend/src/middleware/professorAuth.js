import { criarToken } from './auth.js';
import { exigirProfessor } from './auth.js';
export const criarTokenProfessor = (id) => criarToken(id, 'professor');
export { exigirProfessor };
