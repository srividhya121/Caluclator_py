const display = document.getElementById("display");
const subDisplay = document.getElementById("subDisplay");
const buttons = document.getElementById("buttons");

let current = "0";
let previous = null;
let operator = null;
let justCalculated = false;

// Loop requirement: trim long strings safely
function clampText(text, maxLen) {
  let out = String(text);
  while (out.length > maxLen) {
    out = out.slice(0, -1);
  }
  return out;
}

function updateDisplay(text) {
  display.textContent = clampText(text, 14);
}

function updateSub(text) {
  subDisplay.textContent = clampText(text, 22);
}

function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  justCalculated = false;
  updateSub("");
  updateDisplay(current);
}

function inputDigit(d) {
  if (justCalculated) {
    current = "0";
    justCalculated = false;
    updateSub("");
  }

  if (current === "0") current = d;
  else current += d;

  updateDisplay(current);
}

function inputDot() {
  if (justCalculated) {
    current = "0";
    justCalculated = false;
    updateSub("");
  }

  // if-else requirement
  if (current.includes(".")) return;
  else current += ".";

  updateDisplay(current);
}

function backspace() {
  if (justCalculated) justCalculated = false;

  if (current.length === 1) current = "0";
  else current = current.slice(0, -1);

  updateDisplay(current);
}

function toggleSign() {
  if (current === "0") return;

  if (current.startsWith("-")) current = current.slice(1);
  else current = "-" + current;

  updateDisplay(current);
}

function compute(a, b, op) {
  // operators + if-else requirement
  if (op === "+") return a + b;
  else if (op === "-") return a - b;
  else if (op === "*") return a * b;
  else if (op === "/") {
    if (b === 0) return "Error";
    return a / b;
  }
  return b;
}

function chooseOperator(nextOp) {
  if (justCalculated) justCalculated = false;

  const currentValue = parseFloat(current);

  if (previous === null) {
    previous = currentValue;
  } else if (operator) {
    const result = compute(previous, currentValue, operator);

    if (result === "Error") {
      updateSub("");
      updateDisplay("Error");
      current = "0";
      previous = null;
      operator = null;
      return;
    }

    previous = result;
  }

  operator = nextOp;
  updateSub(`${previous} ${nextOp}`);
  current = "0";
  updateDisplay(String(previous));
}

function equals() {
  if (operator === null || previous === null) return;

  const currentValue = parseFloat(current);
  const result = compute(previous, currentValue, operator);

  if (result === "Error") {
    updateSub("");
    updateDisplay("Error");
    current = "0";
    previous = null;
    operator = null;
    return;
  }

  // Make it look clean: avoid long decimals
  const pretty = Number.isInteger(result)
    ? String(result)
    : String(result.toFixed(10)).replace(/\.?0+$/, "");

  updateSub("");
  updateDisplay(pretty);

  current = pretty;
  previous = null;
  operator = null;
  justCalculated = true;
}

// Event delegation (single listener)
buttons.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const value = btn.dataset.value;
  const action = btn.dataset.action;

  if (value) {
    if (value >= "0" && value <= "9") inputDigit(value);
    else if (value === ".") inputDot();
    else chooseOperator(value);
    return;
  }

  if (action) {
    if (action === "clear") clearAll();
    else if (action === "backspace") backspace();
    else if (action === "sign") toggleSign();
    else if (action === "equals") equals();
  }
});

// Keyboard support
document.addEventListener("keydown", (e) => {
  const k = e.key;

  if (k >= "0" && k <= "9") inputDigit(k);
  else if (k === ".") inputDot();
  else if (k === "+" || k === "-" || k === "*" || k === "/") chooseOperator(k);
  else if (k === "Enter" || k === "=") equals();
  else if (k === "Backspace") backspace();
  else if (k.toLowerCase() === "c") clearAll();
});

// init
updateSub("");
updateDisplay(current);
