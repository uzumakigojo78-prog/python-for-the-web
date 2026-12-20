/* Diagrams for the big ideas, drawn as accessible inline SVG.
   Each returns { svg, caption, alt }. Colours come from CSS classes so they follow the theme. */
(function () {
  'use strict';
  const arrowDefs = id => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="dg-head"/></marker></defs>`;
  const box = (x, y, w, h, cls = 'dg-box', r = 10) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${cls}"/>`;
  const text = (x, y, s, cls = 'dg-text', anchor = 'middle') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${s}</text>`;

  const D = {};

  D['request-response'] = () => ({
    alt: 'Diagram: the browser sends a request to the server; the server runs code, may read a database, and sends a response back. Below, the same flow as a restaurant: customer, waiter, kitchen.',
    caption: 'Top row: what really happens. Bottom row: the restaurant version. The browser is the customer, HTTP is the waiter carrying orders, and the server is the kitchen.',
    svg: `<svg viewBox="0 0 760 330" role="img" aria-labelledby="rr-t rr-d"><title id="rr-t">The request and response cycle</title><desc id="rr-d">Browser to server and back, compared with customer, waiter and kitchen.</desc>${arrowDefs('rr-a')}
      ${box(20, 30, 170, 90)}${text(105, 70, 'Browser')}${text(105, 94, 'you, typing a URL', 'dg-small')}
      ${box(570, 30, 170, 90, 'dg-hl')}${text(655, 64, 'Server')}${text(655, 86, 'runs your Python', 'dg-small')}${text(655, 104, '(Flask app)', 'dg-small')}
      <path d="M195 58 L565 58" class="dg-line" marker-end="url(#rr-a)"/>${text(380, 48, '1. Request:  GET /menu', 'dg-code')}
      <path d="M565 98 L195 98" class="dg-line" marker-end="url(#rr-a)"/>${text(380, 120, '3. Response:  200 OK + a web page', 'dg-code')}
      ${text(655, 150, '2. Kitchen work: build the page,', 'dg-small')}${text(655, 166, 'maybe read the database', 'dg-small')}
      <line x1="20" y1="190" x2="740" y2="190" class="dg-dash"/>
      ${box(20, 215, 170, 90)}${text(105, 255, '🧑 Customer')}${text(105, 278, 'orders from the menu', 'dg-small')}
      ${box(295, 215, 170, 90)}${text(380, 255, '🧾 Waiter')}${text(380, 278, 'carries the order', 'dg-small')}
      ${box(570, 215, 170, 90, 'dg-hl')}${text(655, 255, '🍳 Kitchen')}${text(655, 278, 'cooks, sends food back', 'dg-small')}
      <path d="M195 245 L290 245" class="dg-line" marker-end="url(#rr-a)"/><path d="M470 245 L565 245" class="dg-line" marker-end="url(#rr-a)"/>
      <path d="M565 280 L470 280" class="dg-line" marker-end="url(#rr-a)"/><path d="M290 280 L195 280" class="dg-line" marker-end="url(#rr-a)"/>
    </svg>`
  });

  D['program-flow'] = () => ({
    alt: 'Diagram: your code in a .py file goes into the Python interpreter, which runs it line by line and produces output.',
    caption: 'You write instructions in a file. The Python interpreter reads them top to bottom and carries them out.',
    svg: `<svg viewBox="0 0 760 170" role="img" aria-label="Code file to interpreter to output">${arrowDefs('pf-a')}
      ${box(20, 30, 220, 110)}${text(130, 60, 'hello.py')}${text(130, 88, 'print("Hi!")', 'dg-code')}${text(130, 112, 'print(2 + 3)', 'dg-code')}
      ${box(290, 45, 180, 80, 'dg-hl')}${text(380, 80, 'Python')}${text(380, 102, 'interpreter', 'dg-small')}
      ${box(520, 30, 220, 110)}${text(630, 60, 'Output')}${text(630, 88, 'Hi!', 'dg-code')}${text(630, 112, '5', 'dg-code')}
      <path d="M245 85 L285 85" class="dg-line" marker-end="url(#pf-a)"/><path d="M475 85 L515 85" class="dg-line" marker-end="url(#pf-a)"/>
    </svg>`
  });

  D['roadmap'] = () => ({
    alt: 'Diagram: a path of five stages from setup to Python basics to web basics to Flask and databases to deployed projects.',
    caption: 'Each stage builds on the one before it. By the end you will have three real apps online.',
    svg: `<svg viewBox="0 0 760 150" role="img" aria-label="Learning path">${arrowDefs('rm-a')}
      ${[['Setup', 'Modules 0–1'], ['Python', 'Module 2'], ['The web', 'Module 3'], ['Flask + data', 'Modules 4–5'], ['Real apps', 'Modules 6–8']].map((s, i) => {
        const x = 15 + i * 150;
        return box(x, 35, 125, 80, i === 4 ? 'dg-hl' : 'dg-box') + text(x + 62, 72, s[0]) + text(x + 62, 95, s[1], 'dg-small') + (i < 4 ? `<path d="M${x + 128} 75 L${x + 147} 75" class="dg-line" marker-end="url(#rm-a)"/>` : '');
      }).join('')}
    </svg>`
  });

  D['path-search'] = () => ({
    alt: 'Diagram: when you type python, the terminal checks each folder listed in PATH in order until it finds python. If none has it, you get a not found error.',
    caption: 'PATH is a list of folders. The terminal checks them in order. If Python\'s folder is missing from the list, the terminal says it cannot find python, even though Python is installed.',
    svg: `<svg viewBox="0 0 760 210" role="img" aria-label="How PATH lookup works">${arrowDefs('ps-a')}
      ${box(20, 70, 150, 70)}${text(95, 100, 'You type')}${text(95, 122, 'python', 'dg-code')}
      ${box(240, 15, 230, 44)}${text(355, 43, 'C:\\Windows\\System32', 'dg-code')}
      ${box(240, 75, 230, 44)}${text(355, 103, 'C:\\Program Files\\Git\\cmd', 'dg-code')}
      ${box(240, 135, 230, 44, 'dg-hl')}${text(355, 163, '...\\Python313\\', 'dg-code')}
      <path d="M175 105 L235 37" class="dg-dash"/><path d="M175 105 L235 97" class="dg-dash"/><path d="M175 105 L235 157" class="dg-line" marker-end="url(#ps-a)"/>
      ${text(500, 43, 'no python here', 'dg-small', 'start')}${text(500, 103, 'no python here', 'dg-small', 'start')}${text(500, 163, 'found python.exe: run it', 'dg-small', 'start')}
    </svg>`
  });

  D['venv'] = () => ({
    alt: 'Diagram: one computer with a system Python, and two project folders, each with its own venv box holding different package versions.',
    caption: 'Each project gets its own box of packages. Upgrading Flask in project B cannot break project A.',
    svg: `<svg viewBox="0 0 760 230" role="img" aria-label="Virtual environments keep projects separate">
      ${box(10, 10, 740, 210, 'dg-box', 14)}${text(30, 36, 'Your computer (system Python 3.13)', 'dg-text', 'start')}
      ${box(40, 55, 320, 145, 'dg-box')}${text(60, 80, 'todo-app/', 'dg-code', 'start')}
      ${box(60, 95, 280, 90, 'dg-hl')}${text(200, 120, 'venv (activated)')}${text(200, 145, 'flask 3.1', 'dg-code')}${text(200, 166, 'pytest 8', 'dg-code')}
      ${box(400, 55, 320, 145, 'dg-box')}${text(420, 80, 'old-blog/', 'dg-code', 'start')}
      ${box(420, 95, 280, 90, 'dg-hl')}${text(560, 120, 'venv')}${text(560, 145, 'flask 2.3', 'dg-code')}${text(560, 166, 'requests 2.31', 'dg-code')}
    </svg>`
  });

  D['variables'] = () => ({
    alt: 'Diagram: three labeled boxes. The box labeled name holds the string Ada, age holds 36, height holds 1.65.',
    caption: 'A variable is a labeled box holding a value. The label is the name; what is inside is the value, and every value has a type.',
    svg: `<svg viewBox="0 0 760 170" role="img" aria-label="Variables as labeled boxes">
      ${[['name', '"Ada"', 'str'], ['age', '36', 'int'], ['height', '1.65', 'float'], ['is_student', 'False', 'bool']].map((v, i) => {
        const x = 20 + i * 185;
        return `<rect x="${x + 20}" y="20" width="120" height="30" rx="6" class="dg-strong"/>${text(x + 80, 41, v[0], 'dg-inv')}` + box(x, 55, 160, 70, 'dg-hl', 8) + text(x + 80, 97, v[1], 'dg-code') + text(x + 80, 150, 'type: ' + v[2], 'dg-small');
      }).join('')}
    </svg>`
  });

  D['list-index'] = () => ({
    alt: 'Diagram: a list of four items with index numbers 0 to 3 above, and negative indexes -4 to -1 below.',
    caption: 'Python counts positions from 0. Negative numbers count from the end, so -1 is always the last item.',
    svg: `<svg viewBox="0 0 760 160" role="img" aria-label="List indexes">
      ${text(20, 85, 'fruits =', 'dg-code', 'start')}
      ${['"apple"', '"banana"', '"cherry"', '"date"'].map((v, i) => {
        const x = 120 + i * 150;
        return text(x + 70, 40, String(i), 'dg-code') + box(x, 55, 140, 50, i === 0 ? 'dg-hl' : 'dg-box', 6) + text(x + 70, 86, v, 'dg-code') + text(x + 70, 132, String(i - 4), 'dg-small');
      }).join('')}
      ${text(700, 40, 'index', 'dg-small', 'start')}${text(700, 132, 'from end', 'dg-small', 'start')}
    </svg>`
  });

  D['function-call'] = () => ({
    alt: 'Diagram: the main program calls area(3, 4); the values flow into parameters width and height; the function returns 12, which flows back into the variable result.',
    caption: 'Arguments go in, the function body runs with its own private variables, and the return value comes back out to where the call was.',
    svg: `<svg viewBox="0 0 760 200" role="img" aria-label="How a function call works">${arrowDefs('fc-a')}
      ${box(20, 50, 250, 100)}${text(145, 80, 'Main program')}${text(145, 112, 'result = area(3, 4)', 'dg-code')}
      ${box(470, 20, 270, 160, 'dg-hl')}${text(605, 48, 'def area(width, height):')}${text(605, 82, 'width = 3   height = 4', 'dg-code')}${text(605, 112, 'return width * height', 'dg-code')}${text(605, 150, '(these names live only in here)', 'dg-small')}
      <path d="M275 80 L465 60" class="dg-line" marker-end="url(#fc-a)"/>${text(370, 55, 'arguments 3, 4', 'dg-small')}
      <path d="M465 130 L275 125" class="dg-line" marker-end="url(#fc-a)"/>${text(370, 148, 'returns 12', 'dg-small')}
    </svg>`
  });

  D['traceback'] = () => ({
    alt: 'Diagram: a traceback with labels. The last line names the error type and message; the lines above show the file and line number where it happened.',
    caption: 'Read a traceback from the bottom up: the last line says what went wrong, the line above it shows where.',
    svg: `<svg viewBox="0 0 760 200" role="img" aria-label="Parts of a traceback">${arrowDefs('tb-a')}
      ${box(20, 20, 470, 160, 'dg-box', 8)}
      ${text(35, 50, 'Traceback (most recent call last):', 'dg-code', 'start')}
      ${text(35, 80, '  File "app.py", line 2, in &lt;module&gt;', 'dg-code', 'start')}
      ${text(35, 108, '    print(10 / count)', 'dg-code', 'start')}
      <rect x="28" y="130" width="455" height="30" rx="4" class="dg-marker"/>
      ${text(35, 150, 'ZeroDivisionError: division by zero', 'dg-code', 'start')}
      <path d="M560 145 L495 145" class="dg-line" marker-end="url(#tb-a)"/>${text(570, 140, '1. Start here: what', 'dg-small', 'start')}${text(570, 158, 'kind of error, and why', 'dg-small', 'start')}
      <path d="M560 85 L420 80" class="dg-line" marker-end="url(#tb-a)"/>${text(570, 80, '2. Then: which file', 'dg-small', 'start')}${text(570, 98, 'and line number', 'dg-small', 'start')}
    </svg>`
  });

  D['class-objects'] = () => ({
    alt: 'Diagram: a Dog class blueprint on the left, and two dog objects made from it on the right, each with its own name and age.',
    caption: 'One class (the blueprint) can make many objects (instances). Each object has its own data.',
    svg: `<svg viewBox="0 0 760 210" role="img" aria-label="A class and its objects">${arrowDefs('co-a')}
      ${box(20, 30, 260, 150, 'dg-box', 8)}${text(150, 58, 'class Dog  (blueprint)')}${text(150, 92, 'name, age', 'dg-code')}${text(150, 122, 'bark()', 'dg-code')}${text(150, 160, 'describes every dog', 'dg-small')}
      ${box(470, 15, 270, 80, 'dg-hl')}${text(605, 42, 'rex = Dog("Rex", 3)', 'dg-code')}${text(605, 72, 'name="Rex"  age=3', 'dg-small')}
      ${box(470, 115, 270, 80, 'dg-hl')}${text(605, 142, 'bo = Dog("Bo", 7)', 'dg-code')}${text(605, 172, 'name="Bo"  age=7', 'dg-small')}
      <path d="M285 90 L465 55" class="dg-line" marker-end="url(#co-a)"/><path d="M285 120 L465 155" class="dg-line" marker-end="url(#co-a)"/>
    </svg>`
  });

  window.Diagrams = D;
})();
