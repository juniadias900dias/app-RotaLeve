const inputDestino = document.getElementById("input-destino");
const btnSalvarDestino = document.getElementById("btn-salvar-destino");
const destinoAtivo = document.getElementById("destino-ativo");

const formViagem = document.getElementById("form-viagem");
const inputTitulo = document.getElementById("titulo");
const selectCategoria = document.getElementById("categoria");
const inputData = document.getElementById("data-item");
const inputCusto = document.getElementById("custo");
const btnLimparForm = document.getElementById("btn-limpar-form");
const mensagemFeedback = document.getElementById("mensagem-feedback");

const totalItensEl = document.getElementById("total-itens");
const totalConcluidosEl = document.getElementById("total-concluidos");
const totalPendentesEl = document.getElementById("total-pendentes");
const totalOrcamentoEl = document.getElementById("total-orcamento");

const percentualProgressoEl = document.getElementById("percentual-progresso");
const barraPreenchimentoEl = document.getElementById("barra-preenchimento");

const listaItensEl = document.getElementById("lista-itens");
const estadoVazioEl = document.getElementById("estado-vazio");
const botoesFiltro = document.querySelectorAll(".btn-filtro");
const btnLimparConcluidos = document.getElementById("btn-limpar-concluidos");

let itensViagem = JSON.parse(localStorage.getItem("rotaleve_itens")) || [];
let filtroAtual = "todos";

const destinoSalvo = localStorage.getItem("rotaleve_destino");
if (destinoSalvo) {
  destinoAtivo.textContent = `Destino: ${destinoSalvo}`;
  inputDestino.value = destinoSalvo;
}

function exibirMensagem(texto, tipo = "info") {
  mensagemFeedback.textContent = texto;
  mensagemFeedback.className = "mensagem";
  if (tipo === "sucesso" || tipo === "erro") {
    mensagemFeedback.classList.add(tipo);
  }
}

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function formatarData(dataISO) {
  if (!dataISO) return "Sem data";
  const partes = dataISO.split("-");
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function salvarDados() {
  localStorage.setItem("rotaleve_itens", JSON.stringify(itensViagem));
}

btnSalvarDestino.addEventListener("click", () => {
  const destino = inputDestino.value.trim();

  if (destino.length < 2) {
    exibirMensagem("Digite um nome de destino válido com pelo menos 2 letras.", "erro");
    inputDestino.focus();
    return;
  }

  localStorage.setItem("rotaleve_destino", destino);
  destinoAtivo.textContent = `Destino: ${destino}`;
  exibirMensagem(`Destino definido para "${destino}"!`, "sucesso");
});

formViagem.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const titulo = inputTitulo.value.trim();
  const categoria = selectCategoria.value;
  const data = inputData.value;
  const custoTexto = inputCusto.value.trim();
  const custo = custoTexto === "" ? 0 : Number(custoTexto);


  if (titulo.length < 2) {
    exibirMensagem("Informe o nome da atividade ou item (mínimo de 2 caracteres).", "erro");
    inputTitulo.focus();
    return;
  }

  if (!categoria) {
    exibirMensagem("Selecione uma categoria para organizar melhor sua viagem.", "erro");
    selectCategoria.focus();
    return;
  }

  if (Number.isNaN(custo) || custo < 0) {
    exibirMensagem("O custo estimado não pode ser negativo.", "erro");
    inputCusto.focus();
    return;
  }

  const novoItem = {
    id: Date.now(),
    titulo,
    categoria,
    data,
    custo,
    concluido: false
  };

  itensViagem.unshift(novoItem);
  salvarDados();
  atualizarInterface();

  formViagem.reset();
  inputTitulo.focus();
  exibirMensagem(`"${titulo}" adicionado ao seu planejamento!`, "sucesso");
});

btnLimparForm.addEventListener("click", () => {
  formViagem.reset();
  exibirMensagem("Formulário limpo. Preencha os dados para adicionar um novo item.", "info");
});

function alternarConclusao(id) {
  itensViagem = itensViagem.map((item) =>
    item.id === id ? { ...item, concluido: !item.concluido } : item
  );
  salvarDados();
  atualizarInterface();
}

function removerItem(id) {
  const itemRemovido = itensViagem.find((item) => item.id === id);
  itensViagem = itensViagem.filter((item) => item.id !== id);
  salvarDados();
  atualizarInterface();

  if (itemRemovido) {
    exibirMensagem(`"${itemRemovido.titulo}" foi removido da lista.`, "info");
  }
}

btnLimparConcluidos.addEventListener("click", () => {
  const existeConcluido = itensViagem.some((item) => item.concluido);

  if (!existeConcluido) {
    exibirMensagem("Não há itens concluídos para remover no momento.", "erro");
    return;
  }

  itensViagem = itensViagem.filter((item) => !item.concluido);
  salvarDados();
  atualizarInterface();
  exibirMensagem("Todos os itens concluídos foram removidos.", "sucesso");
});

botoesFiltro.forEach((botao) => {
  botao.addEventListener("click", () => {
    botoesFiltro.forEach((b) => b.classList.remove("ativo"));
    botao.classList.add("ativo");
    filtroAtual = botao.dataset.filtro;
    renderizarLista();
  });
});

function atualizarResumo() {
  const total = itensViagem.length;
  const concluidos = itensViagem.filter((item) => item.concluido).length;
  const pendentes = total - concluidos;
  const orcamentoTotal = itensViagem.reduce((soma, item) => soma + item.custo, 0);
  const percentual = total === 0 ? 0 : Math.round((concluidos / total) * 100);

  totalItensEl.textContent = total;
  totalConcluidosEl.textContent = concluidos;
  totalPendentesEl.textContent = pendentes;
  totalOrcamentoEl.textContent = formatarMoeda(orcamentoTotal);

  percentualProgressoEl.textContent = `${percentual}%`;
  barraPreenchimentoEl.style.width = `${percentual}%`;
}

function renderizarLista() {
  listaItensEl.innerHTML = "";

  const itensFiltrados = itensViagem.filter((item) => {
    if (filtroAtual === "pendentes") return !item.concluido;
    if (filtroAtual === "concluidos") return item.concluido;
    return true;
  });

  if (itensFiltrados.length === 0) {
    estadoVazioEl.classList.remove("oculto");
    return;
  }

  estadoVazioEl.classList.add("oculto");

  itensFiltrados.forEach((item) => {
    const li = document.createElement("li");
    li.className = `item-viagem${item.concluido ? " concluido" : ""}`;

    const esquerda = document.createElement("div");
    esquerda.className = "item-esquerda";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "item-checkbox";
    checkbox.checked = item.concluido;
    checkbox.setAttribute("aria-label", `Marcar ${item.titulo} como concluído`);
    checkbox.addEventListener("change", () => alternarConclusao(item.id));

    const info = document.createElement("div");
    info.className = "item-info";

    const tituloEl = document.createElement("h3");
    tituloEl.textContent = item.titulo;

    const detalhes = document.createElement("div");
    detalhes.className = "item-detalhes";

    const tagCategoria = document.createElement("span");
    tagCategoria.className = "tag-categoria";
    tagCategoria.textContent = item.categoria;

    const spanData = document.createElement("span");
    spanData.textContent = `Data: ${formatarData(item.data)}`;

    const spanCusto = document.createElement("span");
    spanCusto.textContent = `Custo: ${formatarMoeda(item.custo)}`;

    detalhes.append(tagCategoria, spanData, spanCusto);
    info.append(tituloEl, detalhes);
    esquerda.append(checkbox, info);

    const btnExcluir = document.createElement("button");
    btnExcluir.type = "button";
    btnExcluir.className = "btn-excluir";
    btnExcluir.textContent = "Excluir";
    btnExcluir.addEventListener("click", () => removerItem(item.id));

    li.append(esquerda, btnExcluir);
    listaItensEl.appendChild(li);
  });
}

function atualizarInterface() {
  atualizarResumo();
  renderizarLista();
}

atualizarInterface();

if ("serviceWorker" in navigator) {

    navigator.serviceWorker.register("./sw.js")

    .then(function () {
        console.log("Service Worker do RotaLeve registrado!");
    })

    .catch(function (erro) {
        console.log("Erro ao registrar:", erro);
    });

}
