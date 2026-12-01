
// Navegação das páginas principais e áreas de acesso.
const abas = {
  home: document.querySelector("#aba-home"),
  cursos: document.querySelector("#aba-cursos"),
  cadastro: document.querySelector("#aba-cadastro"),
  informacoes: document.querySelector("#aba-informacoes")
};

const telas = {
  home: document.querySelector("#home"),
  cursos: document.querySelector("#cursos"),
  cadastro: document.querySelector("#cadastro"),
  informacoes: document.querySelector("#informacoes"),
  aluno: document.querySelector("#area-aluno"),
  professor: document.querySelector("#area-professor")
};

// Botão Minha Área.
const linkMinhaArea = document.createElement("a");
linkMinhaArea.href = "#";
linkMinhaArea.id = "aba-minha-area";
linkMinhaArea.textContent = "Minha Área";
linkMinhaArea.hidden = true;

abas.informacoes.insertAdjacentElement("afterend", linkMinhaArea);

let usuarioLogado = null;

function abrirAba(nome) {
  Object.entries(telas).forEach(([chave, tela]) => {
    const ativa = chave === nome;
    tela.classList.toggle("ativa", ativa);
    tela.setAttribute("aria-hidden", String(!ativa));
  });

  Object.values(abas).forEach(link => link.classList.remove("ativo"));

  if (abas[nome]) abas[nome].classList.add("ativo");

  linkMinhaArea.classList.toggle(
    "ativo",
    nome === "professor" || nome === "aluno"
  );

  if (nome === "informacoes") atualizarDashboard();
  if (nome === "cursos") renderizarCatalogoPublico();
}

Object.entries(abas).forEach(([nome, link]) => link.addEventListener("click", e => {
  e.preventDefault();
  abrirAba(nome);
}));

// Clique em Minha Área.
linkMinhaArea.addEventListener("click", e => {
  e.preventDefault();

  if (!usuarioLogado) return;

  if (usuarioLogado.tipo === "professor") {
    abrirAba("professor");
    renderizarCursosProfessor(usuarioLogado);
  } else if (usuarioLogado.tipo === "aluno") {
    abrirAba("aluno");
    renderizarCursosAluno();
  }
});

// Dados locais de sessão e usuários.
const CHAVE_USUARIOS = "plataformaUsuarios";
const CHAVE_SESSAO = "plataformaSessao";

const usuarios = () => JSON.parse(localStorage.getItem(CHAVE_USUARIOS) || "[]");

// Inclui automaticamente o token da sessão nas chamadas autenticadas à API.
async function apiFetch(url, options = {}) {
  const sessao = JSON.parse(localStorage.getItem(CHAVE_SESSAO) || "null");
  const headers = new Headers(options.headers || {});
  if (sessao?.token) headers.set("Authorization", `Bearer ${sessao.token}`);
  return fetch(url, { ...options, headers });
}



// Dashboard conectado ao PostgreSQL.
async function atualizarDashboard() {
  try {
    const [respostaAlunos, respostaProfessores, respostaCursos, respostaMatriculas] =
      await Promise.all([
        apiFetch("/api/alunos"),
        apiFetch("/api/professores"),
        apiFetch("/api/cursos"),
        apiFetch("/api/matriculas")
      ]);

    if (
      !respostaAlunos.ok ||
      !respostaProfessores.ok ||
      !respostaCursos.ok ||
      !respostaMatriculas.ok
    ) {
      throw new Error("Erro ao consultar os dados do Dashboard.");
    }

    const [alunos, professores, cursos, matriculas] = await Promise.all([
      respostaAlunos.json(),
      respostaProfessores.json(),
      respostaCursos.json(),
      respostaMatriculas.json()
    ]);

    document.querySelector("#total-alunos").textContent = alunos.length;
    document.querySelector("#total-professores").textContent = professores.length;
    document.querySelector("#total-cursos").textContent = cursos.length;
    document.querySelector("#total-matriculas").textContent = matriculas.length;

  } catch (erro) {
    console.error("Erro ao atualizar o Dashboard:", erro);
  }
}

// Consulta os registros de cada entidade diretamente no PostgreSQL.
const modalConsulta = document.querySelector("#modal-consulta");
const conteudoConsulta = document.querySelector("#conteudo-consulta");
const tituloConsulta = document.querySelector("#titulo-consulta");

const consultas = {
  alunos: {
    titulo: "Alunos cadastrados",
    url: "/api/alunos",
    colunas: [
      ["id", "ID"],
      ["nome", "Nome"],
      ["email", "E-mail"],
      ["data_cadastro", "Data do cadastro"]
    ]
  },
  professores: {
    titulo: "Professores cadastrados",
    url: "/api/professores",
    colunas: [
      ["id", "ID"],
      ["nome", "Nome"],
      ["email", "E-mail"],
      ["formacao", "Formação"],
      ["disciplina", "Área de atuação"],
      ["data_cadastro", "Data do cadastro"]
    ]
  },
  cursos: {
    titulo: "Cursos cadastrados",
    url: "/api/cursos",
    colunas: [
      ["id", "ID"],
      ["nome", "Curso"],
      ["descricao", "Descrição"],
      ["duracao", "Duração (h)"],
      ["nivel", "Nível"],
      ["professor", "Professor"]
    ]
  },
  matriculas: {
    titulo: "Matrículas realizadas",
    url: "/api/matriculas",
    colunas: [
      ["id", "ID"],
      ["aluno", "Aluno"],
      ["curso", "Curso"],
      ["data_matricula", "Data da matrícula"],
      ["status", "Status"]
    ]
  }
};

function formatarValorConsulta(valor, chave) {
  if (valor === null || valor === undefined || valor === "") return "—";

  if (chave.startsWith("data_")) {
    const data = new Date(valor);

    return Number.isNaN(data.getTime())
      ? String(valor)
      : data.toLocaleString("pt-BR");
  }

  return String(valor);
}

// FUNÇÃO DE CONSULTA CORRIGIDA.
async function abrirConsulta(entidade) {
  const configuracao = consultas[entidade];
  if (!configuracao) return;

  tituloConsulta.textContent = configuracao.titulo;
  conteudoConsulta.replaceChildren();

  const carregando = document.createElement("p");
  carregando.textContent = "Carregando registros...";
  conteudoConsulta.append(carregando);

  modalConsulta.classList.add("aberto");
  modalConsulta.setAttribute("aria-hidden", "false");

  try {
    const resposta = await apiFetch(configuracao.url);
    const registros = await resposta.json();

    if (!resposta.ok) {
      throw new Error(
        registros.mensagem || "Não foi possível consultar os registros."
      );
    }

    if (!Array.isArray(registros)) {
      throw new Error("O servidor retornou um formato de dados inválido.");
    }

    conteudoConsulta.replaceChildren();

    if (registros.length === 0) {
      const vazio = document.createElement("p");
      vazio.className = "consulta-vazia";
      vazio.textContent = "Nenhum registro encontrado.";
      conteudoConsulta.append(vazio);
      return;
    }

    const tabelaWrapper = document.createElement("div");
    tabelaWrapper.className = "tabela-consulta-wrapper";

    const tabela = document.createElement("table");
    tabela.className = "tabela-consulta";

    const cabecalho = document.createElement("thead");
    const linhaCabecalho = document.createElement("tr");

    configuracao.colunas.forEach(([, rotulo]) => {
      const th = document.createElement("th");
      th.textContent = rotulo;
      linhaCabecalho.append(th);
    });

    cabecalho.append(linhaCabecalho);

    const corpo = document.createElement("tbody");

    registros.forEach(registro => {
      const linha = document.createElement("tr");

      configuracao.colunas.forEach(([chave]) => {
        const celula = document.createElement("td");
        celula.textContent = formatarValorConsulta(registro[chave], chave);
        linha.append(celula);
      });

      corpo.append(linha);
    });

    tabela.append(cabecalho, corpo);
    tabelaWrapper.append(tabela);
    conteudoConsulta.append(tabelaWrapper);

  } catch (erro) {
    console.error("Erro ao consultar registros:", erro);
    conteudoConsulta.replaceChildren();

    const aviso = document.createElement("p");
    aviso.className = "consulta-erro";
    aviso.textContent = erro.message || "Erro ao consultar os registros.";
    conteudoConsulta.append(aviso);
  }
}

document.querySelectorAll("[data-consultar]").forEach(botao => {
  botao.addEventListener("click", () => abrirConsulta(botao.dataset.consultar));
});

function fecharConsulta() {
  modalConsulta.classList.remove("aberto");
  modalConsulta.setAttribute("aria-hidden", "true");
}

document.querySelector("#fechar-consulta").addEventListener("click", fecharConsulta);
modalConsulta.addEventListener("click", event => {
  if (event.target === modalConsulta) fecharConsulta();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") fecharConsulta();
});

const emailCompleto = valor => {
  const usuario = valor.trim().toLowerCase();
  return usuario.includes("@") ? usuario : `${usuario}@plataforma.com`;
};

// Cadastro de aluno ou professor.
const tipoUsuario = document.querySelector("#tipo-usuario");
const campoAreaProfessor = document.querySelector("#campo-area-professor");
const areaProfessor = document.querySelector("#disciplina-professor");

function atualizarCamposCadastro() {
  const ehProfessor = tipoUsuario.value === "professor";
  campoAreaProfessor.hidden = !ehProfessor;
  areaProfessor.required = ehProfessor;
}

tipoUsuario.addEventListener("change", atualizarCamposCadastro);
atualizarCamposCadastro();

// Cadastro conectado ao backend.
document.querySelector("#form-cadastro").addEventListener("submit", async event => {
  event.preventDefault();

  const formulario = event.currentTarget;
  const form = new FormData(formulario);

  const tipo = form.get("tipo");
  const nome = String(form.get("nome")).trim();
  const email = emailCompleto(form.get("email"));
  const senha = form.get("senha");
  const area = String(form.get("area") || "").trim();

  // Cadastro de professor no PostgreSQL.
  if (tipo === "professor") {
    try {
      const resposta = await apiFetch("/api/professores", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          nome,
          email,
          senha,
          disciplina: area,
          formacao: String(form.get("formacao") || "").trim()
        })
      });

      const resultado = await resposta.json();

      if (!resposta.ok) {
        alert(resultado.mensagem || "Erro ao cadastrar professor.");
        return;
      }

      alert("Professor cadastrado no banco de dados!");

      formulario.reset();
      atualizarCamposCadastro();

    } catch (erro) {
      console.error(erro);
      alert("Não foi possível conectar ao servidor.");
    }

    return;
  }

  // Cadastro de aluno no PostgreSQL.
  try {
    const resposta = await apiFetch("/api/alunos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        nome,
        email,
        senha
      })
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      alert(resultado.mensagem || "Erro ao cadastrar aluno.");
      return;
    }

    alert("Aluno cadastrado no banco de dados!");

    formulario.reset();
    atualizarCamposCadastro();

  } catch (erro) {
    console.error(erro);
    alert("Não foi possível conectar ao servidor.");
  }
});

// Login.
const painelLogin = document.querySelector("#painel-login");
const fundoModal = document.querySelector("#fundo-modal");

function mostrarLogin() {
  painelLogin.classList.add("aberto");
  fundoModal.classList.add("aberto");
  painelLogin.setAttribute("aria-hidden", "false");
}

function ocultarLogin() {
  painelLogin.classList.remove("aberto");
  fundoModal.classList.remove("aberto");
  painelLogin.setAttribute("aria-hidden", "true");
}

document.querySelector("#abrir-login").addEventListener("click", mostrarLogin);
document.querySelector("#fechar-login").addEventListener("click", ocultarLogin);
fundoModal.addEventListener("click", ocultarLogin);

document.querySelector("#link-cadastro-login").addEventListener("click", e => {
  e.preventDefault();
  ocultarLogin();
  abrirAba("cadastro");
});

// Login do professor e do aluno pelo PostgreSQL.
document.querySelector("#form-login").addEventListener("submit", async event => {
  event.preventDefault();

  const formulario = event.currentTarget;
  const form = new FormData(formulario);
  const email = emailCompleto(form.get("login"));
  const senha = form.get("senha");

  // Primeiro tenta autenticar o professor no PostgreSQL.
  try {
    const resposta = await apiFetch("/api/professores/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, senha })
    });

    if (resposta.ok) {
      const professor = await resposta.json();

      localStorage.setItem(
        CHAVE_SESSAO,
        JSON.stringify({ id: professor.id, token: professor.token, tipo: "professor" })
      );

      formulario.reset();
      ocultarLogin();
      entrarNaArea(professor);
      return;
    }

    if (resposta.status !== 401) {
      const resultado = await resposta.json();
      alert(resultado.mensagem || "Erro ao realizar login.");
      return;
    }

  } catch (erro) {
    console.error(erro);
    alert("Não foi possível conectar ao servidor.");
    return;
  }

  // Se não for professor, tenta autenticar o aluno no PostgreSQL.
  try {
    const respostaAluno = await apiFetch("/api/alunos/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, senha })
    });

    const aluno = await respostaAluno.json();

    if (!respostaAluno.ok) {
      alert(aluno.mensagem || "Usuário ou senha inválidos.");
      return;
    }

    localStorage.setItem(
      CHAVE_SESSAO,
      JSON.stringify({ id: aluno.id, token: aluno.token, tipo: "aluno" })
    );

    formulario.reset();
    ocultarLogin();
    entrarNaArea(aluno);

  } catch (erro) {
    console.error(erro);
    alert("Não foi possível conectar ao servidor.");
  }
});

function entrarNaArea(usuario) {
  usuarioLogado = usuario;

  document.querySelector("#abrir-login").hidden = true;
  document.querySelector("#sair-conta").hidden = false;

  linkMinhaArea.hidden = false;

  if (usuario.tipo === "professor") {
    abrirAba("professor");
    document.querySelector("#nome-professor-painel").textContent = usuario.nome;
    document.querySelector("#perfil-formacao").value = usuario.formacao || "";
    document.querySelector("#perfil-area").value = usuario.area || "";
    renderizarCursosProfessor(usuario);
  } else {
    abrirAba("aluno");
    document.querySelector("#nome-aluno-painel").textContent = usuario.nome;
    document.querySelector("#perfil-aluno-nome").value = usuario.nome || "";
    document.querySelector("#perfil-aluno-email").value = usuario.email || "";
    renderizarCursosAluno();
  }
}

// Edição do nome e e-mail do cadastro do aluno.
document.querySelector("#form-perfil-aluno").addEventListener("submit", async event => {
  event.preventDefault();

  if (!usuarioLogado || usuarioLogado.tipo !== "aluno" || !usuarioLogado.token) {
    alert("Faça login novamente como aluno.");
    return;
  }

  const nome = document.querySelector("#perfil-aluno-nome").value.trim();
  const email = document.querySelector("#perfil-aluno-email").value.trim().toLowerCase();

  try {
    const resposta = await apiFetch(`/api/alunos/${usuarioLogado.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome, email })
    });

    const resultado = await resposta.json();
    if (!resposta.ok) {
      alert(resultado.mensagem || "Não foi possível atualizar o cadastro.");
      return;
    }

    usuarioLogado.nome = resultado.aluno.nome;
    usuarioLogado.email = resultado.aluno.email;
    document.querySelector("#nome-aluno-painel").textContent = resultado.aluno.nome;
    alert("Cadastro atualizado com sucesso!");

  } catch (erro) {
    console.error("Erro ao atualizar cadastro do aluno:", erro);
    alert("Não foi possível conectar ao servidor.");
  }
});

// Edição e exclusão do cadastro somente na área do próprio professor.
document.querySelector("#form-perfil-professor").addEventListener("submit", async event => {
  event.preventDefault();
  if (!usuarioLogado || usuarioLogado.tipo !== "professor" || !usuarioLogado.token) return alert("Faça login novamente como professor.");

  const form = new FormData(event.currentTarget);

  try {
    const resposta = await apiFetch(`/api/professores/${usuarioLogado.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${usuarioLogado.token}`
      },
      body: JSON.stringify({
        formacao: String(form.get("formacao")).trim(),
        disciplina: String(form.get("disciplina")).trim()
      })
    });

    const resultado = await resposta.json();

    if (!resposta.ok) return alert(resultado.mensagem || "Não foi possível atualizar o cadastro.");

    usuarioLogado.formacao = String(form.get("formacao")).trim();
    usuarioLogado.area = String(form.get("disciplina")).trim();

    alert("Dados profissionais atualizados.");

  } catch (erro) {
    console.error(erro);
    alert("Falha ao conectar ao servidor.");
  }
});

document.querySelector("#excluir-meu-cadastro").addEventListener("click", async () => {
  if (!usuarioLogado || usuarioLogado.tipo !== "professor" || !usuarioLogado.token) return alert("Faça login novamente como professor.");
  if (!confirm("Tem certeza de que deseja excluir seu cadastro? Esta ação não poderá ser desfeita.")) return;

  try {
    const resposta = await apiFetch(`/api/professores/${usuarioLogado.id}`, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${usuarioLogado.token}`
      }
    });

    const resultado = await resposta.json();

    if (!resposta.ok) return alert(resultado.mensagem || "Não foi possível excluir o cadastro.");

    alert(resultado.mensagem);
    sair();

  } catch (erro) {
    console.error(erro);
    alert("Falha ao conectar ao servidor.");
  }
});

function sair() {
  localStorage.removeItem(CHAVE_SESSAO);

  usuarioLogado = null;
  linkMinhaArea.hidden = true;

  document.querySelector("#abrir-login").hidden = false;
  document.querySelector("#sair-conta").hidden = true;

  abrirAba("home");
}

document.querySelector("#sair-conta").addEventListener("click", sair);

// Busca os cursos no PostgreSQL.
async function todosCursos() {
  try {
    const resposta = await apiFetch("/api/cursos");

    if (!resposta.ok) {
      throw new Error("Erro ao buscar cursos.");
    }

    const lista = await resposta.json();

    return lista.map(curso => ({
      ...curso,
      professorId: curso.professor_id,
      professor: curso.professor || `Professor #${curso.professor_id}`,
      duracao: curso.duracao
    }));

  } catch (erro) {
    console.error(erro);
    alert("Não foi possível carregar os cursos do banco de dados.");
    return [];
  }
}

function criarCartao(curso, incluirProfessor = false) {
  const card = document.createElement("article");
  card.className = "cartao-curso";

  const numero = document.createElement("span");
  numero.className = "numero";
  numero.textContent = "CURSO";

  const titulo = document.createElement("h3");
  titulo.textContent = curso.nome;

  const descricao = document.createElement("p");
  descricao.textContent = curso.descricao;

  const detalhe = document.createElement("span");
  detalhe.className = "detalhe";
  detalhe.textContent = curso.nivel
    ? `${curso.duracao} horas · ${curso.nivel}`
    : `${curso.duracao} horas`;

  card.append(numero, titulo, descricao, detalhe);

  if (incluirProfessor) {
    const autor = document.createElement("p");
    autor.className = "autor-curso";
    autor.textContent = `Professor: ${curso.professor}`;
    card.append(autor);
  }

  return card;
}

const gradePublica = document.querySelector("#catalogo-cursos");

function configurarSetasCarrossel(grade) {
  const carrossel = grade.closest(".carrossel-cursos");

  if (!carrossel || carrossel.dataset.setasConfiguradas) return;

  carrossel.dataset.setasConfiguradas = "true";

  const anterior = carrossel.querySelector(".seta-cursos.anterior");
  const proximo = carrossel.querySelector(".seta-cursos.proximo");

  anterior.addEventListener("click", () =>
    grade.scrollBy({ left: -grade.clientWidth * 0.85, behavior: "smooth" })
  );

  proximo.addEventListener("click", () =>
    grade.scrollBy({ left: grade.clientWidth * 0.85, behavior: "smooth" })
  );

  const atualizar = () => {
    anterior.disabled = grade.scrollLeft <= 2;
    proximo.disabled =
      grade.scrollLeft + grade.clientWidth >= grade.scrollWidth - 2;
  };

  grade.addEventListener("scroll", atualizar);
  window.addEventListener("resize", atualizar);
  requestAnimationFrame(atualizar);
}

function preencherCarrossel(grade, lista, incluirAcesso = false, matriculasAluno = []) {
  grade.replaceChildren();

  const matriculasPorCurso = new Map(
    matriculasAluno.map(matricula => [String(matricula.curso_id), matricula])
  );

  lista.forEach(curso => {
    const card = criarCartao(curso, true);

    if (incluirAcesso) {
      const cursoDoBanco = Number.isInteger(Number(curso.id));
      const matricula = cursoDoBanco
        ? matriculasPorCurso.get(String(curso.id))
        : null;

      if (matricula) {
        const estado = document.createElement("p");
        estado.className = "estado-matricula";
        estado.textContent = "Matriculado";
        estado.setAttribute("role", "status");
        const acoesAluno = document.createElement("div");
        acoesAluno.className = "acoes-aluno-curso";
        const acessar = document.createElement("button");
        acessar.type = "button";
        acessar.className = "botao-primario acessar-curso";
        acessar.textContent = "Acessar curso";
        acoesAluno.append(estado, acessar);
        card.append(acoesAluno);

      } else {
        const matricular = document.createElement("button");
        matricular.type = "button";
        matricular.className = "botao-primario acessar-curso";
        matricular.textContent = cursoDoBanco ? "Matricular-se" : "Curso demonstrativo";
        matricular.disabled = !cursoDoBanco;

        matricular.addEventListener("click", async () => {
          if (usuarioLogado?.tipo !== "aluno") {
            alert("Realize seu cadastro como aluno.");
            return;
          }

          try {
            const resposta = await apiFetch("/api/matriculas", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                aluno_id: usuarioLogado.id,
                curso_id: curso.id
              })
            });

            const resultado = await resposta.json();

            if (!resposta.ok) {
              alert(resultado.mensagem || "Não foi possível realizar a matrícula.");
              return;
            }

            alert("Matrícula realizada com sucesso!");
            await renderizarCursosAluno();
            await renderizarCatalogoPublico();

          } catch (erro) {
            console.error(erro);
            alert("Não foi possível conectar ao servidor.");
          }
        });

        card.append(matricular);
      }
    }

    grade.append(card);
  });

  configurarSetasCarrossel(grade);

  const carrossel = grade.closest(".carrossel-cursos");

  if (carrossel) {
    const anterior = carrossel.querySelector(".seta-cursos.anterior");
    const proximo = carrossel.querySelector(".seta-cursos.proximo");

    requestAnimationFrame(() => {
      anterior.disabled = grade.scrollLeft <= 2;
      proximo.disabled = grade.scrollWidth <= grade.clientWidth + 2;
    });
  }
}

// Área do professor.
let professorAtual = null;

async function renderizarCursosProfessor(usuario) {
  professorAtual = usuario;

  const lista = await todosCursos();

  const meus = lista.filter(c =>
    String(c.professor_id) === String(usuario.id)
  );

  const grade = document.querySelector("#cursos-do-professor");

  grade.replaceChildren();

  meus.forEach(curso => {
    const card = criarCartao(curso);

    const acoes = document.createElement("div");
    acoes.className = "acoes-curso";

    const editar = document.createElement("button");
    editar.type = "button";
    editar.textContent = "Editar";
    editar.addEventListener("click", () => preencherEdicao(curso));

    const excluir = document.createElement("button");
    excluir.type = "button";
    excluir.textContent = "Excluir";
    excluir.className = "excluir";

    excluir.addEventListener("click", async () => {
      if (!confirm("Deseja excluir este curso?")) return;

      try {
        const resposta = await apiFetch(
          `/api/cursos/${curso.id}`,
          {
            method: "DELETE"
          }
        );

        const resultado = await resposta.json();

        if (!resposta.ok) {
          alert(resultado.mensagem || "Erro ao excluir curso.");
          return;
        }

        alert("Curso excluído com sucesso!");

        atualizarDashboard();
        renderizarCursosProfessor(usuario);
        renderizarCatalogoPublico();
        renderizarCursosAluno();

      } catch (erro) {
        console.error(erro);
        alert("Não foi possível conectar ao servidor.");
      }
    });

    const verAlunos = document.createElement("button");
    verAlunos.type = "button";
    verAlunos.textContent = "Ver alunos";
    verAlunos.className = "botao-secundario";

    apiFetch(`/api/matriculas/curso/${curso.id}/alunos?professor_id=${encodeURIComponent(usuario.id)}`)
      .then(resposta => resposta.ok ? resposta.json() : [])
      .then(registros => {
        verAlunos.textContent = `Ver alunos (${registros.length})`;
      })
      .catch(erro => console.error("Erro ao contar alunos matriculados:", erro));

    const painelAlunos = document.createElement("div");
    painelAlunos.className = "painel-alunos-curso";
    painelAlunos.hidden = true;

    verAlunos.addEventListener("click", async () => {
      painelAlunos.hidden = !painelAlunos.hidden;
      if (painelAlunos.hidden) return;

      painelAlunos.textContent = "Carregando alunos...";

      try {
        const resposta = await apiFetch(
          `/api/matriculas/curso/${curso.id}/alunos?professor_id=${encodeURIComponent(usuario.id)}`
        );

        const registros = await resposta.json();

        if (!resposta.ok) throw new Error(registros.mensagem || "Erro ao consultar alunos.");

        painelAlunos.replaceChildren();

        const titulo = document.createElement("h4");
        titulo.textContent = `Alunos matriculados (${registros.length})`;
        painelAlunos.append(titulo);

        if (!registros.length) {
          const vazio = document.createElement("p");
          vazio.textContent = "Ainda não há alunos matriculados neste curso.";
          painelAlunos.append(vazio);

        } else {
          const tabela = document.createElement("table");
          tabela.className = "tabela-matriculas";

          const cabecalho = document.createElement("tr");

          ["Aluno", "E-mail", "Data da matrícula", "Situação"].forEach(texto => {
            const th = document.createElement("th");
            th.textContent = texto;
            cabecalho.append(th);
          });

          const thead = document.createElement("thead");
          thead.append(cabecalho);
          tabela.append(thead);

          const tbody = document.createElement("tbody");

          registros.forEach(aluno => {
            const tr = document.createElement("tr");
            const data = new Date(aluno.data_matricula).toLocaleDateString("pt-BR");

            [aluno.nome, aluno.email, data, aluno.status].forEach(texto => {
              const td = document.createElement("td");
              td.textContent = texto;
              tr.append(td);
            });

            tbody.append(tr);
          });

          tabela.append(tbody);
          painelAlunos.append(tabela);
        }

      } catch (erro) {
        console.error(erro);
        painelAlunos.textContent = erro.message || "Não foi possível carregar os alunos.";
      }
    });

    acoes.append(editar, excluir, verAlunos);
    card.append(acoes, painelAlunos);
    grade.append(card);
  });

  document.querySelector("#sem-cursos-professor").hidden = meus.length > 0;
}

// Catálogo público.
async function renderizarCatalogoPublico() {
  const lista = await todosCursos();

  let matriculasAluno = [];

  if (usuarioLogado && usuarioLogado.tipo === "aluno") {
    try {
      const resposta = await apiFetch(`/api/matriculas/aluno/${usuarioLogado.id}`);
      if (resposta.ok) {
        matriculasAluno = await resposta.json();
      }
    } catch (erro) {
      console.error("Erro ao consultar matrículas do aluno:", erro);
    }
  }

  preencherCarrossel(
    gradePublica,
    [...lista],
    true,
    matriculasAluno
  );
}

// Cursos disponíveis para o aluno.
async function renderizarCursosAluno() {
  const grade = document.querySelector("#matriculas-do-aluno");
  const vazio = document.querySelector("#sem-matriculas-aluno");
  grade.replaceChildren();

  if (!usuarioLogado || usuarioLogado.tipo !== "aluno") {
    vazio.hidden = false;
    return;
  }

  try {
    const resposta = await apiFetch(`/api/matriculas/aluno/${usuarioLogado.id}`);
    const matriculas = await resposta.json();

    if (!resposta.ok) {
      throw new Error(matriculas.mensagem || "Erro ao consultar matrículas.");
    }

    matriculas.forEach(matricula => {
      const card = document.createElement("article");
      card.className = "cartao-curso cartao-matricula";

      const titulo = document.createElement("h3");
      titulo.textContent = matricula.curso;

      const professor = document.createElement("p");
      professor.className = "autor-curso";
      professor.textContent = `Professor: ${matricula.professor || "Não informado"}`;

      const status = document.createElement("p");
      status.className = "detalhe";

      const data = new Date(matricula.data_matricula);
      const dataFormatada = Number.isNaN(data.getTime())
        ? "Data não informada"
        : data.toLocaleDateString("pt-BR");

      status.textContent = `Situação: ${matricula.status} · Matrícula em ${dataFormatada}`;

      const acoes = document.createElement("div");
      acoes.className = "acoes-matricula";

      const acessar = document.createElement("button");
      acessar.type = "button";
      acessar.className = "botao-primario";
      acessar.textContent = "Acessar curso";
      // Botão apenas para exempo

      const excluir = document.createElement("button");
      excluir.type = "button";
      excluir.className = "botao-excluir-matricula";
      excluir.textContent = "Excluir matrícula";

      excluir.addEventListener("click", async () => {
        const confirmar = window.confirm(`Deseja realmente excluir sua matrícula em "${matricula.curso}"?`);
        if (!confirmar) return;

        excluir.disabled = true;

        try {
          const respostaExclusao = await apiFetch(`/api/matriculas/${matricula.matricula_id}`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ aluno_id: usuarioLogado.id })
          });

          const resultado = await respostaExclusao.json();

          if (!respostaExclusao.ok) {
            throw new Error(resultado.mensagem || "Não foi possível excluir a matrícula.");
          }

          await renderizarCursosAluno();
          await renderizarCatalogoPublico();
          atualizarDashboard();

        } catch (erro) {
          console.error("Erro ao excluir matrícula:", erro);
          alert(erro.message || "Não foi possível conectar ao servidor.");
          excluir.disabled = false;
        }
      });

      acoes.append(acessar, excluir);
      card.append(titulo, professor, status, acoes);
      grade.append(card);
    });

    vazio.hidden = matriculas.length > 0;

  } catch (erro) {
    console.error("Erro ao carregar matrículas do aluno:", erro);
    vazio.textContent = "Não foi possível carregar suas matrículas.";
    vazio.hidden = false;
  }
}

// Formulário de cursos do professor.
function limparFormularioCurso() {
  document.querySelector("#form-curso-professor").reset();
  document.querySelector("#id-curso-edicao").value = "";

  document.querySelector("#professor-curso-automatico").value =
    professorAtual ? professorAtual.nome : "";

  document.querySelector("#form-curso-professor").hidden = true;
}

document.querySelector("#novo-curso-professor").addEventListener("click", () => {
  limparFormularioCurso();
  document.querySelector("#form-curso-professor").hidden = false;
});

document.querySelector("#cancelar-curso").addEventListener("click", limparFormularioCurso);

function preencherEdicao(curso) {
  document.querySelector("#id-curso-edicao").value = curso.id;
  document.querySelector("#nome-curso-professor").value = curso.nome;
  document.querySelector("#descricao-curso-professor").value = curso.descricao;
  document.querySelector("#duracao-curso-professor").value = curso.duracao;
  document.querySelector("#professor-curso-automatico").value = professorAtual.nome;

  document.querySelector("#form-curso-professor").hidden = false;

  document.querySelector("#form-curso-professor").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

// Cadastro e edição de cursos no PostgreSQL.
document.querySelector("#form-curso-professor").addEventListener("submit", async event => {
  event.preventDefault();

  if (!professorAtual) return;

  const id = document.querySelector("#id-curso-edicao").value;

  const dados = {
    nome: document.querySelector("#nome-curso-professor").value.trim(),
    descricao: document.querySelector("#descricao-curso-professor").value.trim(),
    duracao: Number(document.querySelector("#duracao-curso-professor").value),
    nivel: "",
    professor_id: professorAtual.id
  };

  try {
    let resposta;

    if (id) {
      resposta = await apiFetch(
        `/api/cursos/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(dados)
        }
      );

    } else {
      resposta = await apiFetch(
        "/api/cursos",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(dados)
        }
      );
    }

    const resultado = await resposta.json();

    if (!resposta.ok) {
      alert(resultado.mensagem || "Erro ao salvar curso.");
      return;
    }

    alert(id ? "Curso atualizado com sucesso!" : "Curso cadastrado com sucesso!");

    atualizarDashboard();
    limparFormularioCurso();

    renderizarCursosProfessor(professorAtual);
    renderizarCatalogoPublico();
    renderizarCursosAluno();

  } catch (erro) {
    console.error(erro);
    alert("Não foi possível conectar ao servidor.");
  }
});

// Carrega o catálogo público ao iniciar.
renderizarCatalogoPublico();

atualizarDashboard();
