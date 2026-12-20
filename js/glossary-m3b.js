/* Module 3 glossary additions (part b): terms introduced in m3-3 (CSS basics) and m3-4 (enough JavaScript). */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'stylesheet': {
    term: 'Stylesheet',
    def: 'A file of CSS rules that tells the browser how a page should look. An HTML page links to one with a <link rel="stylesheet" href="style.css"> tag in its head.',
    where: 'm3-3'
  },
  'selector': {
    term: 'Selector',
    def: 'The part of a CSS rule that chooses which HTML elements the rule styles, such as h1 (every h1 element), .card (elements with class="card"), or #site-title (the element with id="site-title").',
    where: 'm3-3'
  },
  'css property': {
    term: 'CSS property',
    def: 'The feature a CSS declaration sets, such as color, font-size, padding, or display. It is followed by a colon, a value, and a semicolon.',
    where: 'm3-3'
  },
  'declaration': {
    term: 'Declaration (CSS)',
    def: 'One property-and-value pair inside a CSS rule, such as color: navy;. Each declaration ends with a semicolon.',
    where: 'm3-3'
  },
  'css class': {
    term: 'Class (CSS)',
    def: 'A reusable label added to HTML with the class attribute, such as class="card". In CSS, a class selector starts with a dot and styles every element that carries that label: .card.',
    where: 'm3-3'
  },
  'cascade': {
    term: 'Cascade',
    def: 'The set of rules the browser uses to decide which style wins when two rules set the same property on the same element: more specific selectors win, and when specificity is equal, the rule that comes later wins.',
    where: 'm3-3'
  },
  'specificity': {
    term: 'Specificity',
    def: 'How narrowly a CSS selector targets elements. An id selector (#title) beats a class selector (.card), which beats a plain element selector (h1), no matter which rule comes later.',
    where: 'm3-3'
  },
  'box model': {
    term: 'Box model',
    def: 'The way CSS treats every element as a rectangle made of four layers: the content in the middle, then padding inside the border, the border itself, and margin outside the border that pushes other elements away.',
    where: 'm3-3'
  },
  'flexbox': {
    term: 'Flexbox',
    def: 'A CSS layout mode switched on with display: flex. It places an element\'s direct children in a row (or a column) and lets you control spacing and alignment with gap, justify-content, align-items, and flex-wrap.',
    where: 'm3-3'
  },
  'media query': {
    term: 'Media query',
    def: 'A CSS block that starts with @media and a condition, such as @media (max-width: 600px). The rules inside it apply only when the screen matches the condition, which is how one page fits both large and small screens.',
    where: 'm3-3'
  },
  'responsive design': {
    term: 'Responsive design',
    def: 'Building a page so its layout adapts to different screen sizes, using flexible widths, wrapping rows, and media queries.',
    where: 'm3-3'
  },
  'devtools': {
    term: 'DevTools',
    def: 'The developer tools built into every browser, opened with F12 or right-click then Inspect. They show the page\'s HTML and DOM, which CSS rules apply (and which are crossed out), and the Console where JavaScript messages and errors appear.',
    where: 'm3-3'
  },
  'dom': {
    term: 'DOM',
    def: 'Document Object Model: the live tree of objects the browser builds from an HTML page. JavaScript can search it with document.querySelector() and change it with properties such as textContent.',
    where: 'm3-4'
  },
  'event': {
    term: 'Event',
    def: 'A signal from the browser that something happened, such as a mouse click, a key press, or text being typed into an input. JavaScript reacts to events with addEventListener().',
    where: 'm3-4'
  },
  'event listener': {
    term: 'Event listener',
    def: 'A function registered with addEventListener() to run when a particular event happens on an element, such as a click on a button.',
    where: 'm3-4'
  },
  'console': {
    term: 'Console',
    def: 'The browser\'s message panel, found in DevTools. JavaScript writes to it with console.log(), and the browser shows JavaScript error messages there.',
    where: 'm3-4'
  },
  'arrow function': {
    term: 'Arrow function',
    def: 'A short way to write a function in JavaScript using =>, such as const add = (a, b) => a + b;. Arrow functions are often passed to addEventListener().',
    where: 'm3-4'
  },
  'promise': {
    term: 'Promise',
    def: 'An object that stands for a value that will arrive later, such as data from fetch(). The await keyword pauses an async function until the Promise finishes.',
    where: 'm3-4'
  },
  'fetch': {
    term: 'fetch()',
    def: 'A built-in JavaScript function that asks a server for data, such as JSON from an API, without reloading the page. It returns a Promise that resolves to the server\'s response.',
    where: 'm3-4'
  }
});
