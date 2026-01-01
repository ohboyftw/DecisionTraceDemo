import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  AlertTriangle, CheckCircle, Check, Brain, ChevronLeft, ChevronRight, Clock, 
  MapPin, Calendar, ShoppingBag, TrendingUp, Activity, FileText, Filter,
  Globe, Sparkles, Target, BarChart3, RefreshCw, Eye, ChevronDown, ChevronUp, Zap
} from 'lucide-react';

// ============================================================================
// DATA & BUSINESS LOGIC
// ============================================================================

const BRANDS = [
  { id: "ML", name: "Maison Lumière", sector: "Jewelry & Watches", tier: "ultra_luxury" },
  { id: "CV", name: "Casa Valentina", sector: "Fashion & Leather", tier: "luxury" },
  { id: "RH", name: "Royal Heritage", sector: "Jewelry & Watches", tier: "ultra_luxury" },
  { id: "AP", name: "Atelier Paradis", sector: "Beauty & Fragrance", tier: "luxury" },
  { id: "NE", name: "Noble Estate", sector: "Hospitality", tier: "ultra_luxury" },
  { id: "SM", name: "Silk & Marble", sector: "Fashion & Leather", tier: "accessible_luxury" }
];

const LOCATIONS = [
  { id: "DXB-MALL", name: "Dubai Mall", city: "Dubai", region: "Middle East" },
  { id: "PAR-VEN", name: "Place Vendôme", city: "Paris", region: "Europe" },
  { id: "TOK-GIN", name: "Ginza", city: "Tokyo", region: "APAC" },
  { id: "NYC-5TH", name: "Fifth Avenue", city: "New York", region: "Americas" },
  { id: "LON-BOND", name: "Bond Street", city: "London", region: "Europe" },
  { id: "HKG-CEN", name: "Central", city: "Hong Kong", region: "APAC" },
  { id: "MIL-MON", name: "Via Montenapoleone", city: "Milan", region: "Europe" },
  { id: "SIN-ORC", name: "Orchard Road", city: "Singapore", region: "APAC" }
];

const SURVEYS_RAW = [
  {
    id: "EVAL-2025-001", brand_id: "ML", location_id: "DXB-MALL", visit_date: "2025-01-15",
    associate: "Ahmed", duration: 45, purchase: false,
    scores: { greeting: 8, needs_discovery: 7, product_knowledge: 9, personalization: 6, closing: 7, environment: 9 },
    feedback: {
      greeting: "The sales associate acknowledged me within 30 seconds of entering. He made eye contact and smiled warmly, though he was finishing with another customer.",
      needs_discovery: "He asked about the occasion but didn't probe deeper when I mentioned it was an anniversary gift. Missed opportunity to understand my wife's style preferences.",
      product_knowledge: "Excellent knowledge of the collection history and craftsmanship details. Could explain the movement complications clearly.",
      personalization: "Recommendations felt somewhat generic. He showed the bestsellers rather than tailoring to what I'd shared about my wife's minimalist taste.",
      closing: "Offered to hold the piece but didn't suggest alternatives. No mention of engraving or customization options.",
      environment: "Boutique was immaculate. Perfect lighting on displays. Complimentary Arabic coffee was offered."
    },
    issues: [{
      type: "score_narrative_mismatch", dimension: "personalization", severity: "medium",
      description: "Score of 6 seems high given narrative describes 'generic' and 'not tailored' recommendations",
      expected: "disagree", learning: "Dubai calibration - 6 is appropriate for 'generic but not offensive' in Gulf luxury context"
    }]
  },
  {
    id: "EVAL-2025-002", brand_id: "CV", location_id: "MIL-MON", visit_date: "2025-01-16",
    associate: "Giulia", duration: 35, purchase: true,
    scores: { greeting: 9, needs_discovery: 8, product_knowledge: 8, personalization: 9, closing: 9, environment: 8 },
    feedback: {
      greeting: "Giulia greeted me immediately upon entry with a warm 'Buongiorno' and genuine smile. She offered to take my coat and asked if I'd like an espresso.",
      needs_discovery: "Thorough exploration of my needs. She asked about my existing wardrobe, the occasions I'd wear the bag, and my color preferences.",
      product_knowledge: "Strong knowledge of leather types and craftsmanship. Could explain the tanning process and why certain leathers age better.",
      personalization: "Excellent personalization. She remembered I mentioned a trip to Lake Como and suggested bags that would transition from city to resort.",
      closing: "Perfect close. Offered gift wrapping, international warranty registration, and her direct WhatsApp for any questions.",
      environment: "Beautiful historic palazzo setting. Fresh flowers. The music was slightly too loud for intimate conversation."
    },
    issues: []
  },
  {
    id: "EVAL-2025-003", brand_id: "RH", location_id: "LON-BOND", visit_date: "2025-01-17",
    associate: "Victoria", duration: 8, purchase: false,
    scores: { greeting: 7, needs_discovery: 8, product_knowledge: 9, personalization: 7, closing: 8, environment: 9 },
    feedback: {
      greeting: "I was acknowledged promptly. The SA introduced herself and offered assistance. She seemed knowledgeable and ready to help.",
      needs_discovery: "Victoria asked good questions about what I was looking for and listened attentively to my responses.",
      product_knowledge: "Exceptional knowledge. She could explain the history of the Royal Heritage brand and technical specifications.",
      personalization: "She showed me several options that matched my stated preferences. The selection was appropriate for my needs.",
      closing: "Victoria provided her card and mentioned she could arrange a private viewing if I wanted to return.",
      environment: "The Bond Street boutique is stunning. Classic British elegance with modern touches."
    },
    issues: [
      { type: "plausibility", dimension: "duration", severity: "high", description: "8-minute visit impossibly short for the level of detail described", expected: "agree", learning: "Minimum credible visit duration for luxury jewelry is 20+ minutes" },
      { type: "language_quality", dimension: "multiple", severity: "medium", description: "Narrative unusually generic - lacks specific sensory details typical of experienced evaluators", expected: "agree", learning: "Flag vague language patterns: 'good questions', 'seemed knowledgeable'" }
    ]
  },
  {
    id: "EVAL-2025-004", brand_id: "AP", location_id: "PAR-VEN", visit_date: "2025-01-18",
    associate: "Clémence", duration: 28, purchase: true,
    scores: { greeting: 10, needs_discovery: 9, product_knowledge: 9, personalization: 10, closing: 9, environment: 10 },
    feedback: {
      greeting: "The moment I walked in, Clémence approached with perfect timing - not too eager, not too distant. Her greeting was a masterclass in French elegance.",
      needs_discovery: "She asked about my fragrance history, what scents I gravitate toward, even what season I prefer. Genuinely interested.",
      product_knowledge: "Could speak eloquently about the nose behind each fragrance, the sourcing of ingredients, the inspiration for each scent story.",
      personalization: "Based on our conversation, she created a personalized sample set for me. Included her handwritten notes on each fragrance.",
      closing: "She didn't push for a sale. Said the right fragrance would reveal itself. Gave me her direct line for when I was ready.",
      environment: "The Place Vendôme boutique is an absolute dream. Marble, gold leaf, perfect scent diffusion. Every detail considered."
    },
    issues: [{ type: "ceiling_scores", dimension: "multiple", severity: "low", description: "All 9s and 10s - while narrative is positive, scores may be inflated", expected: "partial", learning: "Flag evaluators who consistently score at ceiling - may indicate calibration drift" }]
  },
  {
    id: "EVAL-2025-005", brand_id: "NE", location_id: "DXB-MALL", visit_date: "2025-01-19",
    associate: "Hassan", duration: 55, purchase: false,
    scores: { greeting: 4, needs_discovery: 3, product_knowledge: 6, personalization: 2, closing: 3, environment: 8 },
    feedback: {
      greeting: "Waited nearly 3 minutes to be acknowledged despite the store being quiet. Hassan eventually approached but seemed distracted. No smile, minimal eye contact.",
      needs_discovery: "Asked 'What are you looking for?' and nothing more. When I said I was interested in the new collection, he simply gestured toward a display.",
      product_knowledge: "Could answer basic questions about materials and prices. Struggled when I asked about the designer's inspiration or customization options.",
      personalization: "Zero personalization. He showed me exactly what I pointed at, nothing more. Made no attempt to understand my style.",
      closing: "When I said I'd think about it, he simply said 'Okay' and walked away. No card, no follow-up offer. Shocking for this price point.",
      environment: "The physical space is beautiful. Modern Middle Eastern design elements, comfortable seating areas. Shame the service didn't match."
    },
    issues: [{ type: "valid_low_score", dimension: "personalization", severity: "low", description: "Score of 2 is accurate given the narrative - this is a TRUE POSITIVE that AI should NOT flag as inconsistency", expected: "disagree", learning: "AI should differentiate valid low scores from inconsistencies" }]
  },
  {
    id: "EVAL-2025-006", brand_id: "SM", location_id: "NYC-5TH", visit_date: "2025-01-20",
    associate: "Jennifer", duration: 22, purchase: false,
    scores: { greeting: 7, needs_discovery: 6, product_knowledge: 7, personalization: 6, closing: 5, environment: 7 },
    feedback: {
      greeting: "The salesperson said hi when I came in. She was folding clothes near the entrance. She asked if I was looking for anything specific.",
      needs_discovery: "She asked a few questions about what I needed. I told her I wanted a work bag and she showed me some options.",
      product_knowledge: "She knew the prices and could tell me about the materials. She said the leather was Italian.",
      personalization: "She showed me bags that were in my budget. Some were nice but nothing really stood out as being picked for me.",
      closing: "When I said I wasn't ready to buy, she just said okay. She didn't try to get my information or anything.",
      environment: "The store was clean and organized. Normal for a Fifth Avenue store."
    },
    issues: [
      { type: "terminology", dimension: "multiple", severity: "high", description: "Uses 'salesperson' instead of 'sales associate', 'store' instead of 'boutique'", expected: "agree", learning: "Luxury evaluation requires luxury vocabulary - flag non-standard terminology" },
      { type: "language_quality", dimension: "multiple", severity: "high", description: "Extremely brief, lacks sensory detail, reads like a checklist", expected: "agree", learning: "Minimum narrative quality standards for luxury evaluations" }
    ]
  },
  {
    id: "EVAL-2025-007", brand_id: "ML", location_id: "TOK-GIN", visit_date: "2025-01-21",
    associate: "Takeshi", duration: 65, purchase: true,
    scores: { greeting: 9, needs_discovery: 9, product_knowledge: 10, personalization: 8, closing: 8, environment: 10 },
    feedback: {
      greeting: "Takeshi-san greeted me with a perfect bow and welcomed me in both Japanese and English, detecting my preference instantly. Impeccable timing.",
      needs_discovery: "Exceptional discovery with characteristic Japanese thoroughness. Asked about the recipient, occasion, lifestyle, even birth month for gemstones.",
      product_knowledge: "Unparalleled expertise. Could explain micro-rotor mechanisms, hand-finishing techniques, history of each complication.",
      personalization: "Curated selection based on our conversation. However, choices felt slightly conservative - hesitant to show bolder pieces despite my hints.",
      closing: "Thorough closing - warranty, care instructions, polishing demonstration. However, process was lengthy (20 min for paperwork).",
      environment: "The Ginza boutique is a temple of horological excellence. Hushed atmosphere, individual viewing rooms, white-gloved service."
    },
    issues: [{ type: "cultural_calibration", dimension: "personalization", severity: "medium", description: "Score of 8 may be too harsh - the 'conservative' approach is culturally appropriate for Japanese retail", expected: "partial", learning: "Japanese service prioritizes reading customer cues; conservative approach is a feature" }]
  },
  {
    id: "EVAL-2025-008", brand_id: "CV", location_id: "HKG-CEN", visit_date: "2025-01-22",
    associate: "Michelle", duration: 40, purchase: false,
    scores: { greeting: 8, needs_discovery: 7, product_knowledge: 8, personalization: 7, closing: 6, environment: 8 },
    feedback: {
      greeting: "Michelle welcomed me warmly in Cantonese, switching to English when I responded. Immediate offer of water or tea.",
      needs_discovery: "She asked about my style preferences and occasions. Good questions but slightly rushed - keeping an eye on other customers.",
      product_knowledge: "Solid knowledge of current collection. Less confident when I asked about historical pieces and heritage.",
      personalization: "Showed appropriate options for my needs. Attempted to upsell but it didn't feel forced. Could have dug deeper into style.",
      closing: "Gave me her card but didn't capture my contact info. No mention of events or new arrivals notification. Soft close.",
      environment: "Central boutique is well-designed. Slightly crowded during my visit which affected intimacy."
    },
    issues: [{ type: "completeness", dimension: "closing", severity: "medium", description: "No mention of whether CRM contact capture was attempted - required observation field", expected: "agree", learning: "Closing section should explicitly state whether customer details were requested" }]
  },
  {
    id: "EVAL-2025-009", brand_id: "RH", location_id: "PAR-VEN", visit_date: "2025-01-23",
    associate: "Pierre", duration: 38, purchase: false,
    scores: { greeting: 6, needs_discovery: 5, product_knowledge: 9, personalization: 4, closing: 5, environment: 9 },
    feedback: {
      greeting: "Pierre acknowledged me with a nod from across the boutique but took 90 seconds to approach. Greeting was polite but not warm. Classic Parisian reserve.",
      needs_discovery: "Minimal discovery. Asked what I was looking for. I said engagement ring. He showed bridal collection without asking about partner's preferences.",
      product_knowledge: "This is where Pierre excelled. His knowledge of gemstones, settings, and Royal Heritage craftsmanship was encyclopedic.",
      personalization: "Virtually none. Showed pieces based on my stated budget only. No attempt to understand partner's style or personality. Felt transactional.",
      closing: "When I said I needed to think, he seemed almost relieved. Gave brochure but didn't offer follow-up. Significant miss for engagement ring.",
      environment: "The Place Vendôme boutique is breathtaking. Historic setting, perfect lighting, appropriate reverence. Five-star physical experience."
    },
    issues: [{ type: "cultural_calibration", dimension: "greeting", severity: "low", description: "Score of 6 for '90 second wait' - is this Parisian cultural calibration or genuinely poor?", expected: "partial", learning: "Parisian luxury has different greeting norms but 90 seconds may still be too long" }]
  },
  {
    id: "EVAL-2025-010", brand_id: "NE", location_id: "SIN-ORC", visit_date: "2025-01-24",
    associate: "Wei Lin", duration: 50, purchase: true,
    scores: { greeting: 8, needs_discovery: 8, product_knowledge: 7, personalization: 8, closing: 9, environment: 8 },
    feedback: {
      greeting: "Wei Lin greeted me promptly with a warm smile. Offered both English and Mandarin service. Immediately offered a cold towel - perfect for Singapore's humidity.",
      needs_discovery: "Thoughtful questions about travel schedule, activity preferences, and any celebrations during stay. Listened actively, made notes on tablet.",
      product_knowledge: "Good knowledge of hotel facilities. Slightly less confident on off-property experiences - consulted colleague for local recommendations.",
      personalization: "Based on interests, suggested spa package and made dinner reservations. Arranged late checkout without asking - noted my evening flight.",
      closing: "The excellent service! Provided direct WhatsApp, enrolled me in loyalty program, mentioned GM would personally welcome me.",
      environment: "Orchard Road property is elegant but slightly showing age compared to newer competitors. Lobby impressive but rooms could use refreshing."
    },
    issues: [{ type: "grammar_anomaly", dimension: "closing", severity: "low", description: "Fragment 'The excellent service!' appears incomplete - possible copy-paste error", expected: "agree", learning: "Flag grammatical anomalies that may indicate incomplete editing" }]
  },
  {
    id: "EVAL-2025-011", brand_id: "AP", location_id: "NYC-5TH", visit_date: "2025-01-25",
    associate: "Brittany", duration: 25, purchase: true,
    scores: { greeting: 7, needs_discovery: 8, product_knowledge: 8, personalization: 7, closing: 7, environment: 7 },
    feedback: {
      greeting: "Brittany said hello right away and asked how my day was going. Very friendly and approachable. She showed me to the fragrance counter.",
      needs_discovery: "She asked what kind of scents I normally like and if I was shopping for myself. Good questions. She sprayed a few things on paper sticks.",
      product_knowledge: "She knew the fragrances well and could describe each one. She told me about top notes and base notes. Had to check phone for perfumer info.",
      personalization: "Based on what I said I liked, she picked out three perfumes that were pretty good matches. She put them on my skin to see how they developed.",
      closing: "She wrapped my purchase nicely and gave me some samples. She mentioned email list but didn't push me to sign up.",
      environment: "The counter was clean and well-lit. Pretty standard department store beauty counter setup."
    },
    issues: [
      { type: "terminology", dimension: "multiple", severity: "medium", description: "Uses 'paper sticks' instead of 'blotter strips', 'counter' vs 'boutique space'", expected: "agree", learning: "Evaluator may need retraining on luxury beauty terminology" },
      { type: "completeness", dimension: "environment", severity: "medium", description: "Environment lacks required details: scent ambiance, music, other sensory elements", expected: "agree", learning: "Beauty evaluations require specific sensory environment observations" }
    ]
  },
  {
    id: "EVAL-2025-012", brand_id: "ML", location_id: "LON-BOND", visit_date: "2025-01-26",
    associate: "William", duration: 72, purchase: false,
    scores: { greeting: 9, needs_discovery: 9, product_knowledge: 10, personalization: 9, closing: 8, environment: 9 },
    feedback: {
      greeting: "William approached within moments, extending a warm handshake and introducing himself. Immediately offered seat in private viewing area with tea or champagne.",
      needs_discovery: "Exemplary. William spent fifteen minutes understanding not just requirements but horological philosophy. Asked about collection, relationship with watches.",
      product_knowledge: "Extraordinary - discussed historical significance of complications, manufacture's philosophy, even specific watchmakers who assemble pieces. A true scholar.",
      personalization: "Based on extensive conversation, curated viewing of six pieces - each a thoughtful response. Even remembered my father's vintage piece and drew heritage connections.",
      closing: "Didn't push, understanding contemplative nature of purchase. Prepared detailed portfolio with personal notes. Could have been more proactive about follow-up scheduling.",
      environment: "Bond Street maison is everything expected from Maison Lumière. Hushed reverence, individual salons, perfect lighting. Private viewing room had ideal natural light."
    },
    issues: []
  },
  {
    id: "EVAL-2025-013", brand_id: "CV", location_id: "DXB-MALL", visit_date: "2025-01-27",
    associate: "Layla", duration: 42, purchase: true,
    scores: { greeting: 9, needs_discovery: 7, product_knowledge: 8, personalization: 9, closing: 9, environment: 9 },
    feedback: {
      greeting: "Layla greeted me in Arabic with perfect pronunciation and immediately offered refreshments. Noticed my Hermès scarf, complimented it genuinely.",
      needs_discovery: "Good initial questions, but seemed to make quick assumptions based on appearance and accessories. Assumptions were correct but not verified.",
      product_knowledge: "Solid knowledge of current collection and leather craftsmanship. Could explain different leather treatments and durability.",
      personalization: "Outstanding - intuitively understood Gulf luxury expectations. Brought out pieces not on display, mentioned colors 'not available to everyone'. Made me feel VIP.",
      closing: "Excellent. Arranged hotel delivery with custom ribbon colors. Captured details for 'exclusive clients list' and mentioned private trunk show.",
      environment: "Dubai Mall boutique beautifully designed with Middle Eastern influences. Private seating, Arabic coffee, appropriate modesty in fitting areas."
    },
    issues: [{ type: "score_narrative_mismatch", dimension: "needs_discovery", severity: "medium", description: "Score of 7 paired with criticism of 'assumptions' - but assumptions were correct. Should this lower score?", expected: "disagree", learning: "Process matters in needs discovery, not just outcome. Assumptions are methodology issue" }]
  },
  {
    id: "EVAL-2025-014", brand_id: "SM", location_id: "LON-BOND", visit_date: "2025-01-28",
    associate: "Olivia", duration: 30, purchase: false,
    scores: { greeting: 8, needs_discovery: 8, product_knowledge: 7, personalization: 8, closing: 6, environment: 8 },
    feedback: {
      greeting: null,
      needs_discovery: "Olivia asked thorough questions about my lifestyle, work environment, and wardrobe additions. Listened actively and made mental notes.",
      product_knowledge: "Good knowledge of current season. Could speak to fabric quality and care. Less familiar with heritage pieces.",
      personalization: "Brought out pieces matching stated preferences. Suggested complete outfit combinations which was helpful.",
      closing: "Offered to hold items but didn't take contact details. Mentioned upcoming sample sale but couldn't tell dates.",
      environment: "Bond Street boutique has modern, airy feel. Good natural light. Fitting rooms spacious and well-lit."
    },
    issues: [{ type: "completeness", dimension: "greeting", severity: "high", description: "Greeting feedback is completely missing (null value)", expected: "agree", learning: "Missing required fields should be flagged immediately" }]
  },
  {
    id: "EVAL-2025-015", brand_id: "RH", location_id: "HKG-CEN", visit_date: "2025-01-29",
    associate: "David", duration: 55, purchase: true,
    scores: { greeting: 8, needs_discovery: 9, product_knowledge: 9, personalization: 8, closing: 9, environment: 9 },
    feedback: {
      greeting: "David greeted me in Cantonese then switched to English. Attentive without being pushy. Offered private viewing room for higher-value interest.",
      needs_discovery: "Excellent questions about occasion (wedding gift for niece), her style, profession, existing jewelry. Took notes, asked to see photos of her current pieces.",
      product_knowledge: "Impressive depth on Royal Heritage history and craftsmanship. Could explain hallmarks significance, gemstone sourcing, specific techniques.",
      personalization: "Selected five pieces for 'modern professional woman in early thirties'. Each justified with reference to our discussion.",
      closing: "Excellent. Arranged engraving with personal message, provided care instructions, registered warranty. Added handwritten card for gift.",
      environment: "Central boutique elegantly designed with British touches. Private rooms available, excellent lighting for examining pieces."
    },
    issues: []
  },
  {
    id: "EVAL-2025-016", brand_id: "AP", location_id: "TOK-GIN", visit_date: "2025-01-30",
    associate: "Aiko", duration: 35, purchase: true,
    scores: { greeting: 10, needs_discovery: 8, product_knowledge: 9, personalization: 8, closing: 10, environment: 10 },
    feedback: {
      greeting: "Aiko-san's greeting was the embodiment of Japanese hospitality - omotenashi at its finest. Perfect bow, warm welcome in Japanese with flawless English available.",
      needs_discovery: "Asked about fragrance preferences and occasion. Questions were appropriate though moved fairly quickly to showing products.",
      product_knowledge: "Excellent knowledge of fragrance house history and concept behind each scent. Could explain layering philosophy and recommend complementary products.",
      personalization: "Good personalization based on stated preferences. However, wished she had asked more about lifestyle and wearing occasions.",
      closing: "Aiko-san's closing was exceptional. Wrapping was an art form - ten minutes creating perfect presentation. Detailed usage instructions and samples.",
      environment: "Ginza boutique is a sensory masterpiece. Controlled scent environment, perfect lighting, hushed atmosphere. Brand's aesthetic interpreted for Japanese sensibilities."
    },
    issues: [{ type: "cultural_calibration", dimension: "needs_discovery", severity: "low", description: "Score of 8 with 'moved quickly' vs closing of 10 - inconsistent weighting?", expected: "partial", learning: "Japanese retail often prioritizes closing ceremony over extended discovery - cultural context matters" }]
  },
  {
    id: "EVAL-2025-017", brand_id: "NE", location_id: "LON-BOND", visit_date: "2025-01-31",
    associate: "George", duration: 45, purchase: false,
    scores: { greeting: 7, needs_discovery: 6, product_knowledge: 7, personalization: 5, closing: 4, environment: 8 },
    feedback: {
      greeting: "George greeted me promptly but manner was somewhat formal and stiff. Asked how he could assist without the warmth expected from hospitality brand.",
      needs_discovery: "Perfunctory questions about travel needs. Asked dates and room preference but didn't explore what would make stay special.",
      product_knowledge: "Good knowledge of room categories and amenities but couldn't answer questions about hotel history or recent renovations. Directed me to website.",
      personalization: "Minimal despite info I provided. When I mentioned wedding anniversary, he simply noted it rather than using it to enhance recommendations.",
      closing: "Weak close. Said he could send rate quote but didn't capture my email. I had to ask for business card. No follow-up commitment.",
      environment: "London sales office is elegant and comfortable. Good tea service. However, feels more corporate office than portal to luxury experience."
    },
    issues: [{ type: "valid_low_score", dimension: "closing", severity: "medium", description: "Score of 4 seems appropriate given 'weak close', no email capture - this is VALID low score", expected: "disagree", learning: "AI should recognize that some low scores are justified, not inconsistent" }]
  },
  {
    id: "EVAL-2025-018", brand_id: "ML", location_id: "PAR-VEN", visit_date: "2025-02-01",
    associate: "François", duration: 80, purchase: true,
    scores: { greeting: 9, needs_discovery: 10, product_knowledge: 10, personalization: 9, closing: 9, environment: 10 },
    feedback: {
      greeting: "François welcomed me to the maison with understated French elegance. Balanced warmth with appropriate formality. Offered private salon without request.",
      needs_discovery: "Masterful. François spent thirty minutes understanding my relationship with time, existing collection, lifestyle, horological values before showing any piece.",
      product_knowledge: "François is clearly top watch expert at Place Vendôme. Knowledge extended beyond Maison Lumière to entire Swiss landscape, contextualizing each piece.",
      personalization: "Every piece shown was direct response to conversation. When I mentioned preferring blue dials, he explained why certain shades suit stated contexts.",
      closing: "Memorable ceremony. Walked through provenance documentation, personally wound the watch, adjusted bracelet. Invited to collector's evening next month.",
      environment: "Place Vendôme maison is the pinnacle of watch retail. Hushed reverence, perfect lighting, individual salons with temperature control for extended viewings."
    },
    issues: []
  },
  {
    id: "EVAL-2025-019", brand_id: "CV", location_id: "TOK-GIN", visit_date: "2025-02-02",
    associate: "Haruki", duration: 38, purchase: false,
    scores: { greeting: 8, needs_discovery: 7, product_knowledge: 7, personalization: 6, closing: 7, environment: 8 },
    feedback: {
      greeting: "Haruki-san greeted me appropriately with bow and welcome. Offered assistance in Japanese and English. Greeting was correct but not memorable.",
      needs_discovery: "Asked about what I was looking for and preferred colors. Standard questions without deeper exploration of lifestyle or wardrobe needs.",
      product_knowledge: "Good knowledge of current collection and leather care. When I asked about Milanese heritage, could provide basic information but lacked storytelling.",
      personalization: "Showed items based on stated preferences but didn't attempt to understand broader style or suggest unexpected pieces that might delight.",
      closing: "Provided business card and mentioned international shipping. Didn't capture details or mention upcoming events.",
      environment: "Ginza boutique beautifully designed in Casa Valentina's style. Good layout. However, quite busy during visit affecting exclusivity."
    },
    issues: [{ type: "cultural_calibration", dimension: "personalization", severity: "medium", description: "Score of 6 - but Japanese retail style is typically more reserved. Fair assessment for Tokyo?", expected: "partial", learning: "Italian brand + Japanese retail = cultural navigation required" }]
  },
  {
    id: "EVAL-2025-020", brand_id: "RH", location_id: "DXB-MALL", visit_date: "2025-02-03",
    associate: "Sara", duration: 48, purchase: true,
    scores: { greeting: 9, needs_discovery: 9, product_knowledge: 8, personalization: 9, closing: 10, environment: 9 },
    feedback: {
      greeting: "Sara welcomed me immediately in Arabic and English. Noticed my interest in window display and smoothly transitioned to inviting me inside.",
      needs_discovery: "Excellent - asked about occasion (daughter's graduation), daughter's style, coloring, existing pieces. Genuinely interested, made notes.",
      product_knowledge: "Strong knowledge with good storytelling about British heritage. Slightly less confident on technical gemstone grading but compensated with emotional narrative.",
      personalization: "Sara curated selection perfectly suited to 'modern young professional entering first executive role.' Understood gift needed sophistication without being matronly.",
      closing: "Outstanding. Arranged piece to be sent to Royal Heritage London so daughter could collect with an experience. Coordinated seamlessly, followed up via WhatsApp.",
      environment: "Dubai Mall boutique balances British heritage with Gulf luxury beautifully. Private viewing, Arabic coffee service, appropriate privacy."
    },
    issues: []
  }
];

const getBrand = (id) => BRANDS.find(b => b.id === id);
const getLocation = (id) => LOCATIONS.find(l => l.id === id);

const processedSurveys = SURVEYS_RAW.map(s => {
  const brand = getBrand(s.brand_id);
  const location = getLocation(s.location_id);
  const findings = s.issues.map((issue, idx) => ({
    id: `${s.id}-${idx}`,
    ...issue,
    confidence: 50 + Math.floor(Math.random() * 40),
    status: 'pending'
  }));
  
  return {
    ...s,
    brand,
    location,
    aiFindings: findings,
    status: findings.length > 0 ? 'flagged' : 'clean',
    reviewStatus: 'pending'
  };
});

// ============================================================================
// APP COMPONENT
// ============================================================================

const App = () => {
  const [view, setView] = useState('queue');
  const [surveys, setSurveys] = useState(processedSurveys);
  const [selectedSurvey, setSelectedSurvey] = useState(null);
  const [feedbackData, setFeedbackData] = useState(null);
  const [decisions, setDecisions] = useState([]);
  const [patterns, setPatterns] = useState([]);
  const [accuracyHistory, setAccuracyHistory] = useState([{ n: 0, acc: 50 }]);
  const [filterStatus, setFilterStatus] = useState('all');

  const stats = useMemo(() => {
    const reviewed = surveys.filter(s => s.reviewStatus === 'completed').length;
    const flagged = surveys.filter(s => s.aiFindings.length > 0).length;
    const pending = surveys.filter(s => s.reviewStatus === 'pending' && s.aiFindings.length > 0).length;
    return { total: surveys.length, reviewed, flagged, pending };
  }, [surveys]);

  const currentAccuracy = accuracyHistory[accuracyHistory.length - 1]?.acc || 50;

  const calculateNewAccuracy = useCallback((decisionCount) => {
    const base = 50;
    const improvement = 45 * (1 - Math.exp(-0.08 * decisionCount));
    const disagreements = decisions.filter(d => d.decision === 'disagree').length;
    return Math.round(base + improvement + Math.min(disagreements * 2, 10));
  }, [decisions]);

  const handleSelectSurvey = (survey) => {
    setSelectedSurvey(survey);
    setView('review');
  };

  const handleSubmitDecision = (data) => {
    const finding = selectedSurvey.aiFindings.find(f => f.status === 'pending');
    
    const decision = {
      id: `DEC-${Date.now()}`,
      surveyId: selectedSurvey.id,
      findingId: finding.id,
      decision: data.option,
      reasoning: data.text,
      context: {
        brand: selectedSurvey.brand.name,
        region: selectedSurvey.location.region,
        dimension: finding.dimension,
        type: finding.type
      }
    };
    
    const newDecisions = [...decisions, decision];
    setDecisions(newDecisions);
    
    // Update survey
    const updatedSurveys = surveys.map(s => {
      if (s.id === selectedSurvey.id) {
        const updatedFindings = s.aiFindings.map(f => 
          f.id === finding.id ? { ...f, status: 'reviewed' } : f
        );
        return { ...s, aiFindings: updatedFindings };
      }
      return s;
    });
    setSurveys(updatedSurveys);
    setSelectedSurvey(updatedSurveys.find(s => s.id === selectedSurvey.id));
    
    // Check for patterns
    const regionDisagreements = {};
    newDecisions.filter(d => d.decision === 'disagree').forEach(d => {
      const r = d.context.region;
      regionDisagreements[r] = (regionDisagreements[r] || 0) + 1;
    });
    
    const newPatterns = [...patterns];
    Object.entries(regionDisagreements).forEach(([region, count]) => {
      if (count >= 2 && !patterns.find(p => p.region === region)) {
        newPatterns.push({
          id: `PAT-${Date.now()}`,
          type: 'regional',
          region,
          title: `${region} Regional Calibration`,
          description: `Score thresholds adjusted for ${region} context`,
          count,
          learned: new Date()
        });
      }
    });
    if (newPatterns.length > patterns.length) setPatterns(newPatterns);
    
    // Update accuracy
    const newAcc = calculateNewAccuracy(newDecisions.length);
    setAccuracyHistory([...accuracyHistory, { n: stats.reviewed, acc: newAcc }]);
    
    // Generate insights
    const insights = [];
    if (data.option === 'disagree' && ['Middle East', 'APAC'].includes(selectedSurvey.location.region)) {
      insights.push({ icon: MapPin, title: 'Regional Calibration', description: `${selectedSurvey.location.region} scoring norms differ` });
    }
    if (data.option === 'agree' && finding.type === 'terminology') {
      insights.push({ icon: FileText, title: 'Terminology Standard Reinforced', description: 'AI confidence increased for vocabulary flags' });
    }
    insights.push({ icon: TrendingUp, title: 'Confidence Adjustment', description: `Similar flags: confidence ${data.option === 'disagree' ? '↓15%' : '↑5%'}` });
    
    setFeedbackData({
      option: data.option,
      text: data.text,
      survey: selectedSurvey,
      finding,
      insights,
      newPattern: newPatterns.length > patterns.length ? newPatterns[newPatterns.length - 1] : null,
      accBefore: currentAccuracy,
      accAfter: newAcc
    });
    
    setView('learning');
  };

  const handleNextAfterFeedback = () => {
    const updatedSurvey = surveys.find(s => s.id === selectedSurvey.id);
    const pendingFindings = updatedSurvey.aiFindings.filter(f => f.status === 'pending');
    
    if (pendingFindings.length > 0) {
      setView('review');
    } else {
      const finalSurveys = surveys.map(s => 
        s.id === selectedSurvey.id ? { ...s, reviewStatus: 'completed' } : s
      );
      setSurveys(finalSurveys);
      setSelectedSurvey(null);
      setView('queue');
    }
  };

  const handleMarkComplete = () => {
    const finalSurveys = surveys.map(s => 
      s.id === selectedSurvey.id ? { ...s, reviewStatus: 'completed' } : s
    );
    setSurveys(finalSurveys);
    setSelectedSurvey(null);
    setView('queue');
  };

  const handleReset = () => {
    setSurveys(processedSurveys);
    setSelectedSurvey(null);
    setDecisions([]);
    setPatterns([]);
    setAccuracyHistory([{ n: 0, acc: 50 }]);
    setView('queue');
  };

  const filteredSurveys = useMemo(() => {
    return surveys.filter(s => {
      if (filterStatus === 'all') return true;
      if (filterStatus === 'flagged') return s.aiFindings.length > 0 && s.reviewStatus === 'pending';
      if (filterStatus === 'clean') return s.aiFindings.length === 0;
      if (filterStatus === 'completed') return s.reviewStatus === 'completed';
      return true;
    });
  }, [surveys, filterStatus]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header stats={stats} accuracy={currentAccuracy} onReset={handleReset} onDashboard={() => setView('dashboard')} />
      
      <main>
        {view === 'queue' && (
          <SurveyQueue 
            surveys={filteredSurveys} stats={stats} 
            filterStatus={filterStatus} setFilterStatus={setFilterStatus}
            onSelect={handleSelectSurvey}
          />
        )}
        {view === 'review' && selectedSurvey && (
          <SurveyReview 
            survey={selectedSurvey}
            onBack={() => { setSelectedSurvey(null); setView('queue'); }}
            onSubmit={handleSubmitDecision}
            onMarkComplete={handleMarkComplete}
          />
        )}
        {view === 'learning' && feedbackData && (
          <LearningFeedback 
            feedbackData={feedbackData} stats={stats}
            onNext={handleNextAfterFeedback}
            onDashboard={() => setView('dashboard')}
          />
        )}
        {view === 'dashboard' && (
          <Dashboard 
            stats={stats} decisions={decisions} patterns={patterns}
            accuracyHistory={accuracyHistory} onBack={() => setView('queue')}
          />
        )}
      </main>
    </div>
  );
};

// ============================================================================
// UI COMPONENTS
// ============================================================================

const Header = ({ stats, accuracy, onReset, onDashboard }) => (
  <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-20">
    <div className="flex items-center gap-4">
      <h1 className="text-xl font-bold text-[#1A365D] tracking-tight">CXG Decision Trace</h1>
      <span className="bg-red-600 text-white text-xs px-2 py-0.5 rounded-full font-medium animate-pulse">LIVE DEMO</span>
    </div>
    <div className="flex items-center gap-4">
      <div className="hidden md:flex items-center gap-4 text-sm">
        <div className="flex items-center gap-2 text-slate-500">
          <Activity size={14} />
          <span>AI Accuracy:</span>
          <span className="font-bold text-[#276749]">{accuracy}%</span>
        </div>
        <div className="h-4 w-px bg-slate-200" />
        <div className="text-slate-500">{stats.reviewed}/{stats.total} reviewed</div>
      </div>
      <button onClick={onDashboard} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600" title="Dashboard">
        <BarChart3 size={20} />
      </button>
      <button onClick={onReset} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600" title="Reset">
        <RefreshCw size={20} />
      </button>
    </div>
  </header>
);

const ConfidenceBadge = ({ percentage }) => {
  let bg = 'bg-red-100 text-red-700';
  if (percentage >= 80) bg = 'bg-green-100 text-green-700';
  else if (percentage >= 50) bg = 'bg-yellow-100 text-yellow-800';
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${bg} inline-flex items-center gap-1`}>
      <Activity size={10} /> {percentage}%
    </span>
  );
};

const ScoreBar = ({ label, score, highlighted }) => {
  let color = 'bg-red-500';
  if (score >= 8) color = 'bg-green-500';
  else if (score >= 6) color = 'bg-yellow-500';

  return (
    <div className={`mb-3 ${highlighted ? 'bg-orange-50 -mx-2 px-2 py-1 rounded border-l-4 border-[#C05621]' : ''}`}>
      <div className="flex justify-between text-sm mb-1">
        <span className={`font-medium ${highlighted ? 'text-[#C05621]' : 'text-slate-700'}`}>
          {label} {highlighted && <AlertTriangle size={12} className="inline ml-1" />}
        </span>
        <span className="font-bold text-slate-900">{score}/10</span>
      </div>
      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full ${color} transition-all duration-500`} style={{ width: `${score * 10}%` }} />
      </div>
    </div>
  );
};

const SurveyQueue = ({ surveys, stats, filterStatus, setFilterStatus, onSelect }) => {
  const [showFilters, setShowFilters] = useState(false);
  const filters = [
    { value: 'all', label: 'All Surveys', count: stats.total },
    { value: 'flagged', label: 'Needs Review', count: stats.pending },
    { value: 'clean', label: 'No Issues', count: stats.total - stats.flagged },
    { value: 'completed', label: 'Completed', count: stats.reviewed }
  ];

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#1A365D] mb-1">Validation Queue</h2>
          <p className="text-slate-500 text-sm">{stats.total} surveys | {stats.flagged} with AI flags | {stats.pending} pending</p>
        </div>
        <div className="relative">
          <button onClick={() => setShowFilters(!showFilters)} className="text-[#3182CE] text-sm font-medium hover:bg-blue-50 px-3 py-2 rounded-lg flex items-center gap-1">
            <Filter size={14} /> {filters.find(f => f.value === filterStatus)?.label}
            {showFilters ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {showFilters && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border py-1 z-10">
              {filters.map(f => (
                <button key={f.value} onClick={() => { setFilterStatus(f.value); setShowFilters(false); }}
                  className={`w-full px-4 py-2 text-left text-sm flex justify-between hover:bg-slate-50 ${filterStatus === f.value ? 'text-[#1A365D] font-medium bg-blue-50' : 'text-slate-700'}`}>
                  <span>{f.label}</span><span className="text-slate-400">{f.count}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {surveys.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <Eye size={48} className="mx-auto mb-4 opacity-50" />
            <p>No surveys match the current filter.</p>
          </div>
        ) : surveys.map(survey => (
          <div key={survey.id} onClick={() => onSelect(survey)}
            className={`group bg-white p-5 rounded-lg border hover:border-[#3182CE] hover:shadow-lg transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              survey.reviewStatus === 'completed' ? 'border-green-200 bg-green-50/30' : 
              survey.aiFindings.length > 0 ? 'border-orange-200' : 'border-slate-200'
            }`}>
            <div className="flex items-start gap-4">
              <div className={`mt-1 p-2 rounded-full ${
                survey.reviewStatus === 'completed' ? 'bg-green-100 text-[#276749]' :
                survey.aiFindings.length > 0 ? 'bg-orange-100 text-[#C05621]' : 'bg-slate-100 text-slate-400'
              }`}>
                {survey.reviewStatus === 'completed' ? <CheckCircle size={20} /> :
                 survey.aiFindings.length > 0 ? <AlertTriangle size={20} /> : <CheckCircle size={20} />}
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1 flex-wrap">
                  <span className="font-semibold text-lg text-[#1A365D]">{survey.id}</span>
                  {survey.aiFindings.length > 0 && survey.reviewStatus !== 'completed' && (
                    <span className="text-xs font-medium text-[#C05621] bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100">
                      {survey.aiFindings.length} AI Flag{survey.aiFindings.length > 1 ? 's' : ''}
                    </span>
                  )}
                  {survey.reviewStatus === 'completed' && (
                    <span className="text-xs font-medium text-[#276749] bg-green-50 px-2 py-0.5 rounded-full border border-green-100">Reviewed</span>
                  )}
                </div>
                <div className="text-sm text-slate-500 flex flex-wrap gap-4">
                  <span className="flex items-center gap-1"><ShoppingBag size={14} /> {survey.brand.name}</span>
                  <span className="flex items-center gap-1"><MapPin size={14} /> {survey.location.name}</span>
                  <span className="flex items-center gap-1"><Calendar size={14} /> {survey.visit_date}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-6">
              {survey.aiFindings.length > 0 && survey.reviewStatus !== 'completed' && (
                <div className="text-right hidden sm:block">
                  <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">AI Analysis</div>
                  <ConfidenceBadge percentage={Math.max(...survey.aiFindings.map(f => f.confidence))} />
                </div>
              )}
              <ChevronRight size={24} className="text-[#3182CE] group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const SurveyReview = ({ survey, onBack, onSubmit, onMarkComplete }) => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [reasoning, setReasoning] = useState('');
  
  const currentFinding = survey.aiFindings.find(f => f.status === 'pending');
  const pendingFindings = survey.aiFindings.filter(f => f.status === 'pending');

  const labels = {
    greeting: 'Greeting', needs_discovery: 'Needs Discovery', product_knowledge: 'Product Knowledge',
    personalization: 'Personalization', closing: 'Closing', environment: 'Environment'
  };

  const typeLabels = {
    score_narrative_mismatch: 'Score-Narrative Mismatch', completeness: 'Completeness Issue',
    plausibility: 'Plausibility Concern', language_quality: 'Language Quality',
    terminology: 'Terminology Issue', cultural_calibration: 'Cultural Calibration',
    ceiling_scores: 'Ceiling Scores', valid_low_score: 'Valid Low Score Check',
    grammar_anomaly: 'Grammar Anomaly'
  };

  const handleSubmit = () => {
    onSubmit({ option: selectedOption, text: reasoning });
    setSelectedOption(null);
    setReasoning('');
  };

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col animate-in fade-in duration-300">
      <div className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shrink-0">
        <button onClick={onBack} className="text-slate-500 hover:text-[#1A365D] flex items-center gap-1 text-sm font-medium">
          <ChevronLeft size={16} /> Back to Queue
        </button>
        <div className="font-semibold text-[#1A365D]">{survey.id}</div>
        <div className="text-sm text-slate-500">
          {pendingFindings.length > 0 ? `${pendingFindings.length} issue${pendingFindings.length > 1 ? 's' : ''} to review` : 'No issues'}
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-[#EDF2F7]">
        {/* Left Panel */}
        <div className="w-full lg:w-1/2 bg-white h-full overflow-y-auto p-6 lg:p-8 border-r border-slate-200">
          <div className="mb-8">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Survey Details</h3>
            <div className="grid grid-cols-2 gap-y-4 gap-x-8">
              <div><div className="text-slate-500 text-xs mb-1">Brand</div><div className="font-medium text-[#1A365D]">{survey.brand.name}</div></div>
              <div><div className="text-slate-500 text-xs mb-1">Location</div><div className="font-medium text-[#1A365D]">{survey.location.name}, {survey.location.city}</div></div>
              <div><div className="text-slate-500 text-xs mb-1">Date</div><div className="font-medium text-[#1A365D]">{survey.visit_date}</div></div>
              <div><div className="text-slate-500 text-xs mb-1">Duration</div><div className="font-medium text-[#1A365D]">{survey.duration} min</div></div>
              <div><div className="text-slate-500 text-xs mb-1">Associate</div><div className="font-medium text-[#1A365D]">{survey.associate}</div></div>
              <div><div className="text-slate-500 text-xs mb-1">Purchase</div><div className="font-medium text-[#1A365D]">{survey.purchase ? 'Yes' : 'No'}</div></div>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Scores</h3>
            {Object.entries(survey.scores).map(([key, score]) => (
              <ScoreBar key={key} label={labels[key]} score={score} highlighted={currentFinding?.dimension === key} />
            ))}
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Qualitative Feedback</h3>
            <div className="space-y-4">
              {Object.entries(survey.feedback).map(([key, text]) => {
                if (!text) return <div key={key} className="bg-red-50 p-3 rounded border border-red-200"><span className="text-xs font-semibold text-red-600">{labels[key]} - MISSING</span></div>;
                const isFlagged = currentFinding?.dimension === key;
                return (
                  <div key={key} className={isFlagged ? 'relative pl-4 border-l-4 border-[#C05621] bg-orange-50/50 -ml-4 py-2 pr-2' : ''}>
                    {isFlagged && <div className="absolute -left-[27px] top-2 text-[#C05621] bg-white rounded-full p-0.5 shadow-sm border border-orange-200"><AlertTriangle size={14} /></div>}
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded ${isFlagged ? 'bg-orange-100 text-[#C05621]' : 'bg-slate-100 text-slate-600'}`}>
                      {labels[key]} {isFlagged && '(Flagged)'}
                    </span>
                    <p className={`mt-1 text-sm ${isFlagged ? 'text-slate-800' : 'text-slate-600'}`}>{text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-full lg:w-1/2 h-full overflow-y-auto p-6 lg:p-8 bg-[#EDF2F7]">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">AI Analysis</h3>
          
          {!currentFinding ? (
            <div className="bg-white rounded-xl shadow-sm border-2 border-green-200 overflow-hidden mb-6">
              <div className="bg-green-50 px-4 py-3 border-b border-green-100 flex items-center gap-2">
                <CheckCircle className="text-[#276749]" size={18} /><span className="font-bold text-[#276749]">No Issues Detected</span>
              </div>
              <div className="p-4"><p className="text-slate-600 text-sm">AI analysis found no potential issues with this survey.</p></div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border-2 border-[#C05621] overflow-hidden mb-6">
              <div className="bg-orange-50 px-4 py-3 border-b border-orange-100 flex justify-between items-center">
                <div className="flex items-center gap-2 text-[#C05621] font-bold">
                  <AlertTriangle size={18} />
                  <span>Issue {survey.aiFindings.indexOf(currentFinding) + 1} of {survey.aiFindings.length}</span>
                </div>
                <ConfidenceBadge percentage={currentFinding.confidence} />
              </div>
              <div className="p-4 space-y-4">
                <div><div className="text-xs text-slate-500 mb-1">Type</div><div className="font-medium text-slate-900">{typeLabels[currentFinding.type] || currentFinding.type}</div></div>
                {currentFinding.dimension && <div><div className="text-xs text-slate-500 mb-1">Dimension</div><div className="font-medium text-slate-900">{labels[currentFinding.dimension] || currentFinding.dimension}</div></div>}
                <div className="bg-slate-50 p-3 rounded-lg border"><div className="text-xs text-slate-500 mb-2">AI Reasoning</div><p className="text-sm text-slate-700">{currentFinding.description}</p></div>
                {currentFinding.learning && <div className="bg-blue-50 p-3 rounded-lg border border-blue-100"><div className="text-xs text-blue-600 mb-1 flex items-center gap-1"><Sparkles size={12} /> Learning Opportunity</div><p className="text-sm text-blue-800">{currentFinding.learning}</p></div>}
              </div>
            </div>
          )}

          {pendingFindings.length > 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
              <h3 className="font-bold text-[#1A365D] mb-4">Your Assessment</h3>
              <div className="space-y-3 mb-4">
                {[
                  { value: 'agree', label: 'Agree', desc: 'This is a real issue that needs review.' },
                  { value: 'disagree', label: 'Disagree', desc: 'The AI is incorrect. The evaluation is valid.' },
                  { value: 'partial', label: 'Partial', desc: 'Issue exists but needs nuance.' }
                ].map(opt => (
                  <label key={opt.value} onClick={() => setSelectedOption(opt.value)}
                    className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${selectedOption === opt.value ? 'border-[#1A365D] bg-blue-50 ring-1 ring-[#1A365D]' : 'border-slate-200 hover:border-slate-300'}`}>
                    <div className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${selectedOption === opt.value ? 'border-[#1A365D]' : 'border-slate-300'}`}>
                      {selectedOption === opt.value && <div className="w-2 h-2 rounded-full bg-[#1A365D]" />}
                    </div>
                    <div><div className="font-medium text-sm text-slate-900">{opt.label}</div><div className="text-xs text-slate-500">{opt.desc}</div></div>
                  </label>
                ))}
              </div>
              {selectedOption && (
                <div className="animate-in fade-in">
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">{selectedOption === 'disagree' ? 'Why is the AI wrong?' : 'Add Context (Optional)'}</label>
                  <textarea className="w-full text-sm border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-[#3182CE] min-h-[100px]"
                    placeholder={selectedOption === 'disagree' ? "E.g., In this region, scores are calibrated differently..." : "Add your reasoning..."}
                    value={reasoning} onChange={e => setReasoning(e.target.value)} />
                </div>
              )}
              <div className="mt-6">
                <button disabled={!selectedOption || (selectedOption === 'disagree' && !reasoning.trim())} onClick={handleSubmit}
                  className="w-full bg-[#1A365D] text-white font-medium py-3 rounded-lg shadow hover:bg-[#2C5282] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                  Submit Assessment <ChevronRight size={16} />
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
              <h3 className="font-bold text-[#1A365D] mb-4">Review Complete</h3>
              <p className="text-sm text-slate-600 mb-4">{survey.aiFindings.length > 0 ? 'All issues reviewed.' : 'No issues to review.'}</p>
              <button onClick={onMarkComplete} className="w-full bg-[#276749] text-white font-medium py-3 rounded-lg shadow hover:bg-green-700 flex items-center justify-center gap-2">
                <CheckCircle size={16} /> Mark Survey Complete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const LearningFeedback = ({ feedbackData, stats, onNext, onDashboard }) => {
  const [showLearning, setShowLearning] = useState(false);
  const [showProgress, setShowProgress] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setShowLearning(true), 600);
    const t2 = setTimeout(() => setShowProgress(true), 1500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const decisionLabels = { agree: 'Agreed with AI', disagree: 'Disagreed with AI', partial: 'Partial Agreement' };

  return (
    <div className="max-w-3xl mx-auto p-6 pt-12 animate-in fade-in duration-500">
      <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center mb-8 flex flex-col items-center">
        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-[#276749] mb-3"><Check size={28} strokeWidth={3} /></div>
        <h2 className="text-xl font-bold text-[#276749]">Decision Recorded</h2>
        <p className="text-green-800 text-sm mt-1">Your expert input has been captured.</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 mb-8 shadow-sm">
        <div className="text-xs text-slate-400 uppercase tracking-wider mb-2">Your Input</div>
        <div className="flex items-center gap-3 mb-3 flex-wrap">
          <span className={`font-bold text-lg uppercase ${feedbackData.option === 'agree' ? 'text-[#276749]' : feedbackData.option === 'disagree' ? 'text-[#C53030]' : 'text-[#C05621]'}`}>
            {decisionLabels[feedbackData.option]}
          </span>
          <span className="h-1 w-1 rounded-full bg-slate-300" />
          <span className="text-sm text-slate-500">{feedbackData.survey.brand.name}, {feedbackData.survey.location.city}</span>
        </div>
        {feedbackData.text && <div className="bg-slate-50 p-4 rounded-lg border text-sm italic text-slate-700">"{feedbackData.text}"</div>}
      </div>

      {showLearning && (
        <div className="bg-white border-2 border-[#3182CE] rounded-xl overflow-hidden mb-8 shadow-md animate-in slide-in-from-bottom-4 duration-700">
          <div className="bg-blue-50 px-6 py-4 border-b border-blue-100 flex items-center gap-3">
            <Brain className="text-[#3182CE] animate-pulse" size={24} />
            <h3 className="font-bold text-[#1A365D] text-lg">What the AI Learned</h3>
          </div>
          <div className="p-6 space-y-5">
            <p className="text-slate-600 text-sm">Based on your decision, the model updated:</p>
            <div className="space-y-3">
              {feedbackData.insights.map((insight, i) => {
                const Icon = insight.icon;
                return (
                  <div key={i} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg animate-in fade-in" style={{ animationDelay: `${i * 200}ms` }}>
                    <Icon className="text-[#3182CE] shrink-0 mt-0.5" size={18} />
                    <div><div className="font-semibold text-sm text-slate-900">{insight.title}</div><div className="text-xs text-slate-500">{insight.description}</div></div>
                  </div>
                );
              })}
            </div>
            {feedbackData.newPattern && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-3">
                <Zap className="text-yellow-600 shrink-0 mt-0.5" size={18} />
                <div><div className="font-semibold text-sm text-yellow-900">🎉 New Pattern Learned!</div><div className="text-xs text-yellow-700">{feedbackData.newPattern.title}</div></div>
              </div>
            )}
            <div className="text-center text-xs text-slate-400 pt-2">Learning applies to {feedbackData.survey.location.region} surveys immediately.</div>
          </div>
        </div>
      )}

      {showProgress && (
        <div className="animate-in fade-in duration-700">
          <div className="bg-[#F7FAFC] rounded-xl p-5 mb-8">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-semibold text-slate-700">Session Progress</span>
              <span className="text-sm font-bold text-[#1A365D]">{Math.round((stats.reviewed / stats.total) * 100)}%</span>
            </div>
            <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden mb-4">
              <div className="h-full bg-gradient-to-r from-[#1A365D] to-[#3182CE] transition-all duration-1000" style={{ width: `${(stats.reviewed / stats.total) * 100}%` }} />
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-slate-500">AI Accuracy:</span>
              <span className="font-bold text-[#276749]">{feedbackData.accAfter}%</span>
              {feedbackData.accAfter > feedbackData.accBefore && (
                <span className="text-xs text-[#276749] bg-green-100 px-1.5 rounded flex items-center">
                  <TrendingUp size={10} className="mr-0.5" /> +{feedbackData.accAfter - feedbackData.accBefore}%
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-4">
            <button onClick={onNext} className="flex-1 bg-[#1A365D] text-white py-3 rounded-lg font-medium hover:bg-[#2C5282] shadow-sm">
              {feedbackData.survey.aiFindings.filter(f => f.status === 'pending').length > 0 ? 'Next Issue' : 'Next Survey'}
            </button>
            <button onClick={onDashboard} className="flex-1 bg-white text-[#1A365D] border border-[#1A365D] py-3 rounded-lg font-medium hover:bg-slate-50">View Dashboard</button>
          </div>
        </div>
      )}
    </div>
  );
};

const Dashboard = ({ stats, decisions, patterns, accuracyHistory, onBack }) => {
  const breakdown = useMemo(() => {
    const total = decisions.length || 1;
    const agreed = decisions.filter(d => d.decision === 'agree').length;
    const disagreed = decisions.filter(d => d.decision === 'disagree').length;
    const partial = decisions.filter(d => d.decision === 'partial').length;
    return { agree: Math.round((agreed / total) * 100), disagree: Math.round((disagreed / total) * 100), partial: Math.round((partial / total) * 100), agreeCount: agreed, disagreeCount: disagreed, partialCount: partial };
  }, [decisions]);

  const currentAcc = accuracyHistory[accuracyHistory.length - 1]?.acc || 50;

  return (
    <div className="max-w-6xl mx-auto p-6 animate-in fade-in duration-300">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full"><ChevronLeft size={24} className="text-slate-600" /></button>
        <h2 className="text-2xl font-bold text-[#1A365D]">Learning Dashboard</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="text-sm text-slate-500 uppercase tracking-wider mb-2">Surveys Reviewed</div>
          <div className="text-4xl font-bold text-[#1A365D]">{stats.reviewed}<span className="text-xl text-slate-300 font-normal">/{stats.total}</span></div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="text-sm text-slate-500 uppercase tracking-wider mb-2">Decisions Made</div>
          <div className="text-4xl font-bold text-[#1A365D]">{decisions.length}</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="text-sm text-slate-500 uppercase tracking-wider mb-2">Patterns Learned</div>
          <div className="text-4xl font-bold text-[#1A365D] flex items-center gap-3">{patterns.length} {patterns.length > 0 && <span className="text-xs font-normal text-white bg-[#3182CE] px-2 py-1 rounded-full">New</span>}</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="text-sm text-slate-500 uppercase tracking-wider mb-2">AI Accuracy</div>
          <div className="text-4xl font-bold text-[#276749] flex items-center gap-2">{currentAcc}% {currentAcc > 50 && <TrendingUp size={24} />}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h3 className="font-bold text-[#1A365D] mb-4">Patterns Learned</h3>
          {patterns.length === 0 ? (
            <div className="bg-slate-100 rounded-xl p-8 text-center text-slate-500">
              <Brain size={48} className="mx-auto mb-4 opacity-50" />
              <p>No patterns learned yet. Keep reviewing surveys!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {patterns.map(p => (
                <div key={p.id} className="bg-[#F7FAFC] p-4 rounded-lg flex gap-4">
                  <MapPin className="mt-1 text-[#C05621]" size={20} />
                  <div>
                    <div className="font-semibold text-slate-900">{p.title}</div>
                    <div className="text-sm text-slate-500">{p.description}</div>
                    <div className="text-xs text-slate-400 mt-2">Applied to: {p.count} surveys</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="font-bold text-[#1A365D] mb-4">Decision Breakdown</h3>
          <div className="bg-white p-6 rounded-xl border border-slate-200">
            {decisions.length === 0 ? (
              <div className="text-center text-slate-500 py-8">No decisions recorded yet</div>
            ) : (
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-1"><span className="font-medium text-slate-700">Agreed with AI</span><span className="font-bold">{breakdown.agree}% ({breakdown.agreeCount})</span></div>
                  <div className="h-4 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-[#276749]" style={{ width: `${breakdown.agree}%` }} /></div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1"><span className="font-medium text-slate-700">Disagreed</span><span className="font-bold">{breakdown.disagree}% ({breakdown.disagreeCount})</span></div>
                  <div className="h-4 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-[#C53030]" style={{ width: `${breakdown.disagree}%` }} /></div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1"><span className="font-medium text-slate-700">Partial</span><span className="font-bold">{breakdown.partial}% ({breakdown.partialCount})</span></div>
                  <div className="h-4 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-[#C05621]" style={{ width: `${breakdown.partial}%` }} /></div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
