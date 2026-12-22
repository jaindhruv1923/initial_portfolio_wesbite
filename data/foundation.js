/* The ground of the building: what came before the first floor, and the floors built at Udaghosh.
   Digii Campus floors live in data/floors.js. Keep every line general and true; add a block or a floor by copying one.
   FOUNDATION.blocks: the skills I had before the internships. PRIOR_FLOORS: newest first, like FLOORS. */
window.FOUNDATION = {
  name: "Foundation",
  summary: "Before the first internship I was studying computer science with AI and data science, and building the tools I now use every day.",
  blocks: [
    { short: "B.Tech CSE (AI and DS)", name: "B.Tech in Computer Science (AI and Data Science)", when: "2023 to 2027", note: "BML Munjal University. Programming, databases and machine learning are the base everything else sits on." },
    { short: "Power BI", name: "Power BI", when: "June 2026", note: "Microsoft Power BI courses on Coursera: loading data, modelling it and designing a report." },
    { short: "Excel", name: "Data preparation in Excel", when: "2026", note: "Cleaning and preparing data for analysis, from the same Coursera course set." },
    { short: "SQL", name: "SQL", when: "Core tool", note: "Joins, grouping and aggregates: the tool I use most." },
    { short: "Python", name: "Python and pandas", when: "Core tool", note: "Cleaning and analysing data in code." }
  ]
};
window.PRIOR_FLOORS = [
  {
    month: "Jul to Oct 2026", short: "Jul\u2013Oct", name: "Comparing and reporting",
    summary: "I compared the opportunities I had found and turned the findings into strategy reports and recommendations.",
    learned: ["Comparing options", "Strategy reports", "Recommendations"],
    weeks: [{ when: "Jul to Oct 2026", title: "Reports and recommendations", text: "Compared study-abroad opportunities side by side and wrote up what I found and what I would recommend." }]
  },
  {
    month: "Jul to Oct 2026", short: "Jul\u2013Oct", name: "Researching options",
    summary: "My first internship was research for a social welfare society, so these floors are about finding things out, not analytics.",
    learned: ["Research", "Universities and scholarships", "Funding options"],
    weeks: [{ when: "Jul to Oct 2026", title: "Study-abroad research", text: "Researched universities, scholarships and funding to find study-abroad options for underprivileged students." }]
  }
];
