// Funções principais do sistema NovaWeb.
const obterUsuarios = () => JSON.parse(localStorage.getItem("novaweb_usuarios")) || [];
const salvarUsuarios = (lista) => localStorage.setItem("novaweb_usuarios", JSON.stringify(lista));
const obterConta = () => JSON.parse(localStorage.getItem("novaweb_conta")) || { nome: "Administrador", email: "admin@novaweb.com" };
const porId = (id) => document.getElementById(id);
const mostrarMensagem = (id, texto, tipo = "success") => {
  const elemento = porId(id);
  if (elemento) {
    elemento.textContent = texto;
    elemento.className = "form-message " + tipo;
  }
};
const iniciais = (nome) => nome.split(" ").filter(Boolean).slice(0, 2).map((parte) => parte[0]).join("").toUpperCase();

function atualizarCabecalho() {
  const conta = obterConta();
  if (porId("nome-superior")) porId("nome-superior").textContent = conta.nome;
  if (porId("email-superior")) porId("email-superior").textContent = conta.email;
  if (porId("avatar-superior")) porId("avatar-superior").textContent = iniciais(conta.nome);
  if (porId("link-sair")) porId("link-sair").addEventListener("click", () => localStorage.removeItem("novaweb_sessao"));
}

function iniciarLogin() {
  const form = porId("form-login");
  if (!form) return;
  const email = porId("email");
  const senha = porId("senha");
  const salvo = localStorage.getItem("novaweb_email");
  if (salvo) {
    email.value = salvo;
    porId("lembrar-email").checked = true;
  }
  porId("alternar-senha").addEventListener("click", () => {
    senha.type = senha.type === "password" ? "text" : "password";
    porId("alternar-senha").textContent = senha.type === "password" ? "Mostrar" : "Ocultar";
  });
  porId("recuperar-senha").addEventListener("click", () => mostrarMensagem("mensagem-login", "Entre em contato com o administrador para redefinir sua senha.", "info"));
  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (!form.reportValidity()) return;
    const conta = { nome: email.value.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, letra => letra.toUpperCase()), email: email.value };
    localStorage.setItem("novaweb_conta", JSON.stringify(conta));
    localStorage.setItem("novaweb_sessao", "ativa");
    if (porId("lembrar-email").checked) localStorage.setItem("novaweb_email", email.value);
    else localStorage.removeItem("novaweb_email");
    window.location.href = "painel.html";
  });
}

function iniciarPainel() {
  if (!porId("total-usuarios")) return;
  const usuarios = obterUsuarios();
  const ativos = usuarios.filter((usuario) => usuario.status === "Ativo").length;
  const pendentes = usuarios.filter((usuario) => usuario.status !== "Ativo").length;
  const cargos = new Set(usuarios.map((usuario) => usuario.cargo)).size;
  porId("total-usuarios").textContent = usuarios.length;
  porId("total-ativos").textContent = ativos;
  porId("total-pendentes").textContent = pendentes;
  porId("total-cargos").textContent = cargos;
  const conta = obterConta();
  porId("mensagem-boas-vindas").textContent = "Olá, " + conta.nome + "! Aqui está o resumo da sua equipe.";
  const recentes = usuarios.slice(-5).reverse();
  porId("usuarios-recentes").innerHTML = recentes.length ? recentes.map((usuario) => `
    <tr><td><div class="person-cell"><span class="mini-avatar">${iniciais(usuario.nome)}</span><span><strong>${usuario.nome}</strong><small>${usuario.email}</small></span></div></td>
    <td>${usuario.cargo}</td><td><span class="status-pill ${usuario.status.toLowerCase()}">${usuario.status}</span></td></tr>`).join("") : '<tr><td colspan="3">Nenhum usuário cadastrado.</td></tr>';
}

function iniciarConsulta() {
  const corpo = porId("linhas-usuarios");
  if (!corpo) return;
  let usuarioEditando = null;

  function renderizar() {
    const busca = porId("pesquisa-usuario").value.toLowerCase().trim();
    const status = porId("filtro-status").value;
    const filtrados = obterUsuarios().filter((usuario) => {
      const corresponde = (usuario.nome + " " + usuario.email + " " + usuario.cargo).toLowerCase().includes(busca);
      return corresponde && (status === "todos" || usuario.status === status);
    });
    corpo.innerHTML = filtrados.map((usuario) => `
      <tr><td><span class="id-label">${usuario.id}</span></td>
      <td><strong>${usuario.nome}</strong></td><td>${usuario.email}</td><td>${usuario.cargo}</td>
      <td><span class="status-pill ${usuario.status.toLowerCase()}">${usuario.status}</span></td>
      <td><button class="table-action" type="button" data-editar="${usuario.id}">Editar</button></td></tr>`).join("");
    porId("contador-usuarios").textContent = filtrados.length + " de " + obterUsuarios().length + " registros";
    porId("estado-vazio").hidden = filtrados.length > 0;
    corpo.querySelectorAll("[data-editar]").forEach((botao) => botao.addEventListener("click", () => editarUsuario(botao.dataset.editar)));
  }

  function editarUsuario(id) {
    const usuario = obterUsuarios().find((item) => item.id === id);
    if (!usuario) return;
    usuarioEditando = id;
    porId("usuario-id").value = usuario.id;
    porId("usuario-nome").value = usuario.nome;
    porId("usuario-email").value = usuario.email;
    porId("usuario-telefone").value = usuario.telefone || "";
    porId("usuario-cargo").value = usuario.cargo;
    porId("usuario-status").value = usuario.status;
    porId("titulo-form-usuario").textContent = "Editar usuário";
    porId("descricao-form-usuario").textContent = "Altere as informações e salve as modificações.";
    porId("salvar-usuario").textContent = "Salvar alterações";
    porId("excluir-usuario").disabled = false;
    porId("area-formulario").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function limpar() {
    usuarioEditando = null;
    porId("form-usuario").reset();
    porId("usuario-id").value = "Gerado automaticamente";
    porId("titulo-form-usuario").textContent = "Adicionar usuário";
    porId("descricao-form-usuario").textContent = "Preencha os campos para criar um novo cadastro.";
    porId("salvar-usuario").textContent = "Salvar usuário";
    porId("excluir-usuario").disabled = true;
    porId("mensagem-usuario").textContent = "";
  }

  porId("form-usuario").addEventListener("submit", (evento) => {
    evento.preventDefault();
    const lista = obterUsuarios();
    const email = porId("usuario-email").value.trim().toLowerCase();
    if (lista.some((usuario) => usuario.email.toLowerCase() === email && usuario.id !== usuarioEditando)) {
      mostrarMensagem("mensagem-usuario", "Este e-mail já está cadastrado.", "error");
      return;
    }
    const dados = { nome: porId("usuario-nome").value.trim(), email, telefone: porId("usuario-telefone").value.trim(), cargo: porId("usuario-cargo").value, status: porId("usuario-status").value };
    if (usuarioEditando) {
      salvarUsuarios(lista.map((usuario) => usuario.id === usuarioEditando ? { ...usuario, ...dados } : usuario));
      mostrarMensagem("mensagem-usuario", "Cadastro atualizado com sucesso!");
    } else {
      dados.id = "NW-" + String(Date.now()).slice(-6);
      salvarUsuarios([...lista, dados]);
      mostrarMensagem("mensagem-usuario", "Usuário cadastrado com sucesso!");
    }
    limpar();
    renderizar();
  });

  porId("novo-usuario").addEventListener("click", () => { limpar(); porId("area-formulario").scrollIntoView({ behavior: "smooth" }); });
  porId("limpar-formulario").addEventListener("click", limpar);
  porId("excluir-usuario").addEventListener("click", () => {
    if (!usuarioEditando || !confirm("Deseja realmente excluir este usuário?")) return;
    salvarUsuarios(obterUsuarios().filter((usuario) => usuario.id !== usuarioEditando));
    limpar();
    renderizar();
    mostrarMensagem("mensagem-usuario", "Usuário excluído.");
  });
  porId("pesquisa-usuario").addEventListener("input", renderizar);
  porId("filtro-status").addEventListener("change", renderizar);
  porId("exportar-csv").addEventListener("click", () => {
    const linhas = [["ID", "Nome", "E-mail", "Telefone", "Cargo", "Status"], ...obterUsuarios().map((u) => [u.id, u.nome, u.email, u.telefone, u.cargo, u.status])];
    const csv = linhas.map((linha) => linha.map((valor) => '"' + String(valor || "").replace(/"/g, '""') + '"').join(";")).join("\n");
    const arquivo = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(arquivo);
    link.download = "usuarios-novaweb.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  });
  porId("novo-usuario").addEventListener("click", limpar);
  renderizar();
  if (new URLSearchParams(window.location.search).get("novo") === "1") porId("area-formulario").scrollIntoView({ behavior: "smooth" });
}

function iniciarPerfil() {
  const form = porId("form-perfil");
  if (!form) return;
  const campos = ["nome", "email", "cpf", "nascimento", "tipo", "estado", "telefone", "area", "bio"];
  const dadosSalvos = JSON.parse(localStorage.getItem("novaweb_perfil") || "{}");
  const conta = obterConta();
  campos.forEach((campo) => {
    const elemento = porId("perfil-" + campo);
    if (elemento) elemento.value = dadosSalvos[campo] || (campo === "nome" ? conta.nome : campo === "email" ? conta.email : "");
  });
  const modelo = form.querySelector('input[name="modelo"][value="' + (dadosSalvos.modelo || "") + '"]');
  if (modelo) modelo.checked = true;
  (dadosSalvos.interesses || []).forEach((interesse) => {
    const check = form.querySelector('input[name="interesses"][value="' + interesse + '"]');
    if (check) check.checked = true;
  });
  function atualizarResumo() {
    const nome = porId("perfil-nome").value || conta.nome;
    const email = porId("perfil-email").value || conta.email;
    porId("resumo-nome").textContent = nome;
    porId("resumo-email").textContent = email;
    porId("resumo-avatar").textContent = iniciais(nome);
    if (porId("nome-superior")) porId("nome-superior").textContent = nome;
    if (porId("email-superior")) porId("email-superior").textContent = email;
  }
  atualizarResumo();
  porId("perfil-nome").addEventListener("input", atualizarResumo);
  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (!form.reportValidity()) return;
    const dados = {};
    campos.forEach((campo) => dados[campo] = porId("perfil-" + campo).value);
    dados.modelo = form.querySelector('input[name="modelo"]:checked')?.value || "";
    dados.interesses = [...form.querySelectorAll('input[name="interesses"]:checked')].map((item) => item.value);
    localStorage.setItem("novaweb_perfil", JSON.stringify(dados));
    localStorage.setItem("novaweb_conta", JSON.stringify({ nome: dados.nome, email: dados.email }));
    atualizarResumo();
    mostrarMensagem("mensagem-perfil", "Suas informações foram salvas com sucesso!");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  atualizarCabecalho();
  iniciarLogin();
  iniciarPainel();
  iniciarConsulta();
  iniciarPerfil();
});
