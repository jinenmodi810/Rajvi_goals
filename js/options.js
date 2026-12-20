// Researched Dec 2026 from the linked pages. Used by the "Best Options" and "Scholarships" tabs.
// due = date offered as a timeline reminder (leave "" if the college has not published one).
window.OPTIONS = {
  paths: [
    { name: "Mental health counselor", pay: "$59,190", growth: "+17% jobs by 2034", src: "https://www.bls.gov/ooh/community-and-social-service/substance-abuse-behavioral-disorder-and-mental-health-counselors.htm",
      fit: "Closest to her counseling internships. The fastest-growing path here.", need: "A counseling master's (usually about 60 credits), then a state license.", study: "Clinical Mental Health Counseling, Clinical Psychology MA" },
    { name: "Social & community service manager", pay: "$80,390", growth: "+7% jobs by 2035", src: "https://www.bls.gov/ooh/management/social-and-community-service-managers.htm",
      fit: "Builds on her NGO work. Runs programs for families, women and communities.", need: "No counseling license. Employers usually want some work experience first.", study: "DePaul Community Psychology, Loyola Applied Social Psychology" },
    { name: "School & career counselor", pay: "$64,330", growth: "+3% jobs by 2035", src: "https://www.bls.gov/ooh/community-and-social-service/school-and-career-counselors.htm",
      fit: "Uses her school counseling experience directly.", need: "A school counseling master's and a state credential for public schools.", study: "School Counseling" },
    { name: "Rehabilitation & addiction counselor", pay: "$46,110", growth: "+1% jobs by 2034", src: "https://www.bls.gov/ooh/community-and-social-service/rehabilitation-counselors.htm",
      fit: "A direct match with her rehabilitation counseling internship. Addiction counselors are counted in the faster-growing mental health group.", need: "A rehabilitation or addiction counseling course, then a state or national credential.", study: "Rehabilitation Counseling, Clinical Counseling" },
    { name: "Workplace & HR psychology", pay: "", growth: "Often a STEM course", src: "https://www.bls.gov/ooh/life-physical-and-social-science/psychologists.htm",
      fit: "Psychology used in companies: hiring, training, wellbeing. A good choice if she enjoys data.", need: "No clinical license for HR and people-analytics jobs. Needs statistics.", study: "Industrial-Organizational Psychology" },
    { name: "Psychology research", pay: "", growth: "Often a STEM course", src: "https://mapss.uchicago.edu/apply/application-requirements",
      fit: "Builds on her MA dissertation. Opens research jobs and a funded PhD.", need: "Statistics and research methods.", study: "UChicago MAPSS Psychology, DePaul Research Psychology" }
  ],

  courses: [
    { group: "Final shortlist", tone: "green", note: "The plan is to add a new professional skill, not repeat a general psychology master's. UIC and Roosevelt come first. Living, insurance and books are extra.", items: [
      { college: "1 · University of Illinois Chicago", place: "Chicago · First choice", name: "MS Business Analytics", price: "$43,530", priceNote: "UIC's 2026-27 international tuition and fees estimate for one academic year. UIC adds $20,116 living and $1,599 books: $65,245 in all.", stem: "YES", length: "32 credits, 1–2 years", deadline: "Ask UIC – international date not published", due: "",
        fit: "She already knows Python, SQL and statistics. This opens the widest range of industries.", jobs: "Business analyst, data analyst, BI analyst, customer insights",
        need: "3.0 GPA, recommendation letters, personal statement. Confirm the calculus and regression requirement.", tip: "Prerequisite courses do not count toward the 32 credits. Ask which ones she needs, because a second year raises the cost.", url: "https://business.uic.edu/graduate/degrees/master-science-business-analytics" },
      { college: "2 · Roosevelt University", place: "Downtown Chicago · Best budget fit", name: "MA Industrial/Organizational Psychology", price: "$35,820", priceNote: "36 credits × $995 (2026-27 rate), plus fees", stem: "YES", length: "2 years, in person", deadline: "Fall: ask. Spring priority: Dec 15", due: "",
        fit: "The natural next step from her MA, with advanced statistics and research methods.", jobs: "People analytics, HR analytics, talent management, consulting",
        need: "3.0 GPA, 18 undergraduate psychology credits including statistics and research methods, letter of intent, $40 fee.", tip: "Ask Roosevelt to check her transcripts against the psychology prerequisites before applying.", url: "https://www.roosevelt.edu/masters-industrialorganizational-psychology-ma" },
      { college: "3 · DePaul University", place: "Chicago · With a scholarship", name: "MS Human-Computer Interaction", price: "$48,144+", priceNote: "48 quarter hours × $1,003 (2026-27 rate). Up to 16 introductory hours may be added.", stem: "YES", length: "48–64 quarter hours", deadline: "See college page", due: "",
        fit: "Combines psychology, user behaviour, research design and technology.", jobs: "UX researcher, usability specialist, product researcher",
        need: "See the admission page. Introductory courses can be waived with suitable coursework or experience.", tip: "International students with a 3.0+ GPA are considered for $6,000–$9,000 with no extra form.", url: "https://www.depaul.edu/academics/programs/ms-in-human-computer-interaction" },
      { college: "4 · Illinois Tech", place: "Chicago · Only with a scholarship", name: "MS People Analytics", price: "≈ $63,525", priceNote: "33 credits × $1,925", stem: "Ask", length: "2 years, internship included", deadline: "Feb 15, 2027 (priority), May 1 final", due: "2027-02-15",
        fit: "Psychology, data science and machine learning in one course.", jobs: "People analytics analyst, workforce analyst",
        need: "CS 201 and CS 401, or equivalent courses with an A grade.", tip: "Knowing Python and SQL may not meet the CS requirement. Ask before paying the application fee.", url: "https://www.iit.edu/academics/programs/people-analytics-ms" }
    ] },
    { group: "Counselor license route", tone: "amber", note: "The alternative if she decides to stay in counseling. These Chicago courses prepare her to become a licensed counselor. Lowest tuition first; student fees and living are extra.", items: [
      { college: "Chicago State University", place: "South Side, Chicago", name: "MA Counseling (Clinical Mental Health)", price: "≈ $44,160", priceNote: "60 credits × $736 (2026-27 non-resident rate)", stem: "No", length: "About 60 credits", deadline: "Jul 15, 2027 – confirm", due: "2027-07-15",
        fit: "The lowest counseling tuition found in the city, with a late deadline.", jobs: "Licensed counselor, community mental health",
        need: "Online application and a credential evaluation of her Indian degrees.", tip: "Ask for the current credit total, CACREP status and whether it can issue an I-20 for this course.", url: "https://csu.edu/graduateschool/graduateadmissions/applications/MA_counseling.htm" },
      { college: "Northeastern Illinois University", place: "North Side, Chicago", name: "MA Clinical Mental Health or Rehabilitation Counseling", price: "≈ $64,907", priceNote: "60 credits × $1,081.78 (2026-27 international counseling rate)", stem: "No", length: "60 credits, fall start", deadline: "Feb 1, 2027", due: "2027-02-01",
        fit: "A public university with a rehabilitation counseling option that matches her internship.", jobs: "Licensed counselor, rehabilitation counselor",
        need: "Complete online application by Feb 1. Includes a 600-hour internship.", tip: "CACREP-accredited. Email counsedu@neiu.edu to confirm the international checklist.", url: "https://catalog.neiu.edu/education/counselor-education/master-arts-clinical-mental-health-counseling/" },
      { college: "Loyola University Chicago", place: "Chicago", name: "MEd Community Counseling", price: "$66,900", priceNote: "60 credits × $1,115 (2026-27 rate)", stem: "No", length: "2 years, fall start", deadline: "Feb 1, 2027", due: "2027-02-01",
        fit: "Her rehabilitation, school counseling and social-justice work suit Loyola's mission.", jobs: "Licensed counselor, community agencies",
        need: "See the Programs tab for tests and documents.", tip: "Ask the School of Education about merit awards and assistantships.", url: "https://www.luc.edu/education/" },
      { college: "DePaul University", place: "Chicago", name: "MA / MEd Clinical Mental Health Counseling", price: "$66,960", priceNote: "90 quarter hours × $744 (2025-26 rate)", stem: "No", length: "About 3 years", deadline: "Feb 15, 2027 (early), Apr 15 final", due: "2027-02-15",
        fit: "Admission includes an interview, where her school and rehabilitation work are strong stories.", jobs: "Licensed counselor, schools and agencies",
        need: "Interview; $75 application fee.", tip: "Ask the College of Education about assistantships.", url: "https://www.depaul.edu/academics/programs/counseling-mamed/admission-requirements" },
      { college: "Roosevelt University", place: "Downtown Chicago", name: "MA Clinical Psychology (Counseling Practice)", price: "$72,300", priceNote: "60 credits × $1,205 (2026-27 rate)", stem: "No", length: "2 years", deadline: "Jun 1, 2027", due: "2027-06-01",
        fit: "Stays in clinical psychology, with a later deadline and a spring start as backup.", jobs: "Licensed counselor, clinics",
        need: "See the Programs tab for tests and documents.", tip: "Spring 2028 priority date is Nov 1, 2027.", url: "https://www.roosevelt.edu/" }
    ] },
    { group: "Other STEM courses", tone: "blue", note: "The colleges list these as STEM, which can mean up to 3 years of work permission after study instead of 1.", items: [
      { college: "University of Chicago", place: "Hyde Park, Chicago", name: "MA Social Sciences (MAPSS), Psychology", price: "$67,200", priceNote: "for the full 1-year course, before aid. Merit aid runs from partial to full tuition.", stem: "YES", length: "1 year", deadline: "Jan 7, 2027 (Round 1), Jun 1 (Round 2)", due: "2027-01-07",
        fit: "Her MA dissertation is the key strength here. One year also means only one year of living costs.", jobs: "Research coordinator, research analyst, PhD",
        need: "IELTS 7.0 in every section, research statement, psychology writing sample, 3 recommenders.", tip: "She can apply before her IELTS score is ready. Ask for aid in the application.", url: "https://mapss.uchicago.edu/apply/application-requirements" },
      { college: "Illinois Tech", place: "Chicago", name: "MS Industrial-Organizational Psychology", price: "≈ $69,300", priceNote: "36 credits × $1,925; confirm credits", stem: "YES", length: "2 years, fall start", deadline: "Feb 15, 2027 (priority)", due: "2027-02-15",
        fit: "Psychology used at work: hiring, training and wellbeing.", jobs: "HR specialist, talent analyst, training and development",
        need: "Statistics background; $100 application fee.", tip: "Ask for a merit scholarship when applying.", url: "https://catalog.iit.edu/graduate/colleges/science-letters/psychology/" },
      { college: "DePaul University", place: "Lincoln Park, Chicago", name: "MS Research Psychology", price: "$852 per credit", priceNote: "2026-27 rate per quarter hour. Ask for total credits.", stem: "YES", length: "About 2 years", deadline: "Apr 20, 2027", due: "2027-04-20",
        fit: "Builds on her dissertation and gives more time to prepare.", jobs: "Research coordinator, research analyst, PhD",
        need: "IELTS 7.0; research methods and statistics.", tip: "Review starts April 1, so apply in March.", url: "https://www.depaul.edu/" },
      { college: "The Chicago School", place: "Downtown Chicago", name: "MA Industrial & Organizational Psychology", price: "$1,509 per credit", priceNote: "Ask for total credits.", stem: "YES", length: "About 2 years", deadline: "Rolling – apply early", due: "",
        fit: "A flexible deadline and a practical, career-focused course.", jobs: "HR specialist, recruitment, training",
        need: "See the Programs tab for tests and documents.", tip: "Contact international@thechicagoschool.edu about scholarships.", url: "https://www.thechicagoschool.edu/" },
      { college: "Elmhurst University", place: "Elmhurst, west suburbs (Metra to Chicago)", name: "MS Industrial/Organizational Psychology", price: "$33,120", priceNote: "36 semester hours × $920, plus $300 fee each fall & spring. F-1 students get up to $5,000 off on admission.", stem: "YES", length: "2 years, evening classes", deadline: "Priority Jun 1, 2027 · final Aug 1", due: "2027-06-01",
        fit: "Lowest I/O tuition on the list, and STEM, so up to 3 years of work after study.", jobs: "HR analyst, talent development, people analytics, consulting",
        need: "Prerequisites: Intro Psychology, Statistics, Research Methods and Intro to I/O (Elmhurst teaches Intro to I/O every summer). IELTS 6.5.", tip: "Classes are in the evening. Ask admit@elmhurst.edu how the full-time F-1 course load works and whether a spring start is possible.", url: "https://www.elmhurst.edu/academics/departments/psychology/programs/industrial-organizational-psychology/" }
    ] }
  ],

  starting: {
    note: "Pay in the Chicago area, from May 2025 US government data. Starting pay is the 10th to 25th percentile for all workers, the closest official guide to a fresher's pay. It is before tax and not a guaranteed offer.",
    routes: [
      { name: "Social and abnormal psychology", tone: "blue", summary: "$36,000–$48,000 to start", need: "Support and research jobs usually need no license. Check each job post.",
        jobs: [["Social and human service assistant", "$36,020–$40,330", "$47,180", "21-1093.00"], ["Psychiatric technician", "$38,420–$39,760", "$46,060", "29-2053.00"], ["Community health worker", "$42,220–$46,000", "$49,750", "21-1094.00"], ["Social science research assistant", "$37,400–$47,720", "$64,890", "19-4061.00"]] },
      { name: "Clinical psychology", tone: "amber", summary: "$43,000–$48,000 to start as a counselor", need: "Counselor: a US-style counseling master's and an Illinois license. Clinical psychologist: usually a PhD or PsyD.",
        jobs: [["Mental health counselor", "$43,010–$47,770", "$61,600", "21-1014.00"], ["Clinical psychologist (after a doctorate)", "See middle pay", "$85,390", "19-3033.00"]] },
      { name: "Business analytics", tone: "green", summary: "$50,000–$85,000 to start", need: "No license. Needs Python, SQL, statistics and a portfolio. Study at UIC, or UChicago's MS in Applied Data Science ($81,960 tuition, STEM).",
        jobs: [["Market research / customer insights analyst", "$49,910–$62,160", "$80,400", "13-1161.00"], ["Business / management analyst", "$60,760–$81,580", "$105,090", "13-1111.00"], ["Data or business intelligence analyst", "$70,740–$84,600", "$107,640", "15-2051.01"]] }
    ]
  },
  targets: {
    note: "Planning ranges for early-career jobs in the Chicago area, from Rajvi's career plan. They are not official figures or guaranteed offers.",
    jobs: [["Business analyst", "$65,000–$90,000"], ["People analytics analyst", "$65,000–$90,000"], ["Data analyst", "$65,000–$95,000"], ["Business intelligence analyst", "$70,000–$100,000"], ["Product / customer insights analyst", "$70,000–$100,000"], ["UX researcher (competitive)", "$75,000–$105,000"]],
    projects: [["People analytics", "Predict employee attrition with Python, SQL and statistical models.", "People analytics or workforce analyst"], ["UX research", "Run user interviews and usability tests, then analyse behaviour patterns.", "UX researcher, user research analyst"], ["Customer behaviour", "Study purchases, customer segments and retention.", "Business or customer insights analyst"]]
  },
  stemCheck: ["What exact six-digit CIP code will be on the I-20?", "Is that code on the current DHS STEM list?", "Will Fall 2027 international students qualify for the 24-month STEM OPT extension?", "Will the university confirm this in writing?"],

  scholarships: [
    { group: "Apply before college admission", tone: "green", note: "She can apply as soon as these open, while waiting for college decisions. Get the documents ready now. All three are loan scholarships: the money is paid back after the course, on very easy terms.", items: [
      { name: "Narotam Sekhsaria Foundation", type: "Interest-free loan", amount: "Decided per student", when: "Opens Jan 4, closes Mar 15, 2027", due: "2027-03-15", who: "Indian, living in India, under 30 on Jan 31, 2027. For top-ranking institutions.", how: "₹500 registration. Interviews April–June. Repayment starts one year after the course ends.", check: "Ask if she can apply when she already has a master's.", url: "https://pg.nsfoundation.co.in/final-call/" },
      { name: "J.N. Tata Endowment", type: "Loan at 2% simple interest", amount: "Up to ₹20 lakh", when: "Expected Jan–Mar 2027 (last year: Jan 5 – Mar 29)", due: "2027-03-25", who: "Indian graduates with 60%+ average. Psychology and Counselling are both listed subjects.", how: "Online form, aptitude test in April, interview May–June, results mid-July.", check: "2027 dates are not announced yet. Check the site from early January.", url: "https://jntataendowment.org/" },
      { name: "K.C. Mahindra Scholarship", type: "Interest-free loan", amount: "Up to ₹10 lakh (top 3), ₹5 lakh others", when: "Expected by late April 2027 (last year: Apr 30)", due: "2027-04-25", who: "Indian citizen with a first-class degree. At least 50 awards a year.", how: "No fee. One recommendation letter, a 500–600 word SOP and a guarantor. Interviews in July.", check: "2027 dates are not announced yet.", url: "https://www.kcmet.org/what-we-do-Scholarship-Grants.aspx" }
    ] },
    { group: "Start now, finish after the offer", tone: "blue", note: "Prepare early. These need an admission offer before the money is confirmed.", items: [
      { name: "Rotary Global Grant", type: "Grant – no repayment", amount: "About $30,000 or more", when: "Set by each local club", due: "2027-01-10", dueText: "Contact local Rotary club about a Global Grant scholarship", who: "Full-time graduate study that fits a Rotary focus area, such as peace, health or community development.", how: "Apply through a local Rotary club and district, not directly to the Foundation.", check: "Clubs need months, so contact one in January.", url: "https://www.rotary.org/our-programs/scholarships" },
      { name: "Inlaks Shivdasani Scholarship", type: "Scholarship", amount: "Reported up to $120,000", when: "Mid-Feb to Mar 31, 2027", due: "2027-03-31", who: "Indian passport holder living in India, about 30 or under. Very competitive.", how: "Needs an admission offer before applying, so choose a college that decides by March.", check: "Confirm age limit, subjects and dates on the official site.", url: "https://www.inlaksfoundation.org/opportunities/" },
      { name: "Maharashtra Foreign Scholarship (EWS)", type: "Government scholarship", amount: "See official notice", when: "Last round: June–July 2026", due: "2027-06-15", who: "Maharashtra domicile, open category (EWS), 55%+, up to age 35. Only universities in the QS world top 200.", how: "Online on the state portal. 40 places a year.", check: "Family income limit applies (reported ₹8 lakh). UChicago and Northwestern are the likely matches.", url: "https://fs.maharashtra.gov.in/" }
    ] },
    { group: "Comes with the college application", tone: "amber", note: "No separate search needed. Ask for these when applying.", items: [
      { name: "Northwestern Clinical Psychology MA", type: "Automatic scholarship", amount: "45% of tuition", when: "With the Feb 1 application", due: "", who: "Every admitted student.", how: "Nothing extra to send.", check: "Confirm it still applies for Fall 2027.", url: "https://www.psychiatry.northwestern.edu/education/clinical-psychology-ma.html" },
      { name: "DePaul CDM Graduate Presidential Scholarship", type: "International students only", amount: "$6,000–$9,000", when: "With the application", due: "", who: "New international students in listed courses, including Human-Computer Interaction, with a 3.0+ GPA.", how: "No separate form. Awarded at admission and paid over six terms.", check: "Cannot be combined with other DePaul awards.", url: "https://cdm.depaul.edu/admission-and-aid/tuitionandfinancialaid" },
      { name: "UChicago MAPSS merit aid", type: "Merit scholarship", amount: "Partial to full tuition", when: "With the application", due: "", who: "Applicants who ask for aid.", how: "Request aid in the application. A strong writing sample helps.", check: "Confirm this year's aid deadline.", url: "https://mapss.uchicago.edu/apply/application-requirements" },
      { name: "Adler Entrance Merit Scholarship", type: "Merit scholarship", amount: "Ask admissions", when: "With the Feb 1 priority application", due: "", who: "Strong first-year students on the Chicago campus.", how: "Ask admissions how she is considered.", check: "Confirm it is open to international students.", url: "https://www.adler.edu/" }
    ] },
    { group: "Keep for the next round", tone: "grey", note: "Not open for Fall 2027, but useful for the Spring 2028 plan or later.", items: [
      { name: "P.E.O. International Peace Scholarship", type: "Grant – no repayment", amount: "Up to $12,500 a year", when: "Opens Sep 15, 2027 (expected)", due: "2027-09-15", who: "Women from outside the US and Canada in graduate study there.", how: "Send the short eligibility form first.", check: "The 2027-28 form closed on Dec 15, 2026.", url: "https://www.peointernational.org/resource/ips-application-calendar/" },
      { name: "Fulbright-Nehru Master's", type: "Fellowship – no repayment", amount: "See USIEF", when: "Usually closes in May", due: "", who: "Needs 3 years of full-time paid work experience. Fields include public health and women's studies.", how: "Apply about a year before the course starts.", check: "Internships normally do not count as paid full-time work.", url: "https://www.usief.org.in/" }
    ] }
  ],
  skip: "AAUW International Fellowship: many websites suggest it, but its master's award is only for a first master's degree, so she is not eligible."
};

// Shown on the last tab. This site is public: do not add a surname, phone, email, address or marks here.
window.ABOUT = {
  name: "Rajvi",
  line: "Psychology graduate student from Mumbai with hands-on counseling experience and Python, SQL and statistics skills, planning a master's in Chicago for Fall 2027.",
  education: [
    ["MA Applied Psychology", "University of Mumbai, 2024–2026", "Includes a dissertation. Final results awaited."],
    ["BA Psychology", "B.K. Shroff College of Arts & M.H. Shroff College of Commerce (Autonomous), from 2021", "Grade: 8.26. A 3-year degree, completed before the MA."],
    ["HSC, Arts (Class 12)", "B.K. Shroff College of Arts & M.H. Shroff College of Commerce, 2020–2021", "Grade: 82.33"]
  ],
  coursework: [
    ["Semester 1", ["Personality Psychology", "Cognition and Emotion", "Neuropsychology", "Statistics for Psychology", "Community and Social Psychology", "Research Methodology in Psychology"]],
    ["Semester 2", ["Psychological Testing", "Psychometrics practical: created her own scales", "Evolutionary Psychology", "Social Foundations of Human Behaviour"]],
    ["Semester 3", ["Legal Psychology: Perspectives and Praxis", "Data Learning and Machine Learning Applications in Psychology", "Intervention Systems and Skills in Psychology", "Biological Basis of Human Behaviour"]],
    ["Semester 4", ["Critical and Theoretical Psychology", "Human Resource Management", "Cultural Psychology", "Social Problems: Skills and Intervention"]]
  ],
  links: [
    ["Business analytics", "Statistics, research methodology, data and machine learning"],
    ["Industrial-organizational psychology", "Psychometrics, psychological testing, human resource management"],
    ["Social and clinical psychology", "Social, community and cultural psychology, neuropsychology, intervention skills"]
  ],
  experience: [
    ["Rehabilitation counseling", "The Kripa Foundation", "Helps with rehabilitation and clinical counseling courses."],
    ["School counseling", "St. Catherine of Siena School and Orphanage", "Helps with school, child and community counseling courses."],
    ["Internship", "Men Against Violence & Abuse (MAVA)", "Helps with community psychology and social-justice focused colleges."],
    ["Psychotherapy observership", "KD Hospital", "Helps with clinical psychology courses that ask for clinical exposure."]
  ],
  skills: ["Python", "SQL", "Statistics", "Machine learning in psychology", "Research methods", "Psychological testing", "Scale creation", "Counseling"],
  strengths: "She combines psychology, analytics and technology: she understands people and can work with data.",
  goals: ["Study business analytics or industrial-organizational psychology in Chicago", "Start in Fall 2027, with Spring 2028 as backup", "IELTS Academic 7.0 overall and in each band", "Build a portfolio of 2–3 analytics projects before applying"]
};

// Brochures and course details for the Best Options cards (keyed by college|name).
window.OPTIONS.brochureFor = {
  "1 · University of Illinois Chicago|MS Business Analytics": [
    {
      "label": "Course page",
      "url": "https://business.uic.edu/graduate/degrees/master-science-business-analytics"
    },
    {
      "label": "Course catalog (PDF)",
      "url": "https://catalog.uic.edu/gcat/colleges-schools/business-administration/bus-anal/ms/ms.pdf"
    },
    {
      "label": "UIC Business viewbook",
      "url": "https://issuu.com/uicbusiness/docs/fa24liautaudviewbook-mb-11-12-24"
    }
  ],
  "2 · Roosevelt University|MA Industrial/Organizational Psychology": [
    {
      "label": "Course page",
      "url": "https://www.roosevelt.edu/masters-industrialorganizational-psychology-ma"
    },
    {
      "label": "Course catalog (PDF)",
      "url": "https://catalog.roosevelt.edu/graduate/humanities-education-social-sciences/industrial-organizational-psychology-ma/industrial-organizational-psychology-ma.pdf"
    }
  ],
  "3 · DePaul University|MS Human-Computer Interaction": [
    {
      "label": "Course page",
      "url": "https://www.depaul.edu/academics/programs/ms-in-human-computer-interaction"
    },
    {
      "label": "Course catalog (PDF)",
      "url": "https://catalog.depaul.edu/programs/human-computer-interaction-ms/human-computer-interaction-ms.pdf"
    }
  ],
  "4 · Illinois Tech|MS People Analytics": [
    {
      "label": "Course page",
      "url": "https://www.iit.edu/academics/programs/people-analytics-ms"
    },
    {
      "label": "Course catalog (PDF)",
      "url": "https://catalog.iit.edu/graduate/colleges/science-letters/psychology/ms-people-analytics/ms-people-analytics.pdf"
    }
  ],
  "Chicago State University|MA Counseling (Clinical Mental Health)": [
    {
      "label": "Application page",
      "url": "https://csu.edu/graduateschool/graduateadmissions/applications/MA_counseling.htm"
    },
    {
      "label": "Clinical Mental Health track brochure (PDF)",
      "url": "https://www.csu.edu/graduateschool/admissions/documents/ClinicalBrochure.pdf"
    }
  ],
  "Northeastern Illinois University|MA Clinical Mental Health or Rehabilitation Counseling": [
    {
      "label": "Course page",
      "url": "https://www.neiu.edu/academics/programs/clinical-mental-health-counseling-ma"
    },
    {
      "label": "Course catalog (PDF)",
      "url": "https://catalog.neiu.edu/education/counselor-education/master-arts-clinical-mental-health-counseling/master-arts-clinical-mental-health-counseling.pdf"
    },
    {
      "label": "Counselor Education handbook 2026–27 (PDF)",
      "url": "https://www.neiu.edu/sites/default/files/documents/2026/07/30/2026-27%20Student%20Handbook.pdf"
    }
  ],
  "Loyola University Chicago|MEd Community Counseling": [
    {
      "label": "Course page",
      "url": "https://www.luc.edu/education/"
    },
    {
      "label": "Counseling student handbook 2025–26 (PDF)",
      "url": "https://catalog.luc.edu/graduate-professional/education/counseling-psychology/school-counseling-med/AY2526_Masters_Handbook.pdf"
    }
  ],
  "DePaul University|MA / MEd Clinical Mental Health Counseling": [
    {
      "label": "Course page",
      "url": "https://www.depaul.edu/academics/programs/counseling-mamed"
    },
    {
      "label": "Clinical Mental Health catalog (PDF)",
      "url": "https://catalog.depaul.edu/programs/counseling-ma/clinical-mental-health-specialty-area-counseling-ma-med/clinical-mental-health-specialty-area-counseling-ma-med.pdf"
    }
  ],
  "Roosevelt University|MA Clinical Psychology (Counseling Practice)": [
    {
      "label": "Course page",
      "url": "https://www.roosevelt.edu/"
    },
    {
      "label": "Course catalog (PDF)",
      "url": "https://catalog.roosevelt.edu/graduate/humanities-education-social-sciences/clinical-psychology-counseling-practice-ma/clinical-psychology-counseling-practice-ma.pdf"
    }
  ],
  "University of Chicago|MA Social Sciences (MAPSS), Psychology": [
    {
      "label": "Course page",
      "url": "https://mapss.uchicago.edu/apply/application-requirements"
    },
    {
      "label": "MAPSS website",
      "url": "https://mapss.uchicago.edu"
    },
    {
      "label": "MAPSS curriculum",
      "url": "https://mapss.uchicago.edu/node/23028"
    },
    {
      "label": "UChicago graduate brochure (PDF)",
      "url": "https://grad.uchicago.edu/wp-content/uploads/2020/06/UChicagoGRAD-Graduate-Admissions-Brochure-Maximize-Your-Experience.pdf"
    }
  ],
  "Illinois Tech|MS Industrial-Organizational Psychology": [
    {
      "label": "Course page",
      "url": "https://www.iit.edu/academics/programs/industrial-organizational-psychology-ms"
    },
    {
      "label": "Course catalog (PDF)",
      "url": "https://catalog.iit.edu/graduate/colleges/science-letters/psychology/ms-industrial-organizational-psychology/ms-industrial-organizational-psychology.pdf"
    }
  ],
  "DePaul University|MS Research Psychology": [
    {
      "label": "Course page",
      "url": "https://www.depaul.edu/"
    },
    {
      "label": "Degree requirements",
      "url": "https://csh.depaul.edu/academics/psychology/graduate/psychology-ms/Pages/degree-requirements.aspx"
    }
  ],
  "The Chicago School|MA Industrial & Organizational Psychology": [
    {
      "label": "Program overview",
      "url": "https://www.thechicagoschool.edu/learn/ma-industrial-organizational-psychology/"
    }
  ],
  "Elmhurst University|MS Industrial/Organizational Psychology": [
    {
      "label": "Course page",
      "url": "https://www.elmhurst.edu/academics/departments/psychology/programs/industrial-organizational-psychology/"
    },
    {
      "label": "Program sheet 2026 (PDF)",
      "url": "https://www.elmhurst.edu/wp-content/uploads/2026/03/ADM_2026_GR_MIOP_ProgramSheet-V2.pdf"
    }
  ]
};
