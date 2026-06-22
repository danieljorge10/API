const campoBusca = document.getElementById("campoBusca");
const btnBuscar = document.getElementById("btnBuscar");
const loading = document.getElementById("loading");
const erro = document.getElementById("erro");
const resultado = document.getElementById("resultado");

btnBuscar.addEventListener("click", () => {
  const receita = campoBusca.value.trim();

  if (receita === "") {
    mostrarErro("Digite o nome de uma receita para buscar.");
    return;
  }

  buscarReceitas(receita);
});

window.addEventListener("load", () => {
  buscarReceitas("chicken");
});

async function buscarReceitas(nomeReceita) {
  mostrarCarregamento(true);
  limparTela();

  try {
    const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(nomeReceita)}`;

    const resposta = await fetch(url);

    if (!resposta.ok) {
      throw new Error("Erro retornado pela API.");
    }

    const dados = await resposta.json();

    if (!dados.meals) {
      mostrarErro("Dados não encontrados. Tente buscar outra receita.");
      return;
    }

    exibirReceitas(dados.meals);

  } catch (error) {
    mostrarErro("Falha de conexão. Verifique sua internet e tente novamente.");
  } finally {
    mostrarCarregamento(false);
  }
}

function exibirReceitas(receitas) {
  resultado.innerHTML = "";

  receitas.forEach((receita) => {
    const card = document.createElement("div");
    card.classList.add("card");

    const ingredientes = pegarIngredientes(receita);

    card.innerHTML = `
      <img src="${receita.strMealThumb}" alt="Imagem da receita ${receita.strMeal}">

      <div class="card-conteudo">
        <h2>${receita.strMeal}</h2>

        <p class="info">
          <strong>Categoria:</strong> ${receita.strCategory || "Não informada"}
        </p>

        <p class="info">
          <strong>Origem:</strong> ${receita.strArea || "Não informada"}
        </p>

        <h3>Ingredientes</h3>
        <ul>
          ${ingredientes.map(item => `<li>${item}</li>`).join("")}
        </ul>

        <h3>Modo de preparo</h3>
        <p class="instrucoes">
          ${resumirTexto(receita.strInstructions)}
        </p>
      </div>
    `;

    resultado.appendChild(card);
  });
}

function pegarIngredientes(receita) {
  const lista = [];

  for (let i = 1; i <= 20; i++) {
    const ingrediente = receita[`strIngredient${i}`];
    const medida = receita[`strMeasure${i}`];

    if (ingrediente && ingrediente.trim() !== "") {
      lista.push(`${medida || ""} ${ingrediente}`);
    }
  }

  return lista;
}

function resumirTexto(texto) {
  if (!texto) {
    return "Modo de preparo não informado.";
  }

  if (texto.length > 350) {
    return texto.substring(0, 350) + "...";
  }

  return texto;
}

function mostrarCarregamento(status) {
  if (status) {
    loading.classList.remove("hidden");
  } else {
    loading.classList.add("hidden");
  }
}

function mostrarErro(mensagem) {
  erro.textContent = mensagem;
  erro.classList.remove("hidden");
}

function limparTela() {
  resultado.innerHTML = "";
  erro.textContent = "";
  erro.classList.add("hidden");
}
