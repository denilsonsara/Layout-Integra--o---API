# 🛍️ Mappin — O Nosso Magazine

> Projeto de e-commerce simulado desenvolvido como exercício acadêmico, utilizando HTML, CSS e JavaScript para consumo de API REST com tradução automática e tratamento de erros.

---

## 📋 Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Tecnologias Utilizadas](#tecnologias-utilizadas)
- [Estrutura de Arquivos](#estrutura-de-arquivos)
- [Como Executar](#como-executar)
- [Uso e Exemplos](#uso-e-exemplos)
- [API Reference](#api-reference)
- [Tratamento de Erros](#tratamento-de-erros)
- [Matriz de Testes](#matriz-de-testes)
- [Screenshots](#screenshots)
- [Aprendizados](#aprendizados)
- [Autor](#autor)

---

## Sobre o Projeto

O **Mappin** é um projeto acadêmico que simula uma loja de e-commerce inspirada na famosa loja de departamentos paulistana. O sistema permite buscar produtos por nome ou ID, exibindo imagem, preço, categoria, estoque e descrição — tudo traduzido automaticamente para o português.

O projeto foi desenvolvido durante o curso de Desenvolvimento Web, cobrindo os seguintes temas:

- Estrutura semântica HTML5
- Estilização com CSS3 e variáveis customizadas
- Consumo de API REST com `fetch` e `async/await`
- Tratamento de exceções com `try/catch/finally`
- Códigos de status HTTP
- Tradução automática via Google Translate API

---

## Funcionalidades

- **Busca por nome** — traduz o termo de PT-BR para EN antes de enviar à API
- **Busca por ID** — acesso direto ao produto pelo número
- **Tradução automática** — nome, categoria e descrição exibidos em português
- **Formatação de preço** — padrão brasileiro (R$ 1.299,99)
- **Navegação sequencial** — botões Voltar e Avançar entre produtos
- **Tratamento de erros** — mensagens amigáveis para cada tipo de falha
- **Layout responsivo** — adaptado para desktop e mobile
- **Acessibilidade** — uso de `aria-label`, `sr-only`, `role` e semântica HTML5

---

## Tecnologias Utilizadas

| Tecnologia | Uso |
|---|---|
| HTML5 | Estrutura semântica da página |
| CSS3 | Estilização, variáveis, Flexbox, responsividade |
| JavaScript (ES6+) | Lógica, consumo de API, async/await |
| DummyJSON API | Fonte dos dados de produtos |
| Google Translate API | Tradução automática PT-BR ↔ EN |

---

## Estrutura de Arquivos

```
mappin/
│
├── index.html          # Estrutura semântica da página
├── style.css           # Estilos e identidade visual
├── api.js              # Lógica de busca, tradução e exibição
├── matriz_testes.html  # Documentação de testes
│
├── mappin_logo.png           # Logo da marca
├── Mappin-1-984x553.jpg      # Foto da fachada histórica
├── Mappim_Historia.jpg       # Imagem histórica
├── Mappin_carro.jpg          # Caminhão de entrega
└── mappin-aviso-retorno.jpg  # Banner de retorno da marca
```

---

## Como Executar

Não requer instalação. Basta ter os arquivos na mesma pasta e abrir no navegador.

```bash
# Clone ou baixe os arquivos
# Coloque todos na mesma pasta
# Abra o index.html no navegador
```

> ⚠️ Para que a tradução funcione, é necessário conexão com a internet.

---

## Uso e Exemplos

### Busca por nome (em português)

```
Digite: celular
→ Traduzido para: "cell phone"
→ API consultada: https://dummyjson.com/products/search?q=cell+phone
→ Resultados exibidos em PT-BR
```

### Busca por ID

```
Digite: 5
→ API consultada: https://dummyjson.com/products/5
→ Produto exibido diretamente
```

### Navegação sem busca prévia

```
Clique em Avançar sem digitar nada
→ Carrega o produto ID 1
→ Continue clicando para navegar sequencialmente até ID 194
```

---

## API Reference

### DummyJSON — Produtos

**Base URL:** `https://dummyjson.com`

| Tipo | Rota | Descrição |
|---|---|---|
| Busca por nome | `/products/search?q={termo}` | Retorna array de produtos |
| Busca por ID | `/products/{id}` | Retorna objeto único |

**IDs disponíveis:** 1 a 194

**Campos utilizados:**

| Campo | Tipo | Descrição |
|---|---|---|
| `title` | string | Nome do produto |
| `price` | number | Preço em dólares |
| `brand` | string | Marca |
| `category` | string | Categoria |
| `stock` | number | Quantidade em estoque |
| `description` | string | Descrição do produto |
| `images` | array | URLs das imagens |

---

### Google Translate — Tradução

**Base URL:** `https://translate.googleapis.com`

| Parâmetro | Valor | Descrição |
|---|---|---|
| `client` | `gtx` | Cliente público |
| `sl` | `pt` ou `en` | Idioma de origem |
| `tl` | `en` ou `pt` | Idioma de destino |
| `dt` | `t` | Tipo de resposta |
| `q` | `{texto}` | Texto a traduzir |

> ⚠️ API não oficial — gratuita, sem chave, indicada para fins acadêmicos.

---

## Tratamento de Erros

O projeto cobre os seguintes cenários de erro com `try/catch/finally`:

| Cenário | Mensagem exibida |
|---|---|
| Campo vazio | Campo vazio. Digite um nome ou ID para buscar. |
| Caracteres inválidos | Entrada inválida. Use apenas letras, números ou espaços. |
| ID fora do intervalo | ID X fora do intervalo. Use IDs entre 1 e 194. |
| Sem internet | Sem conexão com a internet. Verifique sua rede. |
| Timeout (> 5s) | Tempo limite excedido. O servidor demorou para responder. |
| HTTP 400 | Requisição inválida (400). Verifique o que foi digitado. |
| HTTP 401 | Não autorizado (401). Acesso negado à API. |
| HTTP 403 | Acesso proibido (403). Sem permissão para este recurso. |
| HTTP 404 | Produto não encontrado (404). Verifique o ID informado. |
| HTTP 429 | Muitas requisições (429). Aguarde um momento. |
| HTTP 500+ | Erro no servidor da API. Tente mais tarde. |
| JSON inválido | Erro ao processar resposta da API. Formato inválido. |
| Nenhum resultado | Nenhum produto encontrado para "X". |
| Imagem quebrada | Logo Mappin exibida como fallback via `onerror` |
| Erro na tradução | Texto original exibido sem quebrar o app |

---

## Matriz de Testes

A matriz completa com 31 cenários de teste está disponível no arquivo `matriz_testes.html`.

| Grupo | Cenários | Função testada |
|---|---|---|
| Validação de entrada | TC-01 a TC-08 | `validarEntrada()` |
| Conexão com internet | TC-09 a TC-11 | `navigator.onLine` |
| Timeout | TC-12 a TC-13 | `fetchComTimeout()` |
| Status HTTP | TC-14 a TC-17 | `buscarProduto()` |
| Dados da API | TC-18 a TC-21 | `exibirProduto()` |
| Navegação botões | TC-22 a TC-25 | `atualizarBotoes()` |
| Tradução | TC-26 a TC-28 | `traduzir()` |
| Formatação de preço | TC-29 a TC-31 | `exibirProduto()` |

---

## Screenshots

> Coloque aqui capturas de tela do projeto em funcionamento.

| Tela inicial | Produto encontrado |
|---|---|
| *(inserir imagem)* | *(inserir imagem)* |

---

## Aprendizados

Durante o desenvolvimento deste projeto foram praticados:

- Uso correto de tags semânticas HTML5 (`header`, `main`, `section`, `footer`)
- Separação de responsabilidades: estrutura (HTML), estilo (CSS) e lógica (JS)
- Consumo de API REST com `fetch`, `async/await` e tratamento de promessas
- Padrão `try/catch/finally` para tratamento de exceções
- Uso de `AbortController` para implementar timeout em requisições
- Validação de formulários sem frameworks externos
- Acessibilidade web com `aria-label`, `aria-labelledby` e `sr-only`
- Validação de HTML com o W3C Validator
- Integração com API de tradução para internacionalização

---

## Autor

Desenvolvido por **Denilson** como projeto acadêmico do curso de Desenvolvimento Web.

---

*Mappin — O Nosso Magazine · São Paulo, Brasil · Desde 1913*
