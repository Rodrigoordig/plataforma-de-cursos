import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import alunosRoutes from './routes/alunos.routes.js';
import professoresRoutes from './routes/professores.routes.js';
import cursosRoutes from './routes/cursos.routes.js';
import matriculasRoutes from './routes/matriculas.routes.js';

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const pastaFrontend = path.resolve(__dirname, '../../frontend');

app.use(cors());
app.use(express.json());

app.get('/api', (req, res) => {
  res.json({ mensagem: 'API da Plataforma de Cursos funcionando.' });
});

app.use('/api/alunos', alunosRoutes);
app.use('/api/professores', professoresRoutes);
app.use('/api/cursos', cursosRoutes);
app.use('/api/matriculas', matriculasRoutes);

// O Express também entrega os arquivos HTML, CSS e JavaScript.
app.use(express.static(pastaFrontend));

export default app;
