// Every topic has two sides. To add a topic, copy one block and change the words.
// kids.game is one of: family, guess, backpack, sort
const LESSONS = [
{
  id: 'family', art: 'song', color: 'sky',
  kids: {
    title: 'Meet the AI family', game: 'family',
    intro: 'AI is a big family of smart machines. Who can help?',
    friends: [
      { id: 'photo', name: 'Photo finder', hint: 'I look at pictures!' },
      { id: 'chess', name: 'Game player', hint: 'I think about game moves!' },
      { id: 'song', name: 'Song picker', hint: 'I find music you may like!' },
      { id: 'word', name: 'Word lover', hint: 'I love words!' }
    ],
    jobs: [
      ['Find all my cat photos!', 'photo'], ['Tell me a bedtime story!', 'word'],
      ['Pick a song so I can dance!', 'song'], ['Play chess with me!', 'chess'],
      ['Help me write a birthday card!', 'word']
    ],
    learned: 'The word lover is called an LLM. When you talk to it in an app, that app is a chatbot!'
  },
  grown: {
    title: 'AI, LLM and chatbot', question: 'What’s the difference between AI, an LLM and a chatbot?',
    answer: 'AI is the whole field of getting machines to do tasks we associate with intelligence. An LLM is one kind of AI: a large model trained on lots of text to predict what comes next. A chatbot is a product you talk to. Most popular ones today are built on an LLM, plus instructions, tools and safety checks.',
    terms: [
      ['Photo finder', 'Computer vision: recognizing what is in an image'],
      ['Game player', 'Game-playing AI: searching possible moves, often guided by a neural network'],
      ['Song picker', 'Recommendation system: ranking items by what you and similar people like'],
      ['Word lover', 'LLM: generating and working with language']
    ],
    trap: 'Saying “AI” when you mean “LLM.” The lines also blur, because many LLMs can now read images. And older chatbots followed scripts, with no LLM at all.',
    follow: ['When would you not use an LLM?', 'I start with the job. Ranking songs is usually a recommendation problem, and spotting objects is a vision problem. I’d use an LLM when the work is mostly understanding or generating language.']
  }
},
{
  id: 'guess', art: 'think', color: 'night',
  kids: {
    title: 'The guessing game', game: 'guess',
    intro: 'What word comes next?',
    rounds: [
      { say: 'Twinkle, twinkle, little', options: [['star', 96], ['car', 3], ['sock', 1]], after: 'Star! We have heard that song so many times.' },
      { say: 'The cat drinks', options: [['milk', 66], ['water', 32], ['shoes', 2]], after: 'Milk or water? Both are good guesses. Shoes are silly!' },
      { say: 'Once upon a', options: [['time', 97], ['banana', 1], ['table', 2]], after: 'Time! Lots of stories start that way.' },
      { say: 'My favorite color is', options: [['blue', 40], ['pink', 32], ['green', 28]], after: 'Robo can’t know your favorite color. Robo can only guess! You have to tell it.' }
    ],
    learned: 'A chatbot guesses the next word, then the next, then the next. That’s how it talks!'
  },
  grown: {
    title: 'Predicting the next token', question: 'Why did the AI give two different answers to the same question?',
    answer: 'The model generates what’s likely, not what’s verified, and it samples from several options, so the same request can produce different results. Say an app generation pipeline gets a request for a restaurant app covering several locations. Two versions could both run, with one missing the location picker. Since that picker is always required, I’d enforce it in code instead of relying on the prompt. Then I’d run repeated test cases to confirm it holds.',
    terms: [
      ['Token', 'A small chunk of text the model reads or writes. One word can be several tokens'],
      ['Sampling', 'Picking the next token from several likely options, one reason answers vary'],
      ['Temperature', 'A setting that makes sampling more or less varied'],
      ['Training', 'Learning patterns from lots of text before anyone uses the model']
    ],
    trap: 'Saying it’s “just autocomplete.” It predicts one token at a time, but that describes how it produces text, not how simple it is inside.',
    follow: ['Does a temperature of zero make it correct?', 'No. It makes answers more consistent, not more true. A model can give the same wrong answer every time.']
  }
},
{
  id: 'backpack', art: 'teddy', color: 'pink',
  kids: {
    title: 'Robo’s little backpack', game: 'backpack', size: 4,
    intro: 'Tap a toy to tell Robo about it.',
    toys: [['teddy', 'teddy'], ['duck', 'ducky'], ['star', 'star'], ['heart', 'heart'], ['book', 'book'], ['ball', 'ball']],
    learned: 'AI has a little backpack. If something falls out, AI can’t use it. So tell it again!'
  },
  grown: {
    title: 'The context window', question: 'Why does a chatbot forget what I said earlier?',
    answer: 'A model can only work with a limited amount of text at once, called the context window. In a long chat, the app may drop or summarize older messages to make room. Once a detail is out of the context, the model can’t use it unless something puts it back. So for facts that must hold, I’d store them outside the chat and add them back when they’re needed.',
    terms: [
      ['Context window', 'The limited amount of text the model can work with at once'],
      ['Memory', 'Saved information. It only helps once it’s put back into the context'],
      ['Retrieval (RAG)', 'Looking up relevant documents and adding them to the context'],
      ['Summarizing', 'Shrinking older messages to save room, with some detail lost']
    ],
    trap: 'Treating memory and context as the same thing. Memory is the toy shelf; context is what’s in the backpack right now.',
    follow: ['Why not just use a bigger window?', 'It helps, but longer input costs more and takes longer, and models can still miss details in it. I’d rather send the right information than all of it.']
  }
},
{
  id: 'check', art: 'cow', color: 'sun',
  kids: {
    title: 'AI guesses, we check', game: 'sort',
    intro: 'Robo sounds very sure. Is it right?',
    choices: ['Yes, that’s right!', 'Oops, that’s wrong!'],
    rounds: [
      ['A cow says woof!', 1, 'Cows say moo! Robo sounded sure, but it was wrong.'],
      ['Fish live in water!', 0, 'Yes! Robo got it right this time.'],
      ['The moon is made of cheese!', 1, 'The moon is made of rock. A book about space can help us check.'],
      ['A triangle has three sides!', 0, 'Yes! Count them: one, two, three.'],
      ['Penguins fly up to the clouds!', 1, 'Penguins can’t fly, but they are great swimmers!']
    ],
    learned: 'AI guesses. We check! Ask a grown-up, look in a book, or look closely yourself.'
  },
  grown: {
    title: 'Hallucinations and evals', question: 'How do you stop an AI from being confidently wrong?',
    answer: 'I can’t remove the risk, so I design around it. First, I ground answers in trusted sources. Second, anything that must always be true goes in code, not in the prompt. Third, I run evals, which are repeatable tests that show how often it gets things right. And a person approves the steps that are costly or hard to undo.',
    terms: [
      ['Hallucination', 'An answer that sounds right but is made up or wrong'],
      ['Instruction', 'Guidance to the model, which it can still miss. “No cookies before dinner, please”'],
      ['Code rule', 'Logic outside the model that applies every time. Locking the cookie jar'],
      ['Eval', 'A repeatable test of how often it’s right. Counting the cookies each night']
    ],
    trap: 'Calling an eval a fix. An eval finds the mistake; it doesn’t prevent it.',
    follow: ['What would you measure?', 'How often it’s right on real cases, how bad the misses are, and how often a person has to step in.']
  }
},
{
  id: 'hunt', art: 'kid', color: 'mint',
  kids: {
    title: 'Recipe or treasure hunt?', game: 'sort',
    intro: 'Same steps every time? Or do you follow the clues?',
    choices: ['Recipe', 'Treasure hunt'],
    rounds: [
      ['Baking cookies from a cookbook', 0, 'Recipe! The steps are the same every time.'],
      ['Looking for lost teddy', 1, 'Treasure hunt! Each place you look tells you where to go next.'],
      ['Washing your hands', 0, 'Recipe! Water, soap, scrub, rinse, dry.'],
      ['Finding out who ate the cake', 1, 'Treasure hunt! Follow the crumbs.']
    ],
    learned: 'Some AI helpers follow a recipe. Others follow clues, and those are called agents!'
  },
  grown: {
    title: 'Workflow or agent?', question: 'Is this a workflow or an agent?',
    answer: 'I ask whether I could draw the full flowchart before it runs. If I can, it’s a workflow, even if it has branches or uses an LLM. If the path depends on what the system finds along the way, it’s an agent. In an app generation pipeline, setup, build, screenshots and testing are a fixed workflow. Investigating why a build failed could be an agent’s job.',
    terms: [
      ['Workflow', 'Steps joined in a path that people set in advance'],
      ['Agent', 'An LLM working toward a goal: it picks a step, uses a tool, looks at the result and repeats until it stops'],
      ['Routing', 'A workflow pattern where an LLM sorts input into branches people built'],
      ['Stopping rule', 'What ends the loop: goal met, out of tries, or time to ask a person']
    ],
    trap: 'Calling a workflow an agent because one step uses an LLM. The difference is who decides the next step. Definitions vary by company, so say which one you’re using.',
    follow: ['Why not make everything an agent?', 'Agents cost more, are slower and are harder to test. If the steps are known, a workflow is the simpler and more reliable choice.']
  }
}];
