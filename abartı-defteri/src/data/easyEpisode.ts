import type { Episode } from '../types';

export const EASY_MORNING_EPISODE: Episode = {
  id: 'ep-easy-morning-routine',
  episodeNumber: 1,
  title: 'My Easy Morning Routine',
  logline:
    'Start here with a clear, friendly A2 English story. Ege shares his easy morning from seven o’clock to school using short, everyday sentences you can follow effortlessly.',
  moral: 'Simple everyday stories are the clearest way to build real English listening confidence.',
  targetAge: 'A2 Beginners',
  cefrLevel: 'A2',
  topic: 'Easy Daily Routine',
  grammarFocus: 'Present Simple (“I wake up at seven.” · “I eat breakfast.” · “I walk to school.”)',
  createdAt: '2026-12-24',
  vocabulary: [
    {
      term: 'wake up',
      partOfSpeech: 'verb phrase',
      definition: 'Open your eyes in the morning and stop sleeping.',
      example: 'I wake up at seven o’clock every morning.',
    },
    {
      term: 'toothbrush',
      partOfSpeech: 'noun',
      definition: 'A small brush you use to clean your teeth.',
      example: 'I clean my teeth with my blue toothbrush.',
    },
    {
      term: 'breakfast',
      partOfSpeech: 'noun',
      definition: 'The first meal you eat in the morning.',
      example: 'I eat warm toast and an egg for breakfast.',
    },
    {
      term: 'backpack',
      partOfSpeech: 'noun',
      definition: 'A bag you carry on your back for school.',
      example: 'My notebooks are inside my blue backpack.',
    },
    {
      term: 'crosswalk',
      partOfSpeech: 'noun',
      definition: 'White lines on the road where people cross safely.',
      example: 'I look both ways and use the crosswalk.',
    },
    {
      term: 'classroom',
      partOfSpeech: 'noun',
      definition: 'The room at school where students sit and learn.',
      example: 'I sit at my sunny desk in the classroom.',
    },
  ],
  listeningQuestions: [
    {
      id: 'morn-q1',
      question: 'What time does Ege wake up?',
      options: ['At six o’clock', 'At seven o’clock', 'At eight o’clock', 'At nine o’clock'],
      correctIndex: 1,
      explanation: 'Ege wakes up at seven o’clock when his wooden alarm clock rings.',
      sceneIndex: 0,
    },
    {
      id: 'morn-q2',
      question: 'What color is Ege’s toothbrush?',
      options: ['Red', 'Yellow', 'Blue', 'Green'],
      correctIndex: 2,
      explanation: 'In the bathroom, Ege uses his blue toothbrush.',
      sceneIndex: 1,
    },
    {
      id: 'morn-q3',
      question: 'What does Ege drink with his breakfast?',
      options: ['Hot tea', 'Orange juice', 'Cold milk', 'Apple juice'],
      correctIndex: 1,
      explanation: 'Ege drinks a cold glass of orange juice with toast, cheese, and an egg.',
      sceneIndex: 2,
    },
    {
      id: 'morn-q4',
      question: 'Where does Ege cross the street safely?',
      options: ['On the crosswalk', 'In the park', 'Behind the bus', 'Near his desk'],
      correctIndex: 0,
      explanation: 'He stops at the white crosswalk and checks both sides before walking across.',
      sceneIndex: 4,
    },
  ],
  speakingPrompts: [
    {
      id: 'morn-sp1',
      phrase: 'I wake up at seven o’clock every morning.',
      focusTip: 'Speak calmly and pause lightly after "o’clock".',
      stressHint: 'I WAKE up · at SEV-en o’CLOCK · EV-ery MORN-ing.',
      sceneIndex: 0,
    },
    {
      id: 'morn-sp2',
      phrase: 'I wash my face and brush my teeth for two minutes.',
      focusTip: 'Connect "wash my face" smoothly in one easy breath.',
      stressHint: 'I WASH my FACE · and BRUSH my TEETH · for TWO MIN-utes.',
      sceneIndex: 1,
    },
    {
      id: 'morn-sp3',
      phrase: 'I eat toast, cheese, and an egg with orange juice.',
      focusTip: 'Keep an even rhythm across the list of foods.',
      stressHint: 'I eat TOAST · CHEESE · and an EGG · with OR-ange JUICE.',
      sceneIndex: 2,
    },
    {
      id: 'morn-sp4',
      phrase: 'I look left and right before I cross the road.',
      focusTip: 'Lift your voice gently on "left" and drop smoothly at the end.',
      stressHint: 'I look LEFT and RIGHT · be-FORE I CROSS the ROAD.',
      sceneIndex: 4,
    },
  ],
  scenes: [
    {
      id: 'morn-s1',
      title: '1. Waking Up at Seven',
      beat: 'Bedroom · 0:00–0:40',
      durationSeconds: 40,
      expression: 'mutlu',
      settingTheme: 'bedroom',
      photoKey: 'morning_wakeup',
      photoCaption: '7:00 AM · Sunny bedroom',
      narratorPose: 'wave',
      cameraCue: 'Calm slow zoom toward bedside clock',
      sfx: 'Soft morning birds',
      gercekBadge: 'Easy A2 start',
      abartiBadge: 'Sunny wake-up',
      gercekText:
        'Hello, friend! I am Ege. Today I want to tell you about my easy morning before school. Every day starts in my sunny bedroom behind me. My brown alarm clock rings gently at seven o’clock. I stretch my arms, open the curtains, and look at the warm sunlight outside. After a good night of sleep, I always feel calm and ready for a new day.',
      abartiText:
        'Hi everyone! I am Ege, and today I am sharing my simple, happy morning routine with you. My room is bright and warm as soon as the sun comes through the white curtains. At seven o’clock, my wooden alarm clock starts ringing, and I smile because morning is finally here. I pull back the blue blanket, take a deep breath, and step out of bed ready for school.',
      videoPromptGercek:
        'Friendly 8-year-old host Ege on the left facing the viewer calmly while telling his morning routine over a sunlit bedroom photograph.',
      videoPromptAbarti:
        'Warm animated host Ege on the left smiles directly at the viewer over a golden sunlit bedroom photo with a wooden alarm clock at 7:00 AM.',
      assets: { gercek: {}, abarti: {} },
    },
    {
      id: 'morn-s2',
      title: '2. Getting Fresh in the Bathroom',
      beat: 'Bathroom · 0:40–1:18',
      durationSeconds: 38,
      expression: 'neseli',
      settingTheme: 'bedroom',
      photoKey: 'morning_brush',
      photoCaption: 'Clean sink & blue toothbrush',
      narratorPose: 'explain',
      cameraCue: 'Gentle drift across sunny sink',
      sfx: 'Soft water drop',
      gercekBadge: 'Morning wash',
      abartiBadge: 'Fresh smile',
      gercekText:
        'Next, I walk into the bathroom. The morning light looks so clean on the white sink. First, I wash my face with cool water so I feel awake. Then I take my blue toothbrush, add a little toothpaste, and brush my teeth for two full minutes. I dry my hands with the soft towel on the counter, and I am all set for the kitchen.',
      abartiText:
        'Step two keeps me feeling bright and fresh! In the sunny bathroom behind me, cool water wakes up my sleepy eyes right away. I pick up my blue toothbrush beside the glass of water and brush carefully for two minutes. After drying my face with the folded cream towel, my smile feels clean and ready for breakfast!',
      videoPromptGercek:
        'Calm host Ege on the left speaks directly to the viewer beside a clean sunlit bathroom sink photo.',
      videoPromptAbarti:
        'Cheerful narrator Ege on the left smiles warmly facing the camera over a bright morning bathroom photograph.',
      assets: { gercek: {}, abarti: {} },
    },
    {
      id: 'morn-s3',
      title: '3. Sitting Down for Breakfast',
      beat: 'Kitchen · 1:18–1:58',
      durationSeconds: 40,
      expression: 'mutlu',
      settingTheme: 'kitchen',
      photoKey: 'morning_breakfast',
      photoCaption: 'Toast, cheese, egg & orange juice',
      narratorPose: 'explain',
      cameraCue: 'Slow warm pan across wooden table',
      sfx: 'Warm kitchen ambience',
      gercekBadge: 'Healthy meal',
      abartiBadge: 'Tasty table',
      gercekText:
        'Breakfast is always the nicest part of my morning. I sit by the sunny window at our wooden kitchen table. Today I have two slices of warm toast, soft white cheese, sliced red tomatoes, and a boiled egg. Beside my plate, there is a cold glass of fresh orange juice. Eating slowly gives me good energy for my lessons at school.',
      abartiText:
        'Now comes my favorite moment of the morning! Look how inviting that wooden table looks next to the garden window. We have golden toast, creamy cheese, juicy red tomatoes, and a warm egg waiting right there. I take a sip of sweet orange juice, enjoy every bite, and feel full of happy energy before heading out the door.',
      videoPromptGercek:
        'Warm host Ege on the left talks directly to the viewer over a bright breakfast table photograph.',
      videoPromptAbarti:
        'Smiling host Ege on the left shares his breakfast story directly with the viewer over a golden morning kitchen photo.',
      assets: { gercek: {}, abarti: {} },
    },
    {
      id: 'morn-s4',
      title: '4. Packing My School Bag',
      beat: 'Hallway · 1:58–2:36',
      durationSeconds: 38,
      expression: 'dusunen',
      settingTheme: 'bedroom',
      photoKey: 'morning_backpack',
      photoCaption: 'Ready by the front door',
      narratorPose: 'count',
      cameraCue: 'Gentle zoom toward navy backpack',
      sfx: 'Soft zipper click',
      gercekBadge: 'Checking my bag',
      abartiBadge: 'Ready to leave',
      gercekText:
        'After eating, I check everything near the front door. My navy backpack is already packed with my notebooks and yellow pencil case. I make sure my silver water bottle is in the side pocket so I can drink water during breaks. Then I put on my white sneakers, grab the door handle, and step outside into the sunshine.',
      abartiText:
        'Before leaving home, I do one quick check by the door so I never forget anything! My sturdy blue backpack holds all my colorful notebooks and pencils neatly inside. My shiny water bottle sits right in the side pocket, and my white sneakers are waiting on the floor. Everything is ready for a great day ahead!',
      videoPromptGercek:
        'Thoughtful narrator Ege on the left speaks directly to the viewer beside a sunlit hallway photograph with a blue school backpack.',
      videoPromptAbarti:
        'Organized host Ege on the left counts through his morning items facing the camera over a bright front-door photo.',
      assets: { gercek: {}, abarti: {} },
    },
    {
      id: 'morn-s5',
      title: '5. Walking Safely to School',
      beat: 'Street · 2:36–3:14',
      durationSeconds: 38,
      expression: 'mutlu',
      settingTheme: 'park',
      photoKey: 'morning_crosswalk',
      photoCaption: 'Sunny street & crosswalk',
      narratorPose: 'explain',
      cameraCue: 'Calm glide across quiet street',
      sfx: 'Morning breeze · Birds',
      gercekBadge: 'Safe walk',
      abartiBadge: 'Sunny street',
      gercekText:
        'My school is very close, so I walk there every morning along this quiet, green street. The air feels cool and fresh under the blue sky. When I reach the white crosswalk, I always stop first. I look left, I look right, and then I walk across calmly. Staying careful makes the morning walk peaceful and enjoyable.',
      abartiText:
        'Walking to school on a bright morning is honestly so relaxing! The tall green trees wave softly beside the sidewalk while sunlight shines across the whole neighborhood. At the painted white crosswalk, I pause patiently, check both directions, and cross safely toward the welcoming brick building ahead.',
      videoPromptGercek:
        'Calm host Ege on the left talks directly to the viewer over a sunny neighborhood crosswalk photograph.',
      videoPromptAbarti:
        'Cheerful narrator Ege on the left shares his safe morning walk directly with the camera over a crisp sunny street photo.',
      assets: { gercek: {}, abarti: {} },
    },
    {
      id: 'morn-s6',
      title: '6. Arriving in the Classroom',
      beat: 'School · 3:14–3:54',
      durationSeconds: 40,
      expression: 'neseli',
      settingTheme: 'school',
      photoKey: 'morning_classroom',
      photoCaption: 'Bright wooden desks',
      narratorPose: 'wave',
      cameraCue: 'Slow glide across sunlit desks',
      sfx: 'Soft school bell chime',
      gercekBadge: 'Ready to learn',
      abartiBadge: 'Happy ending',
      gercekText:
        'Soon I walk through the school gate and enter my bright classroom. Sunshine shines right across the wooden desks and the green plants by the window. I say good morning to my teacher and my friends with a big smile. Then I open my notebook, pick up my pencil, and listen carefully. That is my easy morning routine from start to finish. Thanks for listening, and see you next time!',
      abartiText:
        'Five minutes later, I step into my favorite sunny classroom! Golden daylight fills every wooden desk, and colorful drawings brighten the walls. I greet my friends cheerfully, open my notebook, and feel happy to start learning something new today. You can practice speaking right below this video anytime. Thanks for spending your morning with me — see you in the next story!',
      videoPromptGercek:
        'Warm smiling host Ege on the left wraps up his story directly to the viewer over a sunlit elementary classroom photograph.',
      videoPromptAbarti:
        'Joyful host Ege on the left waves goodbye warmly to the camera over a golden morning classroom photo.',
      assets: { gercek: {}, abarti: {} },
    },
  ],
};
