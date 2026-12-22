/* Module 7, lesson 5 glossary additions: deploying (m7-5). */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'web host': {
    term: 'Host (hosting company)',
    def: 'A company whose computers are always on and connected to the internet. It runs your app for you, so that everybody can reach it. PythonAnywhere and Render are hosts.',
    where: 'm7-5'
  },
  'in production': {
    term: 'In production',
    def: 'Running for real visitors, not for testing at home. Production needs debug mode off, a real secret key and a WSGI server.',
    where: 'm7-5'
  },
  'wsgi': {
    term: 'WSGI',
    def: 'Web Server Gateway Interface: the agreement about how a web server passes a request to a Python app and gets the answer back. Flask and Django follow it, so any WSGI server can run them.',
    where: 'm7-5'
  },
  'wsgi server': {
    term: 'WSGI server',
    def: 'A web server made to run Python apps for real visitors, for example Waitress or Gunicorn. It takes the place of Flask\'s development server when you deploy.',
    where: 'm7-5'
  },
  'waitress': {
    term: 'Waitress',
    def: 'A WSGI server that runs on Windows, macOS and Linux. You start it with a command such as waitress-serve --host 127.0.0.1 --port 5100 app:app.',
    where: 'm7-5'
  },
  'gunicorn': {
    term: 'Gunicorn',
    def: 'A popular WSGI server for Linux and macOS. Many hosts use it. It does not run on Windows.',
    where: 'm7-5'
  },
  'https': {
    term: 'HTTPS',
    def: 'HTTP over an encrypted connection. Others on the network cannot read or change what is sent, and a certificate proves the name of the server. It does not prove that the site is honest.',
    where: 'm7-5'
  },
  'encryption': {
    term: 'Encryption',
    def: 'Scrambling data so that only someone with the right key can read it. HTTPS encrypts everything between the browser and the server.',
    where: 'm7-5'
  },
  'certificate': {
    term: 'Certificate (HTTPS)',
    def: 'A small digital document that a server shows to prove that it really belongs to the name in the address bar. Most hosts create and renew it for you.',
    where: 'm7-5'
  },
  'error log': {
    term: 'Error log',
    def: 'A file on the server where errors and tracebacks are written. Visitors cannot see it. The newest entry is usually at the bottom.',
    where: 'm7-5'
  },
  'postgresql': {
    term: 'PostgreSQL',
    def: 'A free database that runs as its own server program. Many people can write to it at the same time. It is a common next step when SQLite is no longer enough.',
    where: 'm7-5'
  }
});
