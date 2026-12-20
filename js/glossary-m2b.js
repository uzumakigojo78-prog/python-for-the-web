/* Module 2 (part 2) glossary additions: terms introduced in m2-7 through m2-9. */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'slice': {
    term: 'Slice',
    def: 'A portion copied from a list, tuple, or string using start and stop positions inside square brackets, such as items[1:3].',
    where: 'm2-7'
  },
  'immutable': {
    term: 'Immutable',
    def: 'Cannot be changed after it is created. Strings and tuples are immutable: to change one, you build a new one.',
    where: 'm2-7'
  },
  'key-value pair': {
    term: 'Key-value pair',
    def: 'One entry in a dictionary, made of a unique label (the key) paired with its stored data (the value), written as key: value.',
    where: 'm2-7'
  },
  'default parameter': {
    term: 'Default parameter',
    def: 'A parameter with a fallback value in a function definition, such as def greet(name="friend"):. If the caller omits that argument, Python uses the default.',
    where: 'm2-8'
  },
  'local variable': {
    term: 'Local variable',
    def: 'A variable created inside a function. It exists only while that function is running and cannot be seen from outside.',
    where: 'm2-8'
  },
  'file mode': {
    term: 'File mode',
    def: 'A short string passed to open() that says what you want to do with the file: "r" to read, "w" to write (overwriting), or "a" to append (adding to the end).',
    where: 'm2-9'
  },
  'encoding': {
    term: 'Encoding',
    def: 'The rulebook that turns characters (letters, emoji, punctuation) into bytes on disk and back again. UTF-8 is the modern standard.',
    where: 'm2-9'
  },
  'newline': {
    term: 'Newline (\\n)',
    def: 'The invisible character that marks the end of a line of text and starts a new line. Inside Python strings, it is written as \\n.',
    where: 'm2-9'
  }
});
