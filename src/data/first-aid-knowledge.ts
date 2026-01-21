// ===========================================
// FIRST AID KNOWLEDGE BASE
// ===========================================
// Offline-capable first aid guidance data

export interface FirstAidProtocol {
  id: string;
  name: string;
  keywords: string[];
  severity_default: 'low' | 'moderate' | 'high' | 'emergency';
  call_911_if: string[];
  steps: {
    instruction: string;
    items_needed: string[];
    warning?: string;
    tip?: string;
  }[];
  video_search_terms: string[];
}

export const firstAidProtocols: FirstAidProtocol[] = [
  {
    id: 'bleeding-minor',
    name: 'Minor Bleeding / Small Cuts',
    keywords: ['cut', 'scrape', 'scratch', 'minor bleeding', 'small wound'],
    severity_default: 'low',
    call_911_if: ['Bleeding won\'t stop after 10 minutes of pressure', 'Cut is very deep', 'Object embedded in wound'],
    steps: [
      {
        instruction: 'Wash your hands or put on gloves to prevent infection',
        items_needed: ['Disposable gloves'],
        tip: 'If no gloves, use a clean plastic bag',
      },
      {
        instruction: 'Rinse the wound with clean water to remove debris',
        items_needed: ['Clean water', 'Saline solution'],
        warning: 'Do not use hydrogen peroxide or iodine - they can damage tissue',
      },
      {
        instruction: 'Apply gentle pressure with clean gauze until bleeding stops',
        items_needed: ['Gauze pads', 'Clean cloth'],
        tip: 'Most minor cuts stop bleeding within a few minutes',
      },
      {
        instruction: 'Apply antibiotic ointment to prevent infection',
        items_needed: ['Antibiotic ointment', 'Antiseptic wipes'],
      },
      {
        instruction: 'Cover with an appropriate bandage',
        items_needed: ['Adhesive bandages', 'Gauze', 'Medical tape'],
        tip: 'Change bandage daily or when wet/dirty',
      },
    ],
    video_search_terms: ['how to clean and bandage a cut', 'first aid for minor cuts'],
  },
  {
    id: 'bleeding-severe',
    name: 'Severe Bleeding',
    keywords: ['heavy bleeding', 'severe bleeding', 'blood spurting', 'deep cut', 'gash', 'laceration'],
    severity_default: 'high',
    call_911_if: ['Blood is spurting', 'Bleeding won\'t stop', 'Person is pale or confused', 'Large wound'],
    steps: [
      {
        instruction: 'Call 911 immediately for severe bleeding',
        items_needed: [],
        warning: 'Do not delay - severe blood loss is life-threatening',
      },
      {
        instruction: 'Put on gloves if available, then apply direct pressure with gauze or cloth',
        items_needed: ['Disposable gloves', 'Gauze pads', 'Trauma dressing'],
        warning: 'Do not remove gauze if blood soaks through - add more on top',
      },
      {
        instruction: 'If bleeding is from arm or leg, elevate above heart level while maintaining pressure',
        items_needed: [],
        tip: 'Keep the person lying down to prevent shock',
      },
      {
        instruction: 'Apply pressure bandage to maintain pressure',
        items_needed: ['Elastic bandage', 'Pressure bandage'],
      },
      {
        instruction: 'If bleeding won\'t stop and it\'s a limb, consider tourniquet as last resort',
        items_needed: ['Tourniquet'],
        warning: 'Only use tourniquet for life-threatening limb bleeding. Note the time applied.',
      },
    ],
    video_search_terms: ['how to stop severe bleeding', 'tourniquet application', 'pressure bandage first aid'],
  },
  {
    id: 'burn-minor',
    name: 'Minor Burns (1st Degree)',
    keywords: ['burn', 'sunburn', 'minor burn', 'red skin', 'hot water burn'],
    severity_default: 'low',
    call_911_if: ['Burn is larger than 3 inches', 'Burn is on face, hands, feet, or genitals', 'Burn goes all around a limb'],
    steps: [
      {
        instruction: 'Cool the burn under cool (not cold) running water for 10-20 minutes',
        items_needed: ['Clean water'],
        warning: 'Do not use ice - it can cause frostbite on burned skin',
      },
      {
        instruction: 'Remove jewelry or tight items near the burn before swelling',
        items_needed: [],
      },
      {
        instruction: 'Apply aloe vera gel or burn gel to soothe the burn',
        items_needed: ['Burn gel', 'Aloe vera gel'],
        tip: 'Do not apply butter, oil, or toothpaste - these trap heat',
      },
      {
        instruction: 'Cover loosely with a sterile non-stick bandage',
        items_needed: ['Non-stick gauze', 'Burn dressing'],
      },
      {
        instruction: 'Take over-the-counter pain reliever if needed',
        items_needed: ['Ibuprofen', 'Acetaminophen'],
      },
    ],
    video_search_terms: ['first aid for minor burns', 'how to treat a burn at home'],
  },
  {
    id: 'burn-severe',
    name: 'Severe Burns (2nd/3rd Degree)',
    keywords: ['severe burn', 'blisters', 'white burn', 'black burn', 'charred'],
    severity_default: 'emergency',
    call_911_if: ['Always call 911 for severe burns'],
    steps: [
      {
        instruction: 'Call 911 immediately',
        items_needed: [],
        warning: 'Severe burns require emergency medical care',
      },
      {
        instruction: 'Do NOT remove clothing stuck to the burn',
        items_needed: [],
        warning: 'Removing stuck clothing can cause more damage',
      },
      {
        instruction: 'Cover the burn loosely with a clean, dry cloth or sterile bandage',
        items_needed: ['Sterile bandage', 'Clean sheet'],
      },
      {
        instruction: 'Keep the person warm to prevent shock - cover unburned areas',
        items_needed: ['Emergency blanket'],
      },
      {
        instruction: 'Do not apply ointments, creams, or ice to severe burns',
        items_needed: [],
      },
    ],
    video_search_terms: ['severe burn first aid', 'what to do for serious burns'],
  },
  {
    id: 'fracture',
    name: 'Broken Bone / Fracture',
    keywords: ['broken', 'fracture', 'broken arm', 'broken leg', 'broken bone', 'snapped'],
    severity_default: 'high',
    call_911_if: ['Bone is visible through skin', 'Limb is severely deformed', 'Person cannot move limb', 'Numbness below injury'],
    steps: [
      {
        instruction: 'Keep the injured area still - do not try to realign the bone',
        items_needed: [],
        warning: 'Moving a fracture incorrectly can cause more damage',
      },
      {
        instruction: 'Apply ice wrapped in cloth to reduce swelling (not directly on skin)',
        items_needed: ['Ice pack', 'Cold pack', 'Cloth'],
        tip: 'Apply for 20 minutes on, 20 minutes off',
      },
      {
        instruction: 'Immobilize the area with a splint if trained to do so',
        items_needed: ['SAM splint', 'Rigid splint', 'Padding'],
        tip: 'Splint should immobilize joints above and below the fracture',
      },
      {
        instruction: 'Create a sling for arm injuries to support the limb',
        items_needed: ['Triangular bandage', 'Sling'],
      },
      {
        instruction: 'Seek medical attention - all suspected fractures need X-rays',
        items_needed: [],
      },
    ],
    video_search_terms: ['how to splint a broken bone', 'first aid for fractures', 'how to make a sling'],
  },
  {
    id: 'sprain',
    name: 'Sprain / Strain',
    keywords: ['sprain', 'twisted', 'ankle', 'wrist', 'strain', 'pulled muscle'],
    severity_default: 'moderate',
    call_911_if: ['Cannot bear weight at all', 'Joint looks deformed', 'Numbness in the area'],
    steps: [
      {
        instruction: 'Rest - stop the activity and avoid putting weight on the injury',
        items_needed: [],
      },
      {
        instruction: 'Ice - apply cold pack for 20 minutes every 2-3 hours',
        items_needed: ['Ice pack', 'Cold pack'],
        warning: 'Always wrap ice in cloth - never apply directly to skin',
      },
      {
        instruction: 'Compression - wrap with elastic bandage to reduce swelling',
        items_needed: ['Elastic bandage', 'ACE wrap'],
        tip: 'Wrap snugly but not tight enough to cut off circulation',
      },
      {
        instruction: 'Elevation - raise the injured area above heart level when possible',
        items_needed: ['Pillow', 'Cushion'],
      },
      {
        instruction: 'Take anti-inflammatory medication if available',
        items_needed: ['Ibuprofen'],
      },
    ],
    video_search_terms: ['RICE method for sprains', 'how to wrap a sprained ankle'],
  },
  {
    id: 'choking-adult',
    name: 'Choking (Adult/Child)',
    keywords: ['choking', 'can\'t breathe', 'something stuck', 'throat blocked'],
    severity_default: 'emergency',
    call_911_if: ['Person becomes unconscious', 'You cannot dislodge the object'],
    steps: [
      {
        instruction: 'Ask "Are you choking?" - if they can\'t speak or cough, act immediately',
        items_needed: [],
      },
      {
        instruction: 'Stand behind the person and wrap your arms around their waist',
        items_needed: [],
      },
      {
        instruction: 'Make a fist with one hand, place it above the navel, below the ribcage',
        items_needed: [],
      },
      {
        instruction: 'Grasp your fist with your other hand and thrust inward and upward',
        items_needed: [],
        tip: 'Use quick, upward thrusts - repeat until object is expelled',
      },
      {
        instruction: 'If person becomes unconscious, lower them to ground and begin CPR',
        items_needed: ['CPR mask'],
        warning: 'Call 911 if not already called',
      },
    ],
    video_search_terms: ['Heimlich maneuver', 'how to help choking person', 'abdominal thrusts'],
  },
  {
    id: 'allergic-reaction',
    name: 'Allergic Reaction',
    keywords: ['allergic', 'hives', 'swelling', 'bee sting', 'allergy', 'reaction'],
    severity_default: 'moderate',
    call_911_if: ['Difficulty breathing', 'Swelling of throat or tongue', 'Dizziness or fainting', 'Known severe allergy'],
    steps: [
      {
        instruction: 'If person has an EpiPen and shows severe symptoms, help them use it',
        items_needed: ['EpiPen', 'Epinephrine auto-injector'],
        warning: 'Use EpiPen for severe reactions only - inject into outer thigh',
      },
      {
        instruction: 'Call 911 for any signs of anaphylaxis (severe reaction)',
        items_needed: [],
      },
      {
        instruction: 'For mild reactions, give antihistamine if available',
        items_needed: ['Antihistamines', 'Benadryl'],
      },
      {
        instruction: 'For bee stings, remove stinger by scraping (don\'t squeeze)',
        items_needed: ['Credit card', 'Flat edge'],
        tip: 'Scrape sideways to remove - squeezing can release more venom',
      },
      {
        instruction: 'Apply cold pack to reduce swelling at sting/bite site',
        items_needed: ['Cold pack', 'Ice pack'],
      },
    ],
    video_search_terms: ['how to use EpiPen', 'allergic reaction first aid', 'bee sting treatment'],
  },
  {
    id: 'cpr',
    name: 'CPR / Unresponsive Person',
    keywords: ['not breathing', 'unconscious', 'unresponsive', 'no pulse', 'CPR', 'heart stopped'],
    severity_default: 'emergency',
    call_911_if: ['Always call 911 immediately for unresponsive person'],
    steps: [
      {
        instruction: 'Check responsiveness - tap shoulders and shout "Are you okay?"',
        items_needed: [],
      },
      {
        instruction: 'Call 911 immediately (or have someone else call)',
        items_needed: [],
        warning: 'Do not delay calling for help',
      },
      {
        instruction: 'If not breathing normally, begin chest compressions',
        items_needed: [],
        tip: 'Push hard and fast in center of chest - 100-120 compressions per minute',
      },
      {
        instruction: 'Push down at least 2 inches, allow chest to fully recoil',
        items_needed: [],
      },
      {
        instruction: 'If trained, give 2 rescue breaths after every 30 compressions',
        items_needed: ['CPR mask', 'Pocket mask'],
        tip: 'If not trained in breaths, continuous compressions are effective',
      },
      {
        instruction: 'Continue until help arrives or person starts breathing',
        items_needed: [],
      },
    ],
    video_search_terms: ['hands only CPR', 'how to do CPR', 'CPR instructions'],
  },
  {
    id: 'heat-exhaustion',
    name: 'Heat Exhaustion / Heat Stroke',
    keywords: ['overheated', 'heat stroke', 'heat exhaustion', 'too hot', 'sweating heavily'],
    severity_default: 'high',
    call_911_if: ['Temperature above 103°F', 'Confusion or unconsciousness', 'Stopped sweating', 'Seizure'],
    steps: [
      {
        instruction: 'Move person to cool, shaded area immediately',
        items_needed: [],
      },
      {
        instruction: 'Remove excess clothing',
        items_needed: [],
      },
      {
        instruction: 'Cool the person with water - wet cloths on neck, armpits, groin',
        items_needed: ['Cold water', 'Towels', 'Ice packs'],
        tip: 'These areas have blood vessels close to skin for faster cooling',
      },
      {
        instruction: 'Fan the person while wetting their skin',
        items_needed: [],
      },
      {
        instruction: 'If conscious and alert, give cool water to drink',
        items_needed: ['Water', 'Electrolyte drink'],
        warning: 'Do not give fluids if person is confused or unconscious',
      },
    ],
    video_search_terms: ['heat stroke first aid', 'how to treat heat exhaustion'],
  },
];

// Category recommendations for mission readiness
export const missionItemRecommendations: Record<string, {
  essential: string[];
  recommended: string[];
  optional: string[];
  risks: string[];
}> = {
  hiking: {
    essential: ['Adhesive bandages', 'Gauze pads', 'Medical tape', 'Antiseptic wipes', 'Elastic bandage'],
    recommended: ['Blister pads', 'SAM splint', 'Emergency blanket', 'Tweezers', 'Pain relievers'],
    optional: ['Snake bite kit', 'Sunscreen', 'Insect repellent', 'Water purification tablets'],
    risks: ['Blisters', 'Sprains', 'Cuts from branches', 'Insect bites', 'Dehydration', 'Falls'],
  },
  camping: {
    essential: ['Burn gel', 'Adhesive bandages', 'Antiseptic wipes', 'Gauze pads', 'Medical tape'],
    recommended: ['Insect sting relief', 'Tweezers', 'Emergency blanket', 'Pain relievers', 'Antihistamines'],
    optional: ['Snake bite kit', 'Eye wash', 'Splint', 'Cold pack'],
    risks: ['Burns from campfire', 'Insect stings', 'Cuts', 'Food-related illness'],
  },
  water_sports: {
    essential: ['Waterproof bandages', 'CPR mask', 'Emergency blanket', 'Gauze pads'],
    recommended: ['Hypothermia wrap', 'Antiseptic wipes', 'Medical tape', 'Pain relievers'],
    optional: ['Seasickness medication', 'Sunscreen', 'Eye wash'],
    risks: ['Drowning', 'Hypothermia', 'Cuts from equipment', 'Jellyfish stings'],
  },
  rock_climbing: {
    essential: ['SAM splint', 'Elastic bandage', 'Trauma dressing', 'Medical tape', 'Pain relievers'],
    recommended: ['Tourniquet', 'Adhesive bandages', 'Antiseptic wipes', 'Cold pack'],
    optional: ['Chest seal', 'Emergency blanket', 'Rope burn treatment'],
    risks: ['Falls', 'Fractures', 'Rope burns', 'Cuts and abrasions'],
  },
  kids_sports: {
    essential: ['Ice pack', 'Adhesive bandages', 'Elastic bandage', 'Antiseptic wipes'],
    recommended: ['Gauze pads', 'Medical tape', 'Triangular bandage', 'Pain relievers'],
    optional: ['SAM splint', 'Cold spray', 'Blister pads'],
    risks: ['Sprains', 'Minor cuts', 'Bruises', 'Bloody noses'],
  },
  road_trip: {
    essential: ['Trauma dressing', 'Tourniquet', 'Emergency blanket', 'Adhesive bandages', 'Gauze pads'],
    recommended: ['SAM splint', 'CPR mask', 'Burn gel', 'Medical tape', 'Pain relievers'],
    optional: ['Chest seal', 'Eye wash', 'Motion sickness medication'],
    risks: ['Car accidents', 'Burns', 'Glass cuts', 'Roadside emergencies'],
  },
  international_travel: {
    essential: ['Prescription medications', 'Antiseptic wipes', 'Adhesive bandages', 'Antihistamines'],
    recommended: ['Water purification', 'Anti-diarrheal medication', 'Pain relievers', 'Insect repellent'],
    optional: ['Altitude sickness medication', 'Oral rehydration salts', 'Antimalarial medication'],
    risks: ['Traveler\'s diarrhea', 'Insect-borne illness', 'Altitude sickness', 'Food poisoning'],
  },
  workshop_diy: {
    essential: ['Burn gel', 'Eye wash', 'Adhesive bandages', 'Gauze pads', 'Medical tape'],
    recommended: ['Butterfly closures', 'Antiseptic wipes', 'Tourniquet', 'Splinter removal kit'],
    optional: ['SAM splint', 'Cold pack', 'Finger splint'],
    risks: ['Burns', 'Eye injuries', 'Deep cuts', 'Splinters', 'Puncture wounds'],
  },
  remote_backcountry: {
    essential: ['Tourniquet', 'Chest seal', 'Trauma dressing', 'SAM splint', 'Emergency blanket'],
    recommended: ['Hemostatic gauze', 'CPR mask', 'Elastic bandage', 'Pain relievers', 'Antibiotics'],
    optional: ['Satellite communicator', 'IV supplies', 'Suture kit'],
    risks: ['Severe trauma with delayed help', 'Fractures', 'Hypothermia', 'Wildlife encounters'],
  },
  general: {
    essential: ['Adhesive bandages', 'Gauze pads', 'Medical tape', 'Antiseptic wipes', 'Gloves'],
    recommended: ['Elastic bandage', 'Pain relievers', 'Antihistamines', 'Tweezers', 'Scissors'],
    optional: ['Cold pack', 'Burn gel', 'Eye wash'],
    risks: ['Minor cuts', 'Scrapes', 'Burns', 'Allergic reactions'],
  },
};

// Critical items that should always flag for replacement
export const criticalItems = [
  'Tourniquet',
  'Chest seal',
  'EpiPen',
  'Epinephrine auto-injector',
  'Hemostatic gauze',
  'Emergency blanket',
  'CPR mask',
];

// Default alert thresholds by category
export const defaultThresholds: Record<string, number> = {
  wound_care: 3,
  bleeding_control: 1,
  breathing: 1,
  immobilization: 1,
  medications: 2,
  tools: 1,
  protection: 4,
  burn_care: 2,
  other: 2,
};
