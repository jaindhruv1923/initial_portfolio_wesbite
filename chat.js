// "Ask me anything": answers come only from the lists below. No server, no key, nothing leaves the page.
(() => {
const mail = 'jaindhruv1923@gmail.com';
// [keywords, answer]  Facts about Dhruv first, then general computer science and data topics.
const KB = [
 ['who is|who are you|who r u|about dhruv|about you|about yourself|introduce|tell me about him|dhruv', "Dhruv Jain is a Data Analyst Intern at Digii Campus, based in Bengaluru, finishing a B.Tech in Computer Science (AI and Data Science) at BML Munjal University. He is looking for a full-time data analyst or BI role."],
 ['hi|hello|hey|namaste', "Hi! Ask me about Dhruv, his projects, or a common SQL, data or computer science topic."],
 ['project|work done|portfolio|built', "Five projects: Profitara (retail analytics), Naukri Saaf (ghost job listing detector), KAVACH (a security gateway for AI agents), Archon Copilot (a coding assistant that answers from your own API documentation) and Grilli (a restaurant template turned into a working booking system). Ask about any one."],
 ['best project|project is the best|is the best|strongest|favourite project|flagship', "For analytics work, start with Profitara and Naukri Saaf. Both are under Projects, each with a case study."],
 ['profitara|retail|churn project|churn model|churn auc|clv|lifetime value', "Profitara is a retail analytics platform with a 13-page dashboard on a synthetic dataset of 10,000 lines and 4,918 orders. Its models are trained on the public UCI Online Retail data (541,909 transactions). The churn model reaches an AUC of 0.76 on future data, against 0.66 for a simple recency rule. K-Means finds 4 segments, and 702 Champions (16% of customers) bring about 64% of revenue. The lifetime-value model has an R squared of only about 0.09, and the case study says so."],
 ['win back|winback|win-back', "In a simulation (not a live campaign) the win-back policy earned +₹84,964, while random contact lost ₹2,264. Each contact was costed at ₹590, and the UK retail data was converted at ₹118 per pound."],
 ['naukri|ghost job|saaf|job listing|extension', "Naukri Saaf scores whether a job listing is likely a ghost posting. It covers 2,851 listings from LinkedIn, Indeed and Glassdoor. 29.3% are flagged as likely ghosts from rule-based warning signs. The labels come from rules, not people, so the scores are estimates. Of 5 models, gradient boosting led with an AUC of 0.72 on later listings. It has SHAP explanations, a FastAPI service, a Chrome extension, an 8-page Power BI report and 30 tests."],
 ['kavach|guardrail|agent security|gateway', "KAVACH is a security gateway for AI agents. It blocks personal data and secrets, and it stops prompt injection."],
 ['archon|copilot', "Archon Copilot is a coding assistant that answers from your own API documentation. It uses hybrid search plus a reranker, and a local model writes the answer from what it finds."],
 ['grilli|restaurant|reservation|booking', "Grilli turns a restaurant template into a working booking system: a REST API, a database and clear booking messages. It does not check for double bookings yet."],
 ['digii|current job|current role|currently', "Dhruv is a Data Analyst Intern at Digii Campus, a platform colleges use for admissions, attendance, exams and campus operations, from October 2026. He writes SQL reports in Apache Superset, builds dashboards in Zoho Analytics, checks numbers against the source before sharing, and works with product and engineering teams. Client and internal details stay private."],
 ['udaghosh|research intern|strategy intern|ngo', "Dhruv was a Research and Strategy Intern at Udaghosh Social Welfare Society from July to October 2026."],
 ['experience|internship|worked', "Two internships: Data Analyst Intern at Digii Campus (October 2026 to now) and Research and Strategy Intern at Udaghosh Social Welfare Society (July to October 2026)."],
 ['strength|good at|best at|storytelling|story telling|soft skill', "Dhruv is good at telling the story behind the numbers, checking claims before making them, asking data clear questions in SQL, building screens people can use, explaining technical work simply and turning feedback into changes. The What I’m good at section links proof for each."],
 ['skill|tech stack|tool|technology|know|language', "SQL (MySQL, PostgreSQL, Trino, DuckDB, CTEs, window functions), Power BI, Apache Superset, Zoho Analytics, Python (pandas, scikit-learn, SHAP), FastAPI, Streamlit and Git."],
 ['relocation|relocate|location|which city|where are you|where do you (live|stay)|based in|willing to move|open to move', "Dhruv is based in Bengaluru and is looking for roles in Delhi NCR, Gurugram or Bengaluru."],
 ['education|college|university|degree|study|bml|btech|graduat', "B.Tech in Computer Science (AI and Data Science), BML Munjal University, 2023 to 2027."],
 ['certificate|certification|coursera|pl-300|pl300', "Dhruv has taken Microsoft Power BI courses on Coursera (2026). He is studying for the PL-300 exam and plans to sit it in early spring 2027."],
 ['mistake|correction|leak|0.91', "In Profitara the churn model first scored an AUC of 0.91, but that was a leak: the label was built from the same recency data the model used. The honest figure on future data is 0.76. The Corrections section explains it."],
 ['hire|full time|full-time|available|looking for|open to|job|role', "Dhruv is looking for a full-time data analyst or BI role in Delhi NCR, Gurugram or Bengaluru. Email " + mail + " to talk."],
 ['contact|email|reach|linkedin|github|resume|cv', "Email " + mail + ". LinkedIn, GitHub and the resume are in the Contact section at the bottom."],
 ['join|inner join|left join', "A join combines rows from two tables on a matching column. INNER keeps only matches, LEFT keeps every left row, RIGHT every right row, and FULL keeps both sides."],
 ['where and having|having|group by', "WHERE filters rows before grouping. HAVING filters groups after GROUP BY, so it can use totals such as COUNT or SUM."],
 ['window function|row_number|rank', "A window function calculates across related rows without collapsing them, for example SUM(x) OVER (PARTITION BY y). ROW_NUMBER and RANK are common ones."],
 ['cte|common table expression|subquery', "A CTE is a named temporary result written with WITH. It makes a long query easier to read than nested subqueries."],
 ['union', "UNION stacks two result sets and removes duplicates. UNION ALL keeps them and is faster."],
 ['normalization|normalisation|normal form', "Normalization organises tables to cut repeated data. 1NF: single values per cell. 2NF: no partial dependency on a key. 3NF: no dependency between non-key columns."],
 ['primary key|foreign key', "A primary key uniquely identifies a row. A foreign key points to a primary key in another table and links the two."],
 ['index|indexing', "An index is a lookup structure that makes reads faster, at the cost of extra storage and slower writes."],
 ['acid|transaction', "ACID means Atomicity (all or nothing), Consistency (rules hold), Isolation (transactions don't disturb each other) and Durability (saved data stays saved)."],
 ['nosql|sql vs|mongodb', "SQL databases use tables with a fixed schema and joins. NoSQL ones such as MongoDB store flexible documents and scale out more easily."],
 ['dbms|database|sql', "A database stores data, a DBMS is the software that manages it, and SQL is the language used to query it."],
 ['etl|data pipeline|elt', "ETL means Extract, Transform, Load: take data from sources, clean and reshape it, then store it for analysis."],
 ['data warehouse|data lake|olap|oltp', "OLTP databases run daily transactions. A data warehouse (OLAP) is built for analysis over history. A data lake keeps raw files of any shape."],
 ['data analyst|data analysis|eda', "A data analyst cleans data, explores it (EDA), builds reports and dashboards, and explains what the numbers mean for a decision."],
 ['rfm|segmentation', "RFM groups customers by Recency (last purchase), Frequency (how often) and Monetary value (how much)."],
 ['churn', "Churn is the share of customers who stop buying or cancel in a period. A churn model estimates who is likely to leave."],
 ['auc|roc|precision|recall|f1', "Precision is how many flagged items are right, recall is how many real ones were found, F1 balances them, and AUC shows how well a model ranks positives above negatives."],
 ['shap|explainab', "SHAP shows how much each feature pushed a model's prediction up or down."],
 ['overfit|underfit', "Overfitting means a model memorises training data and does badly on new data. Underfitting means it is too simple to learn the pattern."],
 ['supervised|unsupervised|machine learning|ml', "Machine learning finds patterns in data. Supervised learning uses labelled examples (classification, regression). Unsupervised finds structure without labels (clustering)."],
 ['llm|large language model|artificial intelligence|ai', "AI is software doing tasks that need judgement. A large language model is one kind, trained on lots of text to predict the next words."],
 ['rag|retrieval|vector', "RAG (retrieval augmented generation) first finds relevant documents, often with a vector database, then asks a language model to answer from them."],
 ['array|linked list', "An array gives instant access by position but costly inserts in the middle. A linked list inserts cheaply but must be walked to find an item."],
 ['stack|queue', "A stack is last in, first out. A queue is first in, first out."],
 ['hash|hashmap|dictionary', "A hash table maps keys to values with average constant-time lookup. Collisions happen when two keys land in the same slot."],
 ['binary search', "Binary search halves a sorted list each step, so it takes O(log n) time."],
 ['big o|time complexity|complexity', "Big O describes how time or memory grows with input size, for example O(1), O(log n), O(n), O(n log n), O(n squared)."],
 ['sort|merge sort|quick sort', "Merge sort is always O(n log n) but needs extra memory. Quick sort is usually O(n log n), O(n squared) at worst, and sorts in place."],
 ['oop|object oriented|inheritance|polymorphism|encapsulation', "OOP organises code into objects. Its main ideas are encapsulation, abstraction, inheritance and polymorphism."],
 ['process|thread', "A process is a running program with its own memory. Threads are parts of a process that share that memory."],
 ['deadlock', "A deadlock is when tasks wait on each other forever. It needs mutual exclusion, hold and wait, no preemption and circular wait."],
 ['operating system', "An operating system manages hardware, memory, processes and files for other programs."],
 ['tcp|udp', "TCP is reliable and ordered. UDP is faster with no delivery guarantee, useful for video and games."],
 ['http|https|dns|network', "HTTP is how browsers ask servers for pages, HTTPS adds encryption, and DNS turns a site name into an address."],
 ['api|rest', "An API lets programs talk to each other. REST APIs use web addresses with actions like GET, POST, PUT and DELETE."],
 ['git|version control', "Git tracks changes to code so you can go back, branch and work with others. GitHub hosts Git repositories online."],
 ['list and tuple|tuple|python', "Python is a readable general-purpose language. A list can be changed after creation, a tuple cannot."],
 ['pandas|numpy', "NumPy handles fast numeric arrays. Pandas builds on it with tables (DataFrames) for cleaning and analysing data."],
 ['docker|container|cloud', "A container such as Docker packages an app with what it needs so it runs the same anywhere. Cloud means renting that computing over the internet."],
];
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const NAMED = /^(profitara|naukri|kavach|archon|grilli|digii|udaghosh|win back|mistake)\|/;
const rules = KB.map(([keys, a], i) => ({a, i, boost: NAMED.test(keys) ? 100 : 0, keys: keys.split('|').map(k => ({k, n: k.length,
  re: new RegExp('(^| )' + esc(k) + (/explainab|graduat|overfit|underfit/.test(k) ? '' : '(s|es)?( |$)'))}))}));
const ABOUT_ME = KB.findIndex(([keys]) => keys.startsWith('join|'));
// tolerate one wrong, missing, extra or swapped letter
function near(a, b) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
const VOCAB = [...new Set(KB.flatMap(([keys]) => keys.split(/[| ]/)).filter(w => w.length >= 5))];
const fix = w => w.length < 5 || VOCAB.includes(w) || VOCAB.includes(w.replace(/s$/, '')) ? w : VOCAB.find(v => near(w, v)) || w;
function answer(q) {
  const text = q.toLowerCase().replace(/[^a-z0-9_. -]/g, ' ').split(/\s+/).filter(Boolean).map(fix).join(' ');
  const find = list => {
    let best, top = 0;
    for (const r of list) {
      const hit = r.keys.reduce((s, k) => s + (k.re.test(text) ? k.n : 0), 0);
      if (hit && hit + r.boost > top) { top = hit + r.boost; best = r; }
    }
    return best;
  };
  const aboutHim = /(^| )(he|his|him|dhruv|you|your)( |$)/.test(text);
  const best = (aboutHim && find(rules.slice(0, ABOUT_ME))) || find(rules);
  return best ? best.a : "I don't have an answer for that. I cover Dhruv, his projects and common SQL and computer science topics. For anything else, email " + mail + ".";
}

const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const log = el('div', {className: 'ask-log'}); log.setAttribute('aria-live', 'polite');
const input = el('input', {placeholder: 'Type a question', maxLength: 600, autocomplete: 'off'}); input.setAttribute('aria-label', 'Your question');
const form = el('form', {}, input, el('button', {textContent: 'Ask'}));
const chips = el('div', {className: 'ask-chips'}, ...['Who is Dhruv?', 'What projects has he built?', 'Which skills does he have?', 'Is he open to full-time roles?', 'What is a SQL join?']
  .map(q => el('button', {type: 'button', textContent: q, onclick: () => ask(q)})));
const close = el('button', {type: 'button', textContent: 'Close', className: 'ask-close'});
const panel = el('div', {className: 'ask-panel', id: 'ask-panel', hidden: true},
  el('div', {className: 'ask-head'}, el('strong', {textContent: 'Ask me anything'}), close), log, chips, form);
panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Ask me anything');
const open = el('button', {type: 'button', className: 'ask-open', textContent: 'Ask me anything'}); open.setAttribute('aria-controls', 'ask-panel'); open.setAttribute('aria-expanded', 'false');
const say = (who, text) => { const p = el('p', {className: who, textContent: text}); log.append(p); return p; };
function ask(q) {
  q = q.trim(); if (!q) return;
  const mine = say('me', q); say('bot', answer(q));
  log.scrollTop = mine.offsetTop - log.offsetTop - 12;
}
function show(on) { panel.hidden = !on; open.hidden = on; open.setAttribute('aria-expanded', on); (on ? input : open).focus(); }
open.onclick = () => show(true); close.onclick = () => show(false);
panel.onkeydown = e => { if (e.key === 'Escape') show(false); };
form.onsubmit = e => { e.preventDefault(); ask(input.value); input.value = ''; };
say('bot', 'Ask me anything about Dhruv, his projects, or a common SQL or computer science topic. Answers are pre-written, so nothing is sent anywhere.');
document.body.append(open, panel);
document.querySelectorAll('[data-ask]').forEach(a => a.onclick = e => { e.preventDefault(); show(true); });
window.askDhruv = answer;
})();
