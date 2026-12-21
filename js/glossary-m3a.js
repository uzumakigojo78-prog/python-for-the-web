/* Module 3 (part 1) glossary additions: HTTP and HTML terms introduced in m3-1 and m3-2. */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'scheme': {
    term: 'Scheme',
    def: 'The first part of a URL (before ://), such as http or https. It names the rules the browser and server use to talk.',
    where: 'm3-1'
  },
  'domain': {
    term: 'Domain',
    def: 'The website name in a URL, such as example.com or 127.0.0.1. It tells the browser which server computer to contact.',
    where: 'm3-1'
  },
  'port': {
    term: 'Port',
    def: 'A numbered "door" on a computer that directs network traffic to a specific program, such as :5000 for Flask. Web browsers hide standard ports (:80 for HTTP, :443 for HTTPS).',
    where: 'm3-1'
  },
  'query string': {
    term: 'Query string',
    def: 'The part of a URL starting with ? that sends extra key=value options separated by &, such as ?q=pizza&page=2.',
    where: 'm3-1'
  },
  'fragment': {
    term: 'Fragment',
    def: 'The part of a URL starting with # that jumps to a specific section on the page. The browser uses it locally and never sends it to the server.',
    where: 'm3-1'
  },
  'http method': {
    term: 'HTTP method',
    def: 'The action word at the start of an HTTP request, such as GET (ask to read a page) or POST (send data to the server).',
    where: 'm3-1'
  },
  'header': {
    term: 'Header',
    def: 'A Key: Value line at the top of an HTTP request or response carrying extra details, such as Content-Type or Set-Cookie.',
    where: 'm3-1'
  },
  'redirect': {
    term: 'Redirect',
    def: 'A response (with a 3xx status code like 301 or 302) telling the browser to automatically visit a different URL named in the Location header.',
    where: 'm3-1'
  },
  'stateless': {
    term: 'Stateless',
    def: 'Having no built-in memory between requests. Because HTTP is stateless, a server treats every new request as a fresh conversation unless cookies or tokens are used.',
    where: 'm3-1'
  },
  'cookie': {
    term: 'Cookie',
    def: 'A small piece of text a server asks your browser to save and send back with future requests, often used to keep you logged in.',
    where: 'm3-1'
  },
  'tag': {
    term: 'Tag',
    def: 'An HTML label inside angle brackets, such as <p> (opening tag) or </p> (closing tag), that marks what a piece of content is.',
    where: 'm3-2'
  },
  'element': {
    term: 'Element',
    def: 'One complete building block in an HTML page, made of an opening tag, its content, and its closing tag (or a single void tag like <img>).',
    where: 'm3-2'
  },
  'html attribute': {
    term: 'HTML attribute',
    def: 'An extra setting written inside an opening HTML tag as name="value", such as href="https://python.org" or type="email".',
    where: 'm3-2'
  },
  'nesting': {
    term: 'Nesting',
    def: 'Placing one HTML element inside another. Inner elements must always close before the outer element that contains them.',
    where: 'm3-2'
  },
  'semantic html': {
    term: 'Semantic HTML',
    def: 'Choosing HTML tags that describe what content means, such as <header>, <nav>, <main>, and <footer>, rather than plain generic boxes.',
    where: 'm3-2'
  },
  'form': {
    term: 'Form',
    def: 'An HTML <form> element containing inputs and a submit button so visitors can type or choose data and send it to a server.',
    where: 'm3-2'
  },
  'accessibility': {
    term: 'Accessibility',
    def: 'Building web pages so everyone can use them, including people using screen readers, keyboards without a mouse, or high-contrast displays.',
    where: 'm3-2'
  },
  'alt text': {
    term: 'Alt text',
    def: 'A short text description inside an <img> tag\'s alt attribute. Screen readers read it aloud, and browsers display it if the image fails to load.',
    where: 'm3-2'
  }
});
