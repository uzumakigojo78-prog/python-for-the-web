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
    caption: 'Each stage builds on the one before it. By the end you will have built three complete apps and put a small app online.',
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

  D['http-methods'] = () => ({
    alt: 'Diagram: a GET request asks for a page and carries its details in the URL; a POST request sends form data in the body of the request. Both get a response with a status code.',
    caption: 'GET asks for something (details ride along in the URL). POST sends something (the data travels in the body, out of sight of the address bar).',
    svg: `<svg viewBox="0 0 760 230" role="img" aria-label="GET versus POST">${arrowDefs('hm-a')}
      ${box(20, 20, 160, 80)}${text(100, 55, 'Browser')}${text(100, 78, 'reading a page', 'dg-small')}
      ${box(20, 130, 160, 80)}${text(100, 165, 'Browser')}${text(100, 188, 'submitting a form', 'dg-small')}
      ${box(580, 70, 160, 90, 'dg-hl')}${text(660, 110, 'Server')}${text(660, 133, 'reads method + path', 'dg-small')}
      <path d="M185 50 L575 95" class="dg-line" marker-end="url(#hm-a)"/>${text(380, 52, 'GET /search?q=pizza', 'dg-code')}
      <path d="M185 170 L575 140" class="dg-line" marker-end="url(#hm-a)"/>${text(380, 150, 'POST /signup', 'dg-code')}${text(380, 196, 'body: name=Ada&amp;email=ada@example.com', 'dg-small')}
    </svg>`
  });

  D['html-tree'] = () => ({
    alt: 'Diagram: an HTML document as a family tree. html contains head and body; head contains title; body contains h1, p and a form; the form contains an input and a button.',
    caption: 'HTML elements nest inside each other like a family tree. Every element has one parent; the browser builds this tree to draw the page.',
    svg: `<svg viewBox="0 0 760 260" role="img" aria-label="HTML element tree">
      ${[['html', 380, 25, 1], ['head', 190, 95], ['body', 570, 95, 1], ['title', 190, 165], ['h1', 450, 165], ['p', 570, 165], ['form', 690, 165, 1], ['input', 630, 230], ['button', 730, 230]].map(([t, x, y, hl]) => box(x - 45, y - 18, 90, 34, hl ? 'dg-hl' : 'dg-box', 8) + text(x, y + 5, '&lt;' + t + '&gt;', 'dg-code')).join('')}
      ${[[380, 41, 190, 77], [380, 41, 570, 77], [190, 113, 190, 147], [570, 113, 450, 147], [570, 113, 570, 147], [570, 113, 690, 147], [690, 183, 630, 212], [690, 183, 730, 212]].map(([a, b, c, d]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" class="dg-line"/>`).join('')}
    </svg>`
  });

  D['box-model'] = () => ({
    alt: 'Diagram: the CSS box model. From inside out: content, padding, border, margin.',
    caption: 'Every element is a box. Padding is space inside the border; margin is space outside it, pushing other boxes away.',
    svg: `<svg viewBox="0 0 760 260" role="img" aria-label="CSS box model">
      <rect x="120" y="10" width="520" height="240" rx="6" class="dg-dash"/>${text(140, 34, 'margin', 'dg-small', 'start')}
      <rect x="170" y="45" width="420" height="170" rx="6" fill="none" stroke="currentColor" stroke-width="6" class="dg-line"/>${text(190, 70, 'border', 'dg-small', 'start')}
      <rect x="185" y="80" width="390" height="125" rx="4" class="dg-box"/>${text(205, 103, 'padding', 'dg-small', 'start')}
      <rect x="250" y="115" width="260" height="60" rx="4" class="dg-hl"/>${text(380, 151, 'content (text, images)')}
    </svg>`
  });

  D['json-shape'] = () => ({
    alt: 'Diagram: the same data written as JSON text on the left and as a Python dictionary on the right, with json.loads converting text to the dictionary and json.dumps converting back.',
    caption: 'JSON is text that looks almost exactly like Python dictionaries and lists. json.loads turns JSON text into Python data; json.dumps turns Python data into JSON text.',
    svg: `<svg viewBox="0 0 760 230" role="img" aria-label="JSON versus Python">${arrowDefs('js-a')}
      ${box(20, 20, 290, 190, 'dg-box', 8)}${text(165, 46, 'JSON (text)')}
      ${text(40, 80, '{"name": "Ada",', 'dg-code', 'start')}${text(40, 104, ' "age": 36,', 'dg-code', 'start')}${text(40, 128, ' "admin": true,', 'dg-code', 'start')}${text(40, 152, ' "pets": null}', 'dg-code', 'start')}
      ${box(450, 20, 290, 190, 'dg-hl', 8)}${text(595, 46, 'Python (dict)')}
      ${text(470, 80, "{'name': 'Ada',", 'dg-code', 'start')}${text(470, 104, " 'age': 36,", 'dg-code', 'start')}${text(470, 128, " 'admin': True,", 'dg-code', 'start')}${text(470, 152, " 'pets': None}", 'dg-code', 'start')}
      <path d="M315 85 L445 85" class="dg-line" marker-end="url(#js-a)"/>${text(380, 75, 'json.loads()', 'dg-small')}
      <path d="M445 150 L315 150" class="dg-line" marker-end="url(#js-a)"/>${text(380, 140, 'json.dumps()', 'dg-small')}
    </svg>`
  });

  D['flask-route'] = () => ({
    alt: 'Diagram: a request for /user/ada arrives at Flask; Flask compares the path with its list of routes, finds /user/<name>, calls the view function profile with name equal to ada, and turns the returned HTML into a 200 OK response.',
    caption: 'How Flask handles a route: match the path against the route list, call the matching view function with any URL variables, and wrap whatever it returns in a response.',
    svg: `<svg viewBox="0 0 760 300" role="img" aria-label="How Flask handles a route">${arrowDefs('fr-a')}
      ${box(20, 30, 170, 70)}${text(105, 60, 'Request')}${text(105, 84, 'GET /user/ada', 'dg-code')}
      ${box(250, 15, 260, 130, 'dg-box', 8)}${text(380, 40, 'Flask: route list')}
      ${text(270, 70, '/             → home()', 'dg-code', 'start')}
      <rect x="262" y="82" width="236" height="26" rx="4" class="dg-marker"/>${text(270, 100, '/user/&lt;name&gt; → profile()', 'dg-code', 'start')}
      ${text(270, 130, '/about        → about()', 'dg-code', 'start')}
      ${box(570, 30, 170, 70, 'dg-hl')}${text(655, 58, 'View function')}${text(655, 82, 'profile("ada")', 'dg-code')}
      ${box(250, 200, 260, 80)}${text(380, 230, 'Response')}${text(380, 256, '200 OK + "&lt;h1&gt;Hi ada&lt;/h1&gt;"', 'dg-code')}
      <path d="M195 65 L245 65" class="dg-line" marker-end="url(#fr-a)"/>${text(220, 125, '1. match', 'dg-small')}
      <path d="M515 95 L565 70" class="dg-line" marker-end="url(#fr-a)"/>${text(540, 125, '2. call', 'dg-small')}
      <path d="M655 105 L515 225" class="dg-line" marker-end="url(#fr-a)"/>${text(640, 180, '3. return value', 'dg-small')}
      <path d="M245 240 L105 105" class="dg-line" marker-end="url(#fr-a)"/>${text(130, 190, '4. send back', 'dg-small')}
    </svg>`
  });

  D['template-fill'] = () => ({
    alt: 'Diagram: a template with blanks such as {{ name }} and a for loop over items, plus a Python dictionary of data, go into render_template, which produces finished HTML with Ada and three list items filled in.',
    caption: 'How a template gets filled in: render_template takes the template (HTML with blanks) and your data, fills every {{ blank }}, runs every {% for %} and {% if %}, and returns plain HTML for the browser.',
    svg: `<svg viewBox="0 0 760 270" role="img" aria-label="How templates get filled in">${arrowDefs('tf-a')}
      ${box(20, 20, 250, 140, 'dg-box', 8)}${text(145, 44, 'templates/index.html')}
      ${text(35, 74, '&lt;h1&gt;Hi {{ name }}&lt;/h1&gt;', 'dg-code', 'start')}${text(35, 98, '{% for i in items %}', 'dg-code', 'start')}${text(35, 122, '  &lt;li&gt;{{ i }}&lt;/li&gt;', 'dg-code', 'start')}${text(35, 146, '{% endfor %}', 'dg-code', 'start')}
      ${box(20, 180, 250, 70, 'dg-box', 8)}${text(145, 204, 'data from Python')}${text(145, 232, 'name="Ada", items=[…3…]', 'dg-code')}
      ${box(310, 95, 150, 70, 'dg-hl')}${text(385, 125, 'render_template')}${text(385, 147, '(Jinja2)', 'dg-small')}
      ${box(500, 40, 240, 190, 'dg-box', 8)}${text(620, 64, 'Finished HTML')}
      ${text(515, 96, '&lt;h1&gt;Hi Ada&lt;/h1&gt;', 'dg-code', 'start')}${text(515, 124, '&lt;li&gt;eggs&lt;/li&gt;', 'dg-code', 'start')}${text(515, 150, '&lt;li&gt;milk&lt;/li&gt;', 'dg-code', 'start')}${text(515, 176, '&lt;li&gt;bread&lt;/li&gt;', 'dg-code', 'start')}${text(620, 212, 'no blanks left', 'dg-small')}
      <path d="M275 90 L305 120" class="dg-line" marker-end="url(#tf-a)"/><path d="M275 210 L305 145" class="dg-line" marker-end="url(#tf-a)"/>
      <path d="M465 130 L495 130" class="dg-line" marker-end="url(#tf-a)"/>
    </svg>`
  });

  D['db-table'] = () => {
    const cols = [['id', 70], ['title', 230], ['done', 90], ['user_id', 110]];
    const rows = [['1', 'Buy milk', '0', '1'], ['2', 'Call Sam', '1', '1'], ['3', 'Water plants', '0', '2']];
    let x0 = 40, y0 = 60, rh = 38, out = '';
    let x = x0;
    cols.forEach(([name, w], c) => {
      out += box(x, y0, w, rh, c === 0 ? 'dg-hl' : 'dg-box', 0) + text(x + w / 2, y0 + 24, name);
      rows.forEach((r, i) => { out += box(x, y0 + rh * (i + 1), w, rh, 'dg-box', 0) + text(x + w / 2, y0 + rh * (i + 1) + 24, r[c], 'dg-code'); });
      x += w;
    });
    return {
      alt: 'Diagram: a database table named tasks drawn like a spreadsheet. Columns across the top are id, title, done and user_id. Three rows below hold one task each. The id column is the primary key; each row is one record; user_id points to a row in another table.',
      caption: 'How a database table looks: columns are the fields every record has, each row is one record, the primary key (id) gives each row a unique number, and a foreign key (user_id) points at a row in another table.',
      svg: `<svg viewBox="0 0 760 290" role="img" aria-label="How a database table looks">${arrowDefs('db-a')}
      ${text(40, 40, 'table: tasks', 'dg-code', 'start')}
      ${out}
      ${text(600, 80, '← columns (fields)', 'dg-small', 'start')}
      ${text(600, 160, '← one row = one record', 'dg-small', 'start')}
      ${text(75, 270, 'primary key: unique id', 'dg-small')}
      ${text(445, 270, 'foreign key → users.id', 'dg-small')}
      <path d="M75 255 L75 220" class="dg-line" marker-end="url(#db-a)"/><path d="M445 255 L445 220" class="dg-line" marker-end="url(#db-a)"/>
    </svg>`
    };
  };

  window.Diagrams = D;
})();
