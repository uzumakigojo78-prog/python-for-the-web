/* Extra glossary terms introduced in Module 7, lesson 1 (debugging). */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'logic bug': {
    term: 'Logic bug',
    def: 'A bug where the program runs without any error but gives a wrong answer, for example a total that is too small. Nothing crashes, so there is no traceback: you find it by comparing what you expected with what really happened.',
    where: 'm7-1'
  },
  'reproduce': {
    term: 'Reproduce (a bug)',
    def: 'To make a bug happen again on purpose, by repeating the exact steps that caused it (the page, the values typed, the button pressed). A bug you can reproduce is a bug you can check: after a fix, you repeat the same steps and see that it is gone.',
    where: 'm7-1'
  },
  'stack frame': {
    term: 'Stack frame (frame)',
    def: 'One stop in the chain of function calls that led to an error. In a traceback, each pair of lines "File ..., line ..., in ..." plus the code under it is one frame. The oldest call is at the top and the newest at the bottom.',
    where: 'm7-1'
  },
  'print debugging': {
    term: 'Print debugging',
    def: 'Adding temporary print() lines to a program to see what values variables really hold at a certain moment. In a Flask app the printed lines appear in the terminal that runs the server, not on the web page. Remove them when the bug is fixed.',
    where: 'm7-1'
  },
  'repr': {
    term: 'repr()',
    def: 'A built-in function that returns the "developer view" of a value: text is shown with its quotes, so repr("2") is \'2\' while repr(2) is 2. The f-string form f"{x=}" uses it, which makes hidden differences such as text versus number, or extra spaces, visible.',
    where: 'm7-1'
  },
  'logger': {
    term: 'Logger',
    def: 'An object that writes messages about what a program is doing, each with a level (DEBUG, INFO, WARNING, ERROR, CRITICAL) and a time stamp. Every Flask app has one: app.logger.info("..."). Unlike print(), you choose how much you see by choosing a level.',
    where: 'm7-1'
  },
  'log level': {
    term: 'Log level',
    def: 'How important a log message is: DEBUG (details for the developer), INFO (normal events), WARNING (something odd), ERROR (something failed), CRITICAL (the program cannot go on). A logger shows only messages at or above its level. A Flask app shows DEBUG and above in debug mode, and WARNING and above without it.',
    where: 'm7-1'
  },
  'debugger': {
    term: 'Debugger',
    def: 'A tool that lets you look inside a program while it runs or right after it crashed: see the values of variables, run small pieces of code, and go forward one line at a time. Flask\'s browser debugger and Python\'s pdb are two examples.',
    where: 'm7-1'
  },
  'debugger pin': {
    term: 'Debugger PIN',
    def: 'The code that unlocks the interactive console on Flask\'s browser debugger page. The development server prints it in the terminal ("Debugger PIN: ..."). It is a small lock, not real protection: debug mode must never run on a site that other people can reach.',
    where: 'm7-1'
  },
  'breakpoint': {
    term: 'Breakpoint',
    def: 'A place where a program pauses so that you can look around. In Python you add one with the built-in breakpoint() call: when that line runs, the program stops and the pdb debugger waits for your commands in the terminal.',
    where: 'm7-1'
  },
  'pdb': {
    term: 'pdb',
    def: 'The Python debugger that comes with Python. At its (Pdb) prompt you type short commands: p name shows a value, n runs the next line, c continues the program, q quits.',
    where: 'm7-1'
  },
  'rubber duck debugging': {
    term: 'Rubber duck debugging',
    def: 'Explaining your code out loud, line by line, to someone or something that does not answer (traditionally a rubber duck). Saying what each line should do often makes you notice the line that does something else.',
    where: 'm7-1'
  },
  'minimal example': {
    term: 'Minimal example',
    def: 'The smallest complete program that still shows a bug, with everything else removed. Building one often reveals the cause by itself, and it is what other people need to help you.',
    where: 'm7-1'
  },
  'network panel': {
    term: 'Network panel',
    def: 'The part of the browser\'s DevTools that lists every request the page makes, with its method, address and status code. Click a row to see the headers, the form data that was sent (Payload) and the response.',
    where: 'm7-1'
  }
});
