/* Extra glossary terms introduced in Module 6, lesson 3 (a REST API and a page that uses it). */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'rest': {
    term: 'REST',
    def: 'A style for designing web APIs. Addresses name things (nouns, such as /api/books), HTTP methods say what to do with them (GET, POST, PATCH, DELETE), data travels as JSON, and the status code tells how it went. It is a set of habits that many APIs share, not a strict standard.',
    where: 'm6-3'
  },
  'resource': {
    term: 'Resource',
    def: 'One kind of thing an API manages, such as books. In a REST API each resource has an address for the whole collection (/api/books) and an address for one item (/api/books/3), and the same few HTTP methods work on both.',
    where: 'm6-3'
  },
  'api endpoint': {
    term: 'API endpoint',
    def: 'One method plus one address of an API, such as GET /api/books/3. An API is a list of endpoints. (This is a different idea from the Flask "endpoint", which is the name of a route that you give to url_for().)',
    where: 'm6-3'
  },
  'patch': {
    term: 'PATCH',
    def: 'The HTTP method for changing part of an existing item: you send only the fields that change. PUT, in contrast, replaces the whole item.',
    where: 'm6-3'
  },
  'jsonify': {
    term: 'jsonify()',
    def: 'A Flask function that turns Python data (a dictionary or a list) into a response that holds JSON text and the header Content-Type: application/json. When a view function returns a dictionary or a list, Flask calls it for you.',
    where: 'm6-3'
  },
  'content-type': {
    term: 'Content-Type',
    def: 'A header that says what kind of data the body of a request or response holds, such as text/html or application/json. When you send JSON to Flask you must set Content-Type: application/json, or Flask does not treat the body as JSON.',
    where: 'm6-3'
  },
  'request body': {
    term: 'Request body',
    def: 'The data part of an HTTP request, which comes after the headers. A POST or PATCH to an API carries its JSON in the body. A GET or DELETE request usually has no body.',
    where: 'm6-3'
  },
  'curl': {
    term: 'curl',
    def: 'A command-line program that sends an HTTP request and prints the answer, handy for trying an API without a browser. On macOS and Linux you type curl. In Windows PowerShell you type curl.exe, because plain curl there is a shortcut to a different command.',
    where: 'm6-3'
  },
  'invoke-restmethod': {
    term: 'Invoke-RestMethod',
    def: 'A PowerShell command that sends an HTTP request and turns a JSON answer into PowerShell objects. You choose the HTTP method with -Method, the data with -Body, and the header with -ContentType.',
    where: 'm6-3'
  },
  'urllib': {
    term: 'urllib',
    def: 'A package in Python\'s standard library for sending web requests without installing anything. urllib.request sends the request, and urllib.error holds the errors it raises.',
    where: 'm6-3'
  },
  'cors': {
    term: 'CORS',
    def: 'Cross-Origin Resource Sharing. A browser rule: a page loaded from one website may not read the answers of another website\'s API unless that API sends special headers that allow it. A page and an API served from the same address (the same scheme, host, and port) are not affected.',
    where: 'm6-3'
  },
  'xss': {
    term: 'XSS (cross-site scripting)',
    def: 'An attack where text typed by one visitor, such as a book title or a comment, is put on a page as HTML and then runs as code in other visitors\' browsers. You prevent it by showing user text as plain text: textContent in JavaScript, and the automatic escaping in Jinja2.',
    where: 'm6-3'
  },
  'innerhtml': {
    term: 'innerHTML',
    def: 'A JavaScript property that reads or replaces the HTML inside an element. Text you assign to it is read as HTML, so tags in it become real elements and some of them run code. Use textContent for text that a visitor typed.',
    where: 'm6-3'
  },
  'list comprehension': {
    term: 'List comprehension',
    def: 'A one-line way to build a list from another list: [book.to_dict() for book in books] means "for every book in books, collect book.to_dict()". It does the same as a for loop that appends to an empty list.',
    where: 'm6-3'
  },
  'isinstance': {
    term: 'isinstance()',
    def: 'A Python function that asks whether a value has a certain type. isinstance(5, int) is True, and isinstance("5", int) is False. It is useful for checking data that arrives from outside, such as JSON.',
    where: 'm6-3'
  },
  'try/catch': {
    term: 'try / catch',
    def: 'JavaScript\'s version of Python\'s try / except. The code in the try block runs. If it throws an error, the catch block runs instead of the script stopping.',
    where: 'm6-3'
  },
  'object literal': {
    term: 'Object literal',
    def: 'A JavaScript object written directly in the code with curly braces, such as { title: "Dune", read: false }. It looks like a JSON object, but the names need no quotes and the values can be anything JavaScript allows.',
    where: 'm6-3'
  },
  'ternary operator': {
    term: 'Ternary operator',
    def: 'JavaScript\'s one-line choice: condition ? valueIfTrue : valueIfFalse. Python writes the same idea as valueIfTrue if condition else valueIfFalse.',
    where: 'm6-3'
  },
  'for...of loop': {
    term: 'for...of loop',
    def: 'The JavaScript loop that visits each item of a list: for (const book of books) { ... }. In Python you write for book in books:.',
    where: 'm6-3'
  },
  'json.stringify': {
    term: 'JSON.stringify()',
    def: 'The JavaScript function that turns a JavaScript value into JSON text. It is the partner of response.json(), and it does the job of json.dumps() in Python.',
    where: 'm6-3'
  },
  'response.ok': {
    term: 'response.ok',
    def: 'A property of the answer that fetch() gives you. It is true when the status code is 200 to 299 and false for others, such as 404 or 500. fetch() itself does not fail for a 404 or 500, so check response.ok yourself.',
    where: 'm6-3'
  }
});
