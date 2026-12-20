/* Extra glossary terms introduced in Module 4, lessons 5-7 (static files, forms, redirects and flash messages, error pages). */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'static file': {
    term: 'Static file',
    def: 'A file the server sends exactly as it is stored, such as a stylesheet, a script, or an image. In Flask, files in the static/ folder are served at /static/ and no Python code runs to make them.',
    where: 'm4-5'
  },
  'cache': {
    term: 'Cache',
    def: 'A saved copy of something so it does not have to be fetched or built again. Browsers cache files like stylesheets and images, which is why an edited file can sometimes look unchanged until the browser downloads it again (a hard refresh forces that).',
    where: 'm4-5'
  },
  'hard refresh': {
    term: 'Hard refresh',
    def: 'A page reload that tells the browser to ignore its saved copies and download everything again. Press Ctrl+F5 on Windows and Linux, or Cmd+Shift+R on a Mac.',
    where: 'm4-5'
  },
  'request.form': {
    term: 'request.form',
    def: 'In Flask, a dictionary-like object holding the fields a browser sent in the body of a POST request. Each key is the name attribute of an input. Use request.form.get("x", "") to read a field safely.',
    where: 'm4-6'
  },
  'request.args': {
    term: 'request.args',
    def: 'In Flask, a dictionary-like object holding the values in the query string of the URL, such as q=pizza from /search?q=pizza. It is what a GET form fills in.',
    where: 'm4-6'
  },
  'validation': {
    term: 'Validation',
    def: 'Checking that the data a visitor sent is acceptable (present, the right length, in the right range, shaped like an email) before your code uses it. Validation always happens on the server, because the browser\'s own checks can be bypassed.',
    where: 'm4-6'
  },
  'post/redirect/get': {
    term: 'Post/Redirect/Get',
    def: 'A pattern for forms: handle the POST, then answer with a redirect to a normal page, which the browser fetches with GET. Refreshing then repeats the harmless GET, and the form is not sent twice.',
    where: 'm4-7'
  },
  'flash message': {
    term: 'Flash message',
    def: 'A short note, such as "Saved!", that your code stores with flash() during one request and that is shown once on the next page. Flask keeps it in the session between the two requests.',
    where: 'm4-7'
  },
  'secret key': {
    term: 'Secret key',
    def: 'A private string, set with app.secret_key, that Flask uses to sign the session cookie so nobody can change it. Real secret keys come from environment variables and are never committed to Git.',
    where: 'm4-7'
  },
  'session': {
    term: 'Session',
    def: 'Flask\'s way of remembering a little information about one visitor between requests. It is stored in a signed cookie in the visitor\'s browser, which is why flash messages need a secret key.',
    where: 'm4-7'
  },
  'error handler': {
    term: 'Error handler',
    def: 'A function registered with @app.errorhandler(404) (or another status code) that builds the page shown when that error happens. Return the page together with the status code, for example return render_template("404.html"), 404.',
    where: 'm4-7'
  },
  'abort': {
    term: 'abort',
    def: 'A Flask function that stops the current view immediately and answers with an error status. abort(404) means "this item does not exist", and Flask then shows the 404 error page.',
    where: 'm4-7'
  },
  'environment variable': {
    term: 'Environment variable',
    def: 'A named value that lives outside your code, in the computer\'s settings (for example SECRET_KEY). Programs read it when they start, which keeps passwords and keys out of your files and out of Git.',
    where: 'm4-7'
  }
});
