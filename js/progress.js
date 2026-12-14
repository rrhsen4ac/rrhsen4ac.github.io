/* =========================================================
   RRHS En4AC — progress data
   ---------------------------------------------------------
   This one file feeds the partner tracker and timeline on
   the Progress page and the snapshot on the home page.
   To update the site, edit the entries below and push.

   STAGES (use the number in `stage`):
     1 Contacted      – we reached out
     2 Interested     – they replied and want to work with us
     3 Discovery call – first call scheduled or done
     4 Planning       – project scope and timeline being set
     5 Building       – a student team is working on it
     6 Delivered      – handed off to the nonprofit
   ========================================================= */

window.RRHS_STAGES = [
  'Contacted',
  'Interested',
  'Discovery call',
  'Planning',
  'Building',
  'Delivered'
];

window.RRHS_OUTREACH = {
  contacted: 123,
  updated: 'December 14, 2026'
};

window.RRHS_PARTNERS = [
  {
    name: 'Changing Expectations',
    url: 'https://www.changeexpectations.org/',
    logo: 'assets/partners/changing-expectations.png',
    project: 'Responsible AI Design Studio',
    projectNote: 'A one-year program for which Changing Expectations is applying for a grant, with Round Rock High School as the main location.',
    area: 'Responsible AI',
    stage: 4,
    stageNote: 'Grant application in progress',
    next: 'Stay in touch through the grant application and plan the studio with their team.'
  },
  {
    name: 'Big Brothers Big Sisters of Central Texas',
    url: 'https://www.bigmentoring.org/',
    logo: 'assets/partners/bbbs-central-texas.svg',
    logoDark: true,
    project: 'Technology and design support',
    projectNote: 'Student tech and design work supporting youth mentoring. Specific project to be set on the first call.',
    area: 'Technology & design',
    stage: 3,
    stageNote: 'Call being scheduled',
    next: 'Hold the partnership call and pick a first project.'
  },
  {
    name: 'MoonShine Wildlife Rehabilitation',
    url: 'https://moonshinewildliferehab.org/',
    logo: 'assets/partners/moonshine-wildlife-rehab.png',
    project: 'Design, CAD and website support',
    projectNote: 'Support for their wildlife rescue and rehabilitation work. Specific project to be set on the first call.',
    area: 'Design, CAD & web',
    stage: 2,
    stageNote: '',
    next: 'Schedule a discovery call.'
  },
  {
    name: 'Georgetown Arts & Culture',
    url: 'https://georgetowntexas.gov/government/arts_and_culture/',
    logo: 'assets/partners/georgetown-arts-culture.png',
    project: 'Artist and exhibition videos',
    projectNote: 'Short videos for local artists and exhibitions, plus design and tech help.',
    area: 'Media & design',
    stage: 2,
    stageNote: '',
    next: 'Schedule a discovery call.'
  }
];

/* Timeline entries, oldest first.
   status: 'done', 'current' or 'planned' */
window.RRHS_TIMELINE = [
  {
    when: 'December 5–8, 2026',
    title: 'Outreach begins',
    text: 'We started emailing Central Texas nonprofits to offer free student help with engineering, CAD, web, apps, design and media. The first 10 organizations were in Williamson County and Austin.',
    status: 'done'
  },
  {
    when: 'December 10–11, 2026',
    title: '123 nonprofits contacted',
    text: 'The first outreach round finished with 123 organizations contacted in Round Rock, Georgetown, Cedar Park and the Austin area.',
    status: 'done'
  },
  {
    when: 'December 11, 2026',
    title: 'First four nonprofits reply',
    text: 'Four organizations said they want to work with us:',
    list: [
      'Changing Expectations: Responsible AI Design Studio (grant application)',
      'Big Brothers Big Sisters of Central Texas: technology and design',
      'MoonShine Wildlife Rehabilitation: design, CAD and web',
      'Georgetown Arts & Culture: artist and exhibition videos, design'
    ],
    status: 'done'
  },
  {
    when: 'December 13, 2026',
    title: 'First partners announced',
    text: 'We posted an update about the first organizations to respond.',
    link: { label: 'Read the update', href: 'blog.html#first_wave_nonprofits_dec_2026' },
    status: 'done'
  },
  {
    when: 'December 2026 – January 2027',
    title: 'Discovery calls and planning',
    text: 'Calls with each interested nonprofit to agree on a specific project, while we follow up with the rest of the outreach list.',
    status: 'current'
  },
  {
    when: 'Date TBA',
    title: 'First member interest meeting',
    text: 'Meeting time and room will go out on Remind (code rrhsen4ac) and to everyone who fills out the membership form.',
    status: 'planned'
  },
  {
    when: 'Spring 2027',
    title: 'First projects start',
    text: 'Student teams begin work on the projects set during the discovery calls.',
    status: 'planned'
  }
];
