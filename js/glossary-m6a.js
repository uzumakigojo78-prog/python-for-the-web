/* Extra glossary terms introduced in Module 6, lesson 1 (planning and building the to-do list project). */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'feature': {
    term: 'Feature',
    def: 'One thing a visitor can do with an app, written as a short sentence, such as "add a task" or "show only the open tasks". A list of features tells you what to build, in what order, and when you are finished.',
    where: 'm6-1'
  },
  'data model': {
    term: 'Data model',
    def: 'The plan of what an app stores: the models (tables) and, for each one, its columns with their types and rules. You write it down before you code, and then turn it into model classes.',
    where: 'm6-1'
  },
  'wireframe': {
    term: 'Wireframe',
    def: 'A rough sketch of a page, on paper or in plain text, that shows where things go. It has no colours and no real content. You use it to decide what a page needs before you write the HTML.',
    where: 'm6-1'
  },
  'incremental development': {
    term: 'Incremental development',
    def: 'Building a program in small steps, where every step ends with something that runs. You test after each step, so when something breaks, the last change is the likely cause.',
    where: 'm6-1'
  },
  'seed data': {
    term: 'Seed data',
    def: 'Sample rows that an app adds to an empty database on its first start, so that you have something to look at while you build. The code checks that the table is empty first, so it adds the rows only once.',
    where: 'm6-1'
  },
  'toggle': {
    term: 'Toggle',
    def: 'To flip something between two states, such as done and not done. In Python, task.done = not task.done toggles a boolean: True becomes False, and False becomes True.',
    where: 'm6-1'
  },
  'iso date': {
    term: 'ISO date',
    def: 'A date written with the biggest part first: year, month, day, such as 2026-12-31. It reads the same everywhere. Python turns it into a date object with date.fromisoformat(), and an HTML date box sends its value in this format.',
    where: 'm6-1'
  }
});
