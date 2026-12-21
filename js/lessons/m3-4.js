/* Module 3, lesson 4: Enough JavaScript to know what it does. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m3-4'] = {
  id: 'm3-4',
  minutes: 40,
  goal: [
    'explain what [[JavaScript|javascript]] does in the [[browser]] compared to [[Python|python]] on the [[server]]',
    'link a script with `<script src="app.js" defer></script>` and read `let`, `const`, functions, and [[template literals|template literal]]',
    'find and update page elements through the [[DOM|dom]] using `document.querySelector()`, `.textContent`, `.value`, and `.classList`',
    'respond to clicks and form submissions using `addEventListener()` and `event.preventDefault()`',
    'read a [[fetch]] call using [[async]] and `await` to request [[JSON|json]] without reloading the page'
  ],
  analogy: {
    icon: '🛎️',
    md: `Think back to the web restaurant in Lesson 0.2: your [[browser]] is the customer at the table, [[HTTP|http]] is the waiter, and your [[Python|python]] [[server]] is the kitchen.

Suppose you want to calculate a tip on the check, or cross off dishes you already tried on a menu card. Calling the waiter to walk back to the kitchen every time you tap a number would be slow and pointless.

**[[JavaScript|javascript]]** is a small **table-side gadget** sitting right at the customer's table. When you tap a button or type into a box, JavaScript reacts immediately on your screen without bothering the server at all.

Meanwhile, the **kitchen (Python)** still guards the pantry (the [[database]]), checks passwords, and cooks real orders. When the page genuinely needs fresh data from the kitchen, JavaScript taps the waiter with [[fetch]] (\`fetch()\`) and updates the table when the reply arrives.`
  },
  explain: `In this course, Python is your main [[programming language]]. So why spend a lesson on [[JavaScript|javascript]]?

Because **JavaScript is the only programming language built into every web [[browser]]**. You do not need to master JavaScript to build Python web apps. Your goal in this lesson is to **read a short script and understand what it does**, so nothing on the browser side feels mysterious when your [[Flask|flask]] app sends pages and data.

Compare the two sides of a web app:

- **[[HTML|html]]** gives the page its structure (headings, buttons, inputs).
- **[[CSS|css]]** gives the page its appearance (colors, fonts, layout).
- **[[JavaScript|javascript]]** runs inside the **browser** to make the page react when a visitor clicks, types, or requests data without reloading.
- **[[Python|python]]** runs on the **[[server]]** to handle routes, check permissions, talk to the database, and send back HTML or [[JSON|json]].

### Where scripts live in HTML

Keep JavaScript in its own file ending in \`.js\`, such as \`app.js\`, sitting beside \`index.html\`. Link it inside the HTML \`<head>\` with a \`<script>\` tag:

\`\`\`html
<head>
  <title>Tip Calculator</title>
  <link rel="stylesheet" href="style.css">
  <script src="app.js" defer></script>
</head>
\`\`\`

Notice the **[[defer]]** [[HTML attribute|html attribute]]. Without \`defer\`, the browser pauses HTML reading the moment it sees \`<script>\` and runs \`app.js\` right away, before the buttons and inputs in \`<body>\` even exist! Adding \`defer\` tells the browser: *"Download \`app.js\` now, wait until the whole HTML document is read and ready, then run the script."*

:::note Later, in Flask
In Module 4, Flask serves static files from a folder named \`static\`, so your link becomes \`<script src="/static/app.js" defer></script>\`, matching \`/static/style.css\` from Lesson 3.3.
:::`,
  sections: [
    {
      h: 'Variables, functions, and console.log',
      md: `If you completed Module 2 in Python, you already understand [[variables|variable]], [[strings|string]], numbers, [[conditions|condition]], and [[functions|function]]. JavaScript uses the same building blocks with slightly different punctuation.

### Declaring variables with const and let

In Python, writing \`count = 0\` creates a variable right away. In JavaScript, the first time you create a variable you write a **[[variable declaration]]** using \`const\` or \`let\`:

\`\`\`javascript
const taxRate = 0.08;
let count = 0;
count = count + 1;
\`\`\`

- Use **\`const\`** (short for *constant*) when the variable name will keep pointing to the same value. Make \`const\` your default choice.
- Use **\`let\`** when you plan to reassign the variable later, such as a counter or a running total.

:::tip Skip var in modern JavaScript
Older tutorials sometimes show \`var\` instead of \`let\` or \`const\`. Modern JavaScript avoids \`var\` because its [[scope]] rules cause subtle bugs. Stick to \`const\` and \`let\`.
:::

### Printing clues with console.log()

Python uses \`print()\`. JavaScript uses **\`console.log()\`** to write messages to the browser's **[[Console|console]]**, found inside [[DevTools|devtools]] (and shown right under the live editors in this lesson). It is your favorite tool for checking what a variable holds while debugging.

### Functions and arrow functions

A named [[function]] starts with the \`function\` keyword, wraps its [[parameters|parameter]] in parentheses, and wraps its [[block]] in curly braces \`{ }\`:

\`\`\`javascript
function greet(name) {
  return \`Hello, \${name}!\`;
}
\`\`\`

Notice the backticks instead of regular quotes around the string in \`greet()\`. That is a **[[template literal]]**: JavaScript's version of a Python [[f-string]], replacing \`\${...}\` with the variable's value.

You will also frequently see **[[arrow functions|arrow function]]**, a compact way to write an unnamed function directly inside another call:

\`\`\`javascript
const add = (a, b) => a + b;
\`\`\`

Arrow functions appear everywhere in event listeners, where you hand a small piece of code to run later when a button is clicked.

### Strict equality (===) and empty values

Always compare values in JavaScript with **[[strict equality]]** (\`===\` and \`!==\`). Double equals (\`==\`) tries to convert types automatically, so \`"5" == 5\` is \`true\`, which leads to confusing surprises. Triple equals checks both type and value, so \`"5" === 5\` is \`false\` and \`5 === 5\` is \`true\`.

JavaScript also has two "empty" values: [[null]] (\`null\`, intentionally empty like Python's \`None\`) and [[undefined]] (\`undefined\`, missing such as a variable declared with \`let x;\` before any value is assigned).`
    },
    {
      h: 'JavaScript and Python side by side',
      md: `Keep this comparison table handy whenever you read a JavaScript file. Every row maps a Python habit you already know to its JavaScript partner:

| Concept | Python | JavaScript |
|---|---|---|
| Show debug output | \`print("Ready")\` | \`console.log("Ready");\` |
| Create a variable | \`score = 0\` | \`let score = 0;\` or \`const max = 10;\` |
| Define a function | \`def greet(name):\` | \`function greet(name) { ... }\` |
| Booleans | \`True\` / \`False\` | \`true\` / \`false\` |
| Empty / nothing | \`None\` | \`null\` (intentional) or \`undefined\` (missing) |
| Multi-way branch | \`if ... elif ... else\` | \`if (...) { ... } else if (...) { ... } else { ... }\` |
| Code blocks | [[Indentation|indentation]] (4 spaces) | Curly braces \`{ }\` (plus \`;\` at statement ends) |
| String formatting | \`f"Hi {name}"\` | backticks with \`\${name}\` |
| Equality check | \`a == b\` | \`a === b\` |
| Convert text to number | \`float("4.5")\` | \`Number("4.5")\` |

Notice that JavaScript uses **[[indentation]]** only to look tidy for human readers; the curly braces \`{ }\` decide which lines belong inside an \`if\` or a \`function\`. Semicolons \`;\` mark the end of statements (JavaScript inserts them in many places if omitted, yet writing them consistently keeps code clear and safe).

:::tip Errors are clues, not failures
When JavaScript hits a problem, it stops that task and prints a red message in the [[Console|console]] naming the error type and line number, similar to a Python [[traceback]]. Read the message first!
:::`,
    },
    {
      h: 'The DOM: how JavaScript finds and changes HTML',
      md: `When the browser reads your HTML file, it turns every tag into a live object arranged in a family tree inside memory. That live tree is called the **[[DOM|dom]]** (*Document Object Model*). Changing the DOM immediately updates what the visitor sees on screen, no page reload needed.

JavaScript reaches into the DOM through the built-in \`document\` object:

### 1. Finding an element: document.querySelector()

\`document.querySelector(selector)\` searches the page using any CSS **[[selector]]** you learned in Lesson 3.3 and hands back the **first matching element**:

\`\`\`javascript
const title = document.querySelector('#site-title');
const firstCard = document.querySelector('.card');
const submitBtn = document.querySelector('button');
\`\`\`

If nothing on the page matches that selector, \`querySelector()\` returns **\`null\`** instead of crashing right away. (A crash happens on the next line if you try to read a property on \`null\`!)

### 2. Reading or changing text: .textContent

Once you have an element, its \`.textContent\` property lets you read or replace the text inside it:

\`\`\`javascript
const status = document.querySelector('#status');
status.textContent = 'Saved!';
\`\`\`

Prefer \`.textContent\` over \`.innerHTML\` whenever you display user text: \`.textContent\` treats every character as plain text, so nobody can accidentally inject HTML tags.

### 3. Reading user input: .value

Form controls like \`<input>\` and \`<textarea>\` do not hold their typed text in \`.textContent\`. They store it in **\`.value\`**:

\`\`\`javascript
const nameInput = document.querySelector('#visitor-name');
const visitor = nameInput.value;
\`\`\`

:::warn .value is always a string
Even on \`<input type="number">\`, reading \`.value\` returns a **[[string]]** such as \`"40"\`, never a number. Always convert it with \`Number(input.value)\` before doing math, or \`+\` will glue strings together (\`"40" + "6"\` becomes \`"406"\`).
:::

### 4. Swapping styles: .classList

Instead of rewriting CSS rules inside JavaScript, keep your styles in your CSS file (Lesson 3.3) and use **\`.classList\`** to add, remove, or toggle a [[css class]] on an element:

\`\`\`javascript
const message = document.querySelector('#result');
message.classList.add('error');       // turns on the .error class
message.classList.remove('error');    // turns it off
message.classList.toggle('hidden');   // flips .hidden on or off
\`\`\`

Keeping colors and borders in CSS while JavaScript flips classes makes both files much easier to read.`
    },
    {
      h: 'Events: reacting to clicks and forms',
      md: `A short Python script runs from top to bottom and stops. A browser script works differently: it sets up reactions and then **waits** for the visitor to do something.

Every click, keystroke, form submission, or mouse move fires an **[[event]]**. You tell an element to watch for a specific event using \`addEventListener()\`, passing two [[arguments|argument]]: the event name (a string like \`'click'\`) and an **[[event listener]]** function to run when it happens:

\`\`\`javascript
const btn = document.querySelector('#hello-btn');

btn.addEventListener('click', () => {
  console.log('Button was clicked!');
});
\`\`\`

Notice that we pass the function itself, not the result of calling it: write \`calculateTip\`, not \`calculateTip()\`, if passing a named function. Writing \`()\` would run the function immediately at page load instead of waiting for the click.

### Handling form submissions with event.preventDefault()

Forms fire a \`'submit'\` event when the visitor clicks a submit button or presses Enter inside an input box. By default, a browser responds to a form submission by sending an HTTP request to the server and **reloading the page**.

When you want JavaScript to handle a form directly on the page, or send the data in the background, accept the \`event\` object as a parameter and call \`event.preventDefault()\`:

\`\`\`javascript
const form = document.querySelector('#note-form');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  console.log('Stopped the page reload so JavaScript can handle this.');
});
\`\`\`

\`event.preventDefault()\` cancels the browser's default reload while keeping normal HTML validation (\`required\`, \`type="email"\`) working first.`
    },
    {
      h: 'Asking a server for data with fetch()',
      md: `Suppose you want a button on your page to load today's specials from your Python server without refreshing the entire browser window. That is what **[[fetch]]** (\`fetch()\`) is for.

\`fetch(url)\` sends an HTTP [[request]] (usually \`GET\` by default) in the background. Because talking across a network takes time, \`fetch()\` does not freeze the browser tab while waiting. Instead, it immediately returns a **[[promise|Promise]]**, a placeholder representing a [[response]] that will arrive soon.

Putting **[[async]]** (\`async\`) before a function lets you use the **\`await\`** keyword inside it to pause that function cleanly until the Promise finishes:

\`\`\`javascript
async function loadSpecial() {
  const response = await fetch('/api/special');
  const data = await response.json();
  document.querySelector('#special').textContent = data.dish;
}
\`\`\`

Read those four lines as a story:

1. \`async function loadSpecial()\` marks this function as asynchronous, meaning it is allowed to \`await\` work that takes time.
2. \`await fetch('/api/special')\` sends a \`GET\` request to \`/api/special\` and waits for the HTTP response headers to come back.
3. \`await response.json()\` reads the response body and parses the [[JSON|json]] text into a JavaScript object, doing the same job \`json.loads()\` does in Python.
4. \`document.querySelector('#special').textContent = data.dish\` places the received value into the DOM.

:::why Connecting Lesson 3.4, Lesson 3.5, and Module 6
In [lesson 3.5](#/lesson/m3-5), you will inspect JSON, the text format \`response.json()\` reads. Later, in Module 6's API project, your Flask server will return JSON from routes like \`/api/special\` while JavaScript uses \`fetch()\` to show updates without reloading the page. (The snippet above is for reading only and does not contact a live server here.)
:::

### Putting it all together in the live playground

The live editor below runs \`tip.js\` against this small HTML page in the preview frame:

\`\`\`html
<section class="tip-box">
  <h2>Tip Calculator</h2>
  <label>Bill ($) <input id="bill" type="number" value="40"></label>
  <label>Tip (%) <input id="tip-percent" type="number" value="15"></label>
  <button id="calc-btn" type="button">Calculate tip</button>
  <p id="result">Click Calculate tip to see the total.</p>
</section>
\`\`\`

Edit the JavaScript in the editor, click **Calculate tip** in the preview below it, and watch both the result paragraph and the Console panel underneath update.`
    }
  ],
  code: {
    lang: 'javascript',
    file: 'tip.js',
    preview: true,
    previewWith: `<style>
  .tip-box { max-width: 320px; padding: 16px; border: 1px solid #d5dde8; border-radius: 10px; background: #f8fafc; }
  .tip-box h2 { margin: 0 0 12px; font-size: 1.15rem; }
  .tip-box label { display: block; margin-bottom: 10px; font-size: 0.95rem; }
  .tip-box input { width: 100%; padding: 6px 8px; margin-top: 4px; box-sizing: border-box; border: 1px solid #cbd5e1; border-radius: 6px; }
  .tip-box button { padding: 8px 14px; border: 0; border-radius: 6px; background: #2563eb; color: #ffffff; cursor: pointer; font-weight: 600; }
  .tip-box .error { color: #b91c1c; font-weight: 600; }
</style>
<section class="tip-box">
  <h2>Tip Calculator</h2>
  <label>Bill ($) <input id="bill" type="number" value="40"></label>
  <label>Tip (%) <input id="tip-percent" type="number" value="15"></label>
  <button id="calc-btn" type="button">Calculate tip</button>
  <p id="result">Click Calculate tip to see the total.</p>
</section>`,
    src: `// tip.js: calculate a restaurant tip in the browser
const billInput = document.querySelector('#bill');
const percentInput = document.querySelector('#tip-percent');
const calcButton = document.querySelector('#calc-btn');
const resultText = document.querySelector('#result');

function calculateTip() {
  const bill = Number(billInput.value);
  const percent = Number(percentInput.value);

  if (bill <= 0 || percent < 0) {
    resultText.textContent = 'Please enter a positive bill and non-negative tip.';
    resultText.classList.add('error');
    return;
  }

  const tip = bill * (percent / 100);
  const total = bill + tip;
  resultText.classList.remove('error');
  resultText.textContent = \`Tip: $\${tip.toFixed(2)} | Total: $\${total.toFixed(2)}\`;
  console.log(\`Calculated tip $\${tip.toFixed(2)} on $\${bill.toFixed(2)}\`);
}

calcButton.addEventListener('click', calculateTip);`,
    notes: {
      1: ['A JavaScript comment naming the file and its job. Single-line comments start with `//`.', 'Browsers ignore comments; they help human readers understand what the script does.'],
      2: ['Finds the `#bill` input element in the DOM and saves it in `billInput`.', 'Looking up the element once at startup avoids repeating `querySelector` on every click.'],
      3: ['Finds the `#tip-percent` input element and saves it in `percentInput`.', 'Gives the script direct access to whatever tip percentage the visitor types.'],
      4: ['Finds the `#calc-btn` button element and saves it in `calcButton`.', 'We need a reference to this button so we can attach a click listener to it.'],
      5: ['Finds the `#result` paragraph element and saves it in `resultText`.', 'This is where the calculated tip and total, or an error message, will appear.'],
      7: ['Defines a function named `calculateTip` with no parameters.', 'Grouping the calculation inside a function lets `addEventListener` run it each time the button is clicked.'],
      8: ['Reads `billInput.value` (a string) and converts it to a number with `Number()`.', 'Input values are always text; `Number()` prevents string concatenation bugs and lets math work.'],
      9: ['Reads `percentInput.value` and converts it to a number with `Number()`.', 'Turns `"15"` into `15` so `percent / 100` calculates `0.15`.'],
      11: ['Checks whether `bill` is zero or negative, or (`||`) `percent` is negative.', 'Guards against nonsensical or empty inputs (`Number("")` is `0`) before doing math.'],
      12: ['Updates `#result` with a polite prompt asking for valid numbers.', 'Gives immediate feedback inside the page instead of showing `$NaN` or negative money.'],
      13: ['Adds the `.error` CSS class to `resultText`.', 'Makes the warning text red and bold using the CSS rule already in the stylesheet.'],
      14: ['Exits `calculateTip()` early with `return`.', 'Stops the rest of the function from overwriting the warning message with invalid math.'],
      15: ['Closes the `if` block.', 'Lines below run only when the inputs are valid.'],
      17: ['Calculates the tip dollar amount and stores it in `tip`.', 'Dividing `percent` by `100` turns `15` into `0.15`, so `40 * 0.15` gives `6`.'],
      18: ['Adds `bill` and `tip` to compute the full `total`.', 'Both values are numbers, so `+` performs addition instead of joining strings.'],
      19: ['Removes the `.error` class from `resultText`.', 'If the visitor fixed an earlier bad input, this clears the red warning color.'],
      20: ['Formats `tip` and `total` to two decimal places with `.toFixed(2)` inside a template literal and updates `#result`.', 'Displays a clean dollar figure like `Tip: $6.00 | Total: $46.00` right on the page.'],
      21: ['Logs a summary line to the browser Console with `console.log()`.', 'Lets you verify the values in the Console panel while testing or debugging.'],
      22: ['Closes the `calculateTip` function body.', 'Everything inside the braces runs on each click.'],
      24: ['Attaches `calculateTip` as a `\'click\'` event listener on `calcButton`.', 'Note there are no `()` after `calculateTip`. We hand the function to the button so the browser calls it when clicked.']
    }
  },
  walkthrough: `Here is everything the browser does: first when the page loads, and then each time you click **Calculate tip**:

### At page load

1. **It parses the HTML.** The browser reads \`<section class="tip-box">\` from top to bottom, noting the heading, the two \`<input>\` boxes (starting with \`"40"\` and \`"15"\`), the \`<button>\`, and the \`<p id="result">\`.
2. **It builds the DOM.** Every tag becomes a live object in memory. In a real HTML file with \`<script src="tip.js" defer></script>\` in \`<head>\`, \`defer\` waits until this tree is finished before starting the script.
3. **It runs lines 2–5.** JavaScript calls \`document.querySelector()\` four times to find \`#bill\`, \`#tip-percent\`, \`#calc-btn\`, and \`#result\`, storing those four element objects in \`const\` variables.
4. **It reads the function definition on lines 7–22.** JavaScript stores \`calculateTip\` in memory so it is ready to use, without running the code inside it yet.
5. **It registers the listener on line 24.** \`calcButton.addEventListener('click', calculateTip)\` tells the browser: *"Remember \`calculateTip\`, and call it whenever \`#calc-btn\` is clicked."* The initial script run finishes and the browser waits.

### When you click "Calculate tip"

6. **The click fires the event.** The browser sees the click on \`#calc-btn\` and calls \`calculateTip()\`.
7. **Lines 8–9 read and convert the inputs.** With the default numbers, \`billInput.value\` is \`"40"\` and \`Number("40")\` gives \`40\`. Similarly, \`percent\` becomes \`15\`.
8. **Line 11 checks the guard.** \`40 <= 0\` is \`false\` and \`15 < 0\` is \`false\`, so the \`if\` block is skipped. (If you changed Bill to \`0\` or \`-5\`, lines 12–14 would show the red error message and \`return\` early.)
9. **Lines 17–20 compute and update the DOM.** \`tip\` becomes \`6\`, \`total\` becomes \`46\`, any earlier \`error\` class is removed, and \`#result\` changes immediately to \`Tip: $6.00 | Total: $46.00\`.
10. **Line 21 logs to the Console.** \`console.log()\` prints \`Calculated tip $6.00 on $40.00\` in the Console panel underneath the preview.`,
  output: `When the page first loads, the preview shows a rounded gray-white card titled "Tip Calculator" with two labeled number inputs (Bill ($) set to 40, Tip (%) set to 15), a blue "Calculate tip" button, and the text "Click Calculate tip to see the total.". The Console panel starts quiet.

Clicking "Calculate tip" immediately changes the paragraph to "Tip: $6.00 | Total: $46.00", and the Console panel prints:
Calculated tip $6.00 on $40.00

If you clear the Bill box or enter -5 and click again, the paragraph turns red and bold with "Please enter a positive bill and non-negative tip." and nothing new is logged.`,
  mistakes: [
    {
      title: 'Selecting an element that does not exist (or running before the HTML loads)',
      md: 'If `document.querySelector()` cannot find a matching element, either because you misspelled the `#id` or because a `<script>` tag in `<head>` ran without `defer` before `<body>` existed, it returns `null`. Calling `.addEventListener()` on `null` crashes immediately.',
      code: {
        lang: 'javascript',
        src: `// HTML has <button id="calc-btn">...</button>, NOT #calc-button
const btn = document.querySelector('#calc-button');
btn.addEventListener('click', () => {
  console.log('Clicked!');
});`
      },
      error: `Uncaught TypeError: Cannot read properties of null (reading 'addEventListener')`,
      fix: 'Check two things: first, confirm the selector matches the HTML `#id` or `.class` character for character (`#calc-btn`). Second, make sure your `<script src="app.js" defer></script>` tag includes `defer` so the HTML finishes loading first.',
      fixed: {
        lang: 'javascript',
        src: `const btn = document.querySelector('#calc-btn');
btn.addEventListener('click', () => {
  console.log('Clicked!');
});`
      }
    },
    {
      title: 'Reading a variable outside its scope or misspelling its name',
      md: 'Variables declared with `const` or `let` inside `{ ... }` belong only to that block, similar to Python local variables inside a function. Trying to read `total` outside `calculateTip()` raises a `ReferenceError`.',
      code: {
        lang: 'javascript',
        src: `function calculateTip() {
  const total = 40 + 6;
}

calculateTip();
console.log(total);`
      },
      error: `Uncaught ReferenceError: total is not defined`,
      fix: 'Move `console.log(total)` inside the function where `total` was declared, or `return total` from the function and save the returned value in a variable outside.',
      fixed: {
        lang: 'javascript',
        src: `function calculateTip() {
  const total = 40 + 6;
  return total;
}

const finalTotal = calculateTip();
console.log(finalTotal);`
      }
    },
    {
      title: 'Adding input `.value` strings without `Number()`',
      md: 'Every `.value` read from an `<input>` is a string, even when the input has `type="number"`. Using `+` on `"2"` and `"3"` glues the two strings together instead of adding two numbers.',
      code: {
        lang: 'javascript',
        src: `const a = '2'; // imagine reading inputA.value
const b = '3'; // imagine reading inputB.value
console.log(a + b);`
      },
      error: `(no error message: the Console prints "23" instead of 5 because + joins two strings together)`,
      fix: 'Convert each input `.value` with `Number(...)` before adding.',
      fixed: {
        lang: 'javascript',
        src: `const a = Number('2');
const b = Number('3');
console.log(a + b);`
      }
    },
    {
      title: 'Using `=` instead of `===` in an `if` condition',
      md: 'A single `=` assigns a value; `===` compares two values. Inside `if (role = \'admin\')`, JavaScript overwrites `role` with `\'admin\'` (a non-empty string, which counts as truthy), so the `if` branch runs even when `role` started as `\'guest\'`. (If `role` was declared with `const`, the browser throws `Uncaught TypeError: Assignment to constant variable.` instead.)',
      code: {
        lang: 'javascript',
        src: `let role = 'guest';
if (role = 'admin') {
  console.log('Welcome, admin!');
}`
      },
      error: `(no error message: the Console prints "Welcome, admin!" even though role started as "guest". Using = assigned "admin" to role instead of comparing them.)`,
      fix: 'Always use strict equality `===` inside conditions (`if (role === \'admin\')`) to compare values without changing them.',
      fixed: {
        lang: 'javascript',
        src: `let role = 'guest';
if (role === 'admin') {
  console.log('Welcome, admin!');
}`
      }
    }
  ],
  project: {
    title: 'Interactive click counter',
    md: `### What it will do

- Display a counter starting at \`0\` inside a clean card.
- Increase the count by 1 when **+1** is clicked, decrease it by 1 when **−1** is clicked, and return to \`0\` when **Reset** is clicked.
- Turn the number red whenever the count drops below zero by toggling a CSS class with \`.classList\`.
- Print each updated count to the Console.

### Plan and HTML in the preview

The preview holds this HTML:

\`\`\`html
<section class="counter-card">
  <h2>Click Counter</h2>
  <p id="count-display" class="count">0</p>
  <div class="actions">
    <button id="minus-btn" type="button">−1</button>
    <button id="reset-btn" type="button">Reset</button>
    <button id="plus-btn" type="button">+1</button>
  </div>
</section>
\`\`\`

1. Keep \`let count = 0\` in a variable that can change.
2. Write one helper function \`updateDisplay()\` so all three buttons update the text, CSS class, and console in the same way instead of repeating lines.
3. Attach a \`'click'\` listener to each button that updates \`count\` and calls \`updateDisplay()\`.

:::tip Make it yours
Try adding a step of 5, or displaying a celebratory message when \`count\` reaches 10.
:::`,
    code: {
      lang: 'javascript',
      file: 'counter.js',
      preview: true,
      previewWith: `<style>
  .counter-card { max-width: 280px; padding: 18px; border: 1px solid #d5dde8; border-radius: 12px; text-align: center; background: #f8fafc; }
  .counter-card h2 { margin: 0 0 8px; font-size: 1.1rem; }
  .count { font-size: 2.25rem; font-weight: 700; margin: 10px 0 16px; color: #0f172a; }
  .count.negative { color: #b91c1c; }
  .actions { display: flex; gap: 8px; justify-content: center; }
  .actions button { padding: 8px 14px; border: 1px solid #cbd5e1; border-radius: 8px; background: #ffffff; cursor: pointer; font-weight: 600; }
  .actions #plus-btn { background: #2563eb; color: #ffffff; border-color: #2563eb; }
</style>
<section class="counter-card">
  <h2>Click Counter</h2>
  <p id="count-display" class="count">0</p>
  <div class="actions">
    <button id="minus-btn" type="button">−1</button>
    <button id="reset-btn" type="button">Reset</button>
    <button id="plus-btn" type="button">+1</button>
  </div>
</section>`,
      src: `// counter.js: a +1 / -1 / Reset counter
let count = 0;

const display = document.querySelector('#count-display');
const minusBtn = document.querySelector('#minus-btn');
const resetBtn = document.querySelector('#reset-btn');
const plusBtn = document.querySelector('#plus-btn');

function updateDisplay() {
  display.textContent = count;
  display.classList.toggle('negative', count < 0);
  console.log(\`Count is now \${count}\`);
}

plusBtn.addEventListener('click', () => {
  count = count + 1;
  updateDisplay();
});

minusBtn.addEventListener('click', () => {
  count = count - 1;
  updateDisplay();
});

resetBtn.addEventListener('click', () => {
  count = 0;
  updateDisplay();
});`,
      notes: {
        1: ['A comment describing the script.', 'Explains the purpose of the file for human readers.'],
        2: ['Declares `count` with `let` starting at `0`.', 'We use `let` instead of `const` because clicking buttons will reassign `count`.'],
        4: ['Finds the `#count-display` paragraph element.', 'Stores the DOM element whose `.textContent` will show the current number.'],
        5: ['Finds the `−1` button by its id `#minus-btn`.', 'Needed so we can listen for clicks on it.'],
        6: ['Finds the `Reset` button by its id `#reset-btn`.', 'Needed so we can reset `count` to zero when clicked.'],
        7: ['Finds the `+1` button by its id `#plus-btn`.', 'Needed so we can add 1 when clicked.'],
        9: ['Defines a shared helper function `updateDisplay()`.', 'Putting the display update in one place avoids duplicating these three lines in every listener.'],
        10: ['Sets `#count-display` text to the current `count`.', 'Updates what the visitor sees immediately.'],
        11: ['Toggles the `.negative` CSS class based on whether `count < 0` is true or false.', 'When the second argument is true, `classList.toggle` adds `.negative` (red text); when false, it removes it.'],
        12: ['Logs the new count to the Console with a template literal.', 'Lets you see every click recorded in the Console panel.'],
        13: ['Closes `updateDisplay()`.', 'The helper function is ready for all three buttons to call.'],
        15: ['Listens for clicks on `+1` using an arrow function.', 'The arrow function runs only when `+1` is clicked.'],
        16: ['Adds 1 to `count`.', 'Updates the number stored in memory.'],
        17: ['Calls `updateDisplay()`.', 'Syncs the screen, CSS class, and console with the new `count`.'],
        18: ['Closes the `+1` click listener.', 'Ends the first event handler.'],
        20: ['Listens for clicks on `−1` using an arrow function.', 'Runs whenever the visitor clicks `−1`.'],
        21: ['Subtracts 1 from `count`.', 'Allows the counter to go negative so you can see `.negative` activate.'],
        22: ['Calls `updateDisplay()`.', 'Updates the screen and toggles `.negative` if `count` dropped below zero.'],
        23: ['Closes the `−1` click listener.', 'Ends the second event handler.'],
        25: ['Listens for clicks on `Reset` using an arrow function.', 'Runs whenever the visitor clicks `Reset`.'],
        26: ['Sets `count` back to `0`.', 'Restores the starting value.'],
        27: ['Calls `updateDisplay()`.', 'Shows `0`, removes `.negative` if present, and logs `Count is now 0`.'],
        28: ['Closes the `Reset` click listener.', 'All three buttons are now wired up.']
      }
    },
    output: `The preview shows a centered card titled "Click Counter" with a large dark "0" and three buttons below it: "−1", "Reset", and a blue "+1".

Clicking "+1" twice changes the display to "2" and logs "Count is now 1" then "Count is now 2". Clicking "−1" three times changes the display to "-1" in red text and logs each step down. Clicking "Reset" returns the display to dark "0" and logs "Count is now 0".`
  },
  exercise: {
    md: `Build a **live character counter** for a message box. The HTML below is already inside the preview:

\`\`\`html
<section class="note-box">
  <label for="note">Short note (max 80 characters)</label>
  <textarea id="note" rows="3" placeholder="Type a short message..."></textarea>
  <p id="char-count">0 / 80 characters</p>
</section>
\`\`\`

Edit the starter JavaScript so that:

1. You select \`#note\` and \`#char-count\` using \`document.querySelector()\`.
2. You listen for the **\`'input'\`** event on \`#note\` (which fires on every keystroke or paste).
3. Inside the listener, you measure \`noteBox.value.length\` and update \`#char-count\` to read \`"<length> / 80 characters"\` using a [[template literal]].
4. You use \`classList.toggle('limit-near', length >= 65)\` on \`#char-count\` so the counter turns red when 65 or more characters are typed.
5. If \`length > 80\`, log \`"Note is over the 80-character limit"\` with \`console.log()\`.`,
    starter: {
      lang: 'javascript',
      preview: true,
      previewWith: `<style>
  .note-box { max-width: 360px; padding: 16px; border: 1px solid #d5dde8; border-radius: 10px; background: #f8fafc; }
  .note-box label { display: block; font-weight: 600; margin-bottom: 8px; }
  .note-box textarea { width: 100%; padding: 8px; box-sizing: border-box; border: 1px solid #cbd5e1; border-radius: 6px; font-family: inherit; }
  .note-box #char-count { margin: 8px 0 0; font-size: 0.9rem; color: #475569; }
  .note-box #char-count.limit-near { color: #b91c1c; font-weight: 700; }
</style>
<section class="note-box">
  <label for="note">Short note (max 80 characters)</label>
  <textarea id="note" rows="3" placeholder="Type a short message..."></textarea>
  <p id="char-count">0 / 80 characters</p>
</section>`,
      src: `const noteBox = document.querySelector('#note');
const counter = document.querySelector('#char-count');
const maxChars = 80;

// Add an 'input' event listener on noteBox:
// 1. Get noteBox.value.length
// 2. Update counter.textContent using a template literal
// 3. Toggle the 'limit-near' class when length >= 65
// 4. Log a warning if length > maxChars
`
    },
    hints: [
      'Attach the listener with `noteBox.addEventListener(\'input\', () => { ... });`.',
      'Inside the listener, `const length = noteBox.value.length;` counts how many characters are currently in the box, and `counter.textContent` updates with a backtick template literal holding `${length} / ${maxChars} characters`.',
      'Call `counter.classList.toggle(\'limit-near\', length >= 65);`, then add `if (length > maxChars) { console.log(\'Note is over the 80-character limit\'); }`.'
    ],
    solution: {
      lang: 'javascript',
      preview: true,
      previewWith: `<style>
  .note-box { max-width: 360px; padding: 16px; border: 1px solid #d5dde8; border-radius: 10px; background: #f8fafc; }
  .note-box label { display: block; font-weight: 600; margin-bottom: 8px; }
  .note-box textarea { width: 100%; padding: 8px; box-sizing: border-box; border: 1px solid #cbd5e1; border-radius: 6px; font-family: inherit; }
  .note-box #char-count { margin: 8px 0 0; font-size: 0.9rem; color: #475569; }
  .note-box #char-count.limit-near { color: #b91c1c; font-weight: 700; }
</style>
<section class="note-box">
  <label for="note">Short note (max 80 characters)</label>
  <textarea id="note" rows="3" placeholder="Type a short message..."></textarea>
  <p id="char-count">0 / 80 characters</p>
</section>`,
      src: `const noteBox = document.querySelector('#note');
const counter = document.querySelector('#char-count');
const maxChars = 80;

noteBox.addEventListener('input', () => {
  const length = noteBox.value.length;
  counter.textContent = \`\${length} / \${maxChars} characters\`;
  counter.classList.toggle('limit-near', length >= 65);

  if (length > maxChars) {
    console.log('Note is over the 80-character limit');
  }
});`
    },
    solutionMd: `The \`'input'\` event fires every time the visitor adds, deletes, or pastes text inside \`#note\`. Each time it fires, \`noteBox.value.length\` counts the current characters in the string.

The template literal formats \`"<length> / 80 characters"\` into \`counter.textContent\`, and \`counter.classList.toggle('limit-near', length >= 65)\` automatically turns on the red bold style at 65 characters or turns it back off if the visitor deletes characters. When \`length\` passes \`80\`, \`console.log()\` records the warning in the Console.`,
    output: `The preview shows a labeled textarea above "0 / 80 characters". As you type "Hello!" into the box, the counter updates immediately to "6 / 80 characters". When you reach 65 characters, the counter text turns bold red. Typing an 81st character prints "Note is over the 80-character limit" in the Console panel.`
  },
  quiz: [
    {
      q: 'Where does JavaScript run in a standard web app, and what does that mean for your Python server?',
      answer: 1,
      options: [
        ['On the server, replacing Flask routes', 'No. Python and Flask run on the server; browser JavaScript runs on the visitor\'s own computer inside the browser.'],
        ['Inside the visitor\'s browser, making the page react without reloading while Python handles the server and database', 'Yes. JavaScript handles immediate interactions in the browser, while Python stays on the server guarding data and building responses.'],
        ['Inside the HTML file only during installation', 'No. JavaScript runs live every time a visitor opens the page in a browser.']
      ]
    },
    {
      q: 'A visitor types `10` into `#price` and `5` into `#tax`. Your script reads `priceInput.value + taxInput.value` without `Number()`. What is the result?',
      answer: 2,
      options: [
        ['`15`', 'No. Input `.value` is always a string, even for numeric boxes.'],
        ['`NaN`', 'No. JavaScript adds strings by joining them together, not as `NaN`.'],
        ['`"105"`', 'Yes. Both `.value` properties are strings (`"10"` and `"5"`), so `+` joins them into `"105"` until you convert them with `Number()`.'],
        ['A `TypeError`', 'No. JavaScript allows `+` between two strings without raising an error.']
      ]
    },
    {
      q: 'You open DevTools and see `Uncaught TypeError: Cannot read properties of null (reading \'addEventListener\')`. What caused it?',
      answer: 0,
      options: [
        ['`document.querySelector()` returned `null` because the selector matched nothing or the script ran before the HTML element existed', 'Yes. Fix the selector spelling and add `defer` to `<script src="app.js" defer></script>` so the DOM is ready first.'],
        ['`addEventListener` only works on `<form>` tags, not buttons', 'No. Buttons, inputs, forms, and almost any DOM element can listen for events.'],
        ['You forgot to write `const` inside `addEventListener`', 'No. `null` means the element lookup failed before `addEventListener` was even reached.']
      ]
    },
    {
      q: 'Why do JavaScript form listeners often call `event.preventDefault()`?',
      answer: 3,
      options: [
        ['To erase everything the visitor typed in the form', 'No. The form values stay in the inputs so your script can read them.'],
        ['To convert every input `.value` into a number automatically', 'No. You still convert strings with `Number()`.'],
        ['To hide all CSS classes on the page', 'No. `event.preventDefault()` affects browser form navigation, not CSS classes.'],
        ['To stop the browser from sending a default form request and reloading the page', 'Yes. Preventing the default reload lets JavaScript handle the form right on the page or send data with `fetch()`.']
      ]
    }
  ],
  recap: [
    '**JavaScript** runs inside the browser to make pages interactive without reloading, while **Python** runs on the server. Link scripts with `<script src="app.js" defer></script>` so the DOM is ready first.',
    'Declare variables with `const` (default) or `let` (when reassigned), compare with `===`, format strings with backtick [[template literals|template literal]] (`${...}`), and log clues with `console.log()`.',
    'The **DOM** (`document.querySelector()`, `.textContent`, `.value`, `.classList`) lets JavaScript find HTML elements, update text, read input strings (convert with `Number()`), and toggle CSS classes.',
    '**Events** (`addEventListener(\'click\', ...)`, `\'input\'`, `\'submit\'` with `event.preventDefault()`) let your code wait for user actions and react immediately.',
    '**`fetch()`** with `async`, `await`, and `response.json()` requests JSON data from a server in the background, connecting directly to Lesson 3.5 (JSON) and Module 6 (Flask APIs).'
  ]
};
