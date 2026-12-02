/*!
 * OFX mock data. Every collection mirrors a SharePoint list (Id, Title + list columns).
 * Only ofx-services.js reads this file — web parts never touch it directly.
 * When going live, ofx-services.js swaps these for /_api/web/lists/getbytitle('...')/items calls.
 */
(function () {
  "use strict";
  var w = window;
  if (w.OFX_DATA) return;

  var img = function (seed, wd, ht) { return "https://picsum.photos/seed/" + seed + "/" + (wd || 800) + "/" + (ht || 500); };

  /* ---------- Navigation (list: Navigation) ---------- */
  var navigation = [
    { Title: "Home", Page: "home", Icon: "home" },
    { Title: "About the Program", Page: "about", Icon: "info" },
    { Title: "Milestones", Page: "milestones", Icon: "milestone" },
    { Title: "News", Page: "news", Icon: "newspaper", Also: ["newsDetail"] },
    { Title: "Training", Page: "training", Icon: "book-open" },
    { Title: "FAQs", Page: "faqs", Icon: "help-circle" },
    { Title: "Change Champions", Page: "champions", Icon: "award" },
    { Title: "Events", Page: "events", Icon: "calendar-days", Also: ["eventDetail"] },
    { Title: "Media & Highlights", Page: "media", Icon: "film", Also: ["storyDetail"] },
    { Title: "Engagement", Page: "engagement", Icon: "party-popper", Restricted: true, Also: ["surveys", "surveyDetail"] },
    { Title: "Games & Contests", Page: "games", Icon: "gamepad-2", Restricted: true, Also: ["gameDetail", "contestDetail"] },
    { Title: "Resources & Support", Page: "resources", Icon: "life-buoy" },
  ];

  /* ---------- Home (lists: HeroSlides, ProgramInfo, KeyStats, LeadershipMessages) ---------- */
  var heroSlides = [
    { Id: 1, Title: "Oracle Fusion Transformation", Tagline: "One Bank. One Platform. Transforming together.", Intro: "SNB is moving Finance, Procurement, HR and Supply Chain onto a single Oracle Fusion Cloud platform. This hub is your home for every update along the way.", ImageUrl: img("snb-hero-1", 1600, 700), CtaLabel: "Explore the program", CtaPage: "about" },
    { Id: 2, Title: "System Integration Testing is underway", Tagline: "Test early. Test often. Go live with confidence.", Intro: "SIT cycle 2 runs across all five modules. Follow progress and upcoming milestones on the timeline.", ImageUrl: img("snb-hero-2", 1600, 700), CtaLabel: "View milestones", CtaPage: "milestones" },
    { Id: 3, Title: "Get ready with role-based training", Tagline: "Your learning path is waiting.", Intro: "Over 30 eLearning, classroom and video courses are available for every Oracle Fusion user role.", ImageUrl: img("snb-hero-3", 1600, 700), CtaLabel: "Start learning", CtaPage: "training" },
  ];
  var programInfo = { GoLiveDate: "2027-04-04T00:00:00Z", PercentComplete: 58, ModulesCount: 5, ChampionsCount: 140 };
  var keyStats = [
    { Id: 1, Title: "Progress", Value: "58%", Label: "Program complete", Icon: "gauge" },
    { Id: 2, Title: "Modules", Value: "5", Label: "Fusion modules", Icon: "boxes" },
    { Id: 3, Title: "Champions", Value: "140", Label: "Change champions", Icon: "users" },
    { Id: 4, Title: "Training", Value: "3,200+", Label: "Employees trained", Icon: "graduation-cap" },
  ];
  var leadershipMessage = {
    Id: 1, Title: "A message from our Group CFO",
    Quote: "Oracle Fusion is not an IT project. It is how we will run the bank — simpler, faster and with one version of the truth.",
    Author: "Khalid Al-Mutairi", Role: "Group Chief Financial Officer, Program Sponsor",
    PosterUrl: img("snb-cfo", 960, 540), VideoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
  };

  /* ---------- About (list: AboutContent) ---------- */
  var about = {
    // Intro paragraph (also used by the home-page summary teaser)
    Overview: [
      "A new unified platform that brings together a range of processes, tools, and data in one place, making it easier to complete daily tasks, access information, and collaborate across teams.",
    ],
    // Headed blocks shown on the About page
    OverviewBlocks: [
      { Heading: "What is Oracle Fusion?", Text: "A new unified platform that brings together a range of processes, tools, and data in one place, making it easier to complete daily tasks, access information, and collaborate across teams." },
      { Heading: "How will it support our business?", Text: "As the Group continues to grow, we are continuously enhancing our systems to improve efficiency, simplify processes and support better decision-making." },
      { Heading: "What will change?", Text: "The enhancements will be introduced gradually across Human Resources, Finance, Procurement, and CX, while ensuring business continuity throughout the transition period." },
      { Heading: "Supporting you every step of the way", Text: "We will provide training, user guides, and dedicated support channels. We will keep you updated on the latest developments and required steps as we approach the launch date." },
    ],
    Why: {
      Heading: "Why are We Implementing Oracle Fusion?",
      Intro: "As SNB continues to grow and evolve, we need systems that support a more efficient, agile, and digitally enabled way of working.",
      ListTitle: "The Oracle Fusion program will help SNB:",
      Items: ["Simplify business processes", "Reduce manual work and duplication", "Improve employee experience", "Increase efficiency and productivity", "Improve data quality and reporting", "Enable faster decision-making", "Support future business growth"],
    },
    EmployeeImpact: {
      Heading: "What Does This Mean for Employees?",
      Intro: "Employees will experience a more modern and user-friendly way of working.",
      ListTitle: "Depending on their role, employees may notice:",
      Items: ["New self-service capabilities", "Simplified approval processes", "More streamlined workflows", "Improved access to information", "Easier reporting and tracking", "Enhanced collaboration across teams"],
      Note: "The level of impact will vary by role and function.",
    },
    NotChanging: {
      Heading: "What Is NOT Changing?",
      Intro: "While systems and processes will improve:",
      Items: ["SNB's strategy and customer focus remain the same.", "Employees will continue to receive support throughout the journey.", "Business operations will continue while the transition takes place."],
      Note: "This transformation is about improving how we work, not changing who we are as an organization.",
    },
    Closing: "The program is designed to improve efficiency, enhance the employee experience, and provide SNB with a stronger digital foundation for future growth. Employees will receive training, resources, and support throughout the transition.",
    Objectives: [
      { Title: "One integrated platform", Description: "Retire legacy systems and run core back-office processes on Oracle Fusion Cloud.", Icon: "layers" },
      { Title: "Standardised processes", Description: "Adopt leading practice and remove manual, duplicated work.", Icon: "workflow" },
      { Title: "Trusted data & insight", Description: "Real-time reporting and analytics from a single source.", Icon: "bar-chart-3" },
      { Title: "Better employee experience", Description: "Modern self-service for every employee and manager.", Icon: "smile" },
      { Title: "Stronger controls", Description: "Built-in compliance, audit trails and segregation of duties.", Icon: "shield-check" },
      { Title: "Lower cost to serve", Description: "Cloud economics and continuous quarterly innovation.", Icon: "trending-down" },
    ],
    Scope: [
      { Module: "Finance", Description: "General Ledger, Payables, Receivables, Fixed Assets, Cash Management.", Processes: ["Record to Report", "Invoice to Pay", "Order to Cash"] },
      { Module: "Procurement", Description: "Self-service procurement, purchasing, sourcing and supplier portal.", Processes: ["Procure to Pay", "Source to Contract"] },
      { Module: "HCM", Description: "Core HR, Payroll, Absence, Talent and Learning.", Processes: ["Hire to Retire", "Payroll"] },
      { Module: "SCM", Description: "Inventory, receiving and asset logistics.", Processes: ["Plan to Fulfil"] },
      { Module: "EPM", Description: "Planning, budgeting, consolidation and narrative reporting.", Processes: ["Plan to Perform"] },
    ],
    Partners: [
      { Name: "Oracle", Role: "Product & cloud platform" },
      { Name: "EY", Role: "Implementation partner" },
      { Name: "TCS", Role: "Technical services & integrations" },
      { Name: "ITQAN", Role: "Managed services" },
    ],
    Governance: [
      { Level: 1, Title: "Executive Steering Committee", Members: ["CEO (Chair)", "Group CFO (Sponsor)", "CHRO", "CIO"] },
      { Level: 2, Title: "Program Management Office", Members: ["Program Director", "PMO Lead", "Change Lead"] },
      { Level: 2, Title: "Design Authority", Members: ["Solution Architect", "Process Owners", "Security Lead"] },
      { Level: 3, Title: "Workstreams", Members: ["Finance", "Procurement", "HCM", "SCM", "EPM", "Data", "Testing", "Training"] },
    ],
  };

  /* ---------- News (list: News) ---------- */
  var newsBody = function (lead) {
    return [
      lead,
      "The program team worked closely with business owners across Finance, Procurement, Human Capital and Supply Chain to confirm the approach, align dependencies and agree the next set of checkpoints.",
      "Employees can expect further communications through their Change Champions, department heads and this microsite. Questions can be raised through the Support page at any time.",
    ];
  };
  var news = [
    { Id: 1, Title: "SIT Cycle 2 kicks off across all five modules", Category: "Program Update", Summary: "System Integration Testing cycle 2 started this week with over 1,400 test scripts.", Body: newsBody("System Integration Testing (SIT) cycle 2 officially began on 12 October with more than 1,400 end-to-end test scripts covering Finance, Procurement, HCM, SCM and EPM."), ImageUrl: img("news-sit"), PublishDate: "2026-10-14", Author: "PMO", IsUrgent: true },
    { Id: 2, Title: "Payroll parallel run scheduled for November", Category: "Go-Live", Summary: "HCM will run two parallel payroll cycles to validate accuracy before go-live.", Body: newsBody("Two parallel payroll runs will compare Oracle Fusion HCM results with the legacy system for all employees in November and December."), ImageUrl: img("news-payroll"), PublishDate: "2026-10-10", Author: "HCM Workstream", IsUrgent: false },
    { Id: 3, Title: "New Procure-to-Pay eLearning now live", Category: "Training", Summary: "A 45-minute interactive course introduces requisitions, approvals and supplier invoices.", Body: newsBody("The Procure-to-Pay eLearning is now available in the Training catalog, with a short knowledge check at the end."), ImageUrl: img("news-p2p"), PublishDate: "2026-10-07", Author: "Training Team", IsUrgent: false },
    { Id: 4, Title: "CEO townhall: why one platform matters", Category: "Leadership", Summary: "Highlights from last week's townhall on the bank's digital finance ambition.", Body: newsBody("At the quarterly townhall, the CEO shared how a single Oracle Fusion platform supports Vision 2030 and the bank's efficiency targets."), ImageUrl: img("news-townhall"), PublishDate: "2026-10-02", Author: "Corporate Communications", IsUrgent: false },
    { Id: 5, Title: "140 Change Champions now active", Category: "Change Management", Summary: "Our champion network has grown to cover every division and region.", Body: newsBody("The Change Champion network now has 140 members across Riyadh, Jeddah, Dammam and regional branches."), ImageUrl: img("news-champions"), PublishDate: "2026-09-28", Author: "Change Management", IsUrgent: false },
    { Id: 6, Title: "Chart of Accounts design signed off", Category: "Program Update", Summary: "The new enterprise Chart of Accounts was approved by the Design Authority.", Body: newsBody("The Design Authority approved the new 7-segment Chart of Accounts, a key foundation for General Ledger and reporting."), ImageUrl: img("news-coa"), PublishDate: "2026-09-21", Author: "Finance Workstream", IsUrgent: false },
    { Id: 7, Title: "Supplier portal onboarding begins", Category: "Go-Live", Summary: "Top 200 suppliers are being invited to register on the Oracle Supplier Portal.", Body: newsBody("Strategic suppliers will receive invitations to self-register on the Oracle Supplier Portal ahead of go-live."), ImageUrl: img("news-supplier"), PublishDate: "2026-09-15", Author: "Procurement Workstream", IsUrgent: false },
    { Id: 8, Title: "Manager self-service training sessions announced", Category: "Training", Summary: "Classroom sessions for people managers start in January 2027.", Body: newsBody("People managers will be invited to 2-hour classroom sessions covering approvals, absence and performance in Oracle HCM."), ImageUrl: img("news-mss"), PublishDate: "2026-09-08", Author: "Training Team", IsUrgent: false },
    { Id: 9, Title: "Data migration mock 2 completed successfully", Category: "Program Update", Summary: "98.7% of records reconciled in the second data migration rehearsal.", Body: newsBody("Mock conversion 2 migrated customer, supplier, employee and open balance data with a 98.7% reconciliation rate."), ImageUrl: img("news-data"), PublishDate: "2026-09-01", Author: "Data Workstream", IsUrgent: false },
  ];

  /* ---------- Milestones (list: Milestones) ---------- */
  var milestones = [
    { Id: 1, Title: "Program mobilization & PMO setup", Phase: "Mobilize", StartDate: "2026-01-05", EndDate: "2026-02-15", Status: "Completed", Description: "Program charter, governance and integrated plan approved." },
    { Id: 2, Title: "Vendor onboarding (Oracle, EY, TCS)", Phase: "Mobilize", StartDate: "2026-02-01", EndDate: "2026-03-01", Status: "Completed", Description: "Partner teams onboarded with access, tools and ways of working." },
    { Id: 3, Title: "Global process design workshops", Phase: "Design", StartDate: "2026-03-01", EndDate: "2026-05-15", Status: "Completed", Description: "Over 120 workshops to define future-state processes." },
    { Id: 4, Title: "Solution design sign-off", Phase: "Design", StartDate: "2026-05-15", EndDate: "2026-06-30", Status: "Completed", Description: "Design Authority approved the end-to-end solution blueprint." },
    { Id: 5, Title: "Configuration & extensions build", Phase: "Build", StartDate: "2026-07-01", EndDate: "2026-09-30", Status: "Completed", Description: "Core configuration, integrations and reports built." },
    { Id: 6, Title: "Integrations with core banking", Phase: "Build", StartDate: "2026-08-01", EndDate: "2026-10-31", Status: "Delayed", Description: "Interfaces with core banking and treasury systems; two interfaces running late." },
    { Id: 7, Title: "System Integration Testing (SIT)", Phase: "Test", StartDate: "2026-10-12", EndDate: "2026-12-10", Status: "In Progress", Description: "Two SIT cycles covering 1,400+ end-to-end scripts." },
    { Id: 8, Title: "User Acceptance Testing (UAT)", Phase: "Test", StartDate: "2027-01-03", EndDate: "2027-02-11", Status: "Upcoming", Description: "Business users validate the solution against real scenarios." },
    { Id: 9, Title: "End-user training rollout", Phase: "Deploy", StartDate: "2027-01-17", EndDate: "2027-03-25", Status: "Upcoming", Description: "Role-based training for all impacted employees." },
    { Id: 10, Title: "Cutover & Go-Live", Phase: "Deploy", StartDate: "2027-03-26", EndDate: "2027-04-04", Status: "Upcoming", Description: "Final data migration and switch to Oracle Fusion." },
    { Id: 11, Title: "Hypercare support", Phase: "Hypercare", StartDate: "2027-04-04", EndDate: "2027-06-03", Status: "Upcoming", Description: "Intensive floor-walker and support desk coverage." },
    { Id: 12, Title: "Transition to business-as-usual", Phase: "Hypercare", StartDate: "2027-06-03", EndDate: "2027-06-30", Status: "Upcoming", Description: "Handover to the Oracle Center of Excellence." },
  ];

  /* ---------- FAQs (list: FAQs) ---------- */
  var f = function (Id, Category, Title, Answer) { return { Id: Id, Category: Category, Title: Title, Answer: Answer }; };
  var faqs = [
    f(1, "General", "What is the Oracle Fusion Transformation Program?", "It is SNB's program to replace multiple legacy ERP systems with a single Oracle Fusion Cloud platform for Finance, Procurement, HCM, SCM and EPM."),
    f(2, "General", "When will Oracle Fusion go live?", "Go-live is planned for April 2027, followed by an eight-week hypercare period."),
    f(3, "General", "Which systems will be replaced?", "The legacy general ledger, procurement, payroll and HR systems will be retired after go-live."),
    f(4, "General", "Who are the program partners?", "Oracle (product), EY (implementation partner), TCS (technical services) and ITQAN (managed services)."),
    f(5, "Training", "Do I need to complete training before go-live?", "Yes. Each impacted user has a mandatory learning path that must be completed before receiving system access."),
    f(6, "Training", "How do I find my learning path?", "Open the Training page and choose the learning path that matches your role."),
    f(7, "Training", "Is training available in Arabic?", "Arabic versions of key eLearning modules will be published from January 2027."),
    f(8, "Training", "Can I attend a classroom session instead of eLearning?", "Classroom sessions are available for selected modules. Register via your Change Champion."),
    f(9, "Access & Security", "How will I log in to Oracle Fusion?", "You will use single sign-on with your existing SNB network credentials."),
    f(10, "Access & Security", "Can I access Oracle Fusion from home?", "Access is only available within the SNB network or through the approved VPN."),
    f(11, "Access & Security", "Who approves my access roles?", "Your line manager requests roles, which are approved by the role owner and IT Security."),
    f(12, "Support", "Who do I contact if I have an issue after go-live?", "Contact the Oracle Fusion Service Desk — details are on the Resources & Support page."),
    f(13, "Support", "What is hypercare?", "An eight-week period after go-live with extra support, including floor walkers in major offices."),
    f(14, "Support", "How do I raise a ticket?", "Use the 'Raise a ticket' link on any support channel card on the Resources & Support page."),
    f(15, "Support", "How do I become a Change Champion?", "Fill in the 'Become a Champion' form on the Change Champions page."),
  ];

  /* ---------- Change Champions (list: ChangeChampions) ---------- */
  var champions = [
    ["Fahad Al-Otaibi", "Finance", "Group Finance", "Riyadh"],
    ["Noura Al-Saud", "Human Resources", "People & Culture", "Riyadh"],
    ["Omar Bakr", "Procurement", "Corporate Services", "Jeddah"],
    ["Reem Al-Dosari", "Finance", "Financial Control", "Riyadh"],
    ["Majed Al-Ghamdi", "Operations", "Retail Banking", "Dammam"],
    ["Lama Al-Shehri", "IT", "Technology", "Riyadh"],
    ["Yousef Al-Zahrani", "Procurement", "Strategic Sourcing", "Riyadh"],
    ["Hessa Al-Rashid", "Human Resources", "Talent Management", "Jeddah"],
    ["Turki Al-Anazi", "Treasury", "Treasury & Markets", "Riyadh"],
    ["Abeer Al-Malki", "Risk", "Enterprise Risk", "Riyadh"],
    ["Saad Al-Juhani", "Operations", "Corporate Banking", "Jeddah"],
    ["Dana Al-Faisal", "Finance", "Planning & Performance", "Dammam"],
  ].map(function (r, i) {
    return { Id: i + 1, Title: r[0], Department: r[1], Division: r[2], Location: r[3], Email: r[0].toLowerCase().replace(/[^a-z]+/g, ".") + "@snb.example", PhotoUrl: img("champ-" + i, 200, 200) };
  });

  /* ---------- Events (list: Events) ---------- */
  var events = [
    { Id: 1, Title: "\"Ready for Fusion\" awareness campaign", Type: "Campaign", EventDate: "2026-10-05", EndDate: "2026-11-30", Time: "All day", Location: "All SNB offices", IsOnline: false, Description: "A bank-wide campaign with posters, quizzes and pop-up booths to build awareness ahead of UAT.", ImageUrl: img("evt-campaign") },
    { Id: 2, Title: "Program Townhall – Q4 update", Type: "Townhall", EventDate: "2026-10-22", Time: "10:00 – 11:30", Location: "HQ Auditorium, Riyadh & live stream", IsOnline: false, Description: "Program leadership shares progress, SIT results and the road to go-live.", ImageUrl: img("evt-townhall") },
    { Id: 3, Title: "Webinar: Introduction to Oracle Fusion Financials", Type: "Webinar", EventDate: "2026-10-28", Time: "13:00 – 14:00", Location: "Microsoft Teams", IsOnline: true, Description: "A one-hour walkthrough of GL, Payables and Receivables in Oracle Fusion.", ImageUrl: img("evt-fin") },
    { Id: 4, Title: "Change Champions monthly forum", Type: "Event", EventDate: "2026-11-04", Time: "09:00 – 10:30", Location: "Training Center, Riyadh", IsOnline: false, Description: "Monthly forum for champions to share feedback and receive toolkits.", ImageUrl: img("evt-forum") },
    { Id: 5, Title: "Webinar: Procure-to-Pay deep dive", Type: "Webinar", EventDate: "2026-11-12", Time: "11:00 – 12:00", Location: "Microsoft Teams", IsOnline: true, Description: "From requisition to supplier payment — the new P2P process explained.", ImageUrl: img("evt-p2p") },
    { Id: 6, Title: "Fusion Innovation Day", Type: "Event", EventDate: "2026-11-25", Time: "09:00 – 16:00", Location: "SNB Innovation Hub, Jeddah", IsOnline: false, Description: "Hands-on demo stations, expert talks and games for all employees.", ImageUrl: img("evt-innovation") },
    { Id: 7, Title: "Manager readiness campaign", Type: "Campaign", EventDate: "2026-12-01", EndDate: "2027-01-31", Time: "All day", Location: "Online & regional offices", IsOnline: true, Description: "Toolkits and briefings to help people managers lead their teams through change.", ImageUrl: img("evt-managers") },
    { Id: 8, Title: "UAT launch townhall", Type: "Townhall", EventDate: "2027-01-03", Time: "10:00 – 11:00", Location: "Microsoft Teams Live", IsOnline: true, Description: "Kick-off for business testers joining User Acceptance Testing.", ImageUrl: img("evt-uat") },
  ];

  /* ---------- Media (lists: Videos, Stories) ---------- */
  var V = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/";
  var videos = [
    { Id: 1, Title: "Why Oracle Fusion, why now", Speaker: "Khalid Al-Mutairi, Group CFO", Summary: "Our sponsor on the strategic case for one platform.", PosterUrl: img("vid-1", 960, 540), VideoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", Duration: "3:12", PublishDate: "2026-10-12", IsFeatured: true },
    { Id: 2, Title: "People at the heart of change", Speaker: "Mona Al-Harthi, Chief HR Officer", Summary: "How HCM will simplify the employee experience.", PosterUrl: img("vid-2", 960, 540), VideoUrl: V + "ForBiggerBlazes.mp4", Duration: "2:45", PublishDate: "2026-10-01", IsFeatured: false },
    { Id: 3, Title: "Smarter procurement", Speaker: "Faisal Al-Shammari, Head of Procurement", Summary: "What changes for requesters and buyers.", PosterUrl: img("vid-3", 960, 540), VideoUrl: V + "ForBiggerEscapes.mp4", Duration: "4:05", PublishDate: "2026-09-20", IsFeatured: false },
    { Id: 4, Title: "Technology foundations", Speaker: "Hani Al-Qurashi, CIO", Summary: "Security, integration and the cloud journey.", PosterUrl: img("vid-4", 960, 540), VideoUrl: V + "ForBiggerFun.mp4", Duration: "3:30", PublishDate: "2026-09-10", IsFeatured: false },
    { Id: 5, Title: "Message to Change Champions", Speaker: "Program Director", Summary: "Thank you to our champion network.", PosterUrl: img("vid-5", 960, 540), VideoUrl: V + "ForBiggerJoyrides.mp4", Duration: "1:58", PublishDate: "2026-08-30", IsFeatured: false },
    { Id: 6, Title: "Planning with EPM", Speaker: "Head of Financial Planning", Summary: "Faster budgeting and forecasting cycles.", PosterUrl: img("vid-6", 960, 540), VideoUrl: V + "ForBiggerMeltdowns.mp4", Duration: "2:20", PublishDate: "2026-08-15", IsFeatured: false },
  ];
  var storyBody = function (lead) {
    return [
      lead,
      "The team started by mapping the current process end-to-end, identifying manual steps and duplicate data entry. Working with partners, they redesigned the flow using Oracle Fusion standard capabilities.",
      "The result is a simpler process, clearer ownership and better visibility for management. The team is now sharing its lessons learned with other workstreams.",
    ];
  };
  var stories = [
    { Id: 1, Kind: "Success Story", Title: "Month-end close cut from 10 to 5 days in testing", Summary: "Finance tested an automated close calendar with impressive results.", Body: storyBody("During SIT, the Financial Control team simulated a full month-end close in five working days."), ImageUrl: img("story-1"), PublishDate: "2026-10-13", IsFeatured: true },
    { Id: 2, Kind: "Success Story", Title: "Jeddah branch pilots supplier self-service", Summary: "Suppliers now track invoices without calling the bank.", Body: storyBody("Twenty suppliers in the western region piloted the Oracle Supplier Portal."), ImageUrl: img("story-2"), PublishDate: "2026-10-04", IsFeatured: false },
    { Id: 3, Kind: "Success Story", Title: "HR data cleansed for 18,000 employees", Summary: "A cross-team effort delivered clean data for migration.", Body: storyBody("HR operations validated records for more than 18,000 employees ahead of mock conversion."), ImageUrl: img("story-3"), PublishDate: "2026-09-22", IsFeatured: false },
    { Id: 4, Kind: "Program Highlight", Title: "1,000 test scripts passed", Summary: "SIT cycle 1 reached a 94% pass rate.", Body: storyBody("The testing team celebrated passing 1,000 test scripts in SIT cycle 1."), ImageUrl: img("hl-1"), PublishDate: "2026-10-11", IsFeatured: true },
    { Id: 5, Kind: "Program Highlight", Title: "Design Authority completes 120 workshops", Summary: "Every future-state process has an owner.", Body: storyBody("The design phase closed with 120 workshops and 400 process flows."), ImageUrl: img("hl-2"), PublishDate: "2026-09-30", IsFeatured: true },
    { Id: 6, Kind: "Program Highlight", Title: "Champion network reaches 140", Summary: "Every division is now represented.", Body: storyBody("Our Change Champion network now spans every division and region."), ImageUrl: img("hl-3"), PublishDate: "2026-09-25", IsFeatured: false },
    { Id: 7, Kind: "Success Story", Title: "Procurement policy simplified", Summary: "Approval levels reduced from 7 to 4.", Body: storyBody("Working with Oracle best practice, Procurement simplified its approval hierarchy."), ImageUrl: img("story-4"), PublishDate: "2026-09-12", IsFeatured: false },
    { Id: 8, Kind: "Success Story", Title: "Treasury reconciliations automated", Summary: "Bank statement matching now runs overnight.", Body: storyBody("Treasury configured automatic bank statement reconciliation rules."), ImageUrl: img("story-5"), PublishDate: "2026-09-05", IsFeatured: false },
    { Id: 9, Kind: "Success Story", Title: "Planning model built in 6 weeks", Summary: "EPM delivered the first planning model ahead of schedule.", Body: storyBody("The EPM team delivered the corporate planning model two weeks early."), ImageUrl: img("story-6"), PublishDate: "2026-08-28", IsFeatured: false },
    { Id: 10, Kind: "Program Highlight", Title: "Mock conversion 2: 98.7% reconciled", Summary: "Data migration on track.", Body: storyBody("Mock 2 achieved a 98.7% reconciliation rate across key data objects."), ImageUrl: img("hl-4"), PublishDate: "2026-09-02", IsFeatured: false },
    { Id: 11, Kind: "Program Highlight", Title: "3,200 employees trained", Summary: "Early adopters completed foundation courses.", Body: storyBody("More than 3,200 employees completed Oracle Fusion foundation training."), ImageUrl: img("hl-5"), PublishDate: "2026-08-20", IsFeatured: false },
    { Id: 12, Kind: "Program Highlight", Title: "Integration hub live in test", Summary: "45 interfaces connected.", Body: storyBody("Oracle Integration Cloud now connects 45 interfaces in the test environment."), ImageUrl: img("hl-6"), PublishDate: "2026-08-10", IsFeatured: false },
  ];

  /* ---------- Training (lists: TrainingCourses, LearningPaths) ---------- */
  var c = function (Id, Title, Module, Format, Duration, Level, Description) {
    return { Id: Id, Title: Title, Module: Module, Format: Format, Duration: Duration, Level: Level, Description: Description, Link: "https://example.com/lms/course/" + Id };
  };
  var courses = [
    c(1, "Oracle Fusion Foundations", "General", "eLearning", "30 min", "Beginner", "Navigation, personalisation and common tasks."),
    c(2, "General Ledger Essentials", "Finance", "eLearning", "45 min", "Beginner", "Journals, periods and the new Chart of Accounts."),
    c(3, "Payables: Invoice to Payment", "Finance", "Classroom", "3 hrs", "Intermediate", "Hands-on invoice processing and payments."),
    c(4, "Receivables & Collections", "Finance", "Video", "20 min", "Intermediate", "Customer transactions and receipts."),
    c(5, "Month-End Close Quick Guide", "Finance", "Guide", "10 min", "Advanced", "Close checklist and reconciliations."),
    c(6, "Procure-to-Pay Overview", "Procurement", "eLearning", "45 min", "Beginner", "Requisitions, approvals and receipts."),
    c(7, "Buyer Workbench", "Procurement", "Classroom", "4 hrs", "Advanced", "Purchase orders, agreements and sourcing."),
    c(8, "Raising a Requisition", "Procurement", "Video", "8 min", "Beginner", "Step-by-step requisition demo."),
    c(9, "Employee Self-Service", "HCM", "eLearning", "25 min", "Beginner", "Personal info, payslips and absence."),
    c(10, "Manager Self-Service", "HCM", "Classroom", "2 hrs", "Intermediate", "Approvals, team absence and performance."),
    c(11, "Inventory & Receiving", "SCM", "eLearning", "35 min", "Intermediate", "Receipts, transfers and counts."),
    c(12, "Budgeting in EPM", "EPM", "Classroom", "3 hrs", "Advanced", "Planning forms and forecasting."),
  ];
  var learningPaths = [
    { Id: 1, Title: "Finance User", Role: "Finance user", Description: "For accountants and finance analysts.", CourseIds: [1, 2, 3, 4, 5] },
    { Id: 2, Title: "Procurement User", Role: "Procurement user", Description: "For requesters and buyers.", CourseIds: [1, 6, 7, 8] },
    { Id: 3, Title: "People Manager", Role: "Manager", Description: "For anyone who approves or manages a team.", CourseIds: [1, 9, 10, 8] },
    { Id: 4, Title: "All Employees", Role: "Employee", Description: "Essentials for every SNB employee.", CourseIds: [1, 9] },
  ];

  /* ---------- Engagement (lists: Activities, Surveys) ---------- */
  var activities = [
    { Id: 1, Title: "Fusion Fun Run", Description: "A 5km family run celebrating our transformation journey.", ActivityDate: "2026-11-07", Status: "Open", SeatsTotal: 200, SeatsTaken: 163, Location: "King Abdullah Park, Riyadh" },
    { Id: 2, Title: "Hands-on Fusion Sandbox Day", Description: "Try Oracle Fusion yourself with guided exercises.", ActivityDate: "2026-11-18", Status: "Open", SeatsTotal: 40, SeatsTaken: 37, Location: "Training Center, Riyadh" },
    { Id: 3, Title: "Change Story Photo Contest", Description: "Share a photo that shows 'transforming together'.", ActivityDate: "2026-12-01", Status: "Upcoming", SeatsTotal: 500, SeatsTaken: 0, Location: "Online" },
    { Id: 4, Title: "Lunch & Learn: Expenses in Fusion", Description: "Learn how expense claims will work — lunch included.", ActivityDate: "2026-10-29", Status: "Open", SeatsTotal: 60, SeatsTaken: 22, Location: "HQ Floor 12, Riyadh" },
    { Id: 5, Title: "Design Thinking Workshop", Description: "Co-create the go-live celebration plan.", ActivityDate: "2026-09-30", Status: "Closed", SeatsTotal: 30, SeatsTaken: 30, Location: "Innovation Hub, Jeddah" },
  ];
  var surveys = [
    {
      Id: 1, Title: "Change Readiness Pulse", Description: "Tell us how ready you feel for Oracle Fusion. 3 minutes.", Status: "Open", Deadline: "2026-11-15",
      Questions: [
        { id: "q1", type: "likert", label: "I understand why SNB is moving to Oracle Fusion.", required: true },
        { id: "q2", type: "rating", label: "How would you rate the communications so far?", required: true },
        { id: "q3", type: "single", label: "Which module will affect you most?", required: true, options: ["Finance", "Procurement", "HCM", "SCM", "EPM"] },
        { id: "q4", type: "multiple", label: "Which channels do you prefer for updates?", required: false, options: ["Email", "Microsite", "Townhalls", "Change Champions", "Teams"] },
        { id: "q5", type: "text", label: "What else would help you prepare?", required: false },
      ],
    },
    {
      Id: 2, Title: "Training Feedback", Description: "Help us improve Oracle Fusion training.", Status: "Open", Deadline: "2026-12-20",
      Questions: [
        { id: "q1", type: "single", label: "Which format did you use most?", required: true, options: ["eLearning", "Classroom", "Video", "Guide"] },
        { id: "q2", type: "rating", label: "Overall training quality", required: true },
        { id: "q3", type: "likert", label: "The training prepared me for my role.", required: true },
        { id: "q4", type: "text", label: "Suggestions", required: false },
      ],
    },
    {
      Id: 3, Title: "Townhall Q3 Feedback", Description: "Feedback on the Q3 program townhall.", Status: "Closed", Deadline: "2026-09-30",
      Questions: [{ id: "q1", type: "rating", label: "How useful was the townhall?", required: true }],
    },
  ];

  /* ---------- Games (lists: Games, QuizQuestions, TriviaStatements, GameScores, Contests) ---------- */
  var games = [
    { Id: 1, GameId: "quiz", Title: "Oracle Fusion Quiz", Description: "10 questions, 60 seconds. How well do you know the program?", Instructions: ["Answer 10 multiple-choice questions.", "You have 60 seconds in total.", "10 points per correct answer."], Icon: "brain", MaxScore: 100 },
    { Id: 2, GameId: "trivia", Title: "Trivia Challenge", Description: "Rapid-fire true or false.", Instructions: ["Decide if each statement is true or false.", "You have 30 seconds.", "10 points per correct answer."], Icon: "zap", MaxScore: 100 },
    { Id: 3, GameId: "word-search", Title: "Fusion Word Search", Description: "Find 8 Oracle Fusion terms hidden in the grid.", Instructions: ["Click and drag across letters in a straight line.", "Words run horizontally or vertically.", "Find all words as fast as you can."], Icon: "search", MaxScore: 100 },
    { Id: 4, GameId: "sliding-puzzle", Title: "Sliding Puzzle", Description: "Put the tiles back in order in as few moves as possible.", Instructions: ["Click a tile next to the empty space to move it.", "Order tiles 1–8 with the gap at the end.", "Fewer moves = higher score."], Icon: "puzzle", MaxScore: 100 },
    { Id: 5, GameId: "spin-wheel", Title: "Spin the Wheel", Description: "One spin per day — win points or a fun fact.", Instructions: ["Press Spin.", "You can spin once per day.", "Points are added to the leaderboard."], Icon: "disc-3", MaxScore: 50 },
    { Id: 6, GameId: "prediction", Title: "Go-Live Prediction", Description: "Predict the user adoption % in the first month after go-live.", Instructions: ["Pick a number from 0 to 100.", "One entry per person.", "Closest predictions win a prize after go-live."], Icon: "target", MaxScore: 0 },
  ];
  var quizQuestions = [
    { question: "What is the planned go-live month?", options: ["January 2027", "April 2027", "July 2027", "October 2026"], answer: 1 },
    { question: "Which module covers payroll?", options: ["EPM", "SCM", "HCM", "Procurement"], answer: 2 },
    { question: "What does P2P stand for?", options: ["Peer to Peer", "Procure to Pay", "Plan to Perform", "Pay to Purchase"], answer: 1 },
    { question: "Who is the implementation partner?", options: ["EY", "ITQAN", "Oracle", "TCS"], answer: 0 },
    { question: "How long is hypercare?", options: ["2 weeks", "4 weeks", "8 weeks", "6 months"], answer: 2 },
    { question: "What does EPM stand for?", options: ["Enterprise Performance Management", "Employee Payroll Module", "Electronic Purchase Manager", "Enterprise Process Map"], answer: 0 },
    { question: "Which testing phase involves business users?", options: ["Unit", "SIT", "UAT", "Performance"], answer: 2 },
    { question: "How many Change Champions are active?", options: ["40", "90", "140", "300"], answer: 2 },
    { question: "Where do suppliers register?", options: ["Supplier Portal", "HCM", "EPM", "General Ledger"], answer: 0 },
    { question: "What is the program tagline?", options: ["Simply Better", "One Bank. One Platform.", "Cloud First", "Future Now"], answer: 1 },
  ];
  var triviaStatements = [
    { statement: "Oracle Fusion is a cloud-based ERP.", answer: true },
    { statement: "SCM stands for Sales & Customer Management.", answer: false },
    { statement: "UAT happens before SIT.", answer: false },
    { statement: "Employees will use single sign-on.", answer: true },
    { statement: "Hypercare starts after go-live.", answer: true },
    { statement: "The new Chart of Accounts has 12 segments.", answer: false },
    { statement: "Payables handles supplier invoices.", answer: true },
    { statement: "Training is optional for system access.", answer: false },
    { statement: "EPM is used for budgeting and forecasting.", answer: true },
    { statement: "Oracle Fusion can be accessed from any public Wi-Fi without VPN.", answer: false },
  ];
  var wordSearchWords = ["ERP", "LEDGER", "PAYABLES", "HCM", "CLOUD", "BUDGET", "FUSION", "SUPPLIER"];
  var spinPrizes = ["10 pts", "Fun fact", "25 pts", "5 pts", "50 pts", "Try again", "15 pts", "20 pts"];
  var leaderboard = [
    { name: "Noura Al-Saud", organisation: "SNB", score: 420 },
    { name: "Omar Bakr", organisation: "SNB", score: 390 },
    { name: "Lama Al-Shehri", organisation: "ITQAN", score: 355 },
    { name: "Turki Al-Anazi", organisation: "SNB", score: 330 },
    { name: "Reem Al-Dosari", organisation: "SNB", score: 310 },
    { name: "Majed Al-Ghamdi", organisation: "ITQAN", score: 280 },
    { name: "Hessa Al-Rashid", organisation: "SNB", score: 260 },
    { name: "Saad Al-Juhani", organisation: "SNB", score: 215 },
    { name: "Dana Al-Faisal", organisation: "ITQAN", score: 190 },
    { name: "Yousef Al-Zahrani", organisation: "SNB", score: 150 },
  ];
  var contests = [
    { Id: 1, Title: "Fusion Slogan Contest", Description: "Write a slogan for the go-live campaign.", Deadline: "2026-11-20T23:59:00Z", Prize: "iPad + feature on the microsite",
      Details: "Help us name the moment. The winning slogan will headline the go-live campaign across the bank — on screens, posters and this microsite.",
      Rules: ["Open to SNB and ITQAN employees.", "One entry per person, 10 words or fewer.", "Entries are judged on originality and fit with the program.", "The winner is announced on the microsite after the deadline."] },
    { Id: 2, Title: "Best Process Idea", Description: "Suggest one improvement Oracle Fusion could unlock in your team.", Deadline: "2026-12-15T23:59:00Z", Prize: "Lunch with the Program Sponsor",
      Details: "You know your processes best. Tell us one thing Oracle Fusion could make simpler, faster or better controlled in your team.",
      Rules: ["Open to SNB and ITQAN employees.", "One entry per person.", "Ideas are reviewed by the process owners and the program office.", "Shortlisted ideas may be added to the post go-live roadmap."] },
    { Id: 3, Title: "Quiz Master of the Month", Description: "Top quiz scorer in November wins.", Deadline: "2026-11-30T23:59:00Z", Prize: "SAR 1,000 voucher",
      Details: "Enter, then play the Oracle Fusion Quiz as often as you like during November. The highest score at the deadline wins.",
      Rules: ["Open to SNB and ITQAN employees.", "Enter before you play — only scores from entrants count.", "Your best quiz score is used.", "Ties are broken by the earliest submission."] },
  ];

  /* ---------- Resources & support (lists: Resources, SupportChannels, EscalationMatrix) ---------- */
  var r = function (Id, Title, Type, Module, Description, Url) {
    return { Id: Id, Title: Title, Type: Type, Module: Module, Description: Description, Url: Url || "https://example.com/docs/" + Id };
  };
  var resources = [
    r(1, "Oracle Fusion Navigation Guide", "PDF", "General", "Getting around the Fusion home page and menus."),
    r(2, "General Ledger User Manual", "PDF", "Finance", "Complete GL user manual for SNB."),
    r(3, "Journal Entry Quick Reference Card", "PDF", "Finance", "One-page guide to creating journals."),
    r(4, "Payables Invoice Entry Video", "Video", "Finance", "Short demo of invoice entry."),
    r(5, "Receivables User Manual", "PDF", "Finance", "Customer invoices, receipts and collections."),
    r(6, "Oracle Financials Cloud Docs", "Link", "Finance", "Official Oracle documentation.", "https://docs.oracle.com/en/cloud/saas/financials/"),
    r(7, "Requisition Quick Reference Card", "PDF", "Procurement", "How to raise a purchase requisition."),
    r(8, "Purchase Order User Manual", "PDF", "Procurement", "Creating and managing POs."),
    r(9, "Supplier Portal Guide", "Page", "Procurement", "Guidance for suppliers on self-registration."),
    r(10, "Oracle Procurement Cloud Docs", "Link", "Procurement", "Official Oracle documentation.", "https://docs.oracle.com/en/cloud/saas/procurement/"),
    r(11, "Employee Self-Service Guide", "PDF", "HCM", "Update details, view payslips, request absence."),
    r(12, "Manager Self-Service Video", "Video", "HCM", "Approvals and team management demo."),
    r(13, "Absence Management QRC", "PDF", "HCM", "Request and approve leave."),
    r(14, "Oracle HCM Cloud Docs", "Link", "HCM", "Official Oracle documentation.", "https://docs.oracle.com/en/cloud/saas/human-resources/"),
    r(15, "Inventory Receiving Guide", "PDF", "SCM", "Receiving goods in Fusion SCM."),
    r(16, "SCM Overview Video", "Video", "SCM", "Introduction to supply chain in Fusion."),
    r(17, "Planning Forms User Guide", "PDF", "EPM", "Using EPM planning forms."),
    r(18, "EPM Cloud Docs", "Link", "EPM", "Official Oracle documentation.", "https://docs.oracle.com/en/cloud/saas/enterprise-performance-management-common/"),
    r(19, "Program Glossary", "Page", "General", "Oracle Fusion terms explained."),
    r(20, "Security & Access FAQ", "Page", "General", "Access, roles and approvals explained."),
  ];
  var supportChannels = [
    { Id: 1, Title: "Oracle Fusion Service Desk", Description: "First point of contact for system issues and access.", Email: "fusion.support@snb.example", Phone: "Ext. 4455", WorkingHours: "Sun–Thu, 7:30–17:00", TicketUrl: "https://example.com/itsm/new", Icon: "headset" },
    { Id: 2, Title: "Finance Functional Support", Description: "Questions on GL, Payables, Receivables and close.", Email: "fusion.finance@snb.example", Phone: "Ext. 4460", WorkingHours: "Sun–Thu, 8:00–16:00", TicketUrl: "https://example.com/itsm/new?cat=finance", Icon: "landmark" },
    { Id: 3, Title: "HR & Payroll Support", Description: "HCM self-service, payroll and absence queries.", Email: "fusion.hcm@snb.example", Phone: "Ext. 4470", WorkingHours: "Sun–Thu, 8:00–16:00", TicketUrl: "https://example.com/itsm/new?cat=hcm", Icon: "users" },
    { Id: 4, Title: "Procurement Support", Description: "Requisitions, POs and supplier portal help.", Email: "fusion.p2p@snb.example", Phone: "Ext. 4480", WorkingHours: "Sun–Thu, 8:00–16:00", TicketUrl: "https://example.com/itsm/new?cat=p2p", Icon: "shopping-cart" },
    { Id: 5, Title: "Training Helpdesk", Description: "LMS access, course enrolment and certificates.", Email: "fusion.training@snb.example", Phone: "Ext. 4490", WorkingHours: "Sun–Thu, 8:00–15:00", TicketUrl: "https://example.com/itsm/new?cat=training", Icon: "graduation-cap" },
  ];
  var escalationMatrix = [
    { Id: 1, Title: "L1", Level: "Level 1", Contact: "Oracle Fusion Service Desk", ResponseTime: "4 business hours", When: "All new issues and requests" },
    { Id: 2, Title: "L2", Level: "Level 2", Contact: "Functional Support Leads", ResponseTime: "1 business day", When: "Unresolved after 1 day or business-critical" },
    { Id: 3, Title: "L3", Level: "Level 3", Contact: "Workstream Leads (EY / TCS)", ResponseTime: "2 business days", When: "Requires configuration or code change" },
    { Id: 4, Title: "L4", Level: "Level 4", Contact: "Program Director", ResponseTime: "Same day", When: "Major incident or regulatory impact" },
  ];

  w.OFX_DATA = {
    navigation: navigation, heroSlides: heroSlides, programInfo: programInfo, keyStats: keyStats, leadershipMessage: leadershipMessage,
    about: about, news: news, milestones: milestones, faqs: faqs, champions: champions, events: events, videos: videos, stories: stories,
    courses: courses, learningPaths: learningPaths, activities: activities, surveys: surveys, games: games, quizQuestions: quizQuestions,
    triviaStatements: triviaStatements, wordSearchWords: wordSearchWords, spinPrizes: spinPrizes, leaderboard: leaderboard, contests: contests,
    resources: resources, supportChannels: supportChannels, escalationMatrix: escalationMatrix,
  };
  if (w.OFX && w.OFX.flush) w.OFX.flush();
})();
