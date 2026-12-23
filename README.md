# Python for the Web, from Zero

A free, beginner-friendly course that teaches Python web development from the very first step. It assumes you have never programmed and have never used a terminal. It runs as a plain static website: no login, no build step, no server.

**49 lessons in 9 modules**, from installing Python to putting a real web app online.

| Module | Lessons | What you do |
|---|---|---|
| 0. Welcome | 3 | What programming is, how the web works, the roadmap |
| 1. Setup | 7 | Install Python and VS Code, terminal basics, virtual environments, pip |
| 2. Python Fundamentals | 12 | The core of the language, ending with classes and objects |
| 3. Web Fundamentals | 5 | HTTP, HTML, CSS, a little JavaScript, JSON |
| 4. First Web App with Flask | 7 | Routes, templates, static files, forms, redirects |
| 5. Working with Data | 5 | Databases, SQL, Flask-SQLAlchemy |
| 6. Real Projects | 3 | Three complete apps, built in small steps |
| 7. Making It Real | 5 | Debugging, testing, Git, security, free hosting |
| 8. What's Next | 2 | FastAPI and Django, and where to go from here |

## Use it

**Online:** <https://uzumakigojo78-prog.github.io/python-for-the-web/>

**On your computer:** download this repository and open `index.html` in a browser. That is all.

The first time you run code, the page downloads Python (Pyodide) and fonts, so you need an internet connection. After that, everything you type runs inside your browser and nothing you write is sent anywhere.

## What is in each lesson

Every lesson uses the same 11-part layout, so you always know where to look: a goal, a real-world analogy, a plain-English explanation, code you can edit and run, common mistakes with their real error messages, a "Try it yourself" exercise, a short quiz that explains every option, and a recap. Python fundamentals lessons also end with a mini-project. New words link to a glossary.

- **Python runs in the page.** Examples and exercises use real Python (Pyodide).
- **A Flask lab.** Your own Flask app runs inside the browser, with a small browser of its own (address bar, rendered page, request log).
- **A SQL playground.** Queries run against a real SQLite database in the page.
- **Step-through visualizer.** Watch a program run one line at a time.
- Light and dark themes, search across all lessons, and progress saved in your own browser only.

## Repository layout

```
index.html          the whole app shell
css/                styles
js/                 the app, the course map (course.js), runners, glossary
js/lessons/         one file per lesson, all content as data
tools/check.py      content checker (see below)
wheels/             Flask and its helpers, bundled for the Flask lab
CONTENT_FORMAT.md   how a lesson is written
```

## Checking the content

```
python tools/check.py              check every lesson, then rebuild js/traces.js
python tools/check.py m2-3 m2-4    check only these lessons
```

The checker runs every Python example with real Python and compares the printed output, runs the project and exercise solutions, and confirms that each "common mistake" really raises the error it names. A full run takes a few minutes. Lessons are written to the rules in `CONTENT_FORMAT.md`.

## Keeping it current

- The Windows steps in lesson 1.1 follow python.org's current installer. Re-check them by about October 2027, or sooner if python.org changes the installer.
- Free-hosting details in lesson 7.5 and library versions in lesson 8.1 change over time and were last checked in December 2026.

## License

The course is under the [MIT License](LICENSE): you may use, copy, change and share it, as long as you keep the copyright notice.

The files in `wheels/` are copies of other open-source projects (Flask, Flask-SQLAlchemy, Werkzeug, Jinja, Click, ItsDangerous and Blinker). They keep their own licenses, which are included inside those files.
