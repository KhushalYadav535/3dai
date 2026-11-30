export const DIALOGUES = {
  security_greeting: {
    id: 'security_greeting',
    speaker: 'Marcus Vance',
    role: 'Security Officer',
    text: 'Good morning! Welcome to Sentient Digital. May I know the purpose of your visit?',
    options: [
      {
        id: 'business_meeting',
        label: 'Business Meeting',
        nextDialogue: 'security_approved',
        action: 'OPEN_SECURITY_GATE',
        visitPurpose: 'Business Meeting',
      },
      {
        id: 'job_interview',
        label: 'Job Interview',
        nextDialogue: 'security_interview_approved',
        action: 'OPEN_SECURITY_GATE',
        visitPurpose: 'Job Interview',
      },
      {
        id: 'partnership_inquiry',
        label: 'Partnership / Enterprise Inquiry',
        nextDialogue: 'security_approved',
        action: 'OPEN_SECURITY_GATE',
        visitPurpose: 'Partnership Inquiry',
      },
      {
        id: 'explore_company',
        label: 'Explore Our Company',
        nextDialogue: 'security_explore_approved',
        action: 'OPEN_SECURITY_GATE',
        visitPurpose: 'Company Tour',
      },
    ],
  },
  security_approved: {
    id: 'security_approved',
    speaker: 'Marcus Vance',
    role: 'Security Officer',
    text: 'Certainly! Your Visitor Pass has been printed at the desk and the glass gate is open. Please proceed straight to Reception.',
    options: [
      {
        id: 'walk_to_reception',
        label: 'Proceed to Reception',
        action: 'WALK_TO_RECEPTION',
      },
    ],
  },
  security_interview_approved: {
    id: 'security_interview_approved',
    speaker: 'Marcus Vance',
    role: 'Security Officer',
    text: 'Welcome! I have issued your Interview Visitor Badge. Elena at Reception will escort you directly to our Engineering Wing.',
    options: [
      {
        id: 'walk_to_reception',
        label: 'Proceed to Reception',
        action: 'WALK_TO_RECEPTION',
      },
    ],
  },
  security_explore_approved: {
    id: 'security_explore_approved',
    speaker: 'Marcus Vance',
    role: 'Security Officer',
    text: 'Welcome aboard! Your Visitor Pass is active and the gate is unlocked. Elena at Reception will escort you through our rooms and AI Innovation Lab.',
    options: [
      {
        id: 'walk_to_reception',
        label: 'Proceed to Reception',
        action: 'WALK_TO_RECEPTION',
      },
    ],
  },

  reception_greeting: {
    id: 'reception_greeting',
    speaker: 'Elena Rostova',
    role: 'Client Concierge • Sentient Digital',
    text: 'Hello! Welcome to Sentient Digital. Which solution track can I escort you through today?',
    options: [
      {
        id: 'req_ai',
        label: 'Custom AI Solution (Agents, Vision & Voice)',
        nextDialogue: 'response_ai',
        requirement: 'Custom AI Solution',
      },
      {
        id: 'req_banking',
        label: 'Enterprise Banking Software',
        nextDialogue: 'response_banking',
        requirement: 'Enterprise Banking Software',
      },
      {
        id: 'req_it',
        label: 'Cloud & IT Engineering Services',
        nextDialogue: 'response_it_services',
        requirement: 'Cloud & IT Engineering Services',
      },
      {
        id: 'req_mvp',
        label: 'MVP & Product Prototyping (HRMS / Sahayog)',
        nextDialogue: 'response_mvp',
        requirement: 'MVP & Rapid Prototyping',
      },
    ],
  },

  response_ai: {
    id: 'response_ai',
    speaker: 'Elena Rostova',
    role: 'Client Concierge • Sentient Digital',
    highlightZone: 'AI Innovation Lab (Dr. Amara Chen)',
    text: 'Excellent choice! Our Applied AI team builds custom LLM copilots, voice agents, and computer vision pipelines. Follow me — I will walk beside you into our AI Innovation Lab to meet Dr. Amara Chen.',
    options: [
      {
        id: 'escort_lab',
        label: 'Follow Elena to AI Innovation Lab',
        action: 'PROCEED_TO_LAB',
      },
      {
        id: 'escort_meeting',
        label: 'Follow Elena to Meeting Room',
        action: 'PROCEED_TO_MEETING',
      },
      {
        id: 'book_now',
        label: 'Book Consultation Directly',
        action: 'OPEN_BOOKING',
      },
      {
        id: 'back_options',
        label: 'Choose Another Requirement',
        nextDialogue: 'reception_greeting',
      },
    ],
  },

  response_banking: {
    id: 'response_banking',
    speaker: 'Elena Rostova',
    role: 'Client Concierge • Sentient Digital',
    highlightZone: 'Product Engineering Wing & Meeting Suite',
    text: 'Wonderful! Our CoreBank Suite powers real-time ledgers, regulatory compliance, and AI fraud defense. Follow me right this way to inspect live banking dashboards in our Engineering Wing or Meeting Suite.',
    options: [
      {
        id: 'escort_ws',
        label: 'Follow Elena to Engineering Wing',
        action: 'PROCEED_TO_WORKSTATIONS',
      },
      {
        id: 'escort_meeting',
        label: 'Follow Elena to Meeting Room',
        action: 'PROCEED_TO_MEETING',
      },
      {
        id: 'book_now',
        label: 'Book Banking Demo / Consultation',
        action: 'OPEN_BOOKING',
      },
      {
        id: 'back_options',
        label: 'Choose Another Requirement',
        nextDialogue: 'reception_greeting',
      },
    ],
  },

  response_it_services: {
    id: 'response_it_services',
    speaker: 'Elena Rostova',
    role: 'Client Concierge • Sentient Digital',
    highlightZone: 'Executive Meeting Room & Engineering Wing',
    text: 'Great! From cloud architecture modernization to DevSecOps automation and dedicated engineering pods, we deliver mission-critical IT systems. Follow me to our Executive Meeting Room or Engineering Wing.',
    options: [
      {
        id: 'escort_meeting',
        label: 'Follow Elena to Meeting Room',
        action: 'PROCEED_TO_MEETING',
      },
      {
        id: 'escort_ws',
        label: 'Follow Elena to Engineering Wing',
        action: 'PROCEED_TO_WORKSTATIONS',
      },
      {
        id: 'book_now',
        label: 'Book IT Architecture Consultation',
        action: 'OPEN_BOOKING',
      },
      {
        id: 'back_options',
        label: 'Choose Another Requirement',
        nextDialogue: 'reception_greeting',
      },
    ],
  },

  response_mvp: {
    id: 'response_mvp',
    speaker: 'Elena Rostova',
    role: 'Client Concierge • Sentient Digital',
    highlightZone: 'Product Engineering Wing & AI Innovation Lab',
    text: 'Delighted to walk you through our rapid MVP engineering and flagship products — SentientCore AI, CoreBank Suite, HRMS Copilot, and SpatialCommerce 3D! Follow me to our Engineering Wing.',
    options: [
      {
        id: 'escort_ws',
        label: 'Follow Elena to Engineering Wing (MVP & Products)',
        action: 'PROCEED_TO_WORKSTATIONS',
      },
      {
        id: 'escort_lab',
        label: 'Follow Elena to AI Innovation Lab',
        action: 'PROCEED_TO_LAB',
      },
      {
        id: 'book_now',
        label: 'Book MVP Scoping Consultation',
        action: 'OPEN_BOOKING',
      },
      {
        id: 'back_options',
        label: 'Choose Another Requirement',
        nextDialogue: 'reception_greeting',
      },
    ],
  },

  meeting_arrival: {
    id: 'meeting_arrival',
    speaker: 'Elena Rostova',
    role: 'Executive Meeting Room',
    text: 'Here is our Executive Meeting Room. Thank you for visiting Sentient Digital. Let\'s build something innovative together — take a seat or schedule your consultation right away.',
    options: [
      {
        id: 'sit_and_book',
        label: 'Take a Seat & Open Consultation Booking',
        action: 'SIT_AND_BOOK',
      },
      {
        id: 'sit_meeting',
        label: 'Take a Seat at Conference Table',
        action: 'SIT_MEETING_CHAIR',
      },
      {
        id: 'visit_ws',
        label: 'Follow Elena to Engineering Wing',
        action: 'PROCEED_TO_WORKSTATIONS',
      },
      {
        id: 'visit_lab',
        label: 'Follow Elena to AI Innovation Lab',
        action: 'PROCEED_TO_LAB',
      },
    ],
  },

  workstations_arrival: {
    id: 'workstations_arrival',
    speaker: 'Elena Rostova',
    role: 'Product Engineering Wing',
    text: 'Welcome to our Product Engineering Wing featuring SentientCore AI, CoreBank Suite, HRMS Copilot, and SpatialCommerce 3D. Ready to discuss your build in the Meeting Room?',
    options: [
      {
        id: 'go_meeting_from_ws',
        label: 'Follow Elena to Meeting Room',
        action: 'PROCEED_TO_MEETING',
      },
      {
        id: 'book_from_ws',
        label: 'Book Project Consultation',
        action: 'OPEN_BOOKING',
      },
      {
        id: 'go_lab_from_ws',
        label: 'Follow Elena to AI Innovation Lab',
        action: 'PROCEED_TO_LAB',
      },
      {
        id: 'free_explore_ws',
        label: 'Continue Free Exploration',
        action: 'CLOSE_DIALOGUE',
      },
    ],
  },

  lab_arrival: {
    id: 'lab_arrival',
    speaker: 'Dr. Amara Chen',
    role: 'Principal AI Architect • Sentient Digital AI Lab',
    text: 'Welcome to our AI Innovation Lab — I\'m Dr. Amara Chen. Switch the live neural core modes below to inspect AI Agents, Vision Net, and Cloud Ops telemetry, or let Elena walk you to our Executive Meeting Room.',
    options: [
      {
        id: 'go_meeting_from_lab',
        label: 'Follow Elena to Meeting Room',
        action: 'PROCEED_TO_MEETING',
      },
      {
        id: 'book_from_lab',
        label: 'Book AI Consultation Now',
        action: 'OPEN_BOOKING',
      },
      {
        id: 'free_explore_lab',
        label: 'Inspect Live Hologram Core',
        action: 'CLOSE_DIALOGUE',
      },
    ],
  },
};
