/* Internship building: one floor per month, newest first.
   Weekly update: add a week to the top of the current month's "weeks" list (or add a new floor when a month starts).
   Keep every line general: no client, dashboard or table names, no internal figures, no screenshots. */
window.FLOORS = [
  {
    month: "December 2026", short: "Dec", name: "Building dashboards",
    summary: "I moved from learning the tools to building with them: practice dashboards first, then work shaped by feedback from the team.",
    learned: ["Zoho Analytics", "Dashboard design", "Query tables", "Filters and KPIs"],
    weeks: [
      { when: "14 to 18 Dec", title: "Reworked dashboards after feedback", text: "Rebuilt a dashboard on its own tabs, with clearer names and fewer charts. Designed a metrics and insights view across the product’s modules, which the team approved." },
      { when: "7 to 11 Dec", title: "Learned how reports are built", text: "Followed how a report goes from SQL to a dashboard to the people who use it, and built my first practice dashboard in Zoho Analytics." }
    ]
  },
  {
    month: "November 2026", short: "Nov", name: "Learning the data",
    summary: "I went from reading about the product to working with its data: how reports pull from the database, and how to make the SQL fast.",
    learned: ["SQL tuning", "Reporting databases", "Prototyping", "Assessment"],
    weeks: [
      { when: "9 to 20 Nov", title: "Prototype and SQL assessment", text: "Built a prototype of the next version of the product and took a SQL assessment." },
      { when: "2 to 6 Nov", title: "Audited how reports read data", text: "Reviewed how reports read from the database and tuned slow SQL." }
    ]
  },
  {
    month: "October 2026", short: "Oct", name: "Getting started",
    summary: "I joined Digii Campus and spent the first weeks understanding the product, the people who use it and the market around it.",
    learned: ["The product", "Research", "Writing proposals"],
    weeks: [
      { when: "26 to 30 Oct", title: "Product research", text: "Compared similar campus platforms and wrote up what they do well and where Digii can improve." },
      { when: "19 to 23 Oct", title: "Student development framework", text: "Wrote a framework and proposal for tracking student development outside the classroom." },
      { when: "12 to 16 Oct", title: "Onboarding", text: "Joined the team, learned how the product and the company work, and set up my tools." }
    ]
  }
];
