const form    = document.querySelector('.form-busca');
const input   = document.querySelector('.form-busca input');
const imgEl   = document.querySelector('.bloco-imagem img');
const infoEls = Array.from(document.querySelectorAll('.info-texto'));
const subTitulo   = document.querySelector('.secao-subtitulo p');
const btnVoltar   = document.querySelector('.btn-voltar');
const btnAvancar  = document.querySelector('.btn-avancar');

let resultados  = [];
let indiceAtual = 0;

const TIMEOUT_MS = 5000;

async function traduzir(texto, idiomaOrigem, idiomaDestino) {
  if (!texto || texto.trim() === '') return texto;

  try {
    const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=' + idiomaOrigem + '&tl=' + idiomaDestino + '&dt=t&q='
      + encodeURIComponent(texto);

    const resposta = await fetch(url);

    if (!resposta.ok) {
      console.warn('Tradução indisponível. Exibindo texto em inglês.');
      return texto;
    }

    const dados = await resposta.json();

    const traduzido = dados[0]
      .map(function (fragmento) { return fragmento[0]; })
      .join('');

    return traduzido || texto;

  } catch (erro) {
    console.warn('Erro na tradução:', erro.message, '— exibindo texto original.');
    return texto;
  }
}

function limparTela() {
  imgEl.src = '';
  imgEl.alt = '';
  infoEls.forEach(function (el) {
    el.textContent = '';
  });
  btnVoltar.disabled = true;
  btnAvancar.disabled = true;
}

function mostrarMensagemErro(mensagem) {
  infoEls[0].textContent = '⚠ ' + mensagem;
  infoEls[1].textContent = '';
  infoEls[2].textContent = '';
  infoEls[3].textContent = '';
  imgEl.src = '';
  imgEl.alt = '';
  subTitulo.textContent = 'Nenhum resultado';
}

function ehId(valor) {
  return /^\d+$/.test(valor.trim());
}

function validarEntrada(valor) {
  if (!valor || valor.trim() === '') {
    throw new Error('Campo vazio. Digite um nome ou ID para buscar.');
  }

  if (/[^a-zA-Z0-9\s\-áéíóúâêîôûãõàç]/.test(valor)) {
    throw new Error('Entrada inválida. Use apenas letras, números ou espaços.');
  }

  if (ehId(valor)) {
    const id = Number(valor);
    if (id < 1 || id > 194) {
      throw new Error(`ID ${id} fora do intervalo. Use IDs entre 1 e 194.`);
    }
  }
}

function fetchComTimeout(url) {
  const controller = new AbortController();

  const timer = setTimeout(function () {
    controller.abort();
  }, TIMEOUT_MS);

  return fetch(url, { signal: controller.signal })
    .finally(function () {
      clearTimeout(timer);
    });
}

async function exibirProduto(produto) {
  try {
    if (produto.images && produto.images.length > 0) {
      imgEl.src = produto.images[0];
      imgEl.alt = produto.title;
      imgEl.onerror = function () {
        imgEl.src = '';
        imgEl.alt = 'Imagem indisponível';
      };
    } else {
      imgEl.src = '';
      imgEl.alt = 'Imagem não disponível';
    }

    infoEls[0].textContent = produto.price != null
      ? 'R$ ' + produto.price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : 'Preço não informado';

    const marca     = produto.brand    || 'Não informado';
    const categoria = produto.category
      ? await traduzir(produto.category, 'en', 'pt')
      : 'Não informado';
    infoEls[1].textContent = 'Marca: ' + marca + ' | Categoria: ' + categoria;

    const estoque = produto.stock != null ? produto.stock + ' unidades' : 'Não informado';
    infoEls[2].textContent = 'Estoque: ' + estoque;

    infoEls[3].textContent = produto.description
      ? await traduzir(produto.description, 'en', 'pt')
      : 'Descrição não disponível';

    const nomeTraduzido = produto.title ? await traduzir(produto.title, 'en', 'pt') : '';
    if (resultados.length > 1) {
      subTitulo.textContent = nomeTraduzido + '  (' + (indiceAtual + 1) + ' de ' + resultados.length + ')';
    } else {
      subTitulo.textContent = nomeTraduzido;
    }

    atualizarBotoes();

  } catch (error) {
    console.error('Erro ao exibir produto:', error.message);
    mostrarMensagemErro('Erro ao processar dados do produto.');
  }
}

function atualizarBotoes() {
  if (resultados.length > 1) {
    btnVoltar.disabled  = (indiceAtual === 0);
    btnAvancar.disabled = (indiceAtual === resultados.length - 1);
  } else {
    btnVoltar.disabled  = (idSequencial <= 1);
    btnAvancar.disabled = (idSequencial >= 194);
  }
}

async function buscarProduto(valorBusca) {
  limparTela();
  subTitulo.textContent = 'Buscando...';

  try {
    validarEntrada(valorBusca);

    if (!navigator.onLine) {
      throw new Error('Sem conexão com a internet. Verifique sua rede e tente novamente.');
    }

    let url;
    if (ehId(valorBusca)) {
      url = 'https://dummyjson.com/products/' + valorBusca.trim();
    } else {
      const termoBusca = await traduzir(valorBusca.trim(), 'pt', 'en');
      console.log('Busca original: "' + valorBusca + '" → traduzido para: "' + termoBusca + '"');
      url = 'https://dummyjson.com/products/search?q=' + encodeURIComponent(termoBusca);
    }

    let resposta;
    try {
      resposta = await fetchComTimeout(url);
    } catch (erroRede) {
      if (erroRede.name === 'AbortError') {
        throw new Error('Tempo limite excedido. O servidor demorou para responder.');
      }
      throw new Error('Falha na conexão com o servidor. Tente novamente.');
    }

    if (resposta.status === 400) {
      throw new Error('Requisição inválida (400). Verifique o que foi digitado.');
    }
    if (resposta.status === 401) {
      throw new Error('Não autorizado (401). Acesso negado à API.');
    }
    if (resposta.status === 403) {
      throw new Error('Acesso proibido (403). Sem permissão para este recurso.');
    }
    if (resposta.status === 404) {
      throw new Error('Produto não encontrado (404). Verifique o ID informado.');
    }
    if (resposta.status === 429) {
      throw new Error('Muitas requisições (429). Aguarde um momento e tente novamente.');
    }
    if (resposta.status >= 500) {
      throw new Error('Erro no servidor da API (' + resposta.status + '). Tente mais tarde.');
    }
    if (!resposta.ok) {
      throw new Error('Erro inesperado na resposta (' + resposta.status + ').');
    }

    let dados;
    try {
      dados = await resposta.json();
    } catch (erroJson) {
      throw new Error('Erro ao processar resposta da API. Formato inválido.');
    }

    if (Array.isArray(dados.products)) {
      if (dados.products.length === 0) {
        throw new Error('Nenhum produto encontrado para "' + valorBusca + '".');
      }
      resultados = dados.products;
    } else if (dados && dados.id) {
      resultados = [dados];
    } else {
      throw new Error('Dados do produto não encontrados no banco de dados.');
    }

    indiceAtual = 0;
    if (resultados.length === 1 && resultados[0].id) {
      idSequencial = resultados[0].id;
    }
    exibirProduto(resultados[0]);

  } catch (error) {
    console.error('Erro em buscarProduto:', error.message);
    mostrarMensagemErro(error.message);

  } finally {
    input.disabled = false;
    console.log('Busca finalizada para: ' + valorBusca);
  }
}

let idSequencial = 1;

async function buscarPorIdSequencial(id) {
  limparTela();
  subTitulo.textContent = 'Carregando produto ' + id + '...';

  try {
    if (!navigator.onLine) {
      throw new Error('Sem conexão com a internet.');
    }

    if (id < 1 || id > 194) {
      throw new Error('Não há mais produtos nessa direção.');
    }

    let resposta;
    try {
      resposta = await fetchComTimeout('https://dummyjson.com/products/' + id);
    } catch (erroRede) {
      if (erroRede.name === 'AbortError') {
        throw new Error('Tempo limite excedido.');
      }
      throw new Error('Falha na conexão com o servidor.');
    }

    if (resposta.status === 404) {
      throw new Error('Produto ' + id + ' não encontrado.');
    }
    if (!resposta.ok) {
      throw new Error('Erro na resposta do servidor (' + resposta.status + ').');
    }

    let dados;
    try {
      dados = await resposta.json();
    } catch (erroJson) {
      throw new Error('Erro ao processar resposta da API.');
    }

    if (!dados || !dados.id) {
      throw new Error('Dados do produto não encontrados.');
    }

    resultados   = [dados];
    indiceAtual  = 0;
    idSequencial = id;

    exibirProduto(dados);

    btnVoltar.disabled  = (id <= 1);
    btnAvancar.disabled = (id >= 194);

  } catch (error) {
    console.error('Erro na navegação sequencial:', error.message);
    mostrarMensagemErro(error.message);
    idSequencial = id;
  } finally {
    console.log('Navegação sequencial finalizada. ID atual: ' + idSequencial);
  }
}

btnVoltar.addEventListener('click', function () {
  try {
    if (resultados.length > 1) {
      if (indiceAtual > 0) {
        indiceAtual--;
        exibirProduto(resultados[indiceAtual]);
      }
    } else {
      buscarPorIdSequencial(idSequencial - 1);
    }
  } catch (error) {
    console.error('Erro ao voltar:', error.message);
    mostrarMensagemErro('Erro ao carregar produto anterior.');
  }
});

btnAvancar.addEventListener('click', function () {
  try {
    if (resultados.length > 1) {
      if (indiceAtual < resultados.length - 1) {
        indiceAtual++;
        exibirProduto(resultados[indiceAtual]);
      }
    } else {
      const proximoId = resultados.length === 0 ? 1 : idSequencial + 1;
      buscarPorIdSequencial(proximoId);
    }
  } catch (error) {
    console.error('Erro ao avançar:', error.message);
    mostrarMensagemErro('Erro ao carregar próximo produto.');
  }
});

form.addEventListener('submit', function (evento) {
  evento.preventDefault();

  try {
    const valor = input.value.trim();
    input.disabled = true;
    buscarProduto(valor);
  } catch (error) {
    console.error('Erro ao submeter formulário:', error.message);
    mostrarMensagemErro('Erro inesperado. Tente novamente.');
    input.disabled = false;
  }
});
