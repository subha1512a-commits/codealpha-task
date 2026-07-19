/**
 * Aetheria Calc - JavaScript Controller
 * Implements modern calculator state engine, mathematical parser, 
 * real-time expression preview, visual feedback, and keyboard shortcuts.
 */

// --- Calculator State ---
let parts = [];             // Array of tokens for the expression, e.g., ["12", "+", "5"]
let currentNumber = "";     // Active number string currently being entered/modified
let isResultDisplayed = false; // Flag to identify if display shows a final evaluation
let historyString = "";     // Stores the full expression formula when "=" is pressed

// --- DOM Elements ---
let displayExpression;
let displayResult;
let errorBadge;
let statusDot;

// Initialize elements once DOM is fully loaded
document.addEventListener("DOMContentLoaded", () => {
  displayExpression = document.getElementById("display-expression");
  displayResult = document.getElementById("display-result");
  errorBadge = document.getElementById("error-badge");
  statusDot = document.querySelector(".status-dot");

  // Setup click listeners for all calculator buttons
  setupClickListeners();

  // Setup global keyboard bindings
  setupKeyboardBindings();

  // Draw initial state
  updateDisplay();
});

/**
 * Attaches event listeners to the keypad buttons.
 */
function setupClickListeners() {
  // Digit and decimal point clicks
  document.querySelectorAll(".btn-num").forEach(btn => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-val");
      if (val === ".") {
        handleDecimal();
      } else {
        handleNumber(val);
      }
    });
  });

  // Operator buttons (+, -, *, /)
  document.querySelectorAll(".btn-operator").forEach(btn => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-val");
      handleOperator(val);
    });
  });

  // Action buttons (AC, Backspace, Equals, Sign Toggle, Percent)
  document.querySelectorAll(".btn-func, .btn-equals").forEach(btn => {
    btn.addEventListener("click", () => {
      const action = btn.getAttribute("data-action");
      switch (action) {
        case "clear":
          handleClear();
          break;
        case "backspace":
          handleBackspace();
          break;
        case "percent":
          handlePercent();
          break;
        case "toggle-sign":
          handleToggleSign();
          break;
        case "equals":
          handleEquals();
          break;
      }
    });
  });
}

// --- Event Handlers ---

/**
 * Handles numeric digit inputs.
 */
function handleNumber(num) {
  if (isResultDisplayed) {
    // If a result is currently displayed, start fresh with the new number
    parts = [];
    currentNumber = num;
    isResultDisplayed = false;
  } else {
    // Prevent multiple leading zeros (e.g. "00" -> "0")
    if (currentNumber === "0") {
      currentNumber = num;
    } else {
      currentNumber += num;
    }
  }
  clearOperatorHighlight();
  updateDisplay();
}

/**
 * Handles decimal point inputs.
 */
function handleDecimal() {
  if (isResultDisplayed) {
    parts = [];
    currentNumber = "0.";
    isResultDisplayed = false;
  } else {
    if (currentNumber === "") {
      currentNumber = "0.";
    } else if (currentNumber === "-") {
      currentNumber = "-0.";
    } else if (currentNumber.includes(".")) {
      return; // Do nothing if decimal already exists
    } else {
      currentNumber += ".";
    }
  }
  clearOperatorHighlight();
  updateDisplay();
}

/**
 * Handles operator input keys (+, -, *, /).
 */
function handleOperator(op) {
  if (isResultDisplayed) {
    // Resume calculation from the previous result
    parts = [currentNumber];
    currentNumber = "";
    isResultDisplayed = false;
  } else {
    if (currentNumber !== "") {
      // Don't push a single lone negative sign as a number
      if (currentNumber === "-") {
        currentNumber = "";
      } else {
        parts.push(currentNumber);
        currentNumber = "";
      }
    }
  }

  // If both parts and currentNumber are empty, start with a default "0"
  if (parts.length === 0) {
    parts.push("0");
  }

  const lastToken = parts[parts.length - 1];
  if (isOperator(lastToken)) {
    // Replace the consecutive operator with the new operator
    parts[parts.length - 1] = op;
  } else {
    parts.push(op);
  }

  highlightOperator(op);
  updateDisplay();
}

/**
 * Handles percentage postfix operator conversion.
 */
function handlePercent() {
  if (isResultDisplayed) {
    const val = parseFloat(currentNumber);
    if (!isNaN(val)) {
      currentNumber = formatResult(val / 100);
      parts = [];
      isResultDisplayed = false;
    }
  } else {
    if (currentNumber !== "") {
      if (currentNumber !== "-") {
        parts.push(currentNumber);
        parts.push("%");
        currentNumber = "";
      }
    } else if (parts.length > 0) {
      const lastToken = parts[parts.length - 1];
      // Percentage can follow a number or another percentage
      if (!isOperator(lastToken)) {
        parts.push("%");
      }
    }
  }
  clearOperatorHighlight();
  updateDisplay();
}

/**
 * Toggles the sign (+/-) of the current input or the displayed result.
 */
function handleToggleSign() {
  if (isResultDisplayed) {
    const val = parseFloat(currentNumber);
    if (!isNaN(val)) {
      currentNumber = formatResult(val * -1);
      parts = [];
      isResultDisplayed = false;
    }
  } else {
    if (currentNumber === "") {
      currentNumber = "-";
    } else if (currentNumber === "-") {
      currentNumber = "";
    } else if (currentNumber.startsWith("-")) {
      currentNumber = currentNumber.slice(1);
    } else {
      currentNumber = "-" + currentNumber;
    }
  }
  clearOperatorHighlight();
  updateDisplay();
}

/**
 * Clears the calculator state (AC function).
 */
function handleClear() {
  parts = [];
  currentNumber = "";
  isResultDisplayed = false;
  historyString = "";
  clearOperatorHighlight();
  updateDisplay();
}

/**
 * Deletes the last entered character (Backspace/C function).
 */
function handleBackspace() {
  if (isResultDisplayed) {
    handleClear();
  } else if (currentNumber !== "") {
    currentNumber = currentNumber.slice(0, -1);
    // If we end up with just "-" or empty, clean it up to empty string
    if (currentNumber === "-" || currentNumber === "") {
      currentNumber = "";
    }
  } else if (parts.length > 0) {
    const popped = parts.pop();
    // If we deleted an operator, we can pull back the previous number for editing
    if (isOperator(popped)) {
      if (parts.length > 0) {
        const last = parts[parts.length - 1];
        if (!isOperator(last) && last !== "%") {
          currentNumber = parts.pop();
        }
      }
    }
  }
  clearOperatorHighlight();
  updateDisplay();
}

/**
 * Performs final expression evaluation.
 */
function handleEquals() {
  if (parts.length === 0 && currentNumber === "") {
    return; // Nothing to evaluate
  }

  // Create formatting representation of the calculation formula for history line
  let formattedParts = parts.map(token => {
    if (token === "*") return "×";
    if (token === "/") return "÷";
    return token;
  });
  
  let currentFormatted = currentNumber;
  if (currentNumber === "-") currentFormatted = "";
  
  historyString = formattedParts.join(" ") + (currentFormatted ? (formattedParts.length > 0 ? " " : "") + currentFormatted : "");

  // Evaluate the expression
  const evalResult = evaluateExpression(parts, currentNumber);

  if (evalResult instanceof Error) {
    currentNumber = evalResult.message;
  } else {
    currentNumber = formatResult(evalResult);
  }

  parts = [];
  isResultDisplayed = true;
  clearOperatorHighlight();
  updateDisplay();
}

// --- Math Evaluation Core ---

/**
 * Checks if a string is a standard binary operator.
 */
function isOperator(token) {
  return ["+", "-", "*", "/"].includes(token);
}

/**
 * Evaluates the mathematical expression from the parts array + current number input.
 * Implements standard algebraic precedence (BODMAS/PEMDAS).
 */
function evaluateExpression(partsArray, currentNumStr) {
  // Combine all items into a unified evaluation token stream
  let tokens = [...partsArray];
  if (currentNumStr !== "" && currentNumStr !== "-") {
    tokens.push(currentNumStr);
  }

  if (tokens.length === 0) return 0;

  // Trim trailing operator for preview evaluation (so "12 +" evaluates as "12")
  if (isOperator(tokens[tokens.length - 1])) {
    tokens.pop();
  }

  if (tokens.length === 0) return 0;

  try {
    // Phase 1: Unary Postfix Percentage (%) Processing
    // We walk left to right, evaluating any <num>% as <num> / 100.
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i] === "%") {
        if (i > 0 && !isOperator(tokens[i - 1]) && tokens[i - 1] !== "%") {
          const num = parseFloat(tokens[i - 1]);
          if (isNaN(num)) throw new Error("Invalid Expression");
          
          tokens[i - 1] = (num / 100).toString();
          tokens.splice(i, 1);
          i--; // Adjust index due to deletion
        } else {
          throw new Error("Invalid Expression");
        }
      }
    }

    // Phase 2: Multiplication and Division (*, /)
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i] === "*" || tokens[i] === "/") {
        const op = tokens[i];
        const left = parseFloat(tokens[i - 1]);
        const right = parseFloat(tokens[i + 1]);

        if (isNaN(left) || isNaN(right)) throw new Error("Invalid Expression");

        if (op === "/" && right === 0) {
          throw new Error("Cannot divide by zero");
        }

        const val = op === "*" ? left * right : left / right;
        tokens.splice(i - 1, 3, val.toString());
        i--; // Backup cursor to align with spliced position
      }
    }

    // Phase 3: Addition and Subtraction (+, -)
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i] === "+" || tokens[i] === "-") {
        const op = tokens[i];
        const left = parseFloat(tokens[i - 1]);
        const right = parseFloat(tokens[i + 1]);

        if (isNaN(left) || isNaN(right)) throw new Error("Invalid Expression");

        const val = op === "+" ? left + right : left - right;
        tokens.splice(i - 1, 3, val.toString());
        i--; // Backup cursor
      }
    }

    if (tokens.length !== 1) {
      throw new Error("Invalid Expression");
    }

    const finalResult = parseFloat(tokens[0]);
    if (isNaN(finalResult)) throw new Error("Invalid Expression");
    
    return finalResult;
  } catch (err) {
    return err; // Return error object to caller for custom error displays
  }
}

/**
 * Cleanly formats float/integer numbers for display to prevent pixel overflow
 * and fixes standard floating point arithmetic inaccuracies (like 0.1 + 0.2).
 */
function formatResult(value) {
  if (isNaN(value)) return "Error";
  if (!isFinite(value)) return "Error";

  // Prevent floating point anomalies using round arithmetic (precision to 12 decimal places)
  let rounded = Number(Math.round(value + "e12") + "e-12");
  let roundedStr = rounded.toString();

  // If length exceeds 12 characters, compress using exponential or precision limiting
  if (roundedStr.length > 12) {
    if (Math.abs(rounded) >= 1e12 || Math.abs(rounded) < 1e-6) {
      return rounded.toExponential(6);
    } else {
      // Trim redundant trailing zeros from decimal precision conversion
      return rounded.toPrecision(10).replace(/\.?0+$/, "");
    }
  }
  return roundedStr;
}

// --- UI Rendering ---

/**
 * Refreshes display lines (expression and result elements) based on state variables.
 */
function updateDisplay() {
  if (!displayExpression || !displayResult) return;

  // 1. Build & render expression string
  let exprStr = "";
  if (isResultDisplayed) {
    exprStr = historyString + " =";
  } else {
    let formattedParts = parts.map(token => {
      if (token === "*") return "×";
      if (token === "/") return "÷";
      return token;
    });
    
    let currentFormatted = currentNumber;
    if (currentNumber === "-") currentFormatted = "-";
    
    exprStr = formattedParts.join(" ") + (currentFormatted ? (formattedParts.length > 0 ? " " : "") + currentFormatted : "");
  }

  displayExpression.textContent = exprStr || "";
  displayExpression.scrollLeft = displayExpression.scrollWidth; // Keep view scrolled to latest token

  // 2. Build & render result / live preview string
  if (isResultDisplayed) {
    if (currentNumber === "Error" || currentNumber.includes("zero")) {
      displayResult.textContent = currentNumber;
      errorBadge.style.display = "inline-block";
      statusDot.className = "status-dot error";
    } else {
      displayResult.textContent = currentNumber;
      errorBadge.style.display = "none";
      statusDot.className = "status-dot green";
    }
  } else {
    // Show real-time computation preview
    const preview = evaluateExpression(parts, currentNumber);
    
    if (preview instanceof Error) {
      if (preview.message.includes("zero")) {
        displayResult.textContent = "Cannot divide by zero";
        errorBadge.style.display = "inline-block";
        statusDot.className = "status-dot error";
      } else {
        // If incomplete math syntax, show blank preview instead of spamming "Error"
        displayResult.textContent = "";
        errorBadge.style.display = "none";
        statusDot.className = "status-dot green";
      }
    } else {
      errorBadge.style.display = "none";
      statusDot.className = "status-dot green";
      displayResult.textContent = formatResult(preview);
    }
  }

  // Adjust display text size according to number bounds
  adjustFontSize();
}

/**
 * Dynamically scales down font sizes to prevent text overflowing the screen bounds.
 */
function adjustFontSize() {
  const textLength = displayResult.textContent.length;
  if (textLength > 18) {
    displayResult.style.fontSize = "1.35rem";
  } else if (textLength > 14) {
    displayResult.style.fontSize = "1.75rem";
  } else if (textLength > 10) {
    displayResult.style.fontSize = "2.2rem";
  } else {
    displayResult.style.fontSize = ""; // reset to CSS default
  }
}

/**
 * Highlights a currently active math operation.
 */
function highlightOperator(op) {
  clearOperatorHighlight();
  let keyId = "";
  if (op === "+") keyId = "key-add";
  else if (op === "-") keyId = "key-subtract";
  else if (op === "*") keyId = "key-multiply";
  else if (op === "/") keyId = "key-divide";

  if (keyId) {
    const btn = document.getElementById(keyId);
    if (btn) {
      btn.classList.add("active-operator");
    }
  }
}

/**
 * Removes active highlight from operator keys.
 */
function clearOperatorHighlight() {
  document.querySelectorAll(".btn-operator").forEach(btn => {
    btn.classList.remove("active-operator");
  });
}

// --- Keyboard Integration ---

/**
 * Binds keydown event listener to map keyboard clicks to calculator buttons.
 */
function setupKeyboardBindings() {
  window.addEventListener("keydown", (e) => {
    let key = e.key;

    // Direct mappings
    if (key >= "0" && key <= "9") {
      e.preventDefault();
      handleNumber(key);
      simulateButtonFeedback(key);
    } else if (key === ".") {
      e.preventDefault();
      handleDecimal();
      simulateButtonFeedback(".");
    } else if (key === "+") {
      e.preventDefault();
      handleOperator("+");
      simulateButtonFeedback("+");
    } else if (key === "-") {
      e.preventDefault();
      handleOperator("-");
      simulateButtonFeedback("-");
    } else if (key === "*") {
      e.preventDefault();
      handleOperator("*");
      simulateButtonFeedback("*");
    } else if (key === "/") {
      e.preventDefault();
      handleOperator("/");
      simulateButtonFeedback("/");
    } else if (key === "%") {
      e.preventDefault();
      handlePercent();
      simulateButtonFeedback("%");
    } else if (key === "Enter" || key === "=") {
      e.preventDefault();
      handleEquals();
      simulateButtonFeedback("=");
    } else if (key === "Backspace") {
      e.preventDefault();
      handleBackspace();
      simulateButtonFeedback("Backspace");
    } else if (key === "Escape" || key === "Delete") {
      e.preventDefault();
      handleClear();
      simulateButtonFeedback("Clear");
    }
  });
}

/**
 * Simulates tactile touch/press animation on target keyboard keys.
 */
function simulateButtonFeedback(key) {
  let selector = "";
  if (key >= "0" && key <= "9") {
    selector = `.btn-num[data-val="${key}"]`;
  } else if (key === ".") {
    selector = `.btn-num[data-val="."]`;
  } else if (key === "+") {
    selector = "#key-add";
  } else if (key === "-") {
    selector = "#key-subtract";
  } else if (key === "*") {
    selector = "#key-multiply";
  } else if (key === "/") {
    selector = "#key-divide";
  } else if (key === "%") {
    selector = "#key-percent";
  } else if (key === "=") {
    selector = "#key-equals";
  } else if (key === "Backspace") {
    selector = "#key-backspace";
  } else if (key === "Clear") {
    selector = "#key-ac";
  }

  if (selector) {
    const targetBtn = document.querySelector(selector);
    if (targetBtn) {
      targetBtn.classList.add("key-pressed");
      setTimeout(() => {
        targetBtn.classList.remove("key-pressed");
      }, 100);
    }
  }
}
