export const FONT_SETS = {
  latin: {
    files: ['NotoSans-Regular.ttf', 'NotoSans-Bold.ttf', 'NotoSans-Italic.ttf', 'NotoSans-BoldItalic.ttf'],
    setup: String.raw`\defaultfontfeatures{Ligatures=TeX}
\setmainfont{NotoSans}[Path=./, Extension=.ttf, UprightFont=*-Regular, BoldFont=*-Bold, ItalicFont=*-Italic, BoldItalicFont=*-BoldItalic]
\setsansfont{NotoSans}[Path=./, Extension=.ttf, UprightFont=*-Regular, BoldFont=*-Bold, ItalicFont=*-Italic, BoldItalicFont=*-BoldItalic]`,
  },
  japanese: {
    files: ['NotoSansJP-Regular.otf', 'NotoSansJP-Bold.otf'],
    setup: String.raw`\defaultfontfeatures{Ligatures=TeX}
\setmainfont{NotoSansJP}[Path=./, Extension=.otf, UprightFont=*-Regular, BoldFont=*-Bold, ItalicFont=*-Regular, ItalicFeatures={FakeSlant=0.15}, BoldItalicFont=*-Bold, BoldItalicFeatures={FakeSlant=0.15}]
\setsansfont{NotoSansJP}[Path=./, Extension=.otf, UprightFont=*-Regular, BoldFont=*-Bold, ItalicFont=*-Regular, ItalicFeatures={FakeSlant=0.15}, BoldItalicFont=*-Bold, BoldItalicFeatures={FakeSlant=0.15}]
\XeTeXlinebreaklocale "ja"
\XeTeXlinebreakskip=0pt plus 1pt`,
  },
};

export const FLAGS = {
  GE: String.raw`\newsavebox{\flagGEbox}
\AtBeginDocument{\sbox{\flagGEbox}{\tikz[baseline=-0.05em,x=0.62em,y=0.62em]{\fill[white] (0,0) rectangle (1.5,1);\fill[red!80!black] (0.65,0) rectangle (0.85,1);\fill[red!80!black] (0,0.4) rectangle (1.5,0.6);\foreach \cx/\cy in {0.325/0.2,0.325/0.8,1.175/0.2,1.175/0.8}{\fill[red!80!black] (\cx-0.03,\cy-0.11) rectangle (\cx+0.03,\cy+0.11);\fill[red!80!black] (\cx-0.11,\cy-0.03) rectangle (\cx+0.11,\cy+0.03);}\draw[black!35,line width=0.2pt] (0,0) rectangle (1.5,1);}}%
\renewcommand*{\mobilephonesymbol}{{\small\faMobile*}~\usebox{\flagGEbox}~}}`,
};

export const ICON_FONTS = [
  'FontAwesome5Free-Solid-900.otf',
  'FontAwesome5Free-Regular-400.otf',
  'FontAwesome5Brands-Regular-400.otf',
  'academicons.otf',
];

export const THEMES = {
  classic: { label: 'Classic blue' },
  green: { label: 'Terminal green: $ + underline', color: '1E8E3E', prompt: String.raw`\$\,`, underline: true },
  green_cursor: { label: 'Terminal green: > title_', color: '1E8E3E', prompt: String.raw`>\,`, cursor: true },
  green_plain: { label: 'Terminal green: underline only', color: '1E8E3E', underline: true },
  amber: { label: 'Amber: > + underline', color: 'B36A00', prompt: String.raw`>\,`, underline: true },
  teal: { label: 'Teal: ~$ + underline', color: '15867A', prompt: String.raw`\textasciitilde\$\,`, underline: true },
  ubuntu: { label: 'Ubuntu orange: $ + underline', color: 'D9481C', prompt: String.raw`\$\,`, underline: true },
};

export function fontSetFor(lang) {
  return lang === 'ja' ? FONT_SETS.japanese : FONT_SETS.latin;
}

export function tex(text = '') {
  return String(text)
    .split(/(`[^`]*`)/)
    .map(part => part.startsWith('`') && part.endsWith('`') && part.length > 1
      ? `\\texttt{${escape(part.slice(1, -1))}}`
      : escape(part))
    .join('');
}

function escape(s) {
  return s
    .replace(/\\/g, '\u0000')
    .replace(/([&%$#_{}])/g, '\\$1')
    .replace(/~/g, '\\textasciitilde{}')
    .replace(/\^/g, '\\textasciicircum{}')
    .replace(/\u0000/g, '\\textbackslash{}');
}

export const DEFAULT_THEME = 'classic';

export function buildTex(cv, themeName = DEFAULT_THEME) {
  const p = cv.person;
  const s = cv.sections;
  const th = THEMES[themeName] ?? THEMES.classic;
  const section = title => {
    const t = tex(title);
    if (!th.prompt && !th.underline && !th.cursor) return `\\section{${t}}`;
    const body = (th.prompt ? `\\texttt{${th.prompt}}` : '') + (th.underline ? `\\underline{${t}}` : t) + (th.cursor ? '\\texttt{\\_}' : '');
    return `\\section{\\texorpdfstring{${body}}{${t}}}`;
  };
  const out = [];
  out.push(String.raw`\documentclass[10pt,a4paper,sans]{moderncv}
\moderncvstyle{classic}
\moderncvcolor{blue}
${th.color ? `\\definecolor{color1}{HTML}{${th.color}}\n` : ''}\usepackage[scale=0.9,top=0.9cm,bottom=0.9cm]{geometry}
\setlength{\hintscolumnwidth}{3.7cm}
\linespread{0.95}
\newcommand*{\cvbullet}[1]{\cvitem[0pt]{}{\small\hangindent=1.1em\hangafter=1\noindent\makebox[1.1em][l]{\color{color1}$\circ$}#1}}`);
  out.push(fontSetFor(cv.lang).setup);
  out.push('');
  out.push(`\\name{${tex(p.first)}}{${tex(p.last)}}`);
  out.push(`\\title{${tex(p.title)}}`);
  if (p.address) out.push(`\\address{${tex(p.address)}}{}{}`);
  if (p.phone_flag && FLAGS[p.phone_flag]) out.push(FLAGS[p.phone_flag]);
  if (p.phone) out.push(`\\phone[mobile]{${tex(p.phone)}}`);
  if (p.email) out.push(`\\email{${tex(p.email)}}`);
  if (p.homepage) out.push(`\\homepage{${tex(p.homepage)}}`);
  if (p.github) out.push(`\\social[github]{${tex(p.github)}}`);
  if (p.linkedin) out.push(`\\social[linkedin]{${tex(p.linkedin)}}`);
  if (p.telegram) out.push(`\\social[telegram]{${tex(p.telegram)}}`);
  out.push('', String.raw`\begin{document}`, String.raw`\makecvtitle`, '');

  out.push(section(s.summary), `\\cvitem{}{${tex(cv.summary)}}`, '');

  out.push(section(s.experience));
  if (cv.experience_note) out.push(`\\cvitem{}{{\\setlength{\\fboxsep}{5pt}\\colorbox{color1!10}{\\parbox{\\dimexpr\\linewidth-2\\fboxsep\\relax}{\\small\\color{color1!70!black}${tex(cv.experience_note)}}}}}`, '');
  for (const e of cv.experience) {
    out.push(`\\cventry{${tex(e.dates)}}{${tex(e.title)}}{${tex(e.employer)}}{${tex(e.city)}}{}{${e.bullets ? '' : tex(e.text)}}`);
    for (const b of e.bullets ?? []) out.push(`\\cvbullet{${tex(b)}}`);
    out.push('');
  }

  out.push(String.raw`\clearpage`);
  out.push(section(s.skills));
  for (const k of cv.skills) out.push(`\\cvitem{${tex(k.label)}}{${tex(k.text)}}`);
  out.push('');

  out.push(section(s.education));
  for (const e of cv.education) out.push(`\\cventry{${tex(e.dates)}}{${tex(e.title)}}{${tex(e.school)}}{${tex(e.city)}}{}{}`);
  out.push('');

  out.push(section(s.courses));
  for (const c of cv.courses) out.push(`\\cvitem{${tex(c.year)}}{${tex(c.text)}}`);
  out.push('');

  out.push(section(s.languages));
  for (const l of cv.languages) out.push(`\\cvitem{${tex(l.label)}}{${tex(l.text)}}`);
  out.push('', String.raw`\end{document}`, '');
  return out.join('\n');
}
