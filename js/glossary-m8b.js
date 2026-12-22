/* Module 8, lesson 2 glossary additions: your own projects (m8-2). */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'first version': {
    term: 'First version (MVP)',
    def: 'The smallest version of an app that is finished and useful. It has only the features without which the app would be useless. Developers often say MVP, "minimum viable product".',
    where: 'm8-2'
  },
  'documentation': {
    term: 'Documentation (docs)',
    def: 'The official manual of a language, a package, or a program, written by the people who make it. You look things up in it. Always check that it belongs to the version you use.',
    where: 'm8-2'
  },
  'blueprint': {
    term: 'Blueprint (Flask)',
    def: 'A group of routes in a file of its own, which the main app then connects. Blueprints keep a bigger Flask app tidy. Small apps do not need them.',
    where: 'm8-2'
  },
  'continuous integration': {
    term: 'Continuous integration (CI)',
    def: 'A service, for example GitHub Actions, that runs your tests by itself each time you push, and tells you when one fails.',
    where: 'm8-2'
  },
  'container': {
    term: 'Container (Docker)',
    def: 'A running app that was packed together with everything it needs, such as Python and all packages, so that it works the same way on every computer. Docker is the best-known tool for this.',
    where: 'm8-2'
  }
});
