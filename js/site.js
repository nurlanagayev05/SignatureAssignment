// Keep all dishes visible if JavaScript is disabled.
const filters = document.querySelector(".filters");
if (filters) {
  filters.hidden = false;
  filters.addEventListener("click", (event) => {
    const choice = event.target.closest("button");
    if (!choice) return;
    for (const button of filters.children)
      button.setAttribute("aria-pressed", button === choice);
    for (const item of document.querySelectorAll("article")) {
      item.hidden =
        choice.textContent !== "All" &&
        item.dataset.kind !== choice.textContent;
    }
  });
}
const form = document.querySelector("#estimate");
if (form) {
  const fields = form.elements;
  const result = document.querySelector("#result");
  form.noValidate = true;
  // Use Boston's calendar date even when the visitor is in another time zone.
  function dateAfter(days) {
    const today = new Intl.DateTimeFormat("sv-SE", {
      timeZone: "America/New_York",
    }).format(new Date());
    const date = new Date(today + "T00:00:00Z");
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  }
  function limits() {
    fields.day.min = dateAfter(2);
    fields.day.max = dateAfter(90);
  }
  function message(id, text) {
    document.getElementById(id + "-error").textContent = text;
    fields[id].setAttribute("aria-invalid", Boolean(text));
  }
  function clear() {
    for (const id of ["day", "time", "guests", "package"]) message(id, "");
    result.textContent = "Choose your dinner options to see the total here.";
  }
  limits();
  clear();
  form.addEventListener("reset", clear);
  form.addEventListener("input", clear);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clear();
    limits();
    const day = fields.day.value;
    const weekday = new Date(day + "T00:00:00Z").getUTCDay();
    const busy = weekday === 5 || weekday === 6;
    const hour = Number(fields.time.value);
    const count = Number(fields.guests.value);
    const rate = Number(fields.package.value);
    if (!day || day < fields.day.min || day > fields.day.max)
      message("day", "Select a date 2 to 90 days from today.");
    else if (weekday === 1)
      message("day", "We close on Mondays. Choose Tuesday through Sunday.");
    if (!hour) message("time", "Select an arrival time.");
    else if (hour === 20 && !busy)
      message(
        "time",
        "Choose an earlier time. 8 pm is available Friday and Saturday only.",
      );
    else if (hour === 19 && weekday === 0)
      message("time", "Sunday dinners start at 5 or 6 pm.");
    if (!Number.isInteger(count) || count < 6 || count > 30)
      message("guests", "Enter a whole number from 6 to 30.");
    if (!rate) message("package", "Choose Classic or Feast.");
    const invalid = form.querySelector('[aria-invalid="true"]');
    if (invalid) {
      invalid.focus();
      result.textContent = "Please correct the highlighted fields.";
      return;
    }
    // All prices are whole dollars. Round up so odd groups have enough pizza.
    const dinner = count * rate;
    const dessert = fields.sweet.checked ? count * 6 : 0;
    const room = busy ? 40 : 0;
    const total = dinner + dessert + room;
    result.textContent = [
      count + " guests · " + Math.ceil(count / 2) + " pizzas",
      "Dinner: $" + dinner,
      "Cannoli: $" + dessert,
      "Room fee: $" + room,
      "Total before tax and tip: $" + total,
      "Per person: $" + (total / count).toFixed(2),
    ].join("\n");
  });
}
