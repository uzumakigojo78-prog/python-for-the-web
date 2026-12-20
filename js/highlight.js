/* A small, dependency-free syntax highlighter.
   It turns source text into a list of lines, each line being HTML with
   <span class="tok-..."> wrappers, so code blocks can number and annotate lines. */
(function () {
  'use strict';

  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const PY_KW = 'False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|match|case';
  const PY_BI = 'print|input|len|range|int|str|float|bool|list|dict|set|tuple|type|open|sum|min|max|abs|round|sorted|enumerate|zip|isinstance|super|repr|any|all|map|filter|reversed|self|Exception|ValueError|TypeError|NameError|KeyError|IndexError|ZeroDivisionError|FileNotFoundError|AttributeError|SyntaxError|IndentationError|ModuleNotFoundError';

  const RULES = {
    python: [
      ['com', /#[^\n]*/y],
      ['str', /[rRbBfFuU]{0,2}("""[\s\S]*?"""|'''[\s\S]*?''')/y],
      ['str', /[rRbBfFuU]{0,2}("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/y],
      ['dec', /@[A-Za-z_][\w.]*/y],
      ['fn', /(?<=\b(?:def|class)\s+)[A-Za-z_]\w*/y],
      ['kw', new RegExp('\\b(?:' + PY_KW + ')\\b', 'y')],
      ['bi', new RegExp('\\b(?:' + PY_BI + ')\\b(?!\\s*=[^=])', 'y')],
      ['num', /\b\d[\d_]*(?:\.\d+)?\b/y],
      ['fn', /[A-Za-z_]\w*(?=\()/y],
      ['plain', /[A-Za-z_]\w*/y]
    ],
    shell: [
      ['com', /(?<=^|\s)#[^\n]*/my],
      ['str', /"(?:\\.|[^"\\\n])*"|'[^'\n]*'/y],
      ['fn', /(?<=^\s*)[\w.\\/:~-]+/my],
      ['attr', /(?<=\s)--?[A-Za-z][\w-]*/y],
      ['bi', /\$[A-Za-z_]\w*|\$env:[A-Za-z_]\w*/y],
      ['plain', /[\w-]+/y]
    ],
    html: [
      ['com', /<!--[\s\S]*?-->/y],
      ['kw', /\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\}/y],
      ['tag', /<\/?[A-Za-z][\w-]*|\/?>/y],
      ['attr', /(?<=<[^>]*\s)[A-Za-z_:][\w:.-]*(?=\s*=|[\s>])/y],
      ['str', /"[^"]*"|'[^']*'/y],
      ['plain', /[^<"'{]+/y]
    ],
    css: [
      ['com', /\/\*[\s\S]*?\*\//y],
      ['kw', /@[\w-]+/y],
      ['attr', /[\w-]+(?=\s*:[^:{}]*[;}])/y],
      ['str', /"[^"]*"|'[^']*'/y],
      ['num', /#[0-9a-fA-F]{3,8}\b|-?\d*\.?\d+(?:px|rem|em|%|vh|vw|s|ms|fr|ch)?/y],
      ['tag', /[.#]?[A-Za-z_][\w-]*(?=[^{};]*\{)/y],
      ['plain', /[\w-]+/y]
    ],
    sql: [
      ['com', /--[^\n]*/y],
      ['str', /'(?:''|[^'])*'/y],
      ['kw', /\b(?:SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|PRIMARY|KEY|AUTOINCREMENT|NOT|NULL|AND|OR|ORDER|BY|ASC|DESC|LIMIT|JOIN|ON|AS|INTEGER|TEXT|REAL|DROP|IF|EXISTS|FOREIGN|REFERENCES|UNIQUE|DEFAULT|LIKE|IN|GROUP|COUNT)\b/iy],
      ['num', /\b\d+(?:\.\d+)?\b/y],
      ['plain', /[A-Za-z_]\w*/y]
    ],
    javascript: [
      ['com', /\/\/[^\n]*|\/\*[\s\S]*?\*\//y],
      ['str', /`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/y],
      ['kw', /\b(?:const|let|var|function|return|if|else|for|while|of|in|new|await|async|true|false|null|undefined|class|this|import|export|from)\b/y],
      ['bi', /\b(?:document|console|window|fetch|JSON|Math)\b/y],
      ['num', /\b\d+(?:\.\d+)?\b/y],
      ['fn', /[A-Za-z_$][\w$]*(?=\()/y],
      ['plain', /[A-Za-z_$][\w$]*/y]
    ],
    json: [
      ['attr', /"(?:\\.|[^"\\])*"(?=\s*:)/y],
      ['str', /"(?:\\.|[^"\\])*"/y],
      ['kw', /\b(?:true|false|null)\b/y],
      ['num', /-?\b\d+(?:\.\d+)?\b/y]
    ],
    http: [
      ['kw', /(?<=^)(?:GET|POST|PUT|PATCH|DELETE|HTTP\/[\d.]+)/my],
      ['num', /(?<=^HTTP\/[\d.]+ )\d{3}/my],
      ['attr', /(?<=^)[A-Za-z-]+(?=:)/my],
      ['tag', /<\/?[A-Za-z][\w-]*|\/?>/y],
      ['plain', /[\w-]+/y]
    ],
    text: []
  };
  RULES.powershell = RULES.shell;
  RULES.bash = RULES.shell;
  RULES.terminal = RULES.shell;
  RULES.jinja = RULES.html;

  function tokenize(src, lang) {
    const rules = RULES[lang] || [];
    const out = [];
    let i = 0, plain = '';
    const flush = () => { if (plain) { out.push(['plain', plain]); plain = ''; } };
    while (i < src.length) {
      let matched = false;
      for (const [type, re] of rules) {
        re.lastIndex = i;
        const m = re.exec(src);
        if (m && m.index === i && m[0].length) {
          if (type === 'plain') plain += m[0];
          else { flush(); out.push([type, m[0]]); }
          i += m[0].length;
          matched = true;
          break;
        }
      }
      if (!matched) { plain += src[i]; i++; }
    }
    flush();
    return out;
  }

  /** Returns an array of HTML strings, one per line of source. */
  function highlightLines(src, lang) {
    const lines = [''];
    for (const [type, text] of tokenize(src, lang)) {
      const parts = text.split('\n');
      parts.forEach((p, idx) => {
        if (idx > 0) lines.push('');
        if (!p) return;
        lines[lines.length - 1] += type === 'plain' ? esc(p) : `<span class="tok-${type}">${esc(p)}</span>`;
      });
    }
    return lines;
  }

  window.Highlight = { highlightLines, esc, langs: Object.keys(RULES) };
})();
