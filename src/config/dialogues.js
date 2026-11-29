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
    text: 'Hello! Welcome to Sentient Digital. How can we help you today?',
    options: [
      {
        id: 'req_ai',
        label: 'I need an AI Solution.',
        nextDialogue: 'response_ai',
        requirement: 'AI Solution',
      },
      {
        id: 'req_web',
        label: 'I want to build a Website or Application.',
        nextDialogue: 'response_web',
        requirement: 'Website or Application',
      },
      {
        id: 'req_software',
        label: 'I am interested in Software Development.',
        nextDialogue: 'response_software',
        requirement: 'Software Development',
      },
      {
        id: 'req_products',
        label: 'I want to explore your Products.',
        nextDialogue: 'response_products',
        requirement: 'Explore Products',
      },
    ],
  },

  response_ai: {
    id: 'response_ai',
    speaker: 'Elena Rostova',
    role: 'Client Concierge • Sentient Digital',
    highlightZone: 'AI Innovation Lab & Executive Meeting Room',
    text: 'Excellent choice! Our Applied AI team builds custom LLM copilots, voice agents, and computer vision pipelines. Follow me — I can escort you to the AI Innovation Lab or straight to the Executive Meeting Room to book your consultation.',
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

  response_web: {
    id: 'response_web',
    speaker: 'Elena Rostova',
    role: 'Client Concierge • Sentient Digital',
    highlightZone: 'Engineering Wing & Executive Meeting Room',
    text: 'Wonderful! Our product teams craft interactive 3D web experiences, high-throughput web apps, and enterprise SaaS platforms. Follow me — I will escort you to our Engineering Wing or Meeting Room.',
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

  response_software: {
    id: 'response_software',
    speaker: 'Elena Rostova',
    role: 'Client Concierge • Sentient Digital',
    highlightZone: 'Engineering Wing & Executive Meeting Room',
    text: 'Great! From CoreBank financial microservices to cloud modernization and DevSecOps automation, our pods engineer mission-critical software. Follow me to inspect our Engineering Wing or Meeting Room.',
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

  response_products: {
    id: 'response_products',
    speaker: 'Elena Rostova',
    role: 'Client Concierge • Sentient Digital',
    highlightZone: 'Engineering Wing & AI Innovation Lab',
    text: 'Delighted to showcase our flagship suite: SentientCore AI, CoreBank Suite, HRMS Copilot, and SpatialCommerce 3D! Follow me to either the Engineering Wing product display or the AI Innovation Lab.',
    options: [
      {
        id: 'escort_ws',
        label: 'Follow Elena to Product Demos (Engineering Wing)',
        action: 'PROCEED_TO_WORKSTATIONS',
      },
      {
        id: 'escort_lab',
        label: 'Follow Elena to AI Innovation Lab',
        action: 'PROCEED_TO_LAB',
      },
      {
        id: 'book_now',
        label: 'Book Product Demo / Consultation',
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
    speaker: 'Elena Rostova',
    role: 'Sentient Digital AI Innovation Lab',
    text: 'Welcome to the AI Innovation Lab — switch live neural modes on the hologram below, or head with me to the Meeting Room to book your consultation. Thank you for visiting Sentient Digital. Let\'s build something innovative together.',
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
        label: 'Explore Hologram & Continue',
        action: 'CLOSE_DIALOGUE',
      },
    ],
  },
};
