const form = document.querySelector("#battle-form");
const firstInput = document.querySelector("#first-name");
const secondInput = document.querySelector("#second-name");
const message = document.querySelector("#message");
const count = document.querySelector("#count");
const clearAllButton = document.querySelector("#clear-all");
const log = document.querySelector("#log");

// Show the number of battles currently in the log.
function updateCount() {
  const total = log.children.length;
  if (total === 1) {
    count.textContent = "1 battle";
  } else {
    count.textContent = total + " battles";
  }
}

// Add up every base_stat in the stats array.
function totalStats(pokemon) {
  let total = 0;
  for (const stat of pokemon.stats) {
    total += stat.base_stat;
  }
  return total;
}

// Build one side of a battle: sprite, name, types, and total.
function buildFighter(pokemon, total) {
  const fighter = document.createElement("div");
  fighter.classList.add("fighter");

  const image = document.createElement("img");
  image.setAttribute("src", pokemon.sprites.front_default);
  image.setAttribute("alt", pokemon.name);

  const info = document.createElement("div");

  const name = document.createElement("p");
  name.classList.add("name");
  name.textContent = pokemon.name;

  const types = document.createElement("p");
  const typeNames = pokemon.types.map((entry) => entry.type.name);
  types.textContent = "Types: " + typeNames.join(", ");

  const stats = document.createElement("p");
  stats.textContent = "Total stats: " + total;

  info.appendChild(name);
  info.appendChild(types);
  info.appendChild(stats);
  fighter.appendChild(image);
  fighter.appendChild(info);

  // Return both so the caller can color the name green if this one wins.
  return { fighter, name };
}

// Build a whole battle and add it to the end of the log.
function addBattle(first, second) {
  const firstTotal = totalStats(first);
  const secondTotal = totalStats(second);

  const battle = document.createElement("div");
  battle.classList.add("battle");

  const result = document.createElement("h2");

  const fighters = document.createElement("div");
  fighters.classList.add("fighters");

  const firstSide = buildFighter(first, firstTotal);
  const secondSide = buildFighter(second, secondTotal);
  fighters.appendChild(firstSide.fighter);
  fighters.appendChild(secondSide.fighter);

  if (firstTotal > secondTotal) {
    result.textContent = first.name + " wins!";
    firstSide.name.style.color = "green";
  } else if (secondTotal > firstTotal) {
    result.textContent = second.name + " wins!";
    secondSide.name.style.color = "green";
  } else {
    result.textContent = "It's a tie!";
  }

  const removeButton = document.createElement("button");
  removeButton.setAttribute("type", "button");
  removeButton.classList.add("remove");
  removeButton.textContent = "Remove";
  removeButton.addEventListener("click", () => {
    // The button sits directly inside its battle, so its parent is the battle.
    removeButton.parentElement.remove();
    updateCount();
  });

  battle.appendChild(result);
  battle.appendChild(fighters);
  battle.appendChild(removeButton);
  log.appendChild(battle);
  updateCount();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const firstName = firstInput.value.trim().toLowerCase();
  const secondName = secondInput.value.trim().toLowerCase();

  if (firstName === "" || secondName === "") {
    message.textContent = "Please enter two Pokemon names.";
    return;
  }

  if (firstName === secondName) {
    message.textContent = "Pick two different Pokemon.";
    return;
  }

  firstInput.value = "";
  secondInput.value = "";

  try {
    const [firstResponse, secondResponse] = await Promise.all([
      fetch("https://pokeapi.co/api/v2/pokemon/" + firstName),
      fetch("https://pokeapi.co/api/v2/pokemon/" + secondName),
    ]);

    // The server answered, but it may have said "not found".
    const missing = [];
    if (!firstResponse.ok) {
      missing.push(firstName);
    }
    if (!secondResponse.ok) {
      missing.push(secondName);
    }
    if (missing.length > 0) {
      message.textContent = "Couldn't find " + missing.join(" or ") + ".";
      return;
    }

    const first = await firstResponse.json();
    const second = await secondResponse.json();

    message.textContent = "";
    addBattle(first, second);
  } catch (error) {
    // fetch rejects only when no response arrives at all.
    console.error(error);
    message.textContent = "Couldn't reach PokeAPI. Check your connection and try again.";
  }
});

clearAllButton.addEventListener("click", () => {
  log.replaceChildren();
  message.textContent = "";
  updateCount();
});
