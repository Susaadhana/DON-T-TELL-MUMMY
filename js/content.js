/* CONTENT: cast, twists, rumours and levels. All the jokes live here, so they are easy to edit. */
const CAST = {
  drama: { name: 'Drama Aunty', flat: '302', color: '#E8207F', cat: 'Exaggeration', persona: 'Has never once had a normal Tuesday. Faints professionally.', power: 'Full volume', does: 'Hits harder for every twist already in the story.', says: ['Hai hai hai! My heart! Hold my chai!', 'I am not exaggerating. I have never exaggerated in ten thousand years.', 'Call everyone. Call the ones who have moved.'], slot: 'cons' },
  travel: { name: 'Travel Aunty', flat: '104', color: '#0E9C8A', cat: 'Relocation', persona: 'Back from one trip, packing for two. Nobody has seen a photo.', power: 'Out of station', does: 'Fact-Check Uncle can never verify her stories.', says: ['Same thing happened when I was in Paris. Or Panipat.', 'You people should really get out more.', 'I know that place. Lovely buffet.'], slot: 'place' },
  filmy: { name: 'Filmy Didi', flat: '401', color: '#55418C', cat: 'Filmi twist', persona: 'Enters every room in slow motion. Exits by helicopter.', power: 'Interval twist', does: 'Her twists earn double absurdity points.', says: ['Zoom in on my eyes. Now zoom again. Now cry.', 'Every rumour deserves a second half.', 'Lights! Camera! Balcony!'], slot: 'style' },
  foodie: { name: 'Foodie Uncle', flat: '203', color: '#C76A00', cat: 'Food swap', persona: 'Hears everything as a menu. Has already had lunch twice.', power: 'Snack break', does: 'Gives you 6 extra seconds on the next pick.', says: ['Wait, wait. Let me finish this. And that.', 'I was listening. You said something about samosas.', 'Good story. Needs chutney.'], slot: 'obj' },
  gossip: { name: 'Gossip King', flat: '101', color: '#D93A2E', cat: 'Breaking gossip', persona: 'Faster than the internet. Less reliable than the lift.', power: 'Told everyone', does: 'Raises your combo by two steps, not one.', says: ['I promised not to tell, so I only told forty people.', 'Source? Trust me. I am the source.', 'You did not hear this from me. But listen carefully.'], slot: 'with' },
  science: { name: 'Science Uncle', flat: '404', color: '#3F8F1F', cat: 'Bad science', persona: 'Has a theory. The theory has a smell.', power: 'May explode', does: 'His effect is a surprise: tiny, or gigantic.', says: ['It is simple physics. Very illegal physics.', 'Stand back. Not that far. A little further.', 'I have proof. It evaporated.'], slot: 'cause' },
  headphones: { name: 'Headphones Uncle', flat: '202', color: '#3C6BC4', cat: 'Misheard', persona: 'Last heard a full sentence in 2009. Nodded anyway.', power: 'Haan? What?', does: 'Repeating him never breaks your combo.', says: ['Haan? Potato? Yes, I will tell them.', 'No need to shout. Actually, shout.', 'Got it. Got it. What did I get?'], slot: 'verb' },
  fact: { name: 'Fact-Check Uncle', flat: '303', color: '#4B5B22', cat: 'Correction', persona: 'Reads the newspaper to correct it. Carries a red pen to weddings.', power: 'Backfire', does: 'Undoes your last twist, but the next one hits double.', says: ['As per the society register, this is incorrect.', 'I have three sources and a stamp.', 'Kindly show me the receipt.'], slot: 'fix' }
};
const STARS = ['drama', 'travel', 'filmy', 'foodie', 'gossip', 'science', 'headphones'];

const EXTRAS = {
  dadi: ['Dadi', 'In my time, rumours were handmade.'], chintu: ['Chintu', 'I am telling the whole cricket team.'], baby: ['Baby Pihu', 'Goo. (She knows.)'], parrot: ['Mithu', 'TELL MUMMY! TELL MUMMY!'],
  cat: ['Billu', 'Meow. Meaning: I saw everything.'], dog: ['Bhola', 'Woof. No comment.'], gym: ['Gym Bhaiya', 'Bro. Three sets of this rumour, bro.'], guard: ['Watchman Kaka', 'Entry in the register, please.'],
  yoga: ['Yoga Didi', 'Breathe in. Breathe out. Tell Sharma ji.'], mask: ['Facepack Aunty', 'Cannot react. Mask will crack.'], sleepy: ['Sleepy Uncle', 'Wake me for the ending.'], tuition: ['Tuition Sir', 'Wrong! Write it ten times.']
};

/* t = words that enter the rumour, c = what the card says, d = extra strength */
const TWISTS = {
  drama: [
    { t: 'and now the whole building has fainted, one floor at a time', c: 'Everybody faints. Floor by floor.', d: 2 }, { t: 'and now three aunties are crying in surround sound', c: 'Add crying. In surround sound.', d: 0 },
    { t: 'and now nobody in this family will ever get married', c: 'Cancel all future weddings.', d: 1 }, { t: 'and now even the lift refuses to come up, out of shame', c: 'Even the lift is ashamed.', d: 2 },
    { t: 'and now the family name has left the family', c: 'The family name has moved out.', d: 1 }, { t: 'and now the sun says it will not rise on Tuesday', c: 'Cancel Tuesday’s sunrise.', d: 3 }],
  travel: [
    { t: 'in Switzerland, on a cow', c: 'Move it to Switzerland. Onto a cow.', d: 1 }, { t: 'on the moon, second floor', c: 'It was on the moon. Second floor.', d: 3 }, { t: 'in a submarine near Lonavala', c: 'A submarine. Near Lonavala.', d: 2 },
    { t: 'at the North Pole, in rubber chappals', c: 'North Pole, but in chappals.', d: 2 }, { t: 'on top of the Eiffel Tower, near the pani puri stall', c: 'Eiffel Tower, pani puri side.', d: 1 }, { t: 'at Goa airport, inside someone else’s suitcase', c: 'Goa airport. In a suitcase.', d: 0 }],
  filmy: [
    { t: 'in slow motion with forty backup dancers', c: 'Slow motion. Forty backup dancers.', d: 1 }, { t: 'in heavy rain, indoors, with a wind machine', c: 'Heavy rain. Indoors.', d: 1 }, { t: 'while a long-lost twin watched from a helicopter', c: 'Long-lost twin. In a helicopter.', d: 2 },
    { t: 'during a nine-minute sad song', c: 'Pause for a nine-minute sad song.', d: 0 }, { t: 'in front of a train that stopped out of respect', c: 'Even the train stops, out of respect.', d: 2 }, { t: 'wearing sunglasses at midnight and saying everything twice', c: 'Sunglasses at midnight. At midnight.', d: 1 }],
  foodie: [
    { t: 'a forty-kilo jalebi', c: 'It was a forty-kilo jalebi.', d: 1 }, { t: 'an emotionally unstable samosa', c: 'A samosa. Emotionally unstable.', d: 2 }, { t: 'a haunted idli', c: 'An idli. But haunted.', d: 1 },
    { t: 'a paneer tikka with a law degree', c: 'Paneer tikka with a law degree.', d: 3 }, { t: 'a dosa the size of a cricket pitch', c: 'One dosa. Cricket-pitch size.', d: 1 }, { t: 'three gulab jamuns in a trench coat', c: 'Three gulab jamuns, one trench coat.', d: 2 }],
  gossip: [
    { t: 'along with a retired astronaut', c: 'A retired astronaut was involved.', d: 1 }, { t: 'along with eleven lawyers and a goat', c: 'Add eleven lawyers and a goat.', d: 2 }, { t: 'along with the milkman’s secret twin', c: 'The milkman has a secret twin.', d: 1 },
    { t: 'along with a ghost who pays maintenance on time', c: 'A ghost did it. Pays maintenance.', d: 2 }, { t: 'along with somebody’s cousin from Canada', c: 'Somebody’s cousin from Canada.', d: 0 }, { t: 'along with the entire under-14 kabaddi team', c: 'Whole under-14 kabaddi team.', d: 0 }],
  science: [
    { t: 'because gravity was on half-day leave', c: 'Gravity had taken half-day leave.', d: 0 }, { t: 'because the Wi-Fi reacted with the curd', c: 'The Wi-Fi reacted with the curd.', d: 0 }, { t: 'because one pigeon divided by zero', c: 'A pigeon divided by zero.', d: 0 },
    { t: 'because there was low tide in the water tank', c: 'Low tide in the water tank.', d: 0 }, { t: 'because the pressure cooker opened a small black hole', c: 'The cooker opened a black hole.', d: 0 }, { t: 'because the ceiling fan was in reverse and so was time', c: 'Fan in reverse. Time also.', d: 0 }],
  headphones: [
    { t: 'got engaged to', d: 2 }, { t: 'adopted', d: 1 }, { t: 'arm-wrestled', d: 1 }, { t: 'opened a gym with', d: 2 }, { t: 'was elected president by', d: 2 }, { t: 'taught yoga to', d: 1 }],
  fact: [{ t: '', c: 'He removes your last twist. Next one hits double.', d: 0 }]
};

const RUMOURS = [['lost', 'the new tiffin box'], ['failed', 'the maths test'], ['broke', 'the TV remote'], ['ate', 'the guests’ kaju katli'], ['dented', 'Papa’s scooter'], ['hid', 'the report card'], ['burnt', 'the milk'], ['shrank', 'Mummy’s wedding sari']];

const LEVELS = [
  { name: 'Stairwell Whisper', time: 'Morning', stops: 7, secs: 30, pow: .84, near: 2, facts: 0, wander: false, face: 'gossip', note: 'A gentle start. Fact-Check Uncle is still in the shower.' },
  { name: 'Clothesline Leak', time: 'Noon', stops: 7, secs: 25, pow: .79, near: 3, facts: 1, wander: false, face: 'foodie', note: 'Secrets dry slowly. Fact-Check Uncle starts asking questions.' },
  { name: 'Kitty Party', time: 'Golden hour', stops: 7, secs: 20, pow: .75, near: 3, facts: 1, wander: true, face: 'drama', note: 'Everyone is talking, and Fact-Check Uncle now changes windows.' },
  { name: 'Society Meeting', time: 'Dusk', stops: 8, secs: 16, pow: .64, near: 4, facts: 2, wander: true, face: 'science', note: 'One more stop, tougher crowd, very little patience.' },
  { name: 'Wedding Night', time: 'Midnight', stops: 8, secs: 12, pow: .62, near: 4, facts: 2, wander: true, face: 'filmy', note: 'Four hundred guests, twelve seconds. Good luck, Chiku.' }
];
/* Extra mutations: a larger joke pool keeps repeat sessions fresher. */
TWISTS.drama.push(
  { t: 'and now the building secretary has declared three days of mourning', c: 'Three days of official mourning.', d: 2 },
  { t: 'and now the ceiling fan has requested a transfer', c: 'The ceiling fan wants a transfer.', d: 1 },
  { t: 'and now the neighbours are rehearsing a courtroom scene', c: 'A courtroom drama in the lobby.', d: 2 }
);
TWISTS.travel.push(
  { t: 'at the Taj Mahal, but the guide is a confused penguin', c: 'Taj Mahal. Penguin tour guide.', d: 2 },
  { t: 'in a hot-air balloon above the society water tank', c: 'A balloon over the water tank.', d: 1 },
  { t: 'on a secret platform between floors thirteen and fourteen', c: 'A secret floor that does not exist.', d: 2 }
);
TWISTS.filmy.push(
  { t: 'with a dramatic courtroom objection from the family dog', c: 'The dog objects! In court!', d: 2 },
  { t: 'as the camera zoomed into a plate of cold poha', c: 'A close-up of cold poha.', d: 1 },
  { t: 'while a chorus sang the society anthem backwards', c: 'The society anthem, backwards.', d: 2 }
);
TWISTS.foodie.push(
  { t: 'inside a biryani that came with its own passport', c: 'Biryani with a passport.', d: 2 },
  { t: 'served on a tiny plate by a very serious squirrel', c: 'A squirrel served it.', d: 1 },
  { t: 'with extra chutney and a handwritten apology', c: 'Extra chutney. Written apology.', d: 1 }
);
TWISTS.gossip.push(
  { t: 'and the lift operator has started a podcast about it', c: 'The lift operator has a podcast.', d: 2 },
  { t: 'according to a voice note from the colony pigeon', c: 'A pigeon sent a voice note.', d: 1 },
  { t: 'and the entire residents’ group has changed its name', c: 'The residents’ group changed its name.', d: 2 }
);
TWISTS.science.push(
  { t: 'because the pressure cooker was running on moonlight', c: 'Moonlight-powered pressure cooker.', d: 1 },
  { t: 'after two magnets argued about the electricity bill', c: 'Magnets argued over the bill.', d: 2 },
  { t: 'because the Wi-Fi password entered its quantum era', c: 'The Wi-Fi entered quantum mode.', d: 2 }
);
TWISTS.headphones.push(
  { t: 'became the principal of', d: 2 },
  { t: 'challenged to a dance battle by', d: 1 },
  { t: 'started a secret cooking channel with', d: 2 }
);
TWISTS.fact.push(
  { t: '', c: 'He removes your last twist. Next one hits double.', d: 0 },
  { t: '', c: 'Correction notice issued. The next twist hits double.', d: 0 }
);
const GOAL = 20;
