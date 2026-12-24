import type { Episode } from '../types';
import { EASY_MORNING_EPISODE } from './easyEpisode';

const INTERMEDIATE_EPISODES: Episode[] = [
  {
    id: 'ep-rainy-bus-stop',
    episodeNumber: 1,
    title: 'The Great Rainy Bus Stop Surprise',
    logline:
      'Ege sits down beside you to share how one sudden autumn shower at the city bus stop turned into a complete 6-minute A2–B1 lesson on weather talk, time expressions, and making friendly conversation.',
    moral: 'Even a rainy wait at the bus stop can become a warm story worth sharing in English.',
    targetAge: 'A2–B1 Learners',
    cefrLevel: 'A2–B1',
    topic: 'Weather, Time & Friendly Small Talk',
    grammarFocus: '“Be going to” vs. “Will” (“It looked like it was going to pour, so I opened my umbrella.”)',
    createdAt: '2026-12-24',
    vocabulary: [
      {
        term: 'pour down',
        partOfSpeech: 'phrasal verb',
        definition: 'To rain very heavily and steadily.',
        example: 'Two minutes after I arrived, it started to pour down.',
      },
      {
        term: 'check the forecast',
        partOfSpeech: 'collocation',
        definition: 'To look up what the weather will be like later.',
        example: 'Next time, I will definitely check the forecast before leaving home.',
      },
      {
        term: 'soaked',
        partOfSpeech: 'adjective',
        definition: 'Completely wet all the way through.',
        example: 'Without the glass shelter, my white sneakers would be soaked.',
      },
      {
        term: 'pull up',
        partOfSpeech: 'phrasal verb',
        definition: 'For a vehicle or bus to arrive and stop beside the curb.',
        example: 'Right when the puddle rippled, the yellow city bus began to pull up.',
      },
      {
        term: 'warm up',
        partOfSpeech: 'phrasal verb',
        definition: 'To become comfortably warm again after being cold.',
        example: 'A hot mug of lemon tea helped me warm up by the window.',
      },
    ],
    listeningQuestions: [
      {
        id: 'bus-q1',
        question: 'What did Ege forget to do before leaving school that afternoon?',
        options: [
          'He forgot to bring his homework notebook.',
          'He forgot to check the weather forecast.',
          'He forgot to lock his bicycle.',
          'He forgot his bus pass at home.',
        ],
        correctIndex: 1,
        explanation: 'At the start of the story, Ege laughs because he walked straight outside without checking the weather forecast.',
        sceneIndex: 0,
      },
      {
        id: 'bus-q2',
        question: 'What color was the umbrella leaning against the bus stop bench?',
        options: ['Bright red', 'Dark green', 'Cobalt blue', 'Sunny yellow'],
        correctIndex: 2,
        explanation: 'In Scene 2, Ege points to the photo showing the bright cobalt-blue umbrella under the glass shelter.',
        sceneIndex: 1,
      },
      {
        id: 'bus-q3',
        question: 'Which phrasal verb means “for a bus to arrive and stop at the curb”?',
        options: ['Pour down', 'Warm up', 'Pull up', 'Turn off'],
        correctIndex: 2,
        explanation: 'Ege teaches "pull up" when describing the yellow city bus slowing down beside the rain puddle.',
        sceneIndex: 3,
      },
      {
        id: 'bus-q4',
        question: 'Which sentence correctly uses “will” for a spontaneous decision?',
        options: [
          'Look at those black clouds! I will check tomorrow yesterday.',
          'Oh, my shoes are wet — I will grab a towel when I get home.',
          'It is going to rain because I will decide.',
          'I am going to will open my umbrella.',
        ],
        correctIndex: 1,
        explanation: 'We use "will" for quick decisions made in the moment, and "be going to" for predictions with clear visible evidence like dark clouds.',
        sceneIndex: 4,
      },
    ],
    speakingPrompts: [
      {
        id: 'bus-sp1',
        phrase: 'Look at those dark clouds behind me — it is definitely going to pour down.',
        focusTip: 'Glide smoothly through "going to" and stress "pour down" clearly.',
        stressHint: 'LOOK at those DARK clouds · it is DEF-i-nite-ly GO-ing to POUR down.',
        sceneIndex: 0,
      },
      {
        id: 'bus-sp2',
        phrase: 'Luckily, I had my blue umbrella, so my sneakers did not get soaked.',
        focusTip: 'Pause briefly right after "Luckily" so your story feels warm and natural.',
        stressHint: 'LUCK-i-ly · I had my BLUE um-BREL-la · so my SNEA-kers did not get SOAKED.',
        sceneIndex: 1,
      },
      {
        id: 'bus-sp3',
        phrase: 'Two minutes later, the yellow city bus pulled up right beside the puddle.',
        focusTip: 'Link "pulled up" together smoothly as one beat.',
        stressHint: 'Two MIN-utes LA-ter · the YEL-low CI-ty bus PULLED up be-SIDE the PUD-dle.',
        sceneIndex: 2,
      },
      {
        id: 'bus-sp4',
        phrase: 'Next time, I will check the forecast before walking out the door.',
        focusTip: 'Pronounce "forecast" with clear stress on the first syllable: FOR-cast.',
        stressHint: 'NEXT time · I will CHECK the FORE-cast · be-FORE walk-ing OUT the door.',
        sceneIndex: 6,
      },
    ],
    scenes: [
      {
        id: 'bus-s1',
        title: '1. Welcome & The Dark Clouds',
        beat: 'Hook · 0:00–0:50',
        durationSeconds: 50,
        expression: 'mutlu',
        settingTheme: 'park',
        photoKey: 'bus_clouds',
        photoCaption: 'Late afternoon bus stop · Autumn leaves & clouds',
        narratorPose: 'wave',
        cameraCue: 'Slow push-in toward wooden shelter',
        sfx: 'Soft breeze · Distant traffic',
        gercekBadge: 'Quiet cloudy wait',
        abartiBadge: 'Dramatic storm clouds',
        gercekText:
          'Hey everyone, welcome back to my channel! I am Ege, and today I am sitting right here on the left to walk you through a funny rainy afternoon from my week. Take a look at the photo behind me! That is the leafy bus stop near my school around four o’clock. When I stepped outside, the air suddenly felt cooler, and thick grey clouds started rolling right across the street. Of course, I had forgotten to check the weather forecast! Stay with me for six nonstop minutes of real A2–B1 English listening and speaking.',
        abartiText:
          'Hello, English explorers! I am Ege, your storyteller on the left, and behind me is the exact photograph from the wildest Tuesday commute of my life! Look up at those towering charcoal clouds over the wooden bus shelter — it looked like the entire sky was preparing a grand movie trailer! Warm streetlamps flickered on beside the autumn leaves while I realized I had zero clue what the weather forecast said. Buckle up for six continuous minutes of vivid A2–B1 listening, vocabulary, and speaking practice!',
        videoPromptGercek:
          'Cozy editorial animated narrator setup: the 8-year-old boy sits calmly on the left side smiling and speaking English warmly to the viewer while a realistic photograph of a leafy autumn city bus stop under grey clouds slowly pans behind him.',
        videoPromptAbarti:
          'Cinematic documentary narrator frame: the 8-year-old boy presents excitedly from the left side gesturing toward a dramatic golden-lit photograph of a cloudy autumn bus shelter slowly zooming in behind him.',
        assets: { gercek: {}, abarti: {} },
      },
      {
        id: 'bus-s2',
        title: '2. Under the Shelter',
        beat: 'Story Part 1 · 0:50–1:42',
        durationSeconds: 52,
        expression: 'saskin',
        settingTheme: 'park',
        photoKey: 'bus_rain',
        photoCaption: 'Glass canopy · Blue umbrella in the rain',
        narratorPose: 'pointRight',
        cameraCue: 'Gentle pan right to blue umbrella',
        sfx: 'Steady raindrop patter',
        gercekBadge: 'Steady rain shower',
        abartiBadge: 'Endless waterfall sky',
        gercekText:
          'Barely two minutes after I sat down, it really started to pour down! Look right over my shoulder at that photo of the glass shelter and the bright cobalt-blue umbrella. Raindrops tapped nonstop on the roof above me, and the asphalt turned shiny like a mirror. Luckily, my backpack still had my compact umbrella tucked inside the side pocket, so my shoes did not get soaked. Whenever I stand next to strangers waiting in the rain, everybody suddenly smiles and starts talking about the weather!',
        abartiText:
          'Two seconds after I whispered “maybe it will stay dry,” the clouds opened up like a giant tilted bucket! Look straight behind me at that gleaming blue umbrella resting on the bus bench! Rain raced down the glass panels like tiny silver rivers while golden headlights stretched across the wet avenue. Thank goodness I remembered my trusty umbrella — otherwise my favorite white sneakers would have turned completely soaked! Funny how one sudden shower turns a quiet sidewalk into a lively movie scene.',
        videoPromptGercek:
          'Animated host Ege on the left points toward a crisp rainy documentary photograph of a cobalt-blue umbrella leaning against a bus stop bench while speaking calmly and expressively.',
        videoPromptAbarti:
          'Animated narrator Ege on the left reacts with lively surprise gesturing right toward a dramatic glistening photograph of rain streaming down a city bus shelter and blue umbrella.',
        assets: { gercek: {}, abarti: {} },
      },
      {
        id: 'bus-s3',
        title: '3. The Puddle & The Yellow Bus',
        beat: 'Story Part 2 · 1:42–2:34',
        durationSeconds: 52,
        expression: 'neseli',
        settingTheme: 'sea',
        photoKey: 'bus_puddle',
        photoCaption: 'Curbside puddle · Yellow bus arriving',
        narratorPose: 'explain',
        cameraCue: 'Low push toward headlight reflections',
        sfx: 'Gentle tire hum · Water ripple',
        gercekBadge: 'Approaching headlights',
        abartiBadge: 'Golden arrival beacon',
        gercekText:
          'Now check out this next photograph right behind me — I love how clear the ripples look! Every falling raindrop drew tiny circles across the wide puddle near the curb. I stepped back two careful feet just in case a car drove past fast. Then I spotted two glowing headlights shining through the trees. Right on time, the bright yellow city bus began to pull up beside the sidewalk! Everyone folded their umbrellas quickly and cheered quietly as the warm doors hissed open.',
        abartiText:
          'And then came the golden rescue moment captured right behind me! Hundreds of crisp raindrop rings danced across that glowing puddle mirror while I stood back protecting my jeans like a weather expert. Suddenly, cutting straight through the autumn haze, two bright yellow beams lit up the entire street! The grand yellow city bus rolled smoothly toward the curb and started to pull up right in front of us! Honestly, arriving on time in heavy rain feels like winning a tiny prize.',
        videoPromptGercek:
          'Calm animated narrator Ege on the left explains happily while a realistic low-angle photograph of raindrop ripples reflecting an approaching yellow city bus smoothly drifts behind him.',
        videoPromptAbarti:
          'Expressive animated host Ege on the left smiles warmly gesturing toward a glowing golden-graded photograph of a yellow city bus reflected in a rain-rippled puddle.',
        assets: { gercek: {}, abarti: {} },
      },
      {
        id: 'bus-s4',
        title: '4. Five Useful Weather Expressions',
        beat: 'Vocabulary · 2:34–3:28',
        durationSeconds: 54,
        expression: 'mutlu',
        settingTheme: 'park',
        photoKey: 'bus_rain',
        photoCaption: 'Vocabulary review · Rainy day phrases',
        narratorPose: 'count',
        cameraCue: 'Slow calm pull-back',
        sfx: 'Soft wooden chime',
        gercekBadge: '5 Core A2–B1 Phrases',
        abartiBadge: 'Storyteller Word Kit',
        gercekText:
          'Let us pause the story for a minute and count the five really useful English phrases you just heard! Number one: “pour down” — when rain falls very heavily. Number two: “check the forecast” — looking up tomorrow’s weather before you leave home. Number three: “soaked” — totally wet all the way through. Number four: “pull up” — when a bus or car stops neatly at the curb. And number five: “warm up” — getting cozy and warm again after cold weather. Easy to remember because you can picture every single photo!',
        abartiText:
          'Time to count five powerhouse English expressions straight from those rainy photographs behind me! First: “pour down,” for heavy dramatic rain. Second: “check the forecast,” the clever habit I totally forgot! Third: “soaked,” meaning drenched right through your hoodie. Fourth: “pull up,” describing our golden yellow bus arriving smoothly at the stop. And fifth: “warm up,” the best feeling right after stepping inside. Picture each real photograph as you repeat these words in your head!',
        videoPromptGercek:
          'Ege sits on the left counting gently on his fingers while speaking clearly as an English teacher against a softly blurred rainy bus stop photo.',
        videoPromptAbarti:
          'Ege presents energetically from the left counting five vocabulary points with a warm smile against a rich cinematic rainy street photograph.',
        assets: { gercek: {}, abarti: {} },
      },
      {
        id: 'bus-s5',
        title: '5. Grammar: Going to vs. Will',
        beat: 'Grammar Focus · 3:28–4:20',
        durationSeconds: 52,
        expression: 'dusunen',
        settingTheme: 'park',
        photoKey: 'bus_clouds',
        photoCaption: 'Grammar · Predictions & quick decisions',
        narratorPose: 'think',
        cameraCue: 'Subtle horizontal glide',
        sfx: 'Soft piano note',
        gercekBadge: 'Evidence vs. Decision',
        abartiBadge: 'Future Tense Trick',
        gercekText:
          'Here is a super helpful A2–B1 grammar tip using the cloudy photo behind me! When do native speakers say “is going to” instead of “will”? Use “be going to” when you can literally SEE proof right now — like those dark grey clouds! “Look at the sky, it is going to pour down.” On the other hand, use “will” when you make a fast decision right in the moment: “Oh, it is raining now — I will open my umbrella!” Simple evidence equals going to; quick choice equals will.',
        abartiText:
          'Look up at those dramatic clouds behind me and unlock one of English’s cleanest grammar tricks! Whenever you spot unmistakable proof right in front of your eyes, grab “be going to”: “Whoa, it is definitely going to pour down!” But the instant something surprises you and you decide on the spot, snap in with “will”: “Okay, I will shelter beneath that glass roof!” Remember that tiny difference and your everyday English instantly sounds smoother and more confident!',
        videoPromptGercek:
          'Thoughtful animated host Ege on the left explains the grammar contrast calmly while pointing subtly toward the dark clouds photograph behind him.',
        videoPromptAbarti:
          'Expressive animated narrator Ege on the left taps his chin thoughtfully before smiling toward the moody golden-graded cloudy bus stop photo.',
        assets: { gercek: {}, abarti: {} },
      },
      {
        id: 'bus-s6',
        title: '6. Warm Tea & Listening Check',
        beat: 'Listening Check · 4:20–5:10',
        durationSeconds: 50,
        expression: 'mutlu',
        settingTheme: 'space',
        photoKey: 'bus_tea',
        photoCaption: 'Warm mug of lemon tea · Back home',
        narratorPose: 'listen',
        cameraCue: 'Gentle push-in on steaming mug',
        sfx: 'Soft rain on glass · Cozy chord',
        gercekBadge: 'Cozy home ending',
        abartiBadge: 'Quick Audio Quiz',
        gercekText:
          'Twenty minutes later, I was safely home watching raindrops slide down the window — just like this cozy photograph right behind me! A steaming mug of lemon tea and three crisp biscuits helped me warm up fast. Now, quick listening check! Question one: did I remember to check the weather forecast before leaving school? Nope, I completely forgot! Question two: what color was the umbrella leaning on the bench? Yes — cobalt blue! And question three: which phrase means arriving at the curb? Right — “pull up”!',
        abartiText:
          'Finally, the sweetest reward of the whole afternoon — take a look at this cozy golden window photo behind me! Rain tapped gently outside while hot lemon tea steamed beside crunchy biscuits so I could warm up in peace. Ready for a fast listening challenge? First: what did I forget to check after school? The weather forecast! Second: what bright color was the umbrella by the bench? Cobalt blue! Third: what verb describes the yellow bus stopping at the curb? Pull up! Awesome listening!',
        videoPromptGercek:
          'Warm animated narrator Ege on the left leans slightly forward smiling as he asks listening quiz questions beside a cozy photograph of steaming lemon tea by a rainy window.',
        videoPromptAbarti:
          'Warm golden-lit narrator Ege on the left nods encouragingly toward a glowing documentary photo of amber tea, biscuits, and rain-streaked glass.',
        assets: { gercek: {}, abarti: {} },
      },
      {
        id: 'bus-s7',
        title: '7. Speak With Me & Goodbye',
        beat: 'Shadowing · 5:10–6:00',
        durationSeconds: 50,
        expression: 'neseli',
        settingTheme: 'space',
        photoKey: 'bus_tea',
        photoCaption: 'Practice aloud · See you next episode!',
        narratorPose: 'wave',
        cameraCue: 'Soft pull-back closing frame',
        sfx: 'Warm acoustic outro chord',
        gercekBadge: 'Shadow 2 sentences',
        abartiBadge: 'Fluency Finale',
        gercekText:
          'Before we wrap up today, let us practice speaking together out loud! Repeat this sentence clearly after me: “Look at those dark clouds behind me — it is definitely going to pour down.” Nice rhythm! Now try one more sentence about getting home: “Next time, I will check the forecast before walking out the door.” Brilliant job! Open the Practice Lab right underneath this video to record your voice with your microphone and score every question. Thanks for hanging out with me — see you next time!',
        abartiText:
          'Final speaking round — let your English voice shine! Repeat smoothly right after me: “Luckily, I had my blue umbrella, so my sneakers did not get soaked!” Fantastic energy! Now deliver the golden closing line: “Next time, I will check the forecast before walking out the door!” Bravo! Click the Practice tab right beneath the player to test your live pronunciation match score and finish the full listening quiz. Rain or shine, keep telling your daily stories in English — goodbye!',
        videoPromptGercek:
          'Cheerful animated narrator Ege on the left waves warmly to the viewer encouraging spoken English practice beside the cozy rainy window tea photograph.',
        videoPromptAbarti:
          'Joyful animated host Ege on the left laughs and waves goodbye bathed in warm golden light against the steaming tea and rainy window photo.',
        assets: { gercek: {}, abarti: {} },
      },
    ],
  },
  {
    id: 'ep-missing-library-book',
    episodeNumber: 2,
    title: 'The Mystery of the Missing Library Book',
    logline:
      'From the left side of your screen, Ege guides you through real photographs of his bedroom desk, living room sofa, autumn park bench, and library shelves to master A2–B1 prepositions of place and problem solving.',
    moral: 'Slowing down and retracing your steps calmly works in real life — and in speaking clear English.',
    targetAge: 'A2–B1 Learners',
    cefrLevel: 'A2–B1',
    topic: 'Prepositions of Place & Problem Solving',
    grammarFocus: 'Prepositions (under, behind, between, inside, on top of) + “Should / Have to”',
    createdAt: '2026-12-24',
    vocabulary: [
      {
        term: 'due tomorrow',
        partOfSpeech: 'phrase',
        definition: 'Must be returned or finished by tomorrow.',
        example: 'Oh no — my favorite library book is due tomorrow morning!',
      },
      {
        term: 'retrace my steps',
        partOfSpeech: 'idiom',
        definition: 'To think back or walk back through the exact places you visited.',
        example: 'I decided to retrace my steps from the desk to the park bench.',
      },
      {
        term: 'tidy up',
        partOfSpeech: 'phrasal verb',
        definition: 'To organize and clean a messy room or desk.',
        example: 'When I began to tidy up the notebooks, the book finally appeared.',
      },
      {
        term: 'check underneath',
        partOfSpeech: 'phrase',
        definition: 'To look below something like a cushion or table.',
        example: 'We lifted the mustard pillows to check underneath the sofa.',
      },
      {
        term: 'return',
        partOfSpeech: 'verb',
        definition: 'To bring or give something back to where it belongs.',
        example: 'I have to return the book to the wooden library shelf on time.',
      },
    ],
    listeningQuestions: [
      {
        id: 'lib-q1',
        question: 'Why was Ege worried about finding the library book quickly?',
        options: [
          'It belonged to his math teacher.',
          'It was due tomorrow morning.',
          'He wanted to lend it to a friend.',
          'He needed it for a rainy bus ride.',
        ],
        correctIndex: 1,
        explanation: 'Ege suddenly remembered that his library book was due tomorrow and he had to return it on time.',
        sceneIndex: 0,
      },
      {
        id: 'lib-q2',
        question: 'Which place did Ege check RIGHT after his study desk?',
        options: [
          'The neighborhood park bench',
          'Underneath the living room sofa cushions',
          'The kitchen table',
          'The Saturday farmers’ market',
        ],
        correctIndex: 1,
        explanation: 'After searching the desk and navy backpack, Ege went straight to the living room sofa and lifted the cushions.',
        sceneIndex: 1,
      },
      {
        id: 'lib-q3',
        question: 'Where did Ege finally discover the missing book?',
        options: [
          'On the autumn park bench',
          'Between the sofa cushions',
          'Hidden beneath a neat stack of notebooks on his desk',
          'On the front desk of the library',
        ],
        correctIndex: 2,
        explanation: 'When he calmed down and began to tidy up his desk, the book was sitting right underneath the stack of spiral notebooks!',
        sceneIndex: 5,
      },
    ],
    speakingPrompts: [
      {
        id: 'lib-sp1',
        phrase: 'I suddenly realized my library book is due tomorrow morning.',
        focusTip: 'Keep "due tomorrow" smooth and natural with a slight drop in pitch at the end.',
        stressHint: 'I SUD-den-ly RE-a-lized · my LI-bra-ry book is DUE to-MOR-row MORN-ing.',
        sceneIndex: 0,
      },
      {
        id: 'lib-sp2',
        phrase: 'First, I checked underneath the sofa cushions and behind the coffee table.',
        focusTip: 'Highlight the prepositions "underneath" and "behind" clearly.',
        stressHint: 'FIRST · I checked un-der-NEATH the SO-fa · and be-HIND the COF-fee TA-ble.',
        sceneIndex: 1,
      },
      {
        id: 'lib-sp3',
        phrase: 'I should retrace my steps calmly instead of rushing around.',
        focusTip: 'Give clear rhythm to "retrace my steps" and pause lightly before "instead".',
        stressHint: 'I SHOULD re-TRACE my STEPS CALM-ly · in-STEAD of RUSH-ing a-ROUND.',
        sceneIndex: 2,
      },
    ],
    scenes: [
      {
        id: 'lib-s1',
        title: '1. The Sunny Study Desk',
        beat: 'Hook · 0:00–0:50',
        durationSeconds: 50,
        expression: 'saskin',
        settingTheme: 'bedroom',
        photoKey: 'desk_mess',
        photoCaption: 'Afternoon study desk & navy backpack',
        narratorPose: 'pointRight',
        cameraCue: 'Slow glide across notebooks',
        sfx: 'Soft page flip',
        gercekBadge: 'Homework desk clue',
        abartiBadge: 'Great Detective Start',
        gercekText:
          'Hey friends! Welcome back to another six-minute English story! Today’s topic came from a funny moment right after homework. Take a look at the photograph behind me: my wooden desk near the window, open spiral notebooks, colored pencils, and my navy-blue backpack resting on the chair. Everything looked completely normal until I checked my calendar and froze! My borrowed library book was due tomorrow morning — and I had no idea where it was! Let us solve this mystery together using clear prepositions of place.',
        abartiText:
          'Welcome back, sharp-eyed English detectives! I am Ege, reporting straight from the left side of your screen! Inspect the photograph behind me carefully: golden sunlight across my wooden study desk, colored pencils scattered like clues, and a trusty navy backpack sitting innocently on the chair! Five minutes ago I remembered a dramatic fact — my library book is due tomorrow morning, and it vanished without a trace! Stay locked in for six nonstop minutes of A2–B1 prepositions and listening practice!',
        videoPromptGercek:
          'Animated narrator Ege on the left gestures expressively toward a sunlit photograph of a wooden study desk with notebooks and a navy backpack.',
        videoPromptAbarti:
          'Curious detective-mood narrator Ege on the left points toward a warm golden photograph of a study desk filled with notebooks and pencils.',
        assets: { gercek: {}, abarti: {} },
      },
      {
        id: 'lib-s2',
        title: '2. Checking the Living Room Sofa',
        beat: 'Story Part 1 · 0:50–1:42',
        durationSeconds: 52,
        expression: 'dusunen',
        settingTheme: 'bedroom',
        photoKey: 'sofa_search',
        photoCaption: 'Living room sofa · Checking underneath',
        narratorPose: 'shrug',
        cameraCue: 'Gentle zoom toward lifted cushion',
        sfx: 'Soft cushion rustle',
        gercekBadge: 'Under the cushions',
        abartiBadge: 'Sofa Excavation',
        gercekText:
          'First, I checked inside the front pocket of my backpack — only a ruler and an eraser. Then I walked into the living room, which you can see right behind me in this photo! I lifted the cream sofa seat and peeked underneath the mustard blanket and between the throw pillows. I even looked behind the wooden coffee table and next to the bookshelf. Guess what? A spare pen, a wooden bookmark, and a folded sock — still no library book!',
        abartiText:
          'Case clue number two — check out the living room scene right behind me! I lifted the giant sofa cushion like I was opening a secret treasure chest, checked underneath the yellow blanket, and squeezed my hand between every single pillow! I scanned behind the wooden coffee table, across the woven rug, and beside the bookshelf. Total discoveries: one lost bookmark and zero mystery books! Where on earth could one thick hardcover hide?',
        videoPromptGercek:
          'Narrator Ege on the left shrugs playfully speaking English while a realistic living room sofa photo with lifted cushions slowly pans behind him.',
        videoPromptAbarti:
          'Expressive host Ege on the left spreads his hands with playful mystery against a warm cinematic photograph of a searched living room sofa.',
        assets: { gercek: {}, abarti: {} },
      },
      {
        id: 'lib-s3',
        title: '3. The Autumn Park Bench',
        beat: 'Story Part 2 · 1:42–2:34',
        durationSeconds: 52,
        expression: 'uzgun',
        settingTheme: 'park',
        photoKey: 'park_bench',
        photoCaption: 'Morning park bench · Autumn path',
        narratorPose: 'explain',
        cameraCue: 'Slow dreamy pan across path',
        sfx: 'Gentle birdsong · Leaves rustle',
        gercekBadge: 'Retracing yesterday',
        abartiBadge: 'Outdoor Memory Flash',
        gercekText:
          'Next, I paused and decided to retrace my steps from yesterday afternoon. Remember that sunny wooden bench in the park behind me? I sat right there after school reading two awesome chapters while golden leaves drifted onto the path. My stomach dropped for a second! What if I left it right beside the bench, or underneath that pile of leaves? I told myself, “Take a deep breath, Ege. You should double-check your backpack and desk one more time before panicking.”',
        abartiText:
          'That was when I realized I had to retrace my steps like a true detective! Look straight behind me at that peaceful wooden park bench covered in autumn gold! Yesterday I sat right under those glowing oak branches turning page after page. Suddenly a dramatic thought flashed across my mind: did I leave my library book out there all night?! Calm down, I told myself — never jump to the wildest conclusion until you inspect every corner right in front of you!',
        videoPromptGercek:
          'Calm narrator Ege on the left looks thoughtful speaking about retracing his steps beside a sunlit autumn park bench photograph.',
        videoPromptAbarti:
          'Reflective animated host Ege on the left tells the story expressively over a golden-hour park bench photograph with slowly drifting autumn tone.',
        assets: { gercek: {}, abarti: {} },
      },
      {
        id: 'lib-s4',
        title: '4. Prepositions Made Crystal Clear',
        beat: 'Vocabulary · 2:34–3:28',
        durationSeconds: 54,
        expression: 'mutlu',
        settingTheme: 'school',
        photoKey: 'library_shelves',
        photoCaption: 'Library aisles · Position words',
        narratorPose: 'count',
        cameraCue: 'Slow calm glide down shelves',
        sfx: 'Light chime',
        gercekBadge: '5 Position Phrases',
        abartiBadge: 'Detective Map Words',
        gercekText:
          'Look behind me at those gorgeous wooden library shelves while we review today’s five location words! Number one: “underneath” — directly below something, like under the cushion. Number two: “between” — in the middle of two objects, like between two pillows. Number three: “behind” — at the back of something. Number four: “due tomorrow” — meaning you must return it the next day. And number five: “retrace my steps” — thinking carefully back through everywhere you went!',
        abartiText:
          'Welcome to the grand wooden library hall right behind me — the perfect backdrop to lock in five detective English tools! One: “underneath,” hiding below a stack or cushion. Two: “between,” tucked right in the middle of two books. Three: “behind,” waiting quietly out of sight. Four: “due tomorrow,” the deadline that started our whole mystery. And five: “retrace my steps,” the smartest idiom for finding anything lost! Easy to picture, easy to speak!',
        videoPromptGercek:
          'Animated host Ege on the left counts five key prepositions clearly against a bright inviting public library bookshelf photograph.',
        videoPromptAbarti:
          'Lively narrator Ege on the left teaches vocabulary energetically beside a warm sunlit photograph of tall oak library shelves.',
        assets: { gercek: {}, abarti: {} },
      },
      {
        id: 'lib-s5',
        title: '5. Grammar: Should vs. Have to',
        beat: 'Grammar Focus · 3:28–4:20',
        durationSeconds: 52,
        expression: 'dusunen',
        settingTheme: 'school',
        photoKey: 'library_shelves',
        photoCaption: 'Grammar · Advice vs. Obligation',
        narratorPose: 'think',
        cameraCue: 'Steady gentle push toward table',
        sfx: 'Soft wood tap',
        gercekBadge: 'Advice vs. Rule',
        abartiBadge: 'Smart Choice Grammar',
        gercekText:
          'Here is another great A2–B1 contrast right inside our story: “should” versus “have to.” We use “have to” for a real rule or deadline: “I have to return this book tomorrow because it is due.” There is no choice — it is a library rule! We use “should” for friendly advice or a good idea: “You should retrace your steps calmly.” Or, “I should tidy up my desk more often!” Hear how natural both feel side by side?',
        abartiText:
          'Listen closely to the difference between “have to” and “should” while those library windows glow behind me! “Have to” is a strict rule you cannot ignore: “I have to return my book tomorrow morning!” Meanwhile, “should” is wise detective advice from a good friend: “You should check beneath your notebooks first!” Knowing when to use “have to” versus “should” instantly upgrades your speaking from basic A2 straight toward confident B1!',
        videoPromptGercek:
          'Thoughtful narrator Ege on the left explains should vs have to clearly beside a sunlit public library reading table photo.',
        videoPromptAbarti:
          'Warm animated host Ege on the left gestures expressively teaching grammar beside a golden-lit wooden library aisle photograph.',
        assets: { gercek: {}, abarti: {} },
      },
      {
        id: 'lib-s6',
        title: '6. Mystery Solved on the Desk!',
        beat: 'Listening Check · 4:20–5:10',
        durationSeconds: 50,
        expression: 'neseli',
        settingTheme: 'bedroom',
        photoKey: 'desk_mess',
        photoCaption: 'Right beneath the spiral notebooks!',
        narratorPose: 'listen',
        cameraCue: 'Gentle zoom to notebook stack',
        sfx: 'Happy reveal chime',
        gercekBadge: 'Found right at home',
        abartiBadge: 'Aha! Moment',
        gercekText:
          'And guess where the book was hiding the whole time? Take one more look at the stack of notebooks right behind me on my wooden desk! When I finally started to tidy up instead of rushing, there it was — sitting quietly underneath my blue math notebook the entire afternoon! Quick listening check before we finish: first, when was the book due? Tomorrow! Second, what did I check right after my desk? Underneath the living room sofa! Third, where did I actually find it? Right beneath the notebooks on my desk!',
        abartiText:
          'Case officially closed — cue the happy trumpet! Look straight back at the neat stack of notebooks sitting peacefully beside my brass desk lamp! The moment I stopped panicking and began to tidy up, out peeked the missing library book right underneath my spiral math notebook! Quick detective quiz: one — when was the book due? Tomorrow morning! Two — which room did I check right after my desk? The living room sofa! Three — was it at the park bench? Nope — right on my desk all along!',
        videoPromptGercek:
          'Happy animated host Ege on the left laughs lightly asking quick quiz questions over the sunlit desk photograph.',
        videoPromptAbarti:
          'Delighted animated narrator Ege on the left celebrates solving the mystery beside the glowing photograph of the wooden study desk.',
        assets: { gercek: {}, abarti: {} },
      },
      {
        id: 'lib-s7',
        title: '7. Speak With Me & Wrap-Up',
        beat: 'Shadowing · 5:10–6:00',
        durationSeconds: 50,
        expression: 'neseli',
        settingTheme: 'school',
        photoKey: 'library_shelves',
        photoCaption: 'Return on time · Keep speaking!',
        narratorPose: 'wave',
        cameraCue: 'Slow warm closing glide',
        sfx: 'Warm acoustic strum',
        gercekBadge: 'Practice aloud',
        abartiBadge: 'Case Closed Outro',
        gercekText:
          'Tomorrow morning I will return the book cleanly to those sunny shelves behind me! Before you go, repeat these two sentences out loud with me: “First, I checked underneath the sofa cushions and behind the coffee table.” Great pronunciation! Now try this one: “I should retrace my steps calmly instead of rushing around.” Awesome work today! Jump into the Practice Lab below to check your live speaking score with your microphone. See you in our next English story!',
        abartiText:
          'One final speaking challenge before we return our book to those gleaming oak shelves behind me! Say it smoothly after me: “I suddenly realized my library book is due tomorrow morning!” Spot-on clarity! Now try the detective motto: “I should retrace my steps calmly instead of rushing around!” Bravo! Head right into the Practice Lab beneath the screen to record your voice and ace the quiz. Keep speaking English with confidence — see you soon!',
        videoPromptGercek:
          'Smiling animated narrator Ege on the left waves goodbye warmly beside the sunlit public library photograph.',
        videoPromptAbarti:
          'Joyful animated host Ege on the left gives a cheerful wave against a golden-lit wooden library aisle photo.',
        assets: { gercek: {}, abarti: {} },
      },
    ],
  },
  {
    id: 'ep-saturday-market',
    episodeNumber: 3,
    title: 'Saturday Market With Grandpa’s List',
    logline:
      'Step into a bright outdoor farmers’ market through real photographs as Ege narrates from the left, teaching A2–B1 food quantities, polite market ordering, and everyday shopping English.',
    moral: 'Real conversations at the market prove you already know enough English to communicate kindly.',
    targetAge: 'A2–B1 Learners',
    cefrLevel: 'A2–B1',
    topic: 'Shopping, Quantities & Polite Ordering',
    grammarFocus: 'Quantifiers (a bunch of, a loaf of, a jar of, a bag of, enough)',
    createdAt: '2026-12-24',
    vocabulary: [
      {
        term: 'a bunch of',
        partOfSpeech: 'quantifier',
        definition: 'Several herbs, flowers, or grapes tied or growing together.',
        example: 'Grandpa wrote down a fresh bunch of parsley and mint.',
      },
      {
        term: 'a loaf of',
        partOfSpeech: 'quantifier',
        definition: 'One whole shaped piece of bread before slicing.',
        example: 'We bought a warm crusty loaf of sourdough bread.',
      },
      {
        term: 'a jar of',
        partOfSpeech: 'quantifier',
        definition: 'A glass container filled with honey, jam, or sauce.',
        example: 'I spotted a glowing jar of local honey on the corner table.',
      },
      {
        term: 'ripe',
        partOfSpeech: 'adjective',
        definition: 'Fully grown, sweet, and ready to eat.',
        example: 'Those bright red tomatoes on the vine looked perfectly ripe.',
      },
      {
        term: 'handwriting',
        partOfSpeech: 'noun',
        definition: 'The way a person writes words with a pen or pencil.',
        example: 'Grandpa’s fast handwriting made the last item a fun mystery.',
      },
    ],
    listeningQuestions: [
      {
        id: 'mkt-q1',
        question: 'Which quantifier goes correctly with “bread”?',
        options: ['A bunch of bread', 'A loaf of bread', 'A jar of bread', 'A drop of bread'],
        correctIndex: 1,
        explanation: 'In English we say "a loaf of bread" for one whole shaped bread before slicing.',
        sceneIndex: 2,
      },
      {
        id: 'mkt-q2',
        question: 'Which fresh herbs were sitting right beside the red tomatoes?',
        options: ['Rosemary and thyme', 'Parsley and mint', 'Basil and ginger', 'Dill and garlic'],
        correctIndex: 1,
        explanation: 'In the tomato crate photo, Ege points straight to crisp cucumbers and fresh bunches of parsley and mint.',
        sceneIndex: 1,
      },
      {
        id: 'mkt-q3',
        question: 'What was the mystery item Ege solved from Grandpa’s fast handwriting?',
        options: ['A jar of amber honey', 'A sack of potatoes', 'A box of tea bags', 'A carton of milk'],
        correctIndex: 0,
        explanation: 'Right next to the oranges and apples stood glowing glass jars of amber honey — matching the final note on the list!',
        sceneIndex: 5,
      },
    ],
    speakingPrompts: [
      {
        id: 'mkt-sp1',
        phrase: 'Could I please have a kilo of ripe tomatoes and a bunch of fresh mint?',
        focusTip: 'Use a friendly rising voice at the end of "Could I please have…?"',
        stressHint: 'Could I PLEASE have a KI-lo of RIPE to-MA-toes · and a BUNCH of fresh MINT?',
        sceneIndex: 1,
      },
      {
        id: 'mkt-sp2',
        phrase: 'That bakery counter smelled amazing, so I picked up a warm loaf of bread.',
        focusTip: 'Link "picked up" cleanly and stretch "amazing" warmly.',
        stressHint: 'That BA-ke-ry smelled a-MA-zing · so I PICKED up a WARM LOAF of BREAD.',
        sceneIndex: 2,
      },
      {
        id: 'mkt-sp3',
        phrase: 'I finally figured out Grandpa’s handwriting — he wanted a jar of honey!',
        focusTip: 'Pause gently right at the dash before delivering the happy answer.',
        stressHint: 'I FI-nal-ly FIG-ured out GRAND-pa’s HAND-wri-ting · he WAN-ted a JAR of HO-ney!',
        sceneIndex: 5,
      },
    ],
    scenes: [
      {
        id: 'mkt-s1',
        title: '1. Saturday Morning Market',
        beat: 'Hook · 0:00–0:50',
        durationSeconds: 50,
        expression: 'mutlu',
        settingTheme: 'park',
        photoKey: 'market_overview',
        photoCaption: 'Striped awnings · Outdoor Saturday market',
        narratorPose: 'wave',
        cameraCue: 'Warm slow drift down market street',
        sfx: 'Soft morning buzz · Birds',
        gercekBadge: 'Morning shopping walk',
        abartiBadge: 'Festival of Colors',
        gercekText:
          'Good morning, everyone! Welcome back to my English channel! I am Ege, joining you from the left while behind me you can see one of my favorite places on earth: our lively Saturday farmers’ market! Look at those colorful striped awnings, rustic wooden crates, and warm morning sunshine. This weekend, Grandpa handed me a small paper shopping list with five items and asked if I could pick everything up. Let us practice shopping English, food quantities, and polite requests together for the next six nonstop minutes!',
        abartiText:
          'Good morning, hungry English travelers! Stand beside me on the left and feast your eyes on the bustling golden avenue right behind me! Striped canvas canopies, baskets overflowing with orchard treasures, and warm Saturday sunlight glowing across cobblestones! This weekend Grandpa trusted me with a top-priority paper shopping list — complete with one mystery word in his super fast handwriting! Stay right here for six continuous minutes of delicious A2–B1 listening and speaking practice!',
        videoPromptGercek:
          'Cheerful animated narrator Ege on the left waves warmly speaking English beside a sunlit realistic photograph of a lively European Saturday farmers market.',
        videoPromptAbarti:
          'Energetic animated host Ege on the left welcomes viewers gesturing toward a vibrant golden-lit street market photograph.',
        assets: { gercek: {}, abarti: {} },
      },
      {
        id: 'mkt-s2',
        title: '2. Ripe Tomatoes & Fresh Herbs',
        beat: 'Story Part 1 · 0:50–1:42',
        durationSeconds: 52,
        expression: 'neseli',
        settingTheme: 'forest',
        photoKey: 'market_tomatoes',
        photoCaption: 'Vine-ripe tomatoes, cucumbers & herbs',
        narratorPose: 'pointRight',
        cameraCue: 'Close drift across glistening crates',
        sfx: 'Light paper bag rustle',
        gercekBadge: 'First two list items',
        abartiBadge: 'Garden jewels stall',
        gercekText:
          'First stop — look right over my shoulder at those wooden crates! Water droplets still glistened on bright red tomatoes on the vine, crisp green cucumbers, and big fragrant bundles of parsley and mint. Whenever you buy food in English, politeness and exact units matter a lot! I smiled at the friendly seller and said, “Good morning! Could I please have a kilo of ripe tomatoes and a bunch of fresh mint?” He weighed them happily and tossed in one extra sprig for free.',
        abartiText:
          'Stop number one — feast your eyes on that stunning close-up behind me! Every red tomato sparkled like a sunlit ruby beside emerald cucumbers and towering leafy bunches of parsley and mint! Time to practice real-world polite English ordering: “Good morning! Could I please have a kilo of your ripest tomatoes and a fresh bunch of mint?” That friendly magic sentence got me a huge smile from the farmer — plus a bonus sprig tucked right into my paper bag!',
        videoPromptGercek:
          'Animated host Ege on the left points happily toward a crisp close-up photograph of wooden crates filled with ripe red tomatoes, cucumbers, and herbs.',
        videoPromptAbarti:
          'Smiling narrator Ege on the left presents enthusiastically against a rich golden-lit photograph of glistening market tomatoes and fresh green herbs.',
        assets: { gercek: {}, abarti: {} },
      },
      {
        id: 'mkt-s3',
        title: '3. Warm Artisan Bakery',
        beat: 'Story Part 2 · 1:42–2:32',
        durationSeconds: 50,
        expression: 'mutlu',
        settingTheme: 'kitchen',
        photoKey: 'market_bakery',
        photoCaption: 'Crusty sourdough & braided sesame bread',
        narratorPose: 'explain',
        cameraCue: 'Soft push toward warm bread',
        sfx: 'Warm chime · Crisp crust vibe',
        gercekBadge: 'Fresh bakery counter',
        abartiBadge: 'Golden Crust Paradise',
        gercekText:
          'Two stalls further down, an incredible warm smell pulled me straight to this wooden bakery counter behind me! Golden sourdough loaves, braided sesame bread, and flaky croissants lined every shelf. Remember: in English we do not say “one bread” — we say “a loaf of bread”! I asked politely, “Excuse me, do you have a warm loaf of sourdough left?” The baker wrapped it neatly in brown paper, and it felt wonderfully warm right in my hands.',
        abartiText:
          'Then my nose detected pure golden magic drifting straight from the counter behind me! Look at those crusty sourdough mountains, braided sesame crowns, and glistening golden croissants dusted lightly with morning flour! Quick English upgrade: never say “give me one bread” — say “a loaf of bread” like a pro! “Excuse me, could I grab a warm loaf of sourdough, please?” One polite question, and I walked away carrying breakfast warmth wrapped in crisp kraft paper!',
        videoPromptGercek:
          'Warm animated narrator Ege on the left smiles lovingly talking about bread over a sunlit realistic bakery counter photograph.',
        videoPromptAbarti:
          'Delighted animated host Ege on the left gestures expressively toward a glowing golden photograph of crusty sourdough loaves and croissants.',
        assets: { gercek: {}, abarti: {} },
      },
      {
        id: 'mkt-s4',
        title: '4. Essential Shopping Quantifiers',
        beat: 'Vocabulary · 2:32–3:26',
        durationSeconds: 54,
        expression: 'dusunen',
        settingTheme: 'kitchen',
        photoKey: 'market_tomatoes',
        photoCaption: 'Quantifiers · Pair the right noun!',
        narratorPose: 'count',
        cameraCue: 'Calm slow pull-back',
        sfx: 'Light wooden snap',
        gercekBadge: '5 Quantity Phrases',
        abartiBadge: 'Market Power Words',
        gercekText:
          'Let us pause and count the five shopping words you can use in any English-speaking market! Number one: “a bunch of” — herbs like parsley, mint, or grapes. Number two: “a loaf of” — a whole unsliced bread. Number three: “a jar of” — honey, jam, or peanut butter in glass. Number four: “ripe” — sweet fruit or vegetables ready to eat. And number five: “handwriting” — the personal style someone writes with on paper! Match those containers properly and shopping feels effortless.',
        abartiText:
          'Count five instant-fluency market expressions right along with me! One: “a bunch of” — tied bundles of fresh green mint or grapes. Two: “a loaf of” — one glorious bakery sourdough. Three: “a jar of” — glowing golden honey sealed in glass. Four: “ripe” — bursting with sun-sweetened flavor. Five: “handwriting” — the artistic mystery Grandpa writes on every paper list! Notice how natural and crystal-clear every container phrase sounds!',
        videoPromptGercek:
          'Animated narrator Ege on the left counts five shopping quantifiers clearly on his fingers beside a realistic photograph of fresh market produce.',
        videoPromptAbarti:
          'Expressive animated host Ege on the left teaches vocabulary energetically over a warm sunlit market vegetables photo.',
        assets: { gercek: {}, abarti: {} },
      },
      {
        id: 'mkt-s5',
        title: '5. Grammar: Countable vs. Uncountable',
        beat: 'Grammar Focus · 3:26–4:18',
        durationSeconds: 52,
        expression: 'dusunen',
        settingTheme: 'kitchen',
        photoKey: 'market_bakery',
        photoCaption: 'How many? vs. How much?',
        narratorPose: 'think',
        cameraCue: 'Gentle lateral drift',
        sfx: 'Soft piano pulse',
        gercekBadge: 'Many vs. Much',
        abartiBadge: 'Easy Counter Trick',
        gercekText:
          'Here is a quick A2–B1 grammar secret that helps everywhere in shops! Can you count apples or tomatoes one by one? Yes — one tomato, two tomatoes! So ask: “How MANY tomatoes do we need?” What about honey, bread, or flour? You cannot easily count honey drops, so we use “How MUCH” — or add a container word! “How much honey?” OR “How many jars of honey?” Adding “a loaf of” or “a jar of” makes uncountable food super easy to ask for.',
        abartiText:
          'Unlock the easiest shopping grammar rule in English while those golden loaves shine behind me! Countable items like apples and tomatoes get “How many?”: “How many crisp green apples are in that basket?” Uncountable goodies like bread and glowing amber honey get “How much?” — unless you pop them into a container! “How many loaves of sourdough?” or “How many jars of honey?” Master that pair and you will order politely anywhere in the world!',
        videoPromptGercek:
          'Calm narrator Ege on the left explains countable vs uncountable nouns clearly while the sunlit artisan bakery photo drifts gently behind him.',
        videoPromptAbarti:
          'Engaged animated host Ege on the left smiles thoughtfully gesturing toward the glowing bakery counter photo.',
        assets: { gercek: {}, abarti: {} },
      },
      {
        id: 'mkt-s6',
        title: '6. Solving Grandpa’s Mystery Item!',
        beat: 'Listening Check · 4:18–5:08',
        durationSeconds: 50,
        expression: 'saskin',
        settingTheme: 'park',
        photoKey: 'market_honey',
        photoCaption: 'Golden honey jars & blank note card',
        narratorPose: 'listen',
        cameraCue: 'Slow warm zoom toward honey',
        sfx: 'Bright sunny chime',
        gercekBadge: 'Honey jar surprise',
        abartiBadge: 'Golden List Reveal',
        gercekText:
          'Now check out the final gorgeous photograph behind me! On the wooden table stood woven baskets of bright oranges, crisp green apples, and glowing jars of local amber honey. I unfolded Grandpa’s list next to a wooden pencil, squinted at the messy last word starting with H… and smiled! “Honey!” I figured out Grandpa’s handwriting — he wanted a jar of honey for our Saturday pancakes! Quick listening check: which container word goes with bread? A loaf! Which herbs sat beside the tomatoes? Parsley and mint!',
        abartiText:
          'Moment of truth — gaze straight behind me at that golden-hour photograph! Woven baskets brimming with bright citrus and green apples stood guarding five glowing jars of pure amber honey! I set Grandpa’s scribbled note down next to the pencil and suddenly cracked the final clue starting with H: a jar of local honey! Quick check for your ears: one — what container pairs with bread? A loaf of bread! Two — what sweet mystery item solved Grandpa’s handwriting? A jar of honey! You nailed it!',
        videoPromptGercek:
          'Delighted animated narrator Ege on the left reacts warmly as he points toward a golden-hour photo of amber honey jars beside oranges, apples, and a paper note.',
        videoPromptAbarti:
          'Excited animated host Ege on the left smiles brightly beside the glowing sunlit honey jars and fruit baskets photograph.',
        assets: { gercek: {}, abarti: {} },
      },
      {
        id: 'mkt-s7',
        title: '7. Speak With Me & Outro',
        beat: 'Shadowing · 5:08–5:54',
        durationSeconds: 46,
        expression: 'neseli',
        settingTheme: 'park',
        photoKey: 'market_overview',
        photoCaption: 'Practice aloud · See you next week!',
        narratorPose: 'wave',
        cameraCue: 'Warm closing pull-back',
        sfx: 'Warm acoustic outro chord',
        gercekBadge: 'Repeat out loud',
        abartiBadge: 'Market Champion',
        gercekText:
          'Let us finish with two super natural market sentences spoken out loud! Repeat smoothly after me: “Could I please have a kilo of ripe tomatoes and a bunch of fresh mint?” Excellent flow! Now try the second sentence: “I finally figured out Grandpa’s handwriting — he wanted a jar of honey!” Fantastic job! Open the Practice Lab right underneath this player to check your live microphone score and complete the listening quiz. Thanks for spending Saturday with me — see you next episode!',
        abartiText:
          'Time to shine with our grand closing shadowing round! Repeat loudly and clearly: “That bakery counter smelled amazing, so I picked up a warm loaf of bread!” Awesome energy! One last cheerful line: “I finally figured out Grandpa’s handwriting — he wanted a jar of honey!” Bravo, superstar! Click the Practice tab right under this video to test your pronunciation match score live with your mic. Keep learning English through everyday adventures — see you next time!',
        videoPromptGercek:
          'Smiling animated host Ege on the left waves happily goodbye over the sunlit Saturday farmers market photograph.',
        videoPromptAbarti:
          'Joyful animated narrator Ege on the left laughs and waves warmly against the glowing golden outdoor market photograph.',
        assets: { gercek: {}, abarti: {} },
      },
    ],
  },
];

export const INITIAL_EPISODES: Episode[] = [
  EASY_MORNING_EPISODE,
  ...INTERMEDIATE_EPISODES.map((ep, idx) => ({
    ...ep,
    episodeNumber: idx + 2,
  })),
];
