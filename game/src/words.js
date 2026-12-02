// words.js — the word list and the chain builder for Missing Link.
//
// A chain is five words where each word's LAST two letters are the next
// word's FIRST two letters (CASTLE -> LEMON -> ONION -> ONSET -> ETHIC).
// One word in the middle is hidden; the player rebuilds it from a shuffled
// letter bank. Any dictionary word that bridges both neighbours counts,
// so a round can have more than one right answer.
//
// The list below is plain everyday English, 4-6 letters, chosen so the
// first-two / last-two letter pairs overlap enough for chains to form.

export const WORDS = [
  'anchor', 'ancient', 'angel', 'anger', 'angle', 'animal', 'answer', 'antler',
  'ankle', 'apart', 'apple', 'apron', 'arena', 'argue', 'arise', 'armor',
  'aroma', 'arrow', 'artist', 'ash', 'aside', 'asleep', 'atlas', 'atom',
  'baby', 'back', 'badge', 'bagel', 'baker', 'balance', 'ball', 'bamboo',
  'banana', 'band', 'bank', 'banner', 'barber', 'bark', 'barn', 'barrel',
  'base', 'basket', 'bath', 'battle', 'beach', 'beam', 'bean', 'bear',
  'beard', 'beast', 'beat', 'beauty', 'beaver', 'become', 'bed', 'beef',
  'beer', 'beetle', 'before', 'begin', 'behave', 'behind', 'belief', 'bell',
  'belong', 'below', 'belt', 'bench', 'bend', 'berry', 'beside', 'best',
  'better', 'beyond', 'bicycle', 'bid', 'big', 'bill', 'bird', 'birth',
  'biscuit', 'bite', 'bitter', 'black', 'blade', 'blame', 'blank', 'blanket',
  'blast', 'blaze', 'bleed', 'blend', 'bless', 'blind', 'block', 'blood',
  'bloom', 'blow', 'blue', 'board', 'boat', 'body', 'boil', 'bold', 'bolt',
  'bomb', 'bond', 'bone', 'book', 'boost', 'boot', 'border', 'borrow',
  'boss', 'both', 'bottle', 'bottom', 'bounce', 'bound', 'bowl', 'box',
  'brain', 'branch', 'brave', 'bread', 'break', 'breath', 'breeze', 'brick',
  'bridge', 'brief', 'bright', 'bring', 'broad', 'broken', 'bronze', 'brook',
  'broom', 'brother', 'brown', 'brush', 'bubble', 'bucket', 'budget', 'bug',
  'build', 'bulb', 'bulk', 'bull', 'bump', 'bunch', 'bundle', 'burden',
  'burn', 'burst', 'bury', 'bus', 'bush', 'busy', 'butter', 'button', 'buy',
  'buyer', 'buzz', 'cabin', 'cable', 'cake', 'calm', 'camel', 'camp',
  'canal', 'candle', 'candy', 'canvas', 'cap', 'cape', 'capital', 'captain',
  'car', 'carbon', 'card', 'care', 'career', 'carpet', 'carrot', 'carry',
  'cart', 'case', 'cash', 'cast', 'castle', 'cat', 'catch', 'cattle',
  'cause', 'cave', 'ceiling', 'cell', 'cent', 'center', 'chain', 'chair',
  'chalk', 'chance', 'change', 'chaos', 'chapter', 'charge', 'charm',
  'chart', 'chase', 'cheap', 'check', 'cheese', 'chest', 'chicken', 'chief',
  'child', 'chip', 'chocolate', 'choice', 'choose', 'chop', 'church',
  'circle', 'citizen', 'city', 'civil', 'claim', 'clap', 'class', 'claw',
  'clay', 'clean', 'clear', 'clerk', 'clever', 'click', 'cliff', 'climb',
  'clock', 'close', 'cloth', 'cloud', 'club', 'clue', 'coach', 'coal',
  'coast', 'coat', 'code', 'coffee', 'coin', 'cold', 'collar', 'collect',
  'college', 'color', 'column', 'comb', 'come', 'comfort', 'comic', 'common',
  'company', 'compare', 'compass', 'compete', 'complete', 'complex', 'cook',
  'cool', 'copper', 'copy', 'cord', 'core', 'corn', 'corner', 'correct',
  'cost', 'cotton', 'couch', 'cough', 'could', 'count', 'country', 'couple',
  'courage', 'course', 'court', 'cousin', 'cover', 'cow', 'crack', 'craft',
  'crash', 'crazy', 'cream', 'create', 'credit', 'creek', 'crew', 'crime',
  'crisis', 'crisp', 'critic', 'crop', 'cross', 'crowd', 'crown', 'cruel',
  'crush', 'cry', 'cup', 'cure', 'curious', 'current', 'curtain', 'curve',
  'custom', 'cut', 'cute', 'cycle', 'daily', 'dairy', 'damage', 'dance',
  'danger', 'dark', 'date', 'daughter', 'dawn', 'day', 'dead', 'deal',
  'dear', 'death', 'debate', 'debt', 'decade', 'decide', 'deck', 'declare',
  'deep', 'deer', 'defeat', 'defend', 'define', 'degree', 'delay', 'delight',
  'deliver', 'demand', 'demo', 'dentist', 'deny', 'depend', 'deposit',
  'depth', 'deputy', 'derive', 'describe', 'desert', 'design', 'desk',
  'despite', 'detail', 'detect', 'develop', 'device', 'devil', 'diagram',
  'dialog', 'diamond', 'diary', 'dice', 'die', 'diet', 'differ', 'difficult',
  'dig', 'digital', 'dinner', 'direct', 'dirt', 'dirty', 'discover',
  'discuss', 'disease', 'dish', 'dismiss', 'display', 'distance', 'distant',
  'distinct', 'divide', 'doctor', 'document', 'dog', 'doll', 'dollar',
  'domain', 'door', 'double', 'doubt', 'dove', 'down', 'dozen', 'draft',
  'drag', 'dragon', 'drain', 'drama', 'draw', 'dream', 'dress', 'drift',
  'drink', 'drive', 'driver', 'drop', 'drum', 'dry', 'duck', 'due', 'dull',
  'dump', 'dust', 'duty', 'dwarf', 'dwell', 'eager', 'eagle', 'early',
  'earn', 'earth', 'ease', 'east', 'easy', 'eat', 'echo', 'economy', 'edge',
  'edit', 'educate', 'effect', 'effort', 'egg', 'eight', 'either', 'elbow',
  'elder', 'elect', 'elegant', 'element', 'elephant', 'elite', 'else',
  'email', 'embrace', 'emerge', 'emotion', 'employ', 'empty', 'enable',
  'end', 'enemy', 'energy', 'engage', 'engine', 'english', 'enjoy', 'enough',
  'ensure', 'enter', 'entire', 'entry', 'envelope', 'envy', 'equal', 'equip',
  'era', 'erase', 'error', 'escape', 'essay', 'essential', 'estate',
  'estimate', 'ethic', 'ethics', 'even', 'evening', 'event', 'every', 'exact',
  'exam', 'examine', 'example', 'exceed', 'except', 'exchange', 'excite',
  'excuse', 'exercise', 'exhibit', 'exist', 'exit', 'expand', 'expect',
  'expense', 'expert', 'explain', 'explode', 'explore', 'export', 'expose',
  'express', 'extend', 'extra', 'eye', 'fabric', 'face', 'fact', 'factor',
  'fail', 'fair', 'faith', 'fall', 'false', 'fame', 'family', 'famous',
  'fan', 'fancy', 'far', 'farm', 'fashion', 'fast', 'fat', 'fate', 'father',
  'fault', 'favor', 'fear', 'feast', 'feather', 'feature', 'february', 'fee',
  'feed', 'feel', 'fellow', 'female', 'fence', 'festival', 'fetch', 'fever',
  'few', 'field', 'fierce', 'fifteen', 'fifth', 'fifty', 'fight', 'figure',
  'file', 'fill', 'film', 'final', 'finance', 'find', 'fine', 'finger',
  'finish', 'fire', 'firm', 'first', 'fish', 'fit', 'five', 'fix', 'flag',
  'flame', 'flash', 'flat', 'flavor', 'flee', 'fleet', 'flesh', 'flight',
  'float', 'flood', 'floor', 'flour', 'flow', 'flower', 'fluent', 'fluid',
  'fly', 'focus', 'fog', 'fold', 'folk', 'follow', 'food', 'fool', 'foot',
  'for', 'force', 'forest', 'forget', 'fork', 'form', 'formal', 'former',
  'fortune', 'forward', 'found', 'four', 'frame', 'frank', 'free', 'freeze',
  'french', 'frequent', 'fresh', 'friday', 'friend', 'fright', 'frog',
  'from', 'front', 'frost', 'fruit', 'fuel', 'full', 'fun', 'fund',
  'funny', 'future', 'gain', 'galaxy', 'game', 'gap', 'garden', 'gas',
  'gate', 'gather', 'gaze', 'gear', 'gem', 'general', 'genius', 'gentle',
  'genuine', 'gesture', 'ghost', 'giant', 'gift', 'girl', 'give', 'glad',
  'glance', 'glass', 'gleam', 'glide', 'globe', 'glory', 'glove', 'glow',
  'glue', 'goal', 'goat', 'god', 'gold', 'golden', 'golf', 'good', 'goose',
  'gorgeous', 'govern', 'grab', 'grace', 'grade', 'grain', 'grand', 'grant',
  'grape', 'graph', 'grasp', 'grass', 'grateful', 'grave', 'gray', 'great',
  'green', 'greet', 'grey', 'grid', 'grief', 'grin', 'grip', 'grocery',
  'ground', 'group', 'grow', 'growth', 'guard', 'guess', 'guest', 'guide',
  'guilt', 'guitar', 'gun', 'guy', 'habit', 'hair', 'half', 'hall', 'hand',
  'handle', 'hang', 'happen', 'happy', 'hard', 'harm', 'harvest', 'hat',
  'hate', 'have', 'hawk', 'hazard', 'head', 'health', 'hear', 'heart',
  'heat', 'heavy', 'heel', 'height', 'hello', 'helmet', 'help', 'hence',
  'herb', 'here', 'hero', 'herself', 'hide', 'high', 'hill', 'himself',
  'hint', 'hire', 'history', 'hit', 'hobby', 'hold', 'hole', 'holiday',
  'hollow', 'holy', 'home', 'honest', 'honey', 'honor', 'hope', 'horizon',
  'horn', 'horse', 'hospital', 'host', 'hotel', 'hour', 'house', 'however',
  'huge', 'human', 'humor', 'hunt', 'hurry', 'hurt', 'husband', 'hut',
  'ice', 'icicle', 'icon', 'idea', 'ideal', 'identify', 'idle', 'ignore',
  'ill', 'image', 'imagine', 'impact', 'imply', 'import', 'impress',
  'improve', 'inch', 'include', 'income', 'indeed', 'index', 'indoor',
  'infant', 'inform', 'initial', 'injury', 'ink', 'inner', 'input', 'insect',
  'inside', 'insight', 'inspire', 'install', 'instant', 'instead', 'insult',
  'intend', 'intense', 'interest', 'into', 'invent', 'invest', 'invite',
  'involve', 'iron', 'island', 'issue', 'item', 'itself', 'jacket', 'jail',
  'jam', 'january', 'jaw', 'jazz', 'jealous', 'jeans', 'jelly', 'jewel',
  'job', 'join', 'joint', 'joke', 'journal', 'journey', 'joy', 'judge',
  'juice', 'july', 'jump', 'june', 'jungle', 'junior', 'jury', 'just',
  'keen', 'keep', 'key', 'kick', 'kid', 'kill', 'kind', 'king', 'kiss',
  'kitchen', 'knee', 'knife', 'knight', 'knock', 'know', 'label', 'labor',
  'lack', 'ladder', 'lady', 'lake', 'lamp', 'land', 'language', 'lantern',
  'lap', 'large', 'laser', 'last', 'late', 'laugh', 'launch', 'law', 'lawn',
  'layer', 'lazy', 'lead', 'leaf', 'league', 'lean', 'learn', 'leather',
  'leave', 'lecture', 'left', 'leg', 'legal', 'lemon', 'lend', 'length',
  'lens', 'lesson', 'let', 'letter', 'level', 'library', 'license', 'lid',
  'lie', 'life', 'lift', 'light', 'like', 'likely', 'limb', 'limit', 'line',
  'link', 'lion', 'lip', 'liquid', 'list', 'listen', 'little', 'live',
  'lively', 'load', 'loan', 'local', 'lock', 'log', 'logic', 'lonely',
  'long', 'look', 'loose', 'lord', 'lose', 'loss', 'lost', 'lot', 'loud',
  'love', 'low', 'loyal', 'luck', 'luggage', 'lunch', 'lung', 'machine',
  'mad', 'magic', 'magnet', 'mail', 'main', 'major', 'make', 'male', 'mall',
  'man', 'manage', 'manner', 'many', 'map', 'march', 'margin', 'marine',
  'mark', 'market', 'marry', 'mars', 'marvel', 'mask', 'mass', 'master',
  'match', 'mate', 'math', 'matter', 'may', 'mayor', 'meal', 'mean', 'meat',
  'media', 'medical', 'meet', 'melody', 'melt', 'member', 'memory', 'mental',
  'mention', 'menu', 'mercy', 'mere', 'merit', 'merry', 'message', 'metal',
  'method', 'middle', 'might', 'mild', 'mile', 'milk', 'mill', 'mind',
  'mine', 'minor', 'minute', 'mirror', 'miss', 'mistake', 'mix', 'mode',
  'model', 'modern', 'modest', 'moment', 'money', 'monitor', 'monkey',
  'month', 'mood', 'moon', 'moral', 'more', 'morning', 'most', 'mother',
  'motion', 'motor', 'mount', 'mouse', 'mouth', 'move', 'movie', 'much',
  'mud', 'multiple', 'murder', 'muscle', 'museum', 'music', 'must', 'mutual',
  'myself', 'mystery', 'myth', 'nail', 'name', 'narrow', 'nation', 'native',
  'natural', 'nature', 'navy', 'near', 'neat', 'necessary', 'neck', 'need',
  'needle', 'negative', 'neglect', 'neighbor', 'neither', 'nerve', 'nest',
  'net', 'network', 'neutral', 'never', 'new', 'news', 'next', 'nice',
  'night', 'nine', 'no', 'noble', 'nod', 'noise', 'none', 'noon', 'nor',
  'normal', 'north', 'nose', 'note', 'nothing', 'notice', 'notion', 'novel',
  'now', 'nuclear', 'number', 'nurse', 'nut', 'oak', 'obey', 'object',
  'oblige', 'observe', 'obtain', 'obvious', 'occasion', 'ocean', 'october',
  'odd', 'off', 'offer', 'office', 'officer', 'official', 'often', 'oil',
  'old', 'olive', 'olympic', 'on', 'once', 'one', 'onion', 'only', 'onset',
  'onto', 'open', 'opera', 'opinion', 'oppose', 'option', 'or', 'oral',
  'orange', 'orbit', 'order', 'ordinary', 'organ', 'origin', 'other',
  'ought', 'our', 'ourselves', 'out', 'outcome', 'outer', 'outline',
  'output', 'outside', 'outstanding', 'oven', 'over', 'own', 'owner', 'pace',
  'pack', 'package', 'page', 'pain', 'paint', 'pair', 'palace', 'pale',
  'palm', 'pan', 'panel', 'panic', 'paper', 'parade', 'parent', 'park',
  'part', 'party', 'pass', 'past', 'path', 'patient', 'pattern', 'pause',
  'pay', 'peace', 'peach', 'peak', 'pear', 'pebble', 'pen', 'pencil',
  'people', 'pepper', 'perfect', 'perform', 'perhaps', 'period', 'permit',
  'person', 'pet', 'phase', 'phone', 'photo', 'phrase', 'physical', 'piano',
  'pick', 'picture', 'piece', 'pig', 'pile', 'pilot', 'pin', 'pink', 'pint',
  'pioneer', 'pipe', 'pitch', 'pity', 'place', 'plain', 'plan', 'plane',
  'planet', 'plant', 'plastic', 'plate', 'platform', 'play', 'pleasant',
  'please', 'pleasure', 'plenty', 'plot', 'plug', 'plus', 'pocket', 'poem',
  'poet', 'point', 'poison', 'polar', 'police', 'policy', 'polish', 'polite',
  'politics', 'poll', 'pond', 'pool', 'poor', 'pop', 'popular', 'port',
  'pose', 'position', 'positive', 'possess', 'possible', 'post', 'pot',
  'potato', 'pound', 'pour', 'powder', 'power', 'practical', 'praise',
  'pray', 'precise', 'predict', 'prefer', 'prepare', 'present', 'president',
  'press', 'pressure', 'pretend', 'pretty', 'prevent', 'previous', 'price',
  'pride', 'priest', 'primary', 'prime', 'prince', 'print', 'prior',
  'prison', 'private', 'prize', 'probably', 'problem', 'process', 'produce',
  'product', 'professor', 'profile', 'profit', 'program', 'progress',
  'project', 'promise', 'prompt', 'proof', 'proper', 'property', 'propose',
  'protect', 'proud', 'prove', 'provide', 'public', 'pull', 'pulse', 'pump',
  'punch', 'punish', 'pupil', 'purchase', 'pure', 'purple', 'purpose',
  'purse', 'push', 'put', 'puzzle', 'quality', 'quarter', 'queen', 'quest',
  'question', 'quick', 'quiet', 'quit', 'quite', 'quiz', 'rabbit', 'race',
  'radio', 'rail', 'rain', 'raise', 'rally', 'random', 'range', 'rank',
  'rapid', 'rare', 'rate', 'rather', 'raw', 'reach', 'react', 'read',
  'ready', 'real', 'realize', 'really', 'reason', 'rebel', 'recall',
  'recent', 'recipe', 'record', 'recover', 'red', 'reduce', 'refer', 'reflect',
  'reform', 'refuse', 'regard', 'region', 'register', 'regular', 'reject',
  'relate', 'relax', 'release', 'relevant', 'relief', 'religion', 'rely',
  'remain', 'remark', 'remember', 'remind', 'remote', 'remove', 'rent',
  'repair', 'repeat', 'replace', 'reply', 'report', 'represent', 'request',
  'rescue', 'research', 'reserve', 'resist', 'resolve', 'respect', 'respond',
  'rest', 'result', 'retain', 'retire', 'return', 'reveal', 'review',
  'reward', 'rice', 'rich', 'ride', 'ridge', 'rifle', 'right', 'ring',
  'rise', 'risk', 'river', 'road', 'roar', 'roast', 'rock', 'rocket',
  'role', 'roll', 'roof', 'room', 'root', 'rope', 'rose', 'rough', 'round',
  'route', 'row', 'royal', 'rub', 'rude', 'rug', 'rule', 'run', 'rural',
  'rush', 'sad', 'safe', 'sail', 'salad', 'sale', 'salt', 'same', 'sample',
  'sand', 'satellite', 'satisfy', 'sauce', 'save', 'say', 'scale', 'scan',
  'scare', 'scene', 'schedule', 'scheme', 'school', 'science', 'scope',
  'score', 'scout', 'scratch', 'scream', 'screen', 'script', 'sea', 'seal',
  'search', 'season', 'seat', 'second', 'secret', 'section', 'sector',
  'secure', 'see', 'seed', 'seek', 'seem', 'select', 'self', 'sell',
  'senate', 'send', 'senior', 'sense', 'sentence', 'separate', 'series',
  'serious', 'serve', 'session', 'set', 'settle', 'seven', 'several',
  'severe', 'shade', 'shadow', 'shake', 'shall', 'shame', 'shape', 'share',
  'sharp', 'she', 'sheep', 'sheet', 'shelf', 'shell', 'shelter', 'shift',
  'shine', 'ship', 'shirt', 'shock', 'shoe', 'shoot', 'shop', 'shore',
  'short', 'should', 'shoulder', 'shout', 'show', 'shower', 'shut', 'shy',
  'sick', 'side', 'sight', 'sign', 'signal', 'silence', 'silk', 'silver',
  'similar', 'simple', 'since', 'sing', 'single', 'sink', 'sir', 'sister',
  'sit', 'site', 'situation', 'six', 'size', 'skill', 'skin', 'skirt',
  'sky', 'slave', 'sleep', 'slice', 'slide', 'slight', 'slim', 'slip',
  'slope', 'slow', 'small', 'smart', 'smell', 'smile', 'smoke', 'smooth',
  'snake', 'snow', 'so', 'soap', 'soccer', 'social', 'society', 'sock',
  'soft', 'soil', 'solar', 'soldier', 'solid', 'solve', 'some', 'son',
  'song', 'soon', 'sorry', 'sort', 'soul', 'sound', 'soup', 'source',
  'south', 'space', 'spare', 'speak', 'special', 'specific', 'speech',
  'speed', 'spell', 'spend', 'sphere', 'spill', 'spin', 'spirit', 'split',
  'spoke', 'spoon', 'sport', 'spot', 'spray', 'spread', 'spring', 'square',
  'stable', 'stage', 'stain', 'stair', 'stand', 'star', 'start', 'state',
  'station', 'statue', 'status', 'stay', 'steady', 'steak', 'steal', 'steam',
  'steel', 'steep', 'steer', 'stem', 'step', 'stick', 'still', 'sting',
  'stir', 'stock', 'stomach', 'stone', 'stood', 'stop', 'store', 'storm',
  'story', 'stove', 'straight', 'strange', 'stream', 'street', 'stress',
  'stretch', 'strict', 'strike', 'string', 'strip', 'stroke', 'strong',
  'structure', 'struggle', 'student', 'studio', 'study', 'stuff', 'stupid',
  'style', 'subject', 'submit', 'substance', 'succeed', 'such', 'sudden',
  'suffer', 'sugar', 'suggest', 'suit', 'summer', 'sun', 'super', 'supply',
  'support', 'suppose', 'sure', 'surface', 'surprise', 'surround', 'survey',
  'survive', 'suspect', 'swallow', 'swear', 'sweat', 'sweep', 'sweet',
  'swim', 'swing', 'switch', 'symbol', 'system', 'table', 'tackle', 'tail',
  'take', 'tale', 'talent', 'talk', 'tall', 'tank', 'tape', 'target',
  'task', 'taste', 'tax', 'tea', 'teach', 'team', 'tear', 'technical',
  'tell', 'temper', 'temple', 'tend', 'tennis', 'tent', 'term', 'terrible',
  'test', 'text', 'than', 'thank', 'that', 'the', 'their', 'them', 'theme',
  'then', 'theory', 'there', 'these', 'they', 'thick', 'thin', 'thing',
  'think', 'third', 'this', 'thorough', 'those', 'though', 'thought',
  'thousand', 'threat', 'three', 'throat', 'through', 'throw', 'thumb',
  'thursday', 'thus', 'ticket', 'tide', 'tie', 'tight', 'time', 'tin',
  'tiny', 'tip', 'tire', 'title', 'to', 'toast', 'today', 'toe', 'together',
  'toilet', 'token', 'told', 'tomato', 'tomorrow', 'tone', 'tongue',
  'tonight', 'too', 'tool', 'tooth', 'top', 'topic', 'total', 'touch',
  'tough', 'tour', 'toward', 'towel', 'tower', 'town', 'toy', 'trace',
  'track', 'trade', 'tradition', 'traffic', 'train', 'transfer', 'trap',
  'travel', 'tray', 'treat', 'tree', 'trend', 'trial', 'tribe', 'trick',
  'trip', 'troop', 'trouble', 'truck', 'true', 'truly', 'trust', 'truth',
  'try', 'tube', 'tuesday', 'tune', 'tunnel', 'turn', 'twelve', 'twenty',
  'twice', 'twin', 'two', 'type', 'typical', 'ugly', 'ultimate', 'unable',
  'uncle', 'under', 'understand', 'unfair', 'uniform', 'union', 'unique',
  'unit', 'unite', 'universe', 'unknown', 'unless', 'until', 'up', 'upon',
  'upper', 'upset', 'urban', 'urge', 'us', 'use', 'used', 'useful', 'usual',
  'vacation', 'valid', 'value', 'van', 'various', 'vary', 'vast', 'vegetable',
  'vehicle', 'venture', 'verb', 'version', 'very', 'vessel', 'veteran',
  'via', 'victim', 'victory', 'video', 'view', 'village', 'violin', 'virtual',
  'virus', 'visible', 'vision', 'visit', 'visual', 'vital', 'vivid', 'voice',
  'volume', 'vote', 'wage', 'wait', 'wake', 'walk', 'wall', 'wander', 'want',
  'war', 'warm', 'warn', 'wash', 'waste', 'watch', 'water', 'wave', 'way',
  'weak', 'wealth', 'weapon', 'wear', 'weather', 'web', 'wedding', 'week',
  'weekend', 'weigh', 'welcome', 'well', 'west', 'wet', 'whale', 'what',
  'wheat', 'wheel', 'when', 'where', 'which', 'while', 'whisper', 'white',
  'who', 'whole', 'why', 'wide', 'wife', 'wild', 'will', 'win', 'wind',
  'window', 'wine', 'wing', 'winner', 'winter', 'wipe', 'wire', 'wisdom',
  'wise', 'wish', 'with', 'within', 'without', 'witness', 'wolf', 'woman',
  'wonder', 'wood', 'wool', 'word', 'work', 'world', 'worry', 'worth',
  'would', 'wound', 'wrap', 'wrist', 'write', 'writer', 'wrong', 'yard',
  'year', 'yellow', 'yes', 'yesterday', 'yet', 'yield', 'you', 'young',
  'your', 'youth', 'zero', 'zone', 'zoo',
];

export const WORD_SET = new Set(WORDS);

/** First two letters of a word. */
export function head(word) {
  return word.slice(0, 2);
}

/** Last two letters of a word. */
export function tail(word) {
  return word.slice(-2);
}

/** True when `word` is a playable dictionary word of 3-8 letters. */
export function isWord(word) {
  return word.length >= 3 && word.length <= 8 && WORD_SET.has(word);
}

/**
 * Build one chain of `length` words where each word's tail is the next
 * word's head. `rng` is a function returning [0,1). The middle word (the
 * link the player must rebuild) is at index `linkIndex`.
 * Returns { words, linkIndex } or null when no chain was found in budget.
 */
export function buildChain(rng, length = 5, linkIndex = 2, budget = 400) {
  // Index words by their head (first two letters) for fast lookup.
  const byHead = new Map();
  for (const w of WORDS) {
    const h = head(w);
    if (!byHead.has(h)) byHead.set(h, []);
    byHead.get(h).push(w);
  }
  for (let attempt = 0; attempt < budget; attempt++) {
    const words = [];
    const used = new Set();
    // Start from a random word, then grow forwards and backwards.
    const start = WORDS[Math.floor(rng() * WORDS.length)];
    words.push(start);
    used.add(start);
    let ok = true;
    // Grow forward until we have `length` words.
    while (words.length < length) {
      const last = words[words.length - 1];
      const next = (byHead.get(tail(last)) || []).filter((w) => !used.has(w));
      if (next.length === 0) {
        ok = false;
        break;
      }
      const pick = next[Math.floor(rng() * next.length)];
      words.push(pick);
      used.add(pick);
    }
    if (!ok) continue;
    // Every word in the chain is at least 3 letters, so the chain reads
    // as real words on screen (no two-letter fillers).
    if (words.some((w) => w.length < 3)) continue;
    // A good round hides a middle word whose neighbours are both shown,
    // and whose length is 4-6 so the tile bank stays readable.
    const link = words[linkIndex];
    if (link.length < 4 || link.length > 6) continue;
    // The link must not be trivially guessable from the chain alone:
    // require at least two different dictionary words that could bridge
    // the same neighbours (the target is one of them).
    const left = words[linkIndex - 1];
    const right = words[linkIndex + 1];
    const bridges = WORDS.filter(
      (w) => head(w) === tail(left) && tail(w) === head(right) && w !== link,
    );
    if (bridges.length < 1) continue;
    return { words, linkIndex };
  }
  return null;
}

/** Hand-checked fallback chains, used only if the random builder fails. */
export const FALLBACK_CHAINS = [
  ['market', 'ethic', 'icicle', 'lemon', 'onion'],
  ['winter', 'eraser', 'error', 'orange', 'gentle'],
  ['silver', 'ermine', 'nest', 'stone', 'never'],
  ['castle', 'lemon', 'onion', 'onset', 'ethic'],
  ['planet', 'ethic', 'icicle', 'lemon', 'onion'],
];

/** A shuffled copy of `arr`, using `rng`. */
export function shuffle(arr, rng) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * The letter bank for a round: the link word's letters, shuffled, plus
 * `decoys` extra letters drawn from the neighbours' letters so they look
 * plausible. Returns an array of { letter, id } tiles.
 */
export function makeBank(linkWord, decoys, rng) {
  const letters = linkWord.split('');
  const pool = 'aeinorstulcdgmpb'.split('');
  while (letters.length < linkWord.length + decoys) {
    letters.push(pool[Math.floor(rng() * pool.length)]);
  }
  return shuffle(letters, rng).map((letter, i) => ({ letter, id: `tile-${i}` }));
}

/** Every dictionary word that bridges `left` and `right` (the accepted answers). */
export function bridgesFor(left, right) {
  return WORDS.filter((w) => head(w) === tail(left) && tail(w) === head(right));
}
