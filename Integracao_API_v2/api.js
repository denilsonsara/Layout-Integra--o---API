const form = document.querySelector('.form-busca');
const input = document.querySelector('.form-busca input');
const imgEl = document.querySelector('.bloco-imagem img');
const infoEls = Array.from(document.querySelectorAll('.info-texto'));

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const q = input.value.trim();
  if (!q) return;

  let produto = null;
   if (!isNaN(Number(q))) {
    const res = await fetch(`https://dummyjson.com/products/${q}`);
    produto = await res.json();
  } else {
    const res = await fetch(`https://dummyjson.com/products/search?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    produto = (data.products && data.products.length) ? data.products[0] : null;
  }

  imgEl.src = (produto && produto.images && produto.images[0]) ? produto.images[0] : '';
  imgEl.alt = produto ? produto.title : '';

  infoEls.forEach(el => el.textContent = '');
  if (!produto) {
    infoEls[0].textContent = 'Produto não encontrado.';
    return;
  }

  infoEls[0].textContent = `${produto.title} — R$ ${produto.price}`;
  infoEls[1].textContent = produto.description || '';
  infoEls[2].textContent = `Marca: ${produto.brand} | Categoria: ${produto.category}`;
  infoEls[3].textContent = `Estoque: ${produto.stock} | Avaliação: ${produto.rating}`;
});
