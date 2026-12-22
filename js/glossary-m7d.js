/* Module 7, lesson 4 glossary additions: security basics (m7-4). */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'csrf': {
    term: 'CSRF (cross-site request forgery)',
    def: 'An attack in which another website makes your browser send a request, such as a form, to a site where you are logged in. The browser adds your cookie, so the site believes that you wanted it. A CSRF token in every form prevents it.',
    where: 'm7-4'
  },
  'csrf token': {
    term: 'CSRF token',
    def: 'A long random text that the server keeps in the visitor\'s session and also writes into a hidden field of its own forms. When a form arrives, the two must be equal. Another website cannot read the token, so its fake forms are refused.',
    where: 'm7-4'
  },
  'samesite': {
    term: 'SameSite (cookie rule)',
    def: 'A rule on a cookie that tells the browser when to send it with requests that start on another website. With SameSite=Lax, the cookie is not added to a POST from another site. It is a good second protection against CSRF, next to a token.',
    where: 'm7-4'
  },
  'before_request': {
    term: '@app.before_request',
    def: 'A Flask decorator. The function under it runs before the view function of every request. If it returns a response or calls abort(), the view function does not run. It is a good place for a check that no route may forget.',
    where: 'm7-4'
  },
  'allow list': {
    term: 'Allow list',
    def: 'A list of what is accepted. Everything else is refused. It is safer than a list of forbidden things, because nobody can think of every bad value.',
    where: 'm7-4'
  },
  'rate limiting': {
    term: 'Rate limiting',
    def: 'Counting how often somebody does something, such as trying to log in, and making them wait when it is too often. The usual answer is the status 429 TOO MANY REQUESTS. In Flask, the package Flask-Limiter does it.',
    where: 'm7-4'
  },
  '.env file': {
    term: '.env file',
    def: 'A small text file in a project folder that holds environment variables, one per line, such as SECRET_KEY=.... With the package python-dotenv installed, the flask command reads it by itself. It holds secrets, so it is never committed to Git.',
    where: 'm7-4'
  }
});
