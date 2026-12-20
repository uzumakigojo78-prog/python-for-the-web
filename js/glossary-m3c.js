/* Extra glossary terms introduced in Module 3, lesson 5 (JSON). */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'serialize': {
    term: 'Serialize',
    def: 'To turn data that lives inside a running program (such as a Python dictionary) into text or bytes that can be saved to a file or sent over the network. json.dumps() serializes Python data into JSON text.',
    where: 'm3-5'
  },
  'parse': {
    term: 'Parse',
    def: 'To read a piece of text, check that it follows the rules of its format, and build real data from it. json.loads() parses JSON text into Python dictionaries and lists.',
    where: 'm3-5'
  },
  'json object': {
    term: 'JSON object',
    def: 'A group of name-and-value pairs written inside curly braces in JSON, such as {"name": "Ada"}. Python turns a JSON object into a dictionary.',
    where: 'm3-5'
  },
  'json array': {
    term: 'JSON array',
    def: 'An ordered list of values written inside square brackets in JSON, such as ["tea", "milk"]. Python turns a JSON array into a list.',
    where: 'm3-5'
  },
  'null': {
    term: 'null',
    def: 'JSON\'s word for "no value here". Python turns null into None, and None back into null.',
    where: 'm3-5'
  },
  'trailing comma': {
    term: 'Trailing comma',
    def: 'A comma after the last item in a list or object, such as [1, 2, 3,]. Python allows it in its own lists; JSON does not, and parsing fails.',
    where: 'm3-5'
  },
  'api response': {
    term: 'API response',
    def: 'The data a server sends back when a program (not a person) asks an API for something. Most web APIs send their responses as JSON text.',
    where: 'm3-5'
  }
});
