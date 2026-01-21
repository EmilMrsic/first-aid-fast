export interface ItemImageInfo {
  image_url: string;
  description: string;
  aliases: string[];
}

export const ITEM_IMAGES: Record<string, ItemImageInfo> = {
  // === WOUND CARE ===
  'non-stick pad': {
    image_url: '/items/photos/non_stick_pad_3x4_inch.jpg',
    description: 'Non-adherent sterile pad for covering wounds without sticking to healing tissue. Use for burns, abrasions, and sutured wounds.',
    aliases: ['non-stick pad', 'non stick pad', 'telfa pad', 'non-adherent pad', 'non adherent dressing', '3x4 pad'],
  },
  'sterile pad': {
    image_url: '/items/photos/sterile_pad_4x4_inch_12_ply.jpg',
    description: 'Thick absorbent sterile gauze pad for wound cleaning, applying medication, or absorbing drainage. 12-ply for extra absorption.',
    aliases: ['sterile pad', 'gauze pad', '4x4 pad', '4x4 gauze', 'sterile gauze', 'gauze pads', '12-ply gauze'],
  },
  'adhesive bandage': {
    image_url: '/items/photos/adhesive_bandage.jpg',
    description: 'Standard adhesive bandage (Band-Aid) for small cuts, scrapes, and blisters. Protects wound and keeps it clean.',
    aliases: ['adhesive bandage', 'band-aid', 'bandaid', 'band aid', 'plaster', 'bandages', 'adhesive bandages'],
  },
  'zip wound closure': {
    image_url: '/items/photos/zip_wound_closure.jpg',
    description: 'Adhesive wound closure strips for closing lacerations without sutures. Good for clean, straight cuts.',
    aliases: ['zip wound closure', 'steri-strip', 'steri strip', 'butterfly closure', 'wound closure', 'butterfly bandage', 'closure strips'],
  },
  'superskin bandage': {
    image_url: '/items/photos/superskin_bandage.jpg',
    description: 'Flexible fabric bandages that conform to joints and move with skin. Ideal for knuckles, fingers, and elbows.',
    aliases: ['superskin', 'superskin bandage', 'fabric bandage', 'flexible bandage', 'knuckle bandage', 'finger bandage'],
  },
  'saline ampoule': {
    image_url: '/items/photos/saline_ampoule.jpg',
    description: 'Sterile saline solution for wound irrigation and eye flushing. Break open and pour directly.',
    aliases: ['saline', 'saline ampoule', 'saline solution', 'wound wash', 'eye wash', 'sterile saline', 'irrigation solution'],
  },
  'medical tape': {
    image_url: '/items/photos/medical_tape_roll.jpg',
    description: 'Adhesive medical tape for securing bandages, gauze, and dressings. Tears easily, gentle on skin.',
    aliases: ['medical tape', 'tape', 'first aid tape', 'surgical tape', 'cloth tape', 'tape roll'],
  },
  'antiseptic towelette': {
    image_url: '/items/photos/antiseptic_towelette.jpg',
    description: 'Pre-moistened antiseptic wipe for cleaning wounds and surrounding skin before bandaging.',
    aliases: ['antiseptic towelette', 'antiseptic wipe', 'alcohol wipe', 'antiseptic', 'cleansing wipe', 'benzalkonium wipe'],
  },
  'bandage roll': {
    image_url: '/items/photos/bandage_roll.jpg',
    description: 'Conforming gauze roll for wrapping wounds and securing dressings. Stretches to fit any body part.',
    aliases: ['bandage roll', 'gauze roll', 'roller bandage', 'conforming bandage', 'kerlix', 'kling'],
  },
  'transparent dressing': {
    image_url: '/items/photos/transparent_dressing.jpg',
    description: 'Clear adhesive film dressing for wounds. Allows wound monitoring while keeping it waterproof and sterile.',
    aliases: ['transparent dressing', 'tegaderm', 'film dressing', 'clear dressing', 'waterproof dressing', 'IV dressing'],
  },

  // === BLEEDING CONTROL ===
  'compressed gauze': {
    image_url: '/items/photos/compressed_gauze_everlit.jpg',
    description: 'Compact rolled gauze that expands for wound packing. Essential for deep wounds and hemorrhage control.',
    aliases: ['compressed gauze', 'everlit gauze', 'wound packing gauze', 'z-fold gauze', 'combat gauze', 'hemostatic gauze'],
  },
  'bleedstop': {
    image_url: '/items/photos/bleedstop_single_use_packet.jpg',
    description: 'Hemostatic powder that accelerates clotting for wound bleeding. Pour directly into wound and apply pressure.',
    aliases: ['bleedstop', 'bleed stop', 'hemostatic powder', 'clotting powder', 'quickclot', 'blood stopper'],
  },
  'swat-t tourniquet': {
    image_url: '/items/photos/swat_t_tourniquet.jpg',
    description: 'Stretch-Wrap-And-Tuck tourniquet - multipurpose elastic tourniquet that can also be used as pressure dressing or sling.',
    aliases: ['swat-t', 'swat tourniquet', 'swatt', 'elastic tourniquet', 'stretch tourniquet'],
  },
  'cat tourniquet': {
    image_url: '/items/photos/cat_tourniquet.jpg',
    description: 'Combat Application Tourniquet - Gold standard limb tourniquet for life-threatening bleeding. Apply 2-3" above wound, twist windlass until bleeding stops.',
    aliases: ['cat tourniquet', 'cat', 'combat tourniquet', 'tourniquet', 'cat tq', 'combat application tourniquet'],
  },
  'trauma bandage': {
    image_url: '/items/photos/trauma_bandage_6_inch.jpg',
    description: 'Israeli-style emergency bandage with built-in pressure bar for severe bleeding. Self-contained dressing system.',
    aliases: ['trauma bandage', 'israeli bandage', 'emergency bandage', 'pressure bandage', 'trauma dressing', '6 inch bandage'],
  },

  // === BREATHING / AIRWAY ===
  'nasopharyngeal airway 28': {
    image_url: '/items/photos/nasopharyngeal_airway_size_28.jpg',
    description: 'NPA 28 French - Soft rubber airway inserted through nose to maintain open airway in unconscious patients. Smallest adult size.',
    aliases: ['npa 28', 'nasopharyngeal 28', 'nasal airway 28', 'npa size 28', '28fr npa'],
  },
  'nasopharyngeal airway 30': {
    image_url: '/items/photos/nasopharyngeal_airway_size_30.jpg',
    description: 'NPA 30 French - Medium nasopharyngeal airway for maintaining airway patency. Standard adult size.',
    aliases: ['npa 30', 'nasopharyngeal 30', 'nasal airway 30', 'npa size 30', '30fr npa', 'npa'],
  },
  'nasopharyngeal airway 32': {
    image_url: '/items/photos/nasopharyngeal_airway_size_32.jpg',
    description: 'NPA 32 French - Large nasopharyngeal airway for larger adults. Lubricate and insert bevel toward septum.',
    aliases: ['npa 32', 'nasopharyngeal 32', 'nasal airway 32', 'npa size 32', '32fr npa'],
  },

  // === MEDICATIONS ===
  'narcan nasal spray': {
    image_url: '/items/photos/narcan_nasal_spray_4mg.jpg',
    description: 'Naloxone 4mg nasal spray for reversing opioid overdose. Administer into one nostril, repeat if needed after 2-3 minutes.',
    aliases: ['narcan', 'naloxone', 'narcan nasal spray', 'opioid reversal', 'overdose medication', 'narcan 4mg'],
  },

  // === TOOLS ===
  'nextemp thermometer': {
    image_url: '/items/photos/nextemp_thermometer.jpg',
    description: 'Single-use disposable thermometer for checking body temperature. Place under tongue, read in 60 seconds.',
    aliases: ['nextemp', 'thermometer', 'disposable thermometer', 'temperature strip', 'fever indicator'],
  },
  'tweezers': {
    image_url: '/items/photos/tweezers_esd_set.jpg',
    description: 'Precision ESD-safe tweezers for splinter removal, tick extraction, and debris removal from wounds.',
    aliases: ['tweezers', 'forceps', 'splinter remover', 'tick remover', 'esd tweezers', 'fine point tweezers'],
  },
  'red marker': {
    image_url: '/items/photos/red_marker.jpg',
    description: 'Permanent marker for writing tourniquet application time on patient\'s forehead or the tourniquet itself.',
    aliases: ['red marker', 'marker', 'sharpie', 'permanent marker', 'tq marker', 'time marker'],
  },
  'clothing shears': {
    image_url: '/items/photos/clothing_shears.jpg',
    description: 'Trauma shears for cutting through clothing, seatbelts, and bandages. Blunt tip prevents injury.',
    aliases: ['clothing shears', 'trauma shears', 'scissors', 'medical scissors', 'bandage scissors', 'emt shears'],
  },
  'sportneer compass': {
    image_url: '/items/photos/sportneer_compass.jpg',
    description: 'Navigation compass for wilderness orientation. Essential for backcountry emergencies and evacuation.',
    aliases: ['compass', 'sportneer compass', 'navigation compass', 'orienteering compass'],
  },

  // === PROTECTION ===
  'nitrile gloves': {
    image_url: '/items/photos/black_nitrile_gloves_pair.jpg',
    description: 'Disposable nitrile gloves for infection control. Wear when treating wounds or handling bodily fluids.',
    aliases: ['nitrile gloves', 'gloves', 'disposable gloves', 'black gloves', 'exam gloves', 'medical gloves', 'latex free gloves'],
  },
  'black eyepatch': {
    image_url: '/items/photos/black_eyepatch.jpg',
    description: 'Eye protection patch for covering injured eye. Prevents movement and further damage to eye injuries.',
    aliases: ['eyepatch', 'eye patch', 'eye cover', 'eye shield', 'black eyepatch'],
  },

  // === OTHER / SURVIVAL ===
  'lubricating jelly': {
    image_url: '/items/photos/lubricating_jelly_packet.jpg',
    description: 'Water-based lubricant for inserting nasopharyngeal airways or other medical devices. Single-use sterile packet.',
    aliases: ['lubricating jelly', 'lube', 'medical lubricant', 'surgilube', 'ky jelly', 'airway lube'],
  },
  'emergency blanket': {
    image_url: '/items/photos/emergency_blanket.jpg',
    description: 'Mylar thermal blanket for preventing hypothermia and shock. Reflects body heat back to patient.',
    aliases: ['emergency blanket', 'mylar blanket', 'space blanket', 'thermal blanket', 'survival blanket', 'foil blanket'],
  },
  'lifestraw': {
    image_url: '/items/photos/lifestraw.jpg',
    description: 'Personal water filter for drinking from any freshwater source. Removes 99.9% of bacteria and parasites.',
    aliases: ['lifestraw', 'life straw', 'water filter', 'survival straw', 'water purifier'],
  },
  'blue rope': {
    image_url: '/items/photos/blue_rope_5_32_inch_100_ft.jpg',
    description: 'Utility rope for emergency splint ties, shelter building, rescue hauling, or improvised tourniquet backup.',
    aliases: ['rope', 'blue rope', 'paracord', 'utility rope', 'cordage', '100ft rope'],
  },
};

const aliasToItemMap: Map<string, string> = new Map();
Object.entries(ITEM_IMAGES).forEach(([itemName, info]) => {
  aliasToItemMap.set(itemName.toLowerCase(), itemName);
  info.aliases.forEach(alias => {
    aliasToItemMap.set(alias.toLowerCase(), itemName);
  });
});

export function getItemImageInfo(itemName: string): ItemImageInfo | null {
  const normalizedName = itemName.toLowerCase().trim();
  const matchedItemName = aliasToItemMap.get(normalizedName);
  
  if (matchedItemName) {
    return ITEM_IMAGES[matchedItemName];
  }
  
  for (const [key, info] of Object.entries(ITEM_IMAGES)) {
    if (normalizedName.includes(key) || key.includes(normalizedName)) {
      return info;
    }
    for (const alias of info.aliases) {
      if (normalizedName.includes(alias) || alias.includes(normalizedName)) {
        return info;
      }
    }
  }
  
  return null;
}

export function getItemImageUrl(itemName: string): string | null {
  const info = getItemImageInfo(itemName);
  return info?.image_url ?? null;
}

export function getItemDescription(itemName: string): string | null {
  const info = getItemImageInfo(itemName);
  return info?.description ?? null;
}
