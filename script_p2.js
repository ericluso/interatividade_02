let animacaoPonteirosId = null;
let animacaoArcoId = null;

const estadoRelogio = {
  hora: 4,
  minuto: 46,
  horaAngulo: 0,
  minutoAngulo: 0,
};


function rolarParaFiguraDoProblema() {
  const figura = document.getElementById("figura-problema");

  if (!figura) {
    return;
  }

  figura.scrollIntoView({
    behavior: "smooth",
    block: "center",
  });
}

function normalizarHora(hora) {
  if (!Number.isFinite(hora)) {
    return 12;
  }

  const arredondada = Math.trunc(hora);
  if (arredondada <= 0) {
    return 12;
  }

  return ((arredondada - 1) % 12) + 1;
}

function normalizarMinuto(minuto) {
  if (!Number.isFinite(minuto)) {
    return 0;
  }

  const ajustado = Math.trunc(minuto);
  if (ajustado < 0) {
    return 0;
  }

  if (ajustado > 59) {
    return 59;
  }

  return ajustado;
}

function formatarHorario(hora, minuto) {
  return `${String(hora).padStart(2, "0")}:${String(minuto).padStart(2, "0")}`;
}

function obterAngulosRelogio(hora, minuto) {
  const horaNormalizada = hora % 12;
  const anguloHora = horaNormalizada * 30 + minuto * 0.5;
  const anguloMinuto = minuto * 6;

  return {
    hora: anguloHora,
    minuto: anguloMinuto,
  };
}

function calcularMenorAngulo(hora, minuto) {
  const angulos = obterAngulosRelogio(hora, minuto);
  const diferenca = Math.abs(angulos.hora - angulos.minuto);

  return Math.min(diferenca, 360 - diferenca);
}

function clockToSvgPoint(cx, cy, raio, anguloRelogio) {
  const anguloSvg = (anguloRelogio - 90) * Math.PI / 180;

  return {
    x: cx + raio * Math.cos(anguloSvg),
    y: cy + raio * Math.sin(anguloSvg),
  };
}

function criarArcoRelogio(cx, cy, raio, anguloInicial, anguloFinal) {
  const deltaHorario = ((anguloFinal - anguloInicial) % 360 + 360) % 360;
  const usarHorario = deltaHorario <= 180;
  const varredura = usarHorario ? deltaHorario : 360 - deltaHorario;
  const inicio = clockToSvgPoint(cx, cy, raio, anguloInicial);
  const fim = clockToSvgPoint(cx, cy, raio, usarHorario ? anguloInicial + varredura : anguloInicial - varredura);
  const sweepFlag = usarHorario ? 1 : 0;

  return {
    caminho: `M ${inicio.x.toFixed(2)} ${inicio.y.toFixed(2)} A ${raio.toFixed(2)} ${raio.toFixed(2)} 0 0 ${sweepFlag} ${fim.x.toFixed(2)} ${fim.y.toFixed(2)}`,
    varredura,
    sentido: usarHorario ? 1 : -1,
  };
}

function atualizarPonteiros(anguloHora, anguloMinuto) {
  const centroX = 160;
  const centroY = 160;
  const pontaHora = clockToSvgPoint(centroX, centroY, 66, anguloHora);
  const pontaMinuto = clockToSvgPoint(centroX, centroY, 94, anguloMinuto);

  const ponteiroHora = document.getElementById("ponteiro-hora");
  const ponteiroHoraSombra = document.getElementById("ponteiro-hora-sombra");
  const ponteiroMinuto = document.getElementById("ponteiro-minuto");
  const ponteiroMinutoSombra = document.getElementById("ponteiro-minuto-sombra");
  const pontaHoraEl = document.getElementById("ponteiro-hora-ponta");
  const pontaMinutoEl = document.getElementById("ponteiro-minuto-ponta");

  ponteiroHora.setAttribute("x2", pontaHora.x.toFixed(2));
  ponteiroHora.setAttribute("y2", pontaHora.y.toFixed(2));
  ponteiroHoraSombra.setAttribute("x2", pontaHora.x.toFixed(2));
  ponteiroHoraSombra.setAttribute("y2", pontaHora.y.toFixed(2));
  pontaHoraEl.setAttribute("cx", pontaHora.x.toFixed(2));
  pontaHoraEl.setAttribute("cy", pontaHora.y.toFixed(2));

  ponteiroMinuto.setAttribute("x2", pontaMinuto.x.toFixed(2));
  ponteiroMinuto.setAttribute("y2", pontaMinuto.y.toFixed(2));
  ponteiroMinutoSombra.setAttribute("x2", pontaMinuto.x.toFixed(2));
  ponteiroMinutoSombra.setAttribute("y2", pontaMinuto.y.toFixed(2));
  pontaMinutoEl.setAttribute("cx", pontaMinuto.x.toFixed(2));
  pontaMinutoEl.setAttribute("cy", pontaMinuto.y.toFixed(2));
}

function animarPonteiros(anguloHoraDestino, anguloMinutoDestino) {
  if (animacaoPonteirosId) {
    cancelAnimationFrame(animacaoPonteirosId);
  }

  const anguloHoraInicial = estadoRelogio.horaAngulo;
  const anguloMinutoInicial = estadoRelogio.minutoAngulo;
  const deltaHora = ((anguloHoraDestino - anguloHoraInicial + 540) % 360) - 180;
  const deltaMinuto = ((anguloMinutoDestino - anguloMinutoInicial + 540) % 360) - 180;
  const inicio = performance.now();
  const duracao = 700;

  function quadro(agora) {
    const progresso = Math.min((agora - inicio) / duracao, 1);
    const suavizado = 1 - Math.pow(1 - progresso, 3);
    const horaAtual = anguloHoraInicial + deltaHora * suavizado;
    const minutoAtual = anguloMinutoInicial + deltaMinuto * suavizado;

    atualizarPonteiros(horaAtual, minutoAtual);

    if (progresso < 1) {
      animacaoPonteirosId = requestAnimationFrame(quadro);
      return;
    }

    animacaoPonteirosId = null;
    estadoRelogio.horaAngulo = ((anguloHoraDestino % 360) + 360) % 360;
    estadoRelogio.minutoAngulo = ((anguloMinutoDestino % 360) + 360) % 360;
    atualizarPonteiros(estadoRelogio.horaAngulo, estadoRelogio.minutoAngulo);
  }

  animacaoPonteirosId = requestAnimationFrame(quadro);
}

function limparArco() {
  if (animacaoArcoId) {
    cancelAnimationFrame(animacaoArcoId);
    animacaoArcoId = null;
  }

  document.getElementById("relogio-arco-menor").setAttribute("d", "");
  document.getElementById("relogio-arco-brilho").setAttribute("d", "");
  document.getElementById("relogio-angulo-texto").textContent = "";
  document.getElementById("relogio-gabarito").classList.remove("is-visible");
}

function mostrarGabaritoNaImagem(menorAngulo) {
  const gabarito = document.getElementById("relogio-gabarito");
  const texto = document.getElementById("relogio-gabarito-texto");

  texto.textContent = `Menor ângulo: ${menorAngulo.toFixed(1).replace(/\.0$/, "").replace(".", ",")}°`;
  gabarito.classList.add("is-visible");
}

function animarResolucao() {
  if (animacaoArcoId) {
    cancelAnimationFrame(animacaoArcoId);
  }

  const arco = document.getElementById("relogio-arco-menor");
  const brilho = document.getElementById("relogio-arco-brilho");
  const textoAngulo = document.getElementById("relogio-angulo-texto");
  const menorAngulo = calcularMenorAngulo(estadoRelogio.hora, estadoRelogio.minuto);
  const angulos = obterAngulosRelogio(estadoRelogio.hora, estadoRelogio.minuto);
  const dadosArco = criarArcoRelogio(160, 160, 72, angulos.hora, angulos.minuto);
  const inicio = performance.now();
  const duracao = 1100;

  function quadro(agora) {
    const progresso = Math.min((agora - inicio) / duracao, 1);
    const varreduraAtual = dadosArco.varredura * progresso * dadosArco.sentido;
    const arcoAtual = criarArcoRelogio(160, 160, 72, angulos.hora, angulos.hora + varreduraAtual);

    arco.setAttribute("d", arcoAtual.caminho);
    brilho.setAttribute("d", arcoAtual.caminho);

    const anguloMeio = angulos.hora + (varreduraAtual / 2);
    const pontoTexto = clockToSvgPoint(160, 160, 46, anguloMeio);
    textoAngulo.textContent = `${menorAngulo.toFixed(1).replace(/\.0$/, "").replace(".", ",")}°`;
    textoAngulo.setAttribute("x", pontoTexto.x.toFixed(2));
    textoAngulo.setAttribute("y", pontoTexto.y.toFixed(2));

    if (progresso < 1) {
      animacaoArcoId = requestAnimationFrame(quadro);
      return;
    }

    animacaoArcoId = null;
    mostrarGabaritoNaImagem(menorAngulo);
  }

  animacaoArcoId = requestAnimationFrame(quadro);
}

function criarMostrador() {
  const marcadores = document.getElementById("relogio-marcadores");
  const numeros = document.getElementById("relogio-numeros");

  marcadores.innerHTML = "";
  numeros.innerHTML = "";

  for (let indice = 0; indice < 60; indice += 1) {
    const angulo = indice * 6;
    const externo = clockToSvgPoint(160, 160, 102, angulo);
    const interno = clockToSvgPoint(160, 160, indice % 5 === 0 ? 88 : 94, angulo);
    const linha = document.createElementNS("http://www.w3.org/2000/svg", "line");

    linha.setAttribute("x1", externo.x.toFixed(2));
    linha.setAttribute("y1", externo.y.toFixed(2));
    linha.setAttribute("x2", interno.x.toFixed(2));
    linha.setAttribute("y2", interno.y.toFixed(2));
    linha.setAttribute("class", indice % 5 === 0 ? "marcador-hora" : "marcador-minuto");
    marcadores.appendChild(linha);
  }

  for (let numero = 1; numero <= 12; numero += 1) {
    const posicao = clockToSvgPoint(160, 160, 72, numero * 30);
    const texto = document.createElementNS("http://www.w3.org/2000/svg", "text");

    texto.textContent = String(numero);
    texto.setAttribute("x", posicao.x.toFixed(2));
    texto.setAttribute("y", (posicao.y + 6).toFixed(2));
    texto.setAttribute("text-anchor", "middle");
    texto.setAttribute("class", "numero-relogio");
    numeros.appendChild(texto);
  }
}

function atualizarEnunciado(hora, minuto) {
  const enunciado = document.getElementById("enunciado");

  enunciado.innerHTML = `
    Calcule, em graus, o menor ângulo formado entre os dois ponteiros
    de um relógio que marca <strong>${hora} h e ${minuto} min</strong>.
    <br><br>
    Lembre que o ponteiro das horas também se desloca enquanto os minutos passam.
  `;
}

function atualizarHorarioDigital(hora, minuto) {
  document.getElementById("relogio-hora-digital").textContent = formatarHorario(hora, minuto);
}

function limparCampos() {
  document.getElementById("resposta").value = "";

  const feedback = document.getElementById("feedback");
  const dicas = document.getElementById("dicas");
  const resolucao = document.getElementById("resolucao");

  feedback.style.display = "none";
  dicas.style.display = "none";
  resolucao.style.display = "none";
  feedback.innerHTML = "";
  dicas.innerHTML = "";
  resolucao.innerHTML = "";

  limparArco();
}

function atualizarProblema() {
  const hora = normalizarHora(Number(document.getElementById("hora").value));
  const minuto = normalizarMinuto(Number(document.getElementById("minuto").value));
  const angulos = obterAngulosRelogio(hora, minuto);

  document.getElementById("hora").value = hora;
  document.getElementById("minuto").value = minuto;

  estadoRelogio.hora = hora;
  estadoRelogio.minuto = minuto;

  atualizarEnunciado(hora, minuto);
  atualizarHorarioDigital(hora, minuto);
  limparCampos();
  animarPonteiros(angulos.hora, angulos.minuto);
}

function sortearProblema() {
  const horarios = [
    { hora: 4, minuto: 46 },
    { hora: 2, minuto: 20 },
    { hora: 7, minuto: 15 },
    { hora: 9, minuto: 42 },
    { hora: 11, minuto: 5 },
    { hora: 6, minuto: 32 },
    { hora: 1, minuto: 55 },
  ];

  const sorteado = horarios[Math.floor(Math.random() * horarios.length)];

  document.getElementById("hora").value = sorteado.hora;
  document.getElementById("minuto").value = sorteado.minuto;
  atualizarProblema();
}

function verificarResposta() {
  const respostaBruta = document.getElementById("resposta").value;
  const respostaUsuario = Number(respostaBruta);
  const feedback = document.getElementById("feedback");

  if (respostaBruta === "" || !Number.isFinite(respostaUsuario)) {
    feedback.style.display = "block";
    feedback.innerHTML = "Digite uma resposta antes de verificar.";
    return;
  }

  const respostaCorreta = calcularMenorAngulo(estadoRelogio.hora, estadoRelogio.minuto);
  const diferenca = Math.abs(respostaUsuario - respostaCorreta);

  feedback.style.display = "block";
  animarResolucao();
  rolarParaFiguraDoProblema();

  if (diferenca <= 0.2) {
    feedback.innerHTML = `
      Muito bem! O menor ângulo entre os ponteiros vale
      <strong>${respostaCorreta.toFixed(1).replace(/\.0$/, "").replace(".", ",")}°</strong>.
    `;
    return;
  }

  feedback.innerHTML = `
    Ainda não está correto.
    <br>
    Sua resposta foi <strong>${respostaUsuario.toFixed(1).replace(/\.0$/, "").replace(".", ",")}°</strong>.
    <br>
    Reveja o deslocamento do ponteiro das horas e tente novamente.
  `;
}

function mostrarDica1() {
  const dicas = document.getElementById("dicas");

  dicas.style.display = "block";
  dicas.innerHTML = `
    <strong>Dica 1:</strong>
    O ponteiro dos minutos anda <strong>6° por minuto</strong>
    e o ponteiro das horas anda <strong>30° por hora</strong>.
  `;
}

function mostrarDica2() {
  const dicas = document.getElementById("dicas");

  dicas.style.display = "block";
  dicas.innerHTML = `
    <strong>Dica 2:</strong>
    O ponteiro das horas não fica parado entre dois números.
    <br><br>
    Use <strong>ângulo da hora = 30 x hora + 0,5 x minutos</strong>
    e depois compare com o ângulo do ponteiro dos minutos.
  `;
}

function mostrarResolucao() {
  const hora = estadoRelogio.hora;
  const minuto = estadoRelogio.minuto;
  const angulos = obterAngulosRelogio(hora, minuto);
  const diferenca = Math.abs(angulos.hora - angulos.minuto);
  const menorAngulo = Math.min(diferenca, 360 - diferenca);
  const resolucao = document.getElementById("resolucao");

  resolucao.style.display = "block";
  resolucao.innerHTML = `
    <strong>Resolução:</strong>
    <br><br>
    Ponteiro dos minutos:
    <br>
    <strong>${minuto} x 6 = ${angulos.minuto.toFixed(1).replace(/\.0$/, "").replace(".", ",")}°</strong>
    <br><br>
    Ponteiro das horas:
    <br>
    <strong>${hora} x 30 + ${minuto} x 0,5 = ${angulos.hora.toFixed(1).replace(/\.0$/, "").replace(".", ",")}°</strong>
    <br><br>
    Diferença entre os ponteiros:
    <br>
    <strong>|${angulos.hora.toFixed(1).replace(/\.0$/, "").replace(".", ",")} - ${angulos.minuto.toFixed(1).replace(/\.0$/, "").replace(".", ",")}| = ${diferenca.toFixed(1).replace(/\.0$/, "").replace(".", ",")}°</strong>
    <br><br>
    Menor ângulo:
    <br>
    <strong>min(${diferenca.toFixed(1).replace(/\.0$/, "").replace(".", ",")}, ${(360 - diferenca).toFixed(1).replace(/\.0$/, "").replace(".", ",")}) = ${menorAngulo.toFixed(1).replace(/\.0$/, "").replace(".", ",")}°</strong>
  `;

  animarResolucao();
  rolarParaFiguraDoProblema();
}

function configurarEntradas() {
  document.getElementById("hora").addEventListener("change", atualizarProblema);
  document.getElementById("minuto").addEventListener("change", atualizarProblema);
}

criarMostrador();
configurarEntradas();

const angulosIniciais = obterAngulosRelogio(estadoRelogio.hora, estadoRelogio.minuto);
estadoRelogio.horaAngulo = angulosIniciais.hora;
estadoRelogio.minutoAngulo = angulosIniciais.minuto;
atualizarPonteiros(estadoRelogio.horaAngulo, estadoRelogio.minutoAngulo);
atualizarProblema();