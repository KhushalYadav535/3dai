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
      },
      {
        id: 'explore_company',
        label: 'Explore Our Company',
        nextDialogue: 'security_explore_approved',
        action: 'OPEN_SECURITY_GATE',
      },
    ],
  },
  security_approved: {
    id: 'security_approved',
    speaker: 'Marcus Vance',
    role: 'Security Officer',
    text: 'Certainly! Please come in. Our team will be happy to assist you.',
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
    text: 'Welcome aboard! I have unlocked the access gate — please check in with our receptionist right ahead to explore our solutions and AI Innovation Lab.',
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
    highlightZone: 'AI Innovation Lab & Executive Suite',
    text: 'Excellent choice! Our Applied AI division builds custom LLM agents, computer vision pipelines, and enterprise knowledge copilots. I have reserved our Executive Meeting Room for your AI briefing. Thank you for visiting Sentient Digital. Let\'s build something innovative together.',
    options: [
      {
        id: 'go_meeting',
        label: 'Proceed to Meeting Room',
        action: 'PROCEED_TO_MEETING',
      },
      {
        id: 'go_lab',
        label: 'Visit AI Innovation Lab',
        action: 'PROCEED_TO_LAB',
      },
      {
        id: 'back_options',
        label: 'Explore Another Service',
        nextDialogue: 'reception_greeting',
      },
    ],
  },

  response_web: {
    id: 'response_web',
    speaker: 'Elena Rostova',
    role: 'Client Concierge • Sentient Digital',
    highlightZone: 'Product Engineering Wing & Meeting Suite',
    text: 'Wonderful! Our full-stack product teams craft interactive 3D web experiences, high-throughput SaaS platforms, and mobile apps tailored to scale. Our solutions architect is ready in the Meeting Room. Thank you for visiting Sentient Digital. Let\'s build something innovative together.',
    options: [
      {
        id: 'go_meeting',
        label: 'Proceed to Meeting Room',
        action: 'PROCEED_TO_MEETING',
      },
      {
        id: 'go_lab',
        label: 'Visit AI Innovation Lab',
        action: 'PROCEED_TO_LAB',
      },
      {
        id: 'back_options',
        label: 'Explore Another Service',
        nextDialogue: 'reception_greeting',
      },
    ],
  },

  response_software: {
    id: 'response_software',
    speaker: 'Elena Rostova',
    role: 'Client Concierge • Sentient Digital',
    highlightZone: 'Engineering Workstations & Architecture Room',
    text: 'Great! From cloud-native microservices to legacy modernization and DevSecOps automation, our engineering teams deliver mission-critical software. Please head into the Meeting Room on your left. Thank you for visiting Sentient Digital. Let\'s build something innovative together.',
    options: [
      {
        id: 'go_meeting',
        label: 'Proceed to Meeting Room',
        action: 'PROCEED_TO_MEETING',
      },
      {
        id: 'go_lab',
        label: 'Visit AI Innovation Lab',
        action: 'PROCEED_TO_LAB',
      },
      {
        id: 'back_options',
        label: 'Explore Another Service',
        nextDialogue: 'reception_greeting',
      },
    ],
  },

  response_products: {
    id: 'response_products',
    speaker: 'Elena Rostova',
    role: 'Client Concierge • Sentient Digital',
    highlightZone: 'AI Innovation Lab Showcase',
    text: 'Delighted to share our suite! Sentient Digital develops SentientCore AI Studio, PulseOps Cloud Telemetry, and SpatialCommerce 3D. You can inspect live neural models in our AI Innovation Lab or review roadmaps in the Meeting Room. Thank you for visiting Sentient Digital. Let\'s build something innovative together.',
    options: [
      {
        id: 'go_lab',
        label: 'Visit AI Innovation Lab',
        action: 'PROCEED_TO_LAB',
      },
      {
        id: 'go_meeting',
        label: 'Proceed to Meeting Room',
        action: 'PROCEED_TO_MEETING',
      },
      {
        id: 'back_options',
        label: 'Explore Another Service',
        nextDialogue: 'reception_greeting',
      },
    ],
  },

  meeting_arrival: {
    id: 'meeting_arrival',
    speaker: 'Sentient Digital Host',
    role: 'Executive Briefing Suite',
    text: 'Welcome to the Executive Meeting Room. Thank you for visiting Sentient Digital. Let\'s build something innovative together.',
    options: [
      {
        id: 'sit_meeting',
        label: 'Take a Seat at Conference Table',
        action: 'SIT_MEETING_CHAIR',
      },
      {
        id: 'visit_lab',
        label: 'Tour the AI Innovation Lab',
        action: 'PROCEED_TO_LAB',
      },
      {
        id: 'free_explore',
        label: 'Continue Free Exploration',
        action: 'CLOSE_DIALOGUE',
      },
    ],
  },

  lab_arrival: {
    id: 'lab_arrival',
    speaker: 'Sentient Digital AI Lab',
    role: 'Neural Systems & R&D',
    text: 'You are inside the Sentient Digital AI Innovation Lab — featuring our real-time neural inference core, GPU compute racks, and engineering workstations. Thank you for visiting Sentient Digital. Let\'s build something innovative together.',
    options: [
      {
        id: 'go_meeting_from_lab',
        label: 'Proceed to Meeting Room',
        action: 'PROCEED_TO_MEETING',
      },
      {
        id: 'free_explore_lab',
        label: 'Continue Free Exploration',
        action: 'CLOSE_DIALOGUE',
      },
    ],
  },
};
