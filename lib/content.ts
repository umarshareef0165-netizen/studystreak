/**
 * Seeded learning content. Everything here is deterministic and verified:
 * every quiz question has exactly 4 options, one correct answer and an
 * explanation. The daily quiz picks 5 questions per topic with a seeded
 * shuffle (seed = UTC date + topic), so every user sees the same daily set.
 */

export interface Flashcard {
  front: string;
  back: string;
}

export interface Deck {
  id: string;
  title: string;
  subject: string;
  description: string;
  cards: Flashcard[];
}

export const DECKS: Deck[] = [
  {
    id: "english-vocabulary",
    title: "English Vocabulary",
    subject: "English",
    description: "Twelve useful words with clear meanings and an example each.",
    cards: [
      { front: "Serendipity", back: "The luck of finding something good by chance.\nExample: Meeting her best friend in a new city was pure serendipity." },
      { front: "Resilient", back: "Able to recover quickly from difficulties.\nExample: Resilient students keep going after a bad grade." },
      { front: "Meticulous", back: "Showing great attention to detail; very careful.\nExample: She kept meticulous notes for every lesson." },
      { front: "Eloquent", back: "Fluent and persuasive in speech or writing.\nExample: His eloquent speech won the debate." },
      { front: "Pragmatic", back: "Dealing with problems in a practical way.\nExample: A pragmatic plan starts with what you can do today." },
      { front: "Candid", back: "Truthful and straightforward, even when it is hard.\nExample: She gave a candid answer about the exam." },
      { front: "Ambiguous", back: "Open to more than one interpretation; unclear.\nExample: The question was ambiguous, so two answers seemed right." },
      { front: "Diligent", back: "Showing steady, careful effort in work.\nExample: Diligent revision beats last-minute cramming." },
      { front: "Versatile", back: "Able to be used for many different purposes.\nExample: Reading is a versatile skill — it helps every subject." },
      { front: "Empathy", back: "The ability to understand and share another person's feelings.\nExample: A good teacher listens with empathy." },
      { front: "Lucid", back: "Easy to understand; clear.\nExample: Her lucid explanation made the topic simple." },
      { front: "Thrive", back: "To grow or develop well; to prosper.\nExample: Students thrive when they study a little every day." },
    ],
  },
  {
    id: "maths-basics",
    title: "Maths Basics",
    subject: "Maths",
    description: "Twelve core ideas: numbers, fractions, algebra and geometry.",
    cards: [
      { front: "What is a prime number?", back: "A whole number greater than 1 that has only two factors: 1 and itself.\nExample: 2, 3, 5, 7, 11, 13 are prime." },
      { front: "Pythagoras' theorem", back: "In a right-angled triangle: a² + b² = c², where c is the hypotenuse.\nExample: 3² + 4² = 5², so a 3-4-5 triangle is right-angled." },
      { front: "What is 25% of 80?", back: "20.\n25% means one quarter, and 80 ÷ 4 = 20." },
      { front: "Solve: x + 7 = 15", back: "x = 8.\nSubtract 7 from both sides: 15 − 7 = 8." },
      { front: "Area of a circle", back: "Area = π × r², where r is the radius.\nExample: r = 3 → area ≈ 3.14 × 9 ≈ 28.3." },
      { front: "Mean, median, mode", back: "Mean = average. Median = middle value. Mode = most frequent value.\nExample: 2, 3, 3, 5 → mean 3.25, median 3, mode 3." },
      { front: "What is 2³?", back: "8.\n2³ means 2 × 2 × 2 = 8." },
      { front: "Fraction to decimal: 3/4", back: "0.75\nDivide 3 by 4: 3 ÷ 4 = 0.75." },
      { front: "What is probability?", back: "The chance an event happens: favourable outcomes ÷ total outcomes.\nExample: rolling a 6 on a die = 1/6." },
      { front: "Simplify the ratio 12 : 18", back: "2 : 3\nDivide both sides by their greatest common factor, 6." },
      { front: "What is √144?", back: "12\nBecause 12 × 12 = 144." },
      { front: "Gradient of y = 3x + 2", back: "3\nIn y = mx + c, m is the gradient, so the line rises 3 for every 1 across." },
    ],
  },
  {
    id: "general-knowledge",
    title: "General Knowledge",
    subject: "General Knowledge",
    description: "Twelve facts about the world, science and history.",
    cards: [
      { front: "Capital of Japan", back: "Tokyo — the largest metropolitan area in the world." },
      { front: "Chemical symbol for water", back: "H₂O — two hydrogen atoms and one oxygen atom." },
      { front: "Largest planet in our solar system", back: "Jupiter — more than 1,300 Earths could fit inside it." },
      { front: "Who wrote Romeo and Juliet?", back: "William Shakespeare, around 1595." },
      { front: "How many continents are there?", back: "Seven: Africa, Antarctica, Asia, Europe, North America, Australia (Oceania), South America." },
      { front: "What force keeps us on the ground?", back: "Gravity — Earth's mass pulls objects towards its centre." },
      { front: "First person to walk on the Moon", back: "Neil Armstrong, on 20 July 1969 (Apollo 11)." },
      { front: "What gas do plants absorb?", back: "Carbon dioxide (CO₂), which they turn into oxygen during photosynthesis." },
      { front: "Longest river in the world", back: "The Nile, about 6,650 km long, flowing through north-eastern Africa." },
      { front: "How many sides does a hexagon have?", back: "Six sides and six angles." },
      { front: "What is the powerhouse of the cell?", back: "The mitochondria — it produces most of the cell's energy (ATP)." },
      { front: "Boiling point of water at sea level", back: "100°C (212°F)." },
    ],
  },
];

export interface QuizQuestion {
  q: string;
  options: [string, string, string, string];
  answer: number;
  explanation: string;
}

export const QUIZ_TOPICS = ["english", "maths", "science", "general"] as const;
export type QuizTopic = (typeof QUIZ_TOPICS)[number];

export const QUIZ_TOPIC_LABELS: Record<QuizTopic, string> = {
  english: "English",
  maths: "Maths",
  science: "Science",
  general: "General Knowledge",
};

export const QUIZ_BANK: Record<QuizTopic, QuizQuestion[]> = {
  english: [
    { q: "Choose the correct synonym for 'happy'.", options: ["Sad", "Joyful", "Angry", "Tired"], answer: 1, explanation: "'Joyful' means full of joy — the same as happy." },
    { q: "Which sentence is grammatically correct?", options: ["She don't like tea.", "She doesn't likes tea.", "She doesn't like tea.", "She not like tea."], answer: 2, explanation: "With 'doesn't' the verb stays in its base form: 'doesn't like'." },
    { q: "What does 'meticulous' mean?", options: ["Careless", "Very careful with details", "Fast", "Loud"], answer: 1, explanation: "Meticulous means showing great attention to detail." },
    { q: "Pick the correctly spelled word.", options: ["Seperate", "Separate", "Separte", "Separete"], answer: 1, explanation: "'Separate' — remember 'a rat' in the middle: sep-A-RAT-e." },
    { q: "What is the past tense of 'teach'?", options: ["Teached", "Teaching", "Taught", "Teaches"], answer: 2, explanation: "'Teach' is irregular: teach → taught → taught." },
    { q: "Which word is a verb?", options: ["Beautiful", "Quickly", "Run", "Happiness"], answer: 2, explanation: "'Run' is an action word — a verb. 'Beautiful' is an adjective, 'quickly' an adverb, 'happiness' a noun." },
    { q: "Choose the correct article: '___ honest man'.", options: ["A", "An", "The", "No article"], answer: 1, explanation: "'Honest' starts with a silent h, so it takes 'an'." },
    { q: "What does the idiom 'break the ice' mean?", options: ["To fall on ice", "To start a conversation", "To be very cold", "To break something"], answer: 1, explanation: "To 'break the ice' means to ease tension and get people talking." },
    { q: "Which is the plural of 'child'?", options: ["Childs", "Childes", "Children", "Childrens"], answer: 2, explanation: "'Child' is irregular: one child, two children." },
    { q: "What is a synonym for 'begin'?", options: ["End", "Start", "Stop", "Finish"], answer: 1, explanation: "'Start' means the same as 'begin'." },
  ],
  maths: [
    { q: "What is 15 × 4?", options: ["50", "55", "60", "65"], answer: 2, explanation: "15 × 4 = 60." },
    { q: "Solve: 3x = 21. What is x?", options: ["6", "7", "8", "9"], answer: 1, explanation: "Divide both sides by 3: 21 ÷ 3 = 7." },
    { q: "What is 10% of 250?", options: ["20", "25", "30", "35"], answer: 1, explanation: "10% means one tenth: 250 ÷ 10 = 25." },
    { q: "Which number is prime?", options: ["21", "27", "29", "33"], answer: 2, explanation: "29 has only two factors (1 and 29). 21, 27 and 33 are all divisible by 3." },
    { q: "What is the area of a rectangle 6 cm by 4 cm?", options: ["10 cm²", "20 cm²", "24 cm²", "28 cm²"], answer: 2, explanation: "Area = length × width = 6 × 4 = 24 cm²." },
    { q: "What is 7²?", options: ["14", "21", "42", "49"], answer: 3, explanation: "7² = 7 × 7 = 49." },
    { q: "Simplify: 2/3 + 1/3", options: ["1", "2/6", "3/3", "1/3"], answer: 0, explanation: "Same denominator: 2/3 + 1/3 = 3/3 = 1." },
    { q: "What is the next number: 2, 4, 8, 16, …?", options: ["20", "24", "32", "36"], answer: 2, explanation: "Each term doubles: 16 × 2 = 32." },
    { q: "A triangle has angles 90° and 45°. What is the third angle?", options: ["35°", "45°", "55°", "90°"], answer: 1, explanation: "Angles sum to 180°: 180 − 90 − 45 = 45°." },
    { q: "What is the square root of 81?", options: ["8", "9", "11", "18"], answer: 1, explanation: "9 × 9 = 81, so √81 = 9." },
  ],
  science: [
    { q: "What is the chemical formula of water?", options: ["CO₂", "H₂O", "O₂", "NaCl"], answer: 1, explanation: "Water is H₂O: two hydrogen atoms and one oxygen atom." },
    { q: "Which planet is known as the Red Planet?", options: ["Venus", "Jupiter", "Mars", "Saturn"], answer: 2, explanation: "Mars looks red because of iron oxide (rust) on its surface." },
    { q: "What process do plants use to make food from sunlight?", options: ["Respiration", "Photosynthesis", "Digestion", "Fermentation"], answer: 1, explanation: "Photosynthesis turns sunlight, water and CO₂ into glucose and oxygen." },
    { q: "What is the powerhouse of the cell?", options: ["Nucleus", "Ribosome", "Mitochondria", "Chloroplast"], answer: 2, explanation: "Mitochondria produce most of the cell's energy (ATP)." },
    { q: "Which gas makes up most of Earth's atmosphere?", options: ["Oxygen", "Carbon dioxide", "Nitrogen", "Argon"], answer: 2, explanation: "Nitrogen is about 78% of the air; oxygen is about 21%." },
    { q: "At what temperature does water boil at sea level?", options: ["90°C", "95°C", "100°C", "110°C"], answer: 2, explanation: "Water boils at 100°C (212°F) at sea level." },
    { q: "Which organ pumps blood around the body?", options: ["Liver", "Lung", "Brain", "Heart"], answer: 3, explanation: "The heart pumps blood through the circulatory system." },
    { q: "What force pulls objects towards Earth?", options: ["Magnetism", "Friction", "Gravity", "Inertia"], answer: 2, explanation: "Gravity is the attraction between masses — Earth's mass pulls us down." },
    { q: "How many legs does a spider have?", options: ["6", "8", "10", "12"], answer: 1, explanation: "Spiders are arachnids and have 8 legs." },
    { q: "Which of these is a renewable energy source?", options: ["Coal", "Oil", "Solar power", "Natural gas"], answer: 2, explanation: "Solar power comes from sunlight, which is naturally replenished." },
  ],
  general: [
    { q: "What is the capital of France?", options: ["London", "Berlin", "Paris", "Madrid"], answer: 2, explanation: "Paris has been France's capital for centuries." },
    { q: "Which is the largest ocean on Earth?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], answer: 3, explanation: "The Pacific covers more area than all of Earth's land combined." },
    { q: "Who painted the Mona Lisa?", options: ["Van Gogh", "Picasso", "Da Vinci", "Rembrandt"], answer: 2, explanation: "Leonardo da Vinci painted it in the early 1500s." },
    { q: "How many days are there in a leap year?", options: ["365", "366", "364", "367"], answer: 1, explanation: "A leap year has 366 days — February gets a 29th day." },
    { q: "Which continent is the Sahara Desert in?", options: ["Asia", "Africa", "Australia", "South America"], answer: 1, explanation: "The Sahara is in North Africa and is the world's largest hot desert." },
    { q: "What is the smallest unit of life?", options: ["Atom", "Cell", "Molecule", "Organ"], answer: 1, explanation: "The cell is the smallest unit that can carry out life processes." },
    { q: "In which year did humans first land on the Moon?", options: ["1959", "1969", "1979", "1989"], answer: 1, explanation: "Apollo 11 landed on 20 July 1969." },
    { q: "What is the main language of Brazil?", options: ["Spanish", "Portuguese", "French", "Italian"], answer: 1, explanation: "Brazil was a Portuguese colony, so Portuguese is its official language." },
    { q: "How many sides does a triangle have?", options: ["2", "3", "4", "5"], answer: 1, explanation: "A triangle has 3 sides and 3 angles." },
    { q: "Which instrument measures temperature?", options: ["Barometer", "Thermometer", "Altimeter", "Speedometer"], answer: 1, explanation: "A thermometer measures temperature; a barometer measures air pressure." },
  ],
};

/** Deterministic daily pick: same 5 questions for everyone on a given day. */
export function dailyQuiz(topic: QuizTopic, date: string): QuizQuestion[] {
  const bank = QUIZ_BANK[topic];
  let seed = 0;
  const key = `${date}:${topic}`;
  for (let i = 0; i < key.length; i += 1) {
    seed = (seed * 31 + key.charCodeAt(i)) >>> 0;
  }
  const shuffled = [...bank];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, 5);
}
