const form = document.getElementById('form');
const input = document.getElementById('title');
const list = document.getElementById('list');

/**
 * Hjälpfunktion för anrop till back-end.
 * Skickar alltid JSON och kastar ett Error med serverns felmeddelande
 * om svaret inte är OK. Returnerar null vid 204, annars svaret som JSON.
 * @param {string} url - API-adress, t.ex. '/api/todos'
 * @param {RequestInit} [options] - fetch-inställningar (method, body m.m.)
 */
async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error((await res.json()).error);
  return res.status === 204 ? null : res.json();
}

/**
 * Ritar upp hela listan i sidan. Ersätter allt som fanns i <ul> förut.
 * @param {Array} todos - Uppgifter från API:et
 */
function render(todos) {
  // Callback: bygger ett <li>-element för varje uppgift
  list.replaceChildren(...todos.map(todo => {
    const li = document.createElement('li');
    li.className = todo.done ? 'done' : '';

    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = !!todo.done;
    // Körs när rutan kryssas i/ur: sparar ändringen och laddar om listan
    check.onchange = async () => {
      await api(`/api/todos/${todo.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ done: check.checked }),
      });
      load();
    };

    const text = document.createElement('span');
    text.textContent = todo.title; // textContent skyddar mot XSS

    const del = document.createElement('button');
    del.textContent = 'Ta bort';
    // Körs när man klickar på "Ta bort": raderar uppgiften och laddar om listan
    del.onclick = async () => {
      await api(`/api/todos/${todo.id}`, { method: 'DELETE' });
      load();
    };

    li.append(check, text, del);
    return li;
  }));
}

/**
 * Hämtar alla uppgifter från back-end och visar dem.
 */
async function load() {
  render(await api('/api/todos'));
}

/**
 * Körs när formuläret skickas. Hindrar sidan från att laddas om,
 * skapar en ny uppgift, tömmar inmatningsfältet och uppdaterar listan.
 */
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  await api('/api/todos', {
    method: 'POST',
    body: JSON.stringify({ title: input.value }),
  });
  input.value = '';
  load();
});

// Visa listan när sidan öppnas
load();