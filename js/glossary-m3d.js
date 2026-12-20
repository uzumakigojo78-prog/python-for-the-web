/* Extra glossary terms introduced in Module 3, lesson 4 (JavaScript basics). */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'variable declaration': {
    term: 'Variable declaration',
    def: 'Creating a variable in JavaScript with const (for a binding you will not reassign) or let (for a value that changes later). Unlike Python, JavaScript requires one of these keywords the first time you name a variable.',
    where: 'm3-4'
  },
  'template literal': {
    term: 'Template literal',
    def: 'A JavaScript string wrapped in backticks (`...`) that inserts expressions written inside ${...}, much like Python\'s f-strings.',
    where: 'm3-4'
  },
  'strict equality': {
    term: 'Strict equality (===)',
    def: 'Comparing two values in JavaScript with === (or !==). It checks both the value and the data type, avoiding surprises such as "5" == 5 evaluating to true.',
    where: 'm3-4'
  },
  'undefined': {
    term: 'undefined',
    def: 'JavaScript\'s value when a variable has been declared without a value or a missing property is read. Contrast with null, which represents an intentional empty value like Python\'s None.',
    where: 'm3-4'
  },
  'defer': {
    term: 'defer',
    def: 'An HTML attribute on <script src="app.js" defer></script> that tells the browser to finish reading the HTML and building the DOM before running the script.',
    where: 'm3-4'
  },
  'async': {
    term: 'async / await',
    def: 'Keywords used on a JavaScript function (async function ...) so it can pause cleanly with await until a Promise, such as a fetch() request, finishes.',
    where: 'm3-4'
  }
});
