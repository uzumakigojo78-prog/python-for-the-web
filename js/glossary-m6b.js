/* Extra glossary terms introduced in Module 6, lesson 2 (a blog with user accounts). */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'authentication': {
    term: 'Authentication',
    def: 'Finding out who a visitor is. On a website it usually means a username and a password: the app checks them, and if they fit, it remembers (in the session) that this visitor is that user. It answers "who are you?", not "what may you do?".',
    where: 'm6-2'
  },
  'authorization': {
    term: 'Authorization',
    def: 'Deciding what a known user is allowed to do. A logged-in user may edit post 7 only if they wrote it. The check must happen on the server, in every route that needs it. Hiding a button is not authorization. A failed check answers 403 FORBIDDEN.',
    where: 'm6-2'
  },
  'hash': {
    term: 'Hash',
    def: 'The result of a one-way recipe that turns any text into a fixed-looking string of letters and digits. The same input always gives the same output, a tiny change gives a very different output, and you cannot run it backwards to get the input.',
    where: 'm6-2'
  },
  'password hash': {
    term: 'Password hash',
    def: 'What an app stores instead of a password: the result of a deliberately slow, salted hash recipe such as scrypt. The app can check a typed password against it, but nobody can read the password out of it. In Flask: generate_password_hash() makes it and check_password_hash() checks it.',
    where: 'm6-2'
  },
  'salt': {
    term: 'Salt',
    def: 'A random piece of text, made fresh for every password and mixed in before hashing. It is stored next to the hash and is not secret. It makes two users with the same password get different hashes, and makes tables of pre-computed hashes useless.',
    where: 'm6-2'
  },
  'context processor': {
    term: 'Context processor',
    def: 'A function marked with @app.context_processor whose returned dictionary is added to the variables of every template Flask renders. It is how a value such as the logged-in user is available in every page without passing it in each render_template() call.',
    where: 'm6-2'
  }
});
