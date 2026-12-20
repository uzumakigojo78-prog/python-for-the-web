/* The course map. Lessons that have content are registered in js/lessons/*.js.
   A lesson listed here with no content yet shows as "coming soon". */
window.LESSONS = window.LESSONS || {};
window.COURSE = {
  modules: [
    {
      n: 0, title: 'Welcome', icon: '👋',
      blurb: 'What programming is, how the web works, and the map of everything you will build.',
      lessons: [
        ['m0-1', 'What programming is, and what Python is good for'],
        ['m0-2', 'How the web works: request and response'],
        ['m0-3', 'Your roadmap: everything you will build']
      ]
    },
    {
      n: 1, title: 'Setup', icon: '🧰',
      blurb: 'Install Python and VS Code, learn the terminal, and set up a clean workspace for every project.',
      lessons: [
        ['m1-1', 'Installing Python on Windows, macOS, and Linux'],
        ['m1-2', 'Checking that the install worked'],
        ['m1-3', 'Installing VS Code and the Python extension'],
        ['m1-4', 'Terminal basics: moving around and running files'],
        ['m1-5', 'Virtual environments: a clean box for each project'],
        ['m1-6', 'pip: installing packages'],
        ['m1-7', 'Troubleshooting common setup errors']
      ]
    },
    {
      n: 2, title: 'Python Fundamentals', icon: '🐍',
      blurb: 'The core of the language, one idea at a time. Every lesson runs in your browser and ends with a mini-project.',
      lessons: [
        ['m2-1', 'print(), comments, and your first program'],
        ['m2-2', 'Variables and data types'],
        ['m2-3', 'input() and type conversion'],
        ['m2-4', 'Operators and expressions'],
        ['m2-5', 'Conditionals: if, elif, else'],
        ['m2-6', 'Loops: for, while, range, break, continue'],
        ['m2-7', 'Lists, tuples, dictionaries, and sets'],
        ['m2-8', 'Functions: parameters, return values, scope'],
        ['m2-9', 'Reading and writing files'],
        ['m2-10', 'Errors, exceptions, and reading a traceback'],
        ['m2-11', 'Modules and imports'],
        ['m2-12', 'Classes and objects']
      ]
    },
    {
      n: 3, title: 'Web Fundamentals', icon: '🌐',
      blurb: 'HTTP, HTML, CSS, a little JavaScript, and JSON: the languages a web app speaks.',
      lessons: [
        ['m3-1', 'HTTP: methods, status codes, URLs'],
        ['m3-2', 'HTML basics: structure, tags, forms'],
        ['m3-3', 'CSS basics: styling and layout'],
        ['m3-4', 'Enough JavaScript to know what it does'],
        ['m3-5', 'JSON: what it is and why APIs use it']
      ]
    },
    {
      n: 4, title: 'First Web App with Flask', icon: '🧪',
      blurb: 'Your first real web app: routes, templates, static files, forms, and redirects.',
      lessons: [
        ['m4-1', 'What a web framework is, and why Flask'],
        ['m4-2', 'Hello World, line by line'],
        ['m4-3', 'Routes and URL variables'],
        ['m4-4', 'Templates with Jinja2'],
        ['m4-5', 'Static files: CSS and images'],
        ['m4-6', 'Forms: GET vs POST, and validating input'],
        ['m4-7', 'Redirects, flash messages, and error pages']
      ]
    },
    {
      n: 5, title: 'Working with Data', icon: '🗄️',
      blurb: 'Store information that survives a restart: databases, SQL, and Flask-SQLAlchemy.',
      lessons: [
        ['m5-1', 'What a database is'],
        ['m5-2', 'SQLite and basic SQL'],
        ['m5-3', 'Using SQLite from Python'],
        ['m5-4', 'Flask-SQLAlchemy: models, relationships, queries'],
        ['m5-5', 'CRUD explained']
      ]
    },
    {
      n: 6, title: 'Real Projects', icon: '🏗️',
      blurb: 'Three complete apps, planned first and built in small steps with the full code after every step.',
      lessons: [
        ['m6-1', 'Project: a to-do list web app'],
        ['m6-2', 'Project: a blog with user accounts'],
        ['m6-3', 'Project: a REST API and a page that uses it']
      ]
    },
    {
      n: 7, title: 'Making It Real', icon: '🚀',
      blurb: 'Debugging, testing, Git, security, and putting your app on the internet for free.',
      lessons: [
        ['m7-1', 'Debugging: print, the Flask debugger, reading errors'],
        ['m7-2', 'Basic testing with pytest'],
        ['m7-3', 'Git and GitHub basics'],
        ['m7-4', 'Security basics'],
        ['m7-5', 'Deploying for free']
      ]
    },
    {
      n: 8, title: "What's Next", icon: '🧭',
      blurb: 'FastAPI and Django, when to pick each, and where to go from here.',
      lessons: [
        ['m8-1', 'FastAPI and Django: when to pick each'],
        ['m8-2', 'Project ideas and learning resources']
      ]
    }
  ]
};
