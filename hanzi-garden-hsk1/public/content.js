// Each entry pairs a textbook word or exchange with our own prompt and a speaking cue.
const words = [
 ['谢谢','xièxie','Thank you','អរគុណ','A friend holds the door for you. How do you thank them?','Let the first xiè fall sharply. Keep the second xie short and light.'],
 ['不','bù','No · not','ទេ · មិន','Someone asks if you want more tea. How can you say no in one syllable?','Start high and fall firmly on ù. Before another fourth tone, bù changes to bú.'],
 ['不客气','bú kèqi','You’re welcome','មិនបាច់គួរសមទេ','You hear 谢谢你 after bringing someone a drink. Give the longer reply.','Raise your pitch on bú, fall on kè, then finish with a light qi.'],
 ['再见','zàijiàn','Goodbye','លាហើយ','Class is over. What can you say as you leave?','Use two falls. The first one is shorter. Start high again for jiàn.'],
 ['谢谢你','xièxie nǐ','Thank you','អរគុណអ្នក','Thank one friend directly. Include the word for “you.”','Fall on xiè, lighten xie, then dip low on nǐ.'],
 ['不谢','bú xiè','Don’t mention it','មិនអីទេ','A friend thanks you. Give a short two-syllable reply.','The first syllable rises because xiè has a falling fourth tone.'],
 ['你好','nǐ hǎo','Hello','សួស្តី','You meet a new classmate. Greet them.','Both tones are written as third tones. Say ní hǎo, with a rise on the first syllable.'],
 ['你','nǐ','You · singular','អ្នក','Which pronoun would you use for one close friend?','Let your pitch drop low and rise again when saying nǐ on its own.'],
 ['好','hǎo','Good · fine','ល្អ','A friend asks how things are going. Answer “good.”','Keep h airy and let the pitch dip and rise across the whole vowel.'],
 ['您','nín','You · polite','លោក · លោកស្រី','Which pronoun shows extra respect to one person?','Lift your voice from the middle of your range. Close with an n sound.'],
 ['你们','nǐmen','You · plural','អ្នកទាំងអស់គ្នា','How do you say “you” when addressing three friends?','Dip on nǐ and keep men short. The second syllable carries no tone mark.'],
 ['您好','nín hǎo','Hello · polite','ជម្រាបសួរ','You greet a visiting teacher. Choose the respectful greeting.','Raise your voice on nín, close with n, and dip low on hǎo.'],
 ['你们好','nǐmen hǎo','Hello, everyone','សួស្តីអ្នកទាំងអស់គ្នា','You walk into a room full of classmates. Greet the group.','Say nǐ low, keep men light and let your voice dip again on hǎo.'],
 ['对不起','duìbuqǐ','I’m sorry','សុំទោស','You accidentally bump into someone. What do you say?','Drop on duì, say bu quickly and lightly, then dip on qǐ.'],
 ['没关系','méi guānxi','That’s OK','មិនអីទេ','Someone apologizes for being late. Reassure them.','Rise on méi, stay high on guān and finish with a light xi.']
].map(([zh,py,en,km,prompt,tip],id)=>({id,zh,py,en,km,prompt,tip,l:id<6?2:1}))
const lessons = {
 2:{title:'Thank you',zh:'谢谢你',deck:[0,1,2,3,4,5],chars:'谢不客气再见',extra:'口山小'},
 1:{title:'Hello',zh:'你好',deck:[6,7,8,9,10,11,12,13,14],chars:'你好您们对不起没关系',extra:'一二三十八六'}
}
const gloss={
 谢:'xiè · to thank',不:'bù · not',客:'kè · guest',气:'qì · air',再:'zài · again',见:'jiàn · to see',
 你:'nǐ · you',好:'hǎo · good',您:'nín · polite you',们:'men · plural marker',对:'duì · correct',起:'qǐ · to rise',没:'méi · not have',关:'guān · to close',系:'xì · relation',
 口:'kǒu · mouth',山:'shān · mountain',小:'xiǎo · small',一:'yī · one',二:'èr · two',三:'sān · three',十:'shí · ten',八:'bā · eight',六:'liù · six'
}
const modes=[
 ['cards','Flashcards','Layers','Cards'],
 ['tones','Tone practice','AudioLines','Tones'],
 ['write','Stroke order','Brush','Writing'],
 ['speak','Pronunciation','Mic','Speak'],
 ['quiz','Lesson quiz','ClipboardCheck','Quiz']
]
const questions={}
function addSet(l,mode,items){
 items.forEach(([prompt,options,answer,why,sound],i)=>{
  const id=l+mode+i
  questions[id]={id,l,mode,prompt,options,answer,why,sound}
 })
}
const rise=['High and level','Rising','Dipping','Falling']
function ear(base,tone){
 const spelling=base==='ma'?['mā','má','mǎ','mà']:['zhī','zhí','zhǐ','zhì']
 const why=['The pitch stays high and steady.','The pitch climbs from the middle of the voice.','In isolation, the pitch dips low before it rises again.','The pitch starts high and drops quickly.']
 return ['Which tone do you hear?',rise,tone-1,'You heard '+spelling[tone-1]+', tone '+tone+'. '+why[tone-1],base+tone]
}
addSet(2,'tones',[
 ['What tone is the second syllable in 谢谢?', ['First tone','Second tone','Fourth tone','Neutral tone'],3,'The first xiè falls. The second xie is short and light, so it has no written tone mark.',0],
 ear('zhi',2),
 ['Which spelling shows how 不客气 sounds?', ['bù kèqi','bú kèqi','bū kèqì','bǔ kěqì'],1,'Before the fourth tone in kè, 不 changes from bù to bú. The last qi is neutral.',2],
 ear('zhi',1),
 ['Which pair of tones do you hear in 再见?', ['4 + 4','2 + 4','4 + neutral','1 + 3'],0,'Both zài and jiàn fall. The first fall is often shorter in connected speech.',3],
 ear('zhi',3),ear('zhi',4),
 ['Which syllable has the correctly placed tone mark for jiàn?', ['jìan','jiān','jiàn','jiǎn'],2,'The vowel a takes the mark in ian. A falling fourth tone needs the grave accent, as in jiàn.']
])
addSet(1,'tones',[
 ['How does the first syllable of 你好 sound in conversation?',rise,1,'Write nǐ hǎo. When two third tones meet, say the first one like a rising second tone, ní hǎo.',6],
 ear('ma',4),ear('ma',2),
 ['What tone does men have in 你们?', ['First tone','Neutral tone','Third tone','Fourth tone'],1,'In nǐmen the plural ending men is a light, unstressed syllable.',10],
 ear('ma',3),ear('ma',1),
 ['What is the tone of 您?',rise,1,'The polite pronoun nín has a rising second tone. Listen for the final n.',9],
 ['Choose the written Pinyin for 好 meaning “good.”',['hāo','háo','hào','hǎo'],3,'Hǎo has a third tone. On its own it dips and rises.',8]
])
addSet(2,'quiz',[
 ['A friend lends you a pen. What do you say?', ['再见','谢谢','没关系','对不起'],1,'谢谢 (xièxie) thanks someone for a kind action. 再见 is for leaving.'],
 ['You hear “谢谢你！” Which reply fits?', ['不客气','对不起','你好','再见'],0,'不客气 (bú kèqi) means “you’re welcome.” 没关系 is more often used after an apology.'],
 ['What does the speaker mean?', ['Hello','I’m sorry','Goodbye','Thank you'],2,'再见 (zàijiàn) is a farewell. 再 means “again” and 见 means “to see.”',3],
 ['Which word means “no” or “not”?', ['客','见','谢','不'],3,'不 (bù) can express a negative answer or negate a verb or adjective.'],
 ['Choose the two-syllable response to thanks.', ['不谢','再见','你们','谢谢'],0,'不谢 (bú xiè) means “don’t mention it.” 不客气 is a longer alternative.'],
 ['Which expression matches “អរគុណអ្នក”?', ['没关系','您好','谢谢你','对不起'],2,'谢谢你 thanks the person directly. The last character 你 means “you.”'],
 ['Which character takes four strokes and begins with a horizontal stroke?', ['口','不','谢','山'],1,'不 starts with a horizontal stroke, then a left-falling stroke, a vertical and a dot. 口 and 山 each take three strokes.'],
 ['Your classmate says 再见 at the door. What is a natural reply?', ['你们好','不客气','对不起','再见'],3,'You can return the same farewell, 再见. Use 不客气 when someone thanks you.']
])
addSet(1,'quiz',[
 ['You meet one classmate. How do you say hello?', ['你好','谢谢','再见','对不起'],0,'你好 (nǐ hǎo) is a common greeting for one person.'],
 ['Which pronoun is especially respectful?', ['你们','你','您','好'],2,'您 (nín) is a polite way to address one person.'],
 ['You greet a group. Which expression fits?', ['您好','你们好','好','没关系'],1,'们 makes 你 plural. 你们好 addresses everyone in the group.'],
 ['What does the speaker mean?', ['Goodbye','Thank you','That’s OK','I’m sorry'],3,'对不起 (duìbuqǐ) is an apology. A possible response is 没关系.',13],
 ['Someone says 对不起. How can you reassure them?', ['没关系','您好','再见','不客气'],0,'没关系 (méi guānxi) means “that’s OK.” 不客气 is a response to thanks.'],
 ['Which character means “ល្អ” (good)?', ['您','你','好','们'],2,'好 (hǎo) means good or fine. You also see it at the end of 你好.'],
 ['Which word did you hear?', ['你好','你们','您','你'],1,'你们 (nǐmen) means “you” in the plural. Listen for the light men after nǐ.',10],
 ['Which character is made from three horizontal strokes?', ['二','十','八','三'],3,'三 (sān) means three. Write the three horizontal strokes from top to bottom.']
])
