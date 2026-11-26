// Dados iniciais usados quando o sistema é aberto pela primeira vez.
const usuariosIniciais = [
  { id: "NW-001", nome: "Mariana Costa", email: "mariana@novaweb.com", telefone: "(16) 99911-2233", cargo: "Designer", status: "Ativo" },
  { id: "NW-002", nome: "Lucas Almeida", email: "lucas@novaweb.com", telefone: "(16) 98822-3344", cargo: "Desenvolvedor", status: "Ativo" },
  { id: "NW-003", nome: "Beatriz Santos", email: "beatriz@novaweb.com", telefone: "(16) 97733-4455", cargo: "Analista", status: "Pendente" },
  { id: "NW-004", nome: "Pedro Oliveira", email: "pedro@novaweb.com", telefone: "(16) 96644-5566", cargo: "Atendimento", status: "Inativo" },
  { id: "NW-005", nome: "Camila Ribeiro", email: "camila@novaweb.com", telefone: "(16) 95555-6677", cargo: "Gerente", status: "Ativo" }
];

if (!localStorage.getItem("novaweb_usuarios")) {
  localStorage.setItem("novaweb_usuarios", JSON.stringify(usuariosIniciais));
}
