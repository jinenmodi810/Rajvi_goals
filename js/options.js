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
    { group: "Counselor license route", note: "The closest match to her experience. These Chicago courses prepare her to become a licensed counselor. Lowest tuition first; student fees and living are extra.", items: [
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
      { college: "Roosevelt University", place: "Downtown Chicago", name: "MA Clinical Psychology (Counseling Practice)", price: "≈ $69,000", priceNote: "60 credits × about $1,150 (third-party rate; confirm)", stem: "No", length: "2 years", deadline: "Jun 1, 2027", due: "2027-06-01",
        fit: "Stays in clinical psychology, with a later deadline and a spring start as backup.", jobs: "Licensed counselor, clinics",
        need: "See the Programs tab for tests and documents.", tip: "Spring 2028 priority date is Nov 1, 2027.", url: "https://www.roosevelt.edu/" }
    ] },
    { group: "STEM route", note: "The colleges list these as STEM, which can mean up to 3 years of work permission after study instead of 1.", items: [
      { college: "University of Chicago", place: "Hyde Park, Chicago", name: "MA Social Sciences (MAPSS), Psychology", price: "$67,200", priceNote: "for the full 1-year course, before aid. Merit aid runs from partial to full tuition.", stem: "YES", length: "1 year", deadline: "Jan 7, 2027 (Round 1), Jun 1 (Round 2)", due: "2027-01-07",
        fit: "Her MA dissertation is the key strength here. One year also means only one year of living costs.", jobs: "Research coordinator, research analyst, PhD",
        need: "IELTS 7.0 in every section, research statement, psychology writing sample, 3 recommenders.", tip: "She can apply before her IELTS score is ready. Ask for aid in the application.", url: "https://mapss.uchicago.edu/apply/application-requirements" },
      { college: "Illinois Tech", place: "Chicago", name: "MS Industrial-Organizational Psychology", price: "≈ $63,525", priceNote: "about 33 credits × $1,925; confirm credits", stem: "YES", length: "2 years, fall start", deadline: "Feb 15, 2027 (priority)", due: "2027-02-15",
        fit: "Psychology used at work: hiring, training and wellbeing.", jobs: "HR specialist, talent analyst, training and development",
        need: "Statistics background; $100 application fee.", tip: "Ask for a merit scholarship when applying.", url: "https://catalog.iit.edu/graduate/colleges/science-letters/psychology/" },
      { college: "DePaul University", place: "Lincoln Park, Chicago", name: "MS Research Psychology", price: "$836 per credit", priceNote: "2025-26 rate per quarter hour. Ask for total credits.", stem: "YES", length: "About 2 years", deadline: "Apr 20, 2027", due: "2027-04-20",
        fit: "Builds on her dissertation and gives more time to prepare.", jobs: "Research coordinator, research analyst, PhD",
        need: "IELTS 7.0; research methods and statistics.", tip: "Review starts April 1, so apply in March.", url: "https://www.depaul.edu/" },
      { college: "The Chicago School", place: "Downtown Chicago", name: "MA Industrial & Organizational Psychology", price: "$1,509 per credit", priceNote: "Ask for total credits.", stem: "YES", length: "About 2 years", deadline: "Rolling – apply early", due: "",
        fit: "A flexible deadline and a practical, career-focused course.", jobs: "HR specialist, recruitment, training",
        need: "See the Programs tab for tests and documents.", tip: "Contact international@thechicagoschool.edu about scholarships.", url: "https://www.thechicagoschool.edu/" }
    ] }
  ],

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
  line: "Psychology graduate student from Mumbai with hands-on counseling experience, planning a master's in Chicago for Fall 2027.",
  education: [
    ["MA Psychology", "University of Mumbai, 2024–2026", "Includes a dissertation. Final results awaited."],
    ["Bachelor's degree", "3-year degree, India", "Completed before the MA."]
  ],
  experience: [
    ["Rehabilitation counseling", "The Kripa Foundation", "Helps with rehabilitation and clinical counseling courses."],
    ["School counseling", "St. Catherine of Siena School and Orphanage", "Helps with school, child and community counseling courses."],
    ["Internship", "Men Against Violence & Abuse (MAVA)", "Helps with community psychology and social-justice focused colleges."],
    ["Psychotherapy observership", "KD Hospital", "Helps with clinical psychology courses that ask for clinical exposure."]
  ],
  goals: ["Study psychology or counseling in Chicago", "Start in Fall 2027, with Spring 2028 as backup", "IELTS Academic 7.0 overall and in each band", "Build a counseling or psychology career in the USA"]
};
