/* Extra glossary terms introduced in Module 2, lessons 10 to 12. */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'try/except': {
    term: 'try / except',
    def: 'Python\'s way to watch for exceptions. Code that might fail goes in the try block; if it fails, the matching except block runs instead of crashing the program.',
    where: 'm2-10'
  },
  'raise': {
    term: 'Raise',
    def: 'To trigger an exception on purpose with the raise keyword, so the problem can be caught and explained instead of ignored.',
    where: 'm2-10'
  },
  'alias': {
    term: 'Alias',
    def: 'A different, often shorter name given to an imported module or value with the as keyword, such as import random as rnd.',
    where: 'm2-11'
  },
  'seed': {
    term: 'Seed',
    def: 'A starting number given to a random generator with random.seed(7), so it produces the same "random" sequence every time the program runs.',
    where: 'm2-11'
  },
  'main guard': {
    term: 'Main guard',
    def: 'The line if __name__ == "__main__":, which runs the code below it only when the file is started directly, not when another file imports it.',
    where: 'm2-11'
  },
  'constructor': {
    term: 'Constructor (__init__)',
    def: 'The special method inside a class that runs automatically when a new object is created, used to set up the object\'s attributes.',
    where: 'm2-12'
  },
  'self': {
    term: 'self',
    def: 'The first parameter of every method in a class. It points to the specific object the method was called on, so the method can read and change that object\'s attributes.',
    where: 'm2-12'
  },
  'inheritance': {
    term: 'Inheritance',
    def: 'When one class (a child class) is built on another (a parent class) and receives all its attributes and methods, then adds or changes its own.',
    where: 'm2-12'
  }
});
