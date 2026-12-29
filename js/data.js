// Ballot Route PA: every fact the app shows lives here.
// Each entry has an official source. Update `verified` when you re-check a source.
// Not legal advice. When in doubt, the county board of elections has the final word.

export const VERIFIED = '2026-12-08';
// When the 2027 election dates below were last checked against the state's calendar.
export const DATES_VERIFIED = '2026-12-28';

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
// Dates are from the Pennsylvania Department of State's 2027 calendar (SOURCES.upcoming).
// The calendar gives no hour for mail ballot applications; 5 p.m. is the state's standing rule.
// If you add an election before its calendar is posted, set projected: true on each date.
export const ELECTION = {
  id: '2027-primary',
  name: '2027 Municipal Primary',
  date: '2027-05-18',
  pollsOpen: '7 a.m.',
  pollsClose: '8 p.m.',
  dateSource: 'upcoming',
  deadlines: [
    {
      key: 'register',
      label: 'Last day to register or change party',
      date: '2027-05-03',
      time: '',
      projected: false,
      rule: 'Registration closes 15 days before the election.',
      source: 'upcoming',
    },
    {
      key: 'applyMail',
      label: 'Last day to apply for a mail, absentee or alternative ballot',
      date: '2027-05-11',
      time: '5 p.m.',
      projected: false,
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
      source: 'upcoming',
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

// County election offices, from the PA Department of State's county contacts page
// (SOURCES.countyContacts). Office-wide email addresses only; staff mailboxes are left out
// because they change. Re-check every entry when you update COUNTY_VERIFIED.
export const COUNTY_VERIFIED = '2026-12-11';

export const COUNTY_OFFICES = {
  Adams: { phone: "(717) 337-9832", tel: "+17173379832", email: null, address: "230 Greenamyer Lane, Suite 100, Gettysburg, PA 17325-2313", url: "https://adamscountypa.gov/departments/electionsandvoterregistration" },
  Allegheny: { phone: "(412) 350-4500", tel: "+14123504500", email: null, address: "542 Forbes Ave., Suite 312, Pittsburgh, PA 15219-2953", url: "https://www.alleghenycounty.us/elections/index.aspx" },
  Armstrong: { phone: "(724) 548-3222", tel: "+17245483222", email: null, address: "450 East Market St., Kittanning, PA 16201", url: "https://www.co.armstrong.pa.us/index.php/resourses-m/election-results-unofficial-m" },
  Beaver: { phone: "(724) 770-4440", tel: "+17247704440", email: null, address: "810 Third St., Beaver, PA 15009", url: "https://www.beavercountypa.gov/departments/election-bureau" },
  Bedford: { phone: "(814) 623-4807", tel: "+18146234807", email: null, address: "200 S. Juliana Street, 3rd Floor, Ste 301, Bedford, PA 15522", url: "https://www.bedfordcountypa.org/departments/elections/index.php" },
  Berks: { phone: "(610) 478-6490", tel: "+16104786490", email: null, address: "633 Court St., 1st Floor, Reading, PA 19601", url: "https://www.berkspa.gov/departments/election-services" },
  Blair: { phone: "(814) 693-3287", tel: "+18146933287", email: null, address: "Blair County Courthouse, 279 Loop Road, Hollidaysburg, PA 16648", url: "https://www.blairco.org/departments/elections-voter-registration" },
  Bradford: { phone: "(570) 265-1717", tel: "+15702651717", email: null, address: "6 Court St., Suite 2, Towanda, PA 18848", url: "https://www.bradfordcountypa.gov/" },
  Bucks: { phone: "(215) 348-6154", tel: "+12153486154", email: "elections@buckscounty.org", address: "55 E. Court St., Doylestown, PA 18901", url: "https://www.buckscounty.gov/1252/Board-of-Elections" },
  Butler: { phone: "(724) 284-5308", tel: "+17242845308", email: null, address: "227 W. Cunningham St., Butler, PA 16001", url: "https://www.butlercountypa.gov/160/Bureau-of-Elections" },
  Cambria: { phone: "(814) 472-1460", tel: "+18144721460", email: null, address: "200 S. Center St., Ebensburg, PA 15931", url: "https://www.cambriacountypa.gov/election-office" },
  Cameron: { phone: "(814) 486-9321", tel: "+18144869321", email: null, address: "Cameron Co. Courthouse, 20 E. 5th St., Emporium, PA 15834", url: "https://www.cameroncountypa.com/resident/elections/index.php" },
  Carbon: { phone: "(570) 325-4801", tel: "+15703254801", email: null, address: "44 Susquehanna Street, PO Box 170, Jim Thorpe, PA 18229", url: "https://www.carboncountypa.gov/services/elections_voter_registration/index.php" },
  Centre: { phone: "(814) 355-6703", tel: "+18143556703", email: "elections@centrecountypa.gov", address: "Community Services Building, 502 East Howard, Suite 91, Bellefonte, PA 16823", url: "https://centrecountyvotes.gov/" },
  Chester: { phone: "(610) 344-6410", tel: "+16103446410", email: "ccelectionofficials@chesco.org", address: "Government Services Ctr., 601 Westtown Rd., Ste. 150, PO Box 2747, West Chester, PA 19382", url: "https://www.chesco.org/156/Voter-Services" },
  Clarion: { phone: "(814) 226-4000", tel: "+18142264000", email: null, address: "330 Main Street, Rm 104, Clarion, PA 16214", url: "https://www.co.clarion.pa.us/government/departments/elections__voter_registration/index.php" },
  Clearfield: { phone: "(814) 765-2642", tel: "+18147652642", email: "elections@clearfieldcountypa.gov", address: "212 E Locust St., Clearfield, PA 16830", url: "https://clearfieldcountypa.gov/197/Election-Voter-Registration" },
  Clinton: { phone: "(570) 893-4019", tel: "+15708934019", email: null, address: "2 Piper Way, Suite 309, Lock Haven, PA 17745-0928", url: "https://www.clintoncountypa.gov/departments/voter-registration" },
  Columbia: { phone: "(570) 389-5640", tel: "+15703895640", email: null, address: "Columbia Co. Courthouse, 11 W. Main Street, Bloomsburg, PA 17815-0380", url: "http://www.columbiapa.org/voter/" },
  Crawford: { phone: "(814) 333-7307", tel: "+18143337307", email: null, address: "903 Diamond Park, Meadville, PA 16335", url: "https://www.crawfordcountypa.net/VoterServices/Pages/home.aspx" },
  Cumberland: { phone: "(717) 240-6385", tel: "+17172406385", email: "bureauofelections@cumberlandcountypa.gov", address: "1601 Ritner Highway, Carlisle, PA 17013", url: "https://www.cumberlandcountypa.gov/66/Bureau-of-Elections" },
  Dauphin: { phone: "(717) 780-6360", tel: "+17177806360", email: null, address: "Dauphin County Bureau of Registration and Elections, 1251 South 28th Street, Harrisburg, PA 17111", url: "https://www.dauphincounty.gov/government/support-services/registration-elections" },
  Delaware: { phone: "(610) 891-4673", tel: "+16108914673", email: "DelcoElection@co.delaware.pa.us", address: "201 W. Front St., Government Center Bldg., Media, PA 19063", url: "https://www.delcopa.gov/vote" },
  Elk: { phone: "(814) 776-5337", tel: "+18147765337", email: null, address: "300 Center St., P.O. Box 448, Ridgway, PA 15853-0448", url: "https://countyofelkpa.gov/elk-county-offices/elections-voter-registration/" },
  Erie: { phone: "(814) 451-6275", tel: "+18144516275", email: "voterreg@eriecountypa.gov", address: "Erie County Courthouse, 140 W. 6th St., Rm. 112, Erie, PA 16501", url: "https://www.eriecountycouncilpa.gov/elections-voting" },
  Fayette: { phone: "(724) 430-1289", tel: "+17244301289", email: null, address: "2 W Main St., Suite 111, Uniontown, PA 15401-3412", url: "https://www.fayettecountypa.org/230/Election-Bureau" },
  Forest: { phone: "(814) 755-3537", tel: "+18147553537", email: null, address: "526 Elm St., Box #3, Tionesta, PA 16353", url: "https://www.co.forest.pa.us/departments/elections_and_voter_regisration.php" },
  Franklin: { phone: "(717) 261-3810", tel: "+17172613810", email: null, address: "Franklin Co. Com's Office, 272 N. Second Street, Chambersburg, PA 17201", url: "https://www.franklincountypa.gov/index.php?section=governments_voter-registration" },
  Fulton: { phone: "(717) 485-6872", tel: "+17174856872", email: null, address: "Fulton County Election Office, 101 Lincoln Way West, Suite 102, McConnellsburg, PA 17233", url: "https://www.co.fulton.pa.us/elections.php" },
  Greene: { phone: "(724) 852-5230", tel: "+17248525230", email: "elections@greenecountypa.gov", address: "Rm. 102 - County Offc. Bldg, 93 E. High St., Waynesburg, PA 15370", url: "https://greenecountypa.gov/" },
  Huntingdon: { phone: "(814) 643-3091 ext. 205", tel: "+18146433091", email: null, address: "233 Penn St., - Bailey Building, Huntingdon, PA 16652", url: "https://www.huntingdoncountypa.gov/departments/elections" },
  Indiana: { phone: "(724) 465-3852", tel: "+17244653852", email: null, address: "Indiana Co., 825 Philadelphia St., Indiana, PA 15701-3934", url: "https://www.indianacountypa.gov/departments/voting-and-elections/elections" },
  Jefferson: { phone: "(814) 849-1603", tel: "+18148491603", email: null, address: "155 Main St., Brookville, PA 15825", url: "https://www.jeffersoncountypa.com/departments/commissioners/election-info" },
  Juniata: { phone: "(717) 436-7706", tel: "+17174367706", email: null, address: "1 North Main St., Mifflintown, PA 17059", url: "https://www.juniataco.org/departments/voter-registration" },
  Lackawanna: { phone: "(570) 963-6737", tel: "+15709636737", email: null, address: "Lackawanna County, 123 Wyoming Ave., 2nd Floor, Scranton, PA 18503", url: "https://www.lackawannacounty.org/government/departments/elections/index.php" },
  Lancaster: { phone: "(717) 299-8293", tel: "+17172998293", email: null, address: "150 N. Queen St., Suite 117, Lancaster, PA 17603", url: "https://co.lancaster.pa.us/elections" },
  Lawrence: { phone: "(724) 656-2161", tel: "+17246562161", email: "lcvote@lawrencecountypa.gov", address: "Lawrence Co. Gov't Ctr., 430 Court St., New Castle, PA 16101-3593", url: "https://lawrencecountypa.gov/departments/voter-elections" },
  Lebanon: { phone: "(717) 228-4428", tel: "+17172284428", email: "voter@lebanoncountypa.gov", address: "Municipal Building, Room 209, 400 South 8th Street, Lebanon, PA 17042", url: "https://lebanoncountypa.gov/departments/voter-registration" },
  Lehigh: { phone: "(610) 782-3194", tel: "+16107823194", email: null, address: "Lehigh Co. Government Center, 17 S. 7th St., Allentown, PA 18101", url: "https://www.lehighcounty.org/departments/voter-registration/voter-office-information" },
  Luzerne: { phone: "(570) 825-1715", tel: "+15708251715", email: "elections@luzernecounty.org", address: "20 N. Pennsylvania Ave., Ste. 207, Wilkes-Barre, PA 18701-3505", url: "https://www.luzernecounty.org/396/Elections" },
  Lycoming: { phone: "(570) 327-2267", tel: "+15703272267", email: null, address: "48 W. Third St., Williamsport, PA 17701", url: "https://www.lyco.org/vote" },
  McKean: { phone: "(814) 887-3203", tel: "+18148873203", email: null, address: "McKean Co. Courthouse, 500 W. Main St., Smethport, PA 16749", url: "https://www.mckeancountypa.org/departments/voter_registration___elections/index.php" },
  Mercer: { phone: "(724) 662-7542", tel: "+17246627542", email: null, address: "130 North Pitt Street, Suite B, Mercer, PA 16137", url: "https://www.mercercountypa.gov/election" },
  Mifflin: { phone: "(717) 248-6571", tel: "+17172486571", email: null, address: "20 N. Wayne St., Lewistown, PA 17044", url: "https://www.mifflincountypa.gov/voter-registration-elections" },
  Monroe: { phone: "(570) 517-3165", tel: "+15705173165", email: null, address: "Monroe Co. Admin. Offices, One Quaker Plaza, Rm. 105, Stroudsburg, PA 18360", url: "https://www.monroecountypa.gov/departments/elections" },
  Montgomery: { phone: "(610) 278-3280", tel: "+16102783280", email: "montcovotes@montgomerycountypa.gov", address: "Montgomery County Voter Services, One Montgomery Plaza, 425 Swede St., Suite 602, Norristown, PA 19401", url: "https://www.montgomerycountypa.gov/753/Voter-Services" },
  Montour: { phone: "(570) 271-3000", tel: "+15702713000", email: null, address: "Montour County Elections, 435 E Front St., Danville, PA 17821", url: "https://www.montourcounty.gov/departments/elections" },
  Northampton: { phone: "(610) 829-6260", tel: "+16108296260", email: "election@norcopa.gov", address: "669 Washington St., Lower Level, Easton, PA 18042-7408", url: "https://www.norcopa.gov/election-voting" },
  Northumberland: { phone: "(570) 988-4209", tel: "+15709884209", email: null, address: "320 North Second Street, Suite 1, Sunbury, PA 17801", url: "https://www.norrycopa.net/index.php/board-of-elections/" },
  Perry: { phone: "(717) 582-2131", tel: "+17175822131", email: null, address: "Freedom Building, 15 W. Main St., New Bloomfield, PA 17068", url: "https://perryco.org/departments/elections-voter-registration/" },
  Philadelphia: { phone: "(215) 686-3469", tel: "+12156863469", email: null, address: "County Board of Elections, 1400 John F Kennedy Blvd, Rm 142, Philadelphia, PA 19107", url: "https://vote.phila.gov/" },
  Pike: { phone: "(570) 296-3427", tel: "+15702963427", email: null, address: "506 Broad St., Pike County Administration Building, Milford, PA 18337-1535", url: "https://www.pikepa.org/government/elections_office/index.php" },
  Potter: { phone: "(814) 274-8467", tel: "+18142748467", email: null, address: "1 N. Main St. Suite 204, Coudersport, PA 16915", url: "https://pottercountypa.gov/departments/voter_registration_and_elections.php" },
  Schuylkill: { phone: "(570) 628-1467", tel: "+15706281467", email: null, address: "Schuylkill Co., 420 N. Centre St., Pottsville, PA 17901", url: "https://schuylkillcountypa.gov/departments/election_bureau/index.php" },
  Snyder: { phone: "(570) 837-4286", tel: "+15708374286", email: null, address: "Snyder Co. Courthouse, 9 West Market St., Middleburg, PA 17842", url: "https://www.snydercounty.org/departments/elections/" },
  Somerset: { phone: "(814) 445-1549", tel: "+18144451549", email: null, address: "Somerset Co., 300 N. Center Ave., Ste. 340, Somerset, PA 15501", url: "http://www.co.somerset.pa.us/department.asp?deptnum=90" },
  Sullivan: { phone: "(570) 946-5201", tel: "+15709465201", email: null, address: "Sullivan Co. Courthouse, P.O. Box 157, 245 Muncy Street, Laporte, PA 18626-0157", url: "https://www.sullivancountypa.gov/offices/election-bureau" },
  Susquehanna: { phone: "(570) 278-4600 ext. 4090", tel: "+15702784600", email: null, address: "P.O. Box 218, 31 Lake Ave., Montrose, PA 18801", url: "https://www.susqco.com/departments/voter-registration/election-resources" },
  Tioga: { phone: "(570) 723-8230", tel: "+15707238230", email: null, address: "Tioga County, 118 Main St., Wellsboro, PA 16901", url: "https://www.tiogacountypa.us/departments/voter-registration" },
  Union: { phone: "(570) 524-8681", tel: "+15705248681", email: null, address: "155 North 15th St., Lewisburg, PA 17837-8822", url: "https://sites.google.com/unionco.org/unioncoelections/home" },
  Venango: { phone: "(814) 432-9508", tel: "+18144329508", email: null, address: "Venango County Courthouse Annex, 1174 Elk St., P.O. Box 831, Franklin, PA 16323", url: "https://www.venangocountypa.gov/departments/voters_elections/index.php" },
  Warren: { phone: "(814) 728-3406", tel: "+18147283406", email: null, address: "Warren Co. Courthouse, 204 4th Ave., Warren, PA 16365", url: "https://warrencountypa.gov/1192/Elections-Voter-Registration" },
  Washington: { phone: "(724) 228-6750", tel: "+17242286750", email: null, address: "95 West Beau St., Suite G10, Washington, PA 15301-4432", url: "https://www.washingtoncopa.gov/elections" },
  Wayne: { phone: "(570) 253-5978", tel: "+15702535978", email: null, address: "925 Court St., Honesdale, PA 18431", url: "https://www.waynecountypa.gov/197/Bureau-Of-Elections" },
  Westmoreland: { phone: "(724) 830-3150", tel: "+17248303150", email: null, address: "Westmoreland Co. Elections/Voter Reg., 2 N. Main St., Greensburg, PA 15601", url: "http://www.westmorelandcountypa.gov" },
  Wyoming: { phone: "(570) 996-2226", tel: "+15709962226", email: null, address: "1 Courthouse Square, Tunkhannock, PA 18657", url: "https://wyomingcountypa.gov/" },
  York: { phone: "(717) 771-9604", tel: "+17177719604", email: "evr@yorkcountypa.gov", address: "Office of Elections and Voter Registration, County of York, 2401 Pleasant Valley Rd, Suite 219, York, PA 17402", url: "https://yorkcountypa.gov/503/Elections-Voter-Registration" },
};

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
