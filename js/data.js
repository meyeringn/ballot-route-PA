// Ballot Route PA: every fact the app shows lives here.
// Each entry has an official source. Update `verified` when you re-check a source.
// Not legal advice. When in doubt, the county board of elections has the final word.

export const VERIFIED = '2026-12-08';

export const SOURCES = {
  accessibleVoting: {
    title: 'Accessible Voting for Citizens with a Disability (PA Department of State)',
    url: 'https://www.pa.gov/agencies/vote/voter-support/accessible-voting',
  },
  alternativeBallot: {
    title: 'Voting by Alternative Ballot (PA Department of State)',
    url: 'https://www.pa.gov/agencies/vote/voter-support/accessible-voting/alternative-ballot',
  },
  remoteBallot: {
    title: 'Accessible Remote Ballot Marking for Mail Voting (PA Department of State)',
    url: 'https://www.pa.gov/agencies/vote/voter-support/accessible-voting/accessible-remote-ballot-marking-solution-for-mail-voting',
  },
  mailBallot: {
    title: 'Mail-in and Absentee Ballots (PA Department of State)',
    url: 'https://www.pa.gov/agencies/vote/voter-support/mail-in-and-absentee-ballot',
  },
  applyMail: {
    title: 'Apply for a Mail-in or Absentee Ballot',
    url: 'https://www.pa.gov/services/vote/apply-for-a-mail-in-or-absentee-ballot',
  },
  emergencyAbsentee: {
    title: 'Emergency Absentee Ballot (PA Department of State)',
    url: 'https://www.pa.gov/agencies/vote/voter-support/mail-in-and-absentee-ballot/emergency-absentee-ballot',
  },
  designatedAgent: {
    title: 'Designated Agent Form for Mail Ballots (PDF)',
    url: 'https://www.pa.gov/content/dam/copapwp-pagov/en/vote/resources/documents-and-forms/Authorize-Designated-Agent-for-Mail-in-or-Absentee-Ballot.pdf',
  },
  assistanceForm: {
    title: 'Declaration of Need of Assistance (PDF)',
    url: 'https://www.pa.gov/content/dam/copapwp-pagov/en/vote/resources/documents-and-forms/Declaration-of-Need-of-Assistance-English.pdf',
  },
  careFacility: {
    title: 'Fact Sheet for Voters in Long-Term Care Facilities (PDF)',
    url: 'https://pa.gov/content/dam/copapwp-pagov/en/dos/resources/voting-and-elections/directives-and-guidance/fact-sheet-voters-long-term-care-facilities.pdf',
  },
  votingDemos: {
    title: 'Voting System Demos by County',
    url: 'https://www.pa.gov/agencies/vote/voter-support/voting-system-demos',
  },
  pollingPlace: {
    title: 'Find Your Polling Place',
    url: 'https://www.pa.gov/services/vote/find-your-local-polling-place',
  },
  countyContacts: {
    title: 'Contact Your County Election Officials',
    url: 'https://www.pa.gov/agencies/vote/contact-us/contact-your-election-officials',
  },
  register: {
    title: 'Register to Vote',
    url: 'https://vote.pa.gov/Register',
  },
  status: {
    title: 'Check Your Voter Registration Status',
    url: 'https://vote.pa.gov/Status',
  },
  upcoming: {
    title: 'Upcoming Elections and Deadlines (PA Department of State)',
    url: 'https://www.pa.gov/agencies/vote/elections/upcoming-elections',
  },
  futureDates: {
    title: 'Future Election Dates 2026–2032 (Berks County, PA)',
    url: 'https://www.berkspa.gov/getmedia/204214cb-6e78-4b8c-be68-d2376a43ad63/Future-Election-Dates-2026-32.pdf',
  },
  ballotGap: {
    title: 'BallotGap PHL: Philadelphia polling place accessibility lookup',
    url: 'https://meyeringn.github.io/ballotgap-phl/',
  },
};

export const HOTLINE = { label: '1-877-VOTESPA', tel: '+18778683772' };

// Election being planned for.
// The state has not posted its 2027 calendar yet, so these deadlines are worked out
// from the state's standing rules and flagged projected: true. Replace them with the
// official calendar when it's published.
export const ELECTION = {
  id: '2027-primary',
  name: '2027 Municipal Primary',
  date: '2027-05-18',
  pollsOpen: '7 a.m.',
  pollsClose: '8 p.m.',
  dateSource: 'futureDates',
  deadlines: [
    {
      key: 'register',
      label: 'Last day to register or change party',
      date: '2027-05-03',
      time: '',
      projected: true,
      rule: 'Registration closes 15 days before the election.',
      source: 'upcoming',
    },
    {
      key: 'applyMail',
      label: 'Last day to apply for a mail, absentee or alternative ballot',
      date: '2027-05-11',
      time: '5 p.m.',
      projected: true,
      rule: 'Applications close at 5 p.m. on the Tuesday before the election.',
      source: 'alternativeBallot',
    },
    {
      key: 'emergency',
      label: 'Emergency ballot applications (hospital, sudden illness or disability)',
      date: '2027-05-18',
      time: '8 p.m.',
      projected: false,
      rule: 'Emergency applications are due at the county election office by 8 p.m. on Election Day.',
      source: 'emergencyAbsentee',
    },
    {
      key: 'returnMail',
      label: 'Mail ballots must be received by the county',
      date: '2027-05-18',
      time: '8 p.m.',
      projected: false,
      rule: 'The county must receive the ballot by 8 p.m. A postmark is not enough.',
      source: 'mailBallot',
    },
    {
      key: 'electionDay',
      label: 'Election Day: polls open 7 a.m. to 8 p.m.',
      date: '2027-05-18',
      time: '',
      projected: false,
      rule: 'Primaries are held on the third Tuesday in May in odd-numbered years.',
      source: 'futureDates',
    },
  ],
};

export const COUNTIES = [
  'Adams', 'Allegheny', 'Armstrong', 'Beaver', 'Bedford', 'Berks', 'Blair', 'Bradford',
  'Bucks', 'Butler', 'Cambria', 'Cameron', 'Carbon', 'Centre', 'Chester', 'Clarion',
  'Clearfield', 'Clinton', 'Columbia', 'Crawford', 'Cumberland', 'Dauphin', 'Delaware',
  'Elk', 'Erie', 'Fayette', 'Forest', 'Franklin', 'Fulton', 'Greene', 'Huntingdon',
  'Indiana', 'Jefferson', 'Juniata', 'Lackawanna', 'Lancaster', 'Lawrence', 'Lebanon',
  'Lehigh', 'Luzerne', 'Lycoming', 'McKean', 'Mercer', 'Mifflin', 'Monroe', 'Montgomery',
  'Montour', 'Northampton', 'Northumberland', 'Perry', 'Philadelphia', 'Pike', 'Potter',
  'Schuylkill', 'Snyder', 'Somerset', 'Sullivan', 'Susquehanna', 'Tioga', 'Union',
  'Venango', 'Warren', 'Washington', 'Wayne', 'Westmoreland', 'Wyoming', 'York',
];

// The six questions. `id` keys match the answers object used by route.js.
export const QUESTIONS = [
  {
    id: 'county',
    type: 'select',
    legend: 'Which county do you live in?',
    hint: 'Each county runs its own elections. This tells you who to call.',
  },
  {
    id: 'registered',
    type: 'radio',
    legend: 'Are you registered to vote at your current address?',
    options: [
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No, or I moved' },
      { value: 'unsure', label: "I'm not sure" },
    ],
  },
  {
    id: 'party',
    type: 'radio',
    legend: 'Are you registered as a Democrat or a Republican?',
    hint: 'Pennsylvania primaries are closed. We ask only so we can show you what will be on your ballot. We never ask who you support.',
    options: [
      { value: 'major', label: 'Yes, one of those two' },
      { value: 'other', label: 'No: independent, no party or another party' },
      { value: 'unsure', label: "I'm not sure" },
    ],
  },
  {
    id: 'method',
    type: 'radio',
    legend: 'How would you like to vote?',
    options: [
      { value: 'mail', label: 'From home, by mail' },
      { value: 'person', label: 'In person at my polling place' },
      { value: 'unsure', label: 'Not sure yet. Show me my options.' },
    ],
  },
  {
    id: 'needs',
    type: 'checkbox',
    legend: 'What would make voting easier for you?',
    hint: 'Choose all that apply, or none. Your answers stay on this device.',
    options: [
      { value: 'entry', label: 'Getting into the building (steps, parking, doors, distance)' },
      { value: 'print', label: 'Reading or marking a paper ballot (blind, low vision, limited hand use, learning disability)' },
      { value: 'helper', label: 'Having a person I choose help me vote' },
      { value: 'delivery', label: 'Getting my mail ballot to the election office' },
      { value: 'ride', label: 'Getting a ride' },
      { value: 'facility', label: 'I live in a nursing home or care facility' },
      { value: 'hospital', label: 'I might be in the hospital around Election Day' },
    ],
  },
  {
    id: 'polling',
    type: 'radio',
    legend: 'Has your county said your polling place is not accessible?',
    hint: 'Counties have to tell the public which polling places they consider inaccessible.',
    options: [
      { value: 'no', label: 'No, it is accessible' },
      { value: 'yes', label: 'Yes, it is not accessible' },
      { value: 'unsure', label: "I don't know" },
    ],
    extra: { id: 'age65', label: 'I am 65 or older' },
  },
];

// Plain-language explainers for the "Know your options" section.
export const OPTIONS = [
  {
    id: 'mail',
    name: 'Mail-in ballot',
    plain: 'Any registered voter can vote by mail. You do not need a reason.',
    source: 'mailBallot',
  },
  {
    id: 'alternative',
    name: 'Alternative ballot',
    plain: 'A paper ballot mailed to you, for voters who have a disability or are 65 or older and whose county says their polling place is not accessible. You can use it even if you could get inside.',
    source: 'alternativeBallot',
  },
  {
    id: 'remote',
    name: 'Accessible remote ballot',
    plain: 'Lets Disabled voters mark a mail ballot on screen with their own assistive technology, then print it and return it. Apply for a mail ballot first, then ask for the remote ballot.',
    source: 'remoteBallot',
  },
  {
    id: 'emergency',
    name: 'Emergency absentee ballot',
    plain: "If you get sick, become Disabled or land in the hospital after the mail ballot deadline, you can still apply, up to 8 p.m. on Election Day. Someone you authorize can pick up and deliver it for you.",
    source: 'emergencyAbsentee',
  },
  {
    id: 'agent',
    name: 'Designated agent',
    plain: 'If a disability keeps you from delivering your own mail ballot, you can name someone in writing to deliver it for you.',
    source: 'designatedAgent',
  },
  {
    id: 'helper',
    name: 'Help at the polls',
    plain: "You can bring a person of your choice to help you vote. It can't be your employer, your union representative or the Judge of Elections. The first time, you'll sign a Declaration of Need of Assistance.",
    source: 'accessibleVoting',
  },
  {
    id: 'machine',
    name: 'Accessible voting machine',
    plain: 'Every polling place in Pennsylvania must have at least one accessible voting system, such as audio or tactile keys. You can watch a demo of your county’s machine ahead of time.',
    source: 'votingDemos',
  },
];

// Door Check: an Election Day access checklist, grouped like a route from the curb to the ballot.
export const DOOR_CHECK = [
  {
    id: 'arrive',
    title: 'Arriving',
    items: [
      { id: 'parking', text: 'Accessible parking spaces are marked and open' },
      { id: 'dropoff', text: 'There is a safe drop-off spot near the entrance' },
      { id: 'path', text: 'The path from parking or the sidewalk has no steps and is in good repair' },
      { id: 'signs', text: 'Signs point to the accessible entrance' },
    ],
  },
  {
    id: 'enter',
    title: 'Entrance',
    items: [
      { id: 'noStep', text: 'The entrance is step-free, or a ramp is in place and usable' },
      { id: 'door', text: 'The door is easy to open, automatic or propped open' },
      { id: 'threshold', text: 'No high threshold or gap at the door' },
      { id: 'unlocked', text: 'The accessible entrance is unlocked during voting hours' },
    ],
  },
  {
    id: 'inside',
    title: 'Inside',
    items: [
      { id: 'route', text: 'The route to the voting room is clear and wide enough for a wheelchair' },
      { id: 'level', text: 'The voting room is on the entry level, or a working elevator is available' },
      { id: 'seating', text: 'There is somewhere to sit while waiting' },
      { id: 'lighting', text: 'The lighting is good enough to read the ballot' },
    ],
  },
  {
    id: 'vote',
    title: 'Voting',
    items: [
      { id: 'machineOn', text: 'The accessible voting machine is set up and turned on' },
      { id: 'machinePrivate', text: 'The accessible machine is placed so voters have privacy' },
      { id: 'staffKnow', text: 'Poll workers know how to start the accessible machine' },
      { id: 'assistForm', text: 'Declaration of Need of Assistance forms are available' },
    ],
  },
];
