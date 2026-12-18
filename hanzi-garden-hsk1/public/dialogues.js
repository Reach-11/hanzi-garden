// Original guided scenes following the 15 Student Book topics.
// A hyphen joins syllables in a Pinyin word. Spaces in the reply mark movable tiles.
const scenes = `
#Meeting your teacher|Person + 好|Greet one person with 你好. For a group, add 们 to 你 before 好.
你好！|Nǐ hǎo!|Hello!|老师 您 好！|Lǎo-shī nín hǎo!|Hello, teacher!|ជម្រាបសួរលោកគ្រូ!|Address the teacher first. 您 shows respect.
这是我的学生。|Zhè shì wǒ de xué-sheng.|These are my students.|你们 好！|Nǐ-men hǎo!|Hello, everyone!|សួស្តីអ្នកទាំងអស់គ្នា!|你们 addresses the whole group.
对不起！|Duì-bu-qǐ!|Sorry!|没 关系。|Méi guān-xi.|It’s okay.|មិនអីទេ។|Use 没关系 to reassure someone after an apology.
#Returning a book|谢谢 + person|Put the person you are thanking after 谢谢. If the listener is obvious, 谢谢 works by itself.
给你书。|Gěi nǐ shū.|Here’s your book.|谢谢 你！|Xiè-xie nǐ!|Thank you!|អរគុណអ្នក!|谢谢 is the action. 你 names the person you thank.
也谢谢你！|Yě xiè-xie nǐ!|Thank you, too!|不 客气。|Bú kè-qi.|You’re welcome.|មិនបាច់គួរសមទេ។|不 comes before 客气. Together they make a polite reply to thanks.
再见！|Zài-jiàn!|Goodbye!|老师 再见！|Lǎo-shī zài-jiàn!|Goodbye, teacher!|លាហើយលោកគ្រូ!|Address your teacher with 老师, then say 再见.
#A new classmate|Subject + 叫 + name|Start with the person, then 叫, then the name. Replace the name with 什么名字 to ask for it.
你叫什么名字？|Nǐ jiào shén-me míng-zi?|What’s your name?|我 叫 李月。|Wǒ jiào Lǐ Yuè.|My name is Li Yue.|ខ្ញុំឈ្មោះលី យៀ។|Put your name directly after 叫.
你是老师吗？|Nǐ shì lǎo-shī ma?|Are you a teacher?|我 不是 老师。|Wǒ bú shì lǎo-shī.|I’m not a teacher.|ខ្ញុំមិនមែនជាគ្រូទេ។|Put 不 before 是 to deny a role.
你是学生吗？|Nǐ shì xué-sheng ma?|Are you a student?|我 是 学生。|Wǒ shì xué-sheng.|I’m a student.|ខ្ញុំជាសិស្ស។|Use 是 to connect a person to a role.
#Looking at a class photo|Owner + 的 + noun|To ask “whose,” replace the owner with 谁. Keep 的 in the same place.
她是谁？|Tā shì shéi?|Who is she?|她 是 我的 汉语 老师。|Tā shì wǒ de Hàn-yǔ lǎo-shī.|She’s my Chinese teacher.|នាងជាគ្រូភាសាចិនរបស់ខ្ញុំ។|我的 comes before the person you are describing.
她是哪国人？|Tā shì nǎ guó rén?|What country is she from?|她 是 中国人。|Tā shì Zhōng-guó rén.|She’s Chinese.|នាងជាជនជាតិចិន។|Put 人 after a country to describe nationality.
他呢？|Tā ne?|What about him?|他 是 我的 朋友。|Tā shì wǒ de péng-you.|He’s my friend.|គាត់ជាមិត្តរបស់ខ្ញុំ។|他 refers to a man. 我的朋友 means “my friend.”
#Talking about family|Person + number + 岁|Give an age directly after the person or time expression. Omit 是.
你家有几口人？|Nǐ jiā yǒu jǐ kǒu rén?|How many people are in your family?|我家 有 四 口 人。|Wǒ jiā yǒu sì kǒu rén.|There are four people in my family.|គ្រួសារខ្ញុំមានសមាជិកបួននាក់។|Count family members with 口 between 四 and 人.
你今年多大？|Nǐ jīn-nián duō dà?|How old are you this year?|我 今年 二十 岁。|Wǒ jīn-nián èr-shí suì.|I’m twenty this year.|ឆ្នាំនេះខ្ញុំអាយុម្ភៃឆ្នាំ។|Put 今年 after 我 in this pattern. 二十 means twenty.
你妹妹几岁？|Nǐ mèi-mei jǐ suì?|How old is your little sister?|她 八 岁。|Tā bā suì.|She’s eight.|នាងអាយុប្រាំបីឆ្នាំ។|Use 岁 after the age. There is no need for 是.
#Chinese study partners|Subject + 会 + action|Use 不会 before the action to say you have not learned how to do it.
你会说汉语吗？|Nǐ huì shuō Hàn-yǔ ma?|Can you speak Chinese?|我 会 说 汉语。|Wǒ huì shuō Hàn-yǔ.|I can speak Chinese.|ខ្ញុំអាចនិយាយភាសាចិនបាន។|会 sits before 说, the skill you learned.
你会写这个字吗？|Nǐ huì xiě zhè-ge zì ma?|Can you write this character?|我 不会 写 这个 字。|Wǒ bú huì xiě zhè-ge zì.|I can’t write this character.|ខ្ញុំមិនចេះសរសេរតួអក្សរនេះទេ។|不会 comes before 写. 这个字 is the object.
我会写。|Wǒ huì xiě.|I can write it.|这个 字 怎么 读？|Zhè-ge zì zěn-me dú?|How do you read this character?|តើតួអក្សរនេះអានយ៉ាងដូចម្ដេច?|Place 怎么 before the action 读 to ask how.
#Making plans|Subject + time + 去 + place + action|Say the destination right after 去. Then tell your listener what you plan to do there.
今天几号？|Jīn-tiān jǐ hào?|What’s today’s date?|今天 五 月 六 号。|Jīn-tiān wǔ yuè liù hào.|Today is May 6.|ថ្ងៃនេះជាថ្ងៃទី៦ ខែឧសភា។|The month comes first. 号 follows the day.
今天星期几？|Jīn-tiān xīng-qī jǐ?|What day of the week is it?|今天 星期 三。|Jīn-tiān xīng-qī sān.|Today is Wednesday.|ថ្ងៃនេះជាថ្ងៃពុធ។|Wednesday is the third weekday, 星期三.
明天你去哪儿？|Míng-tiān nǐ qù nǎr?|Where are you going tomorrow?|我 明天 去 学校 看书。|Wǒ míng-tiān qù xué-xiào kàn shū.|I’m going to school to read tomorrow.|ថ្ងៃស្អែកខ្ញុំទៅសាលាដើម្បីអានសៀវភៅ។|In this pattern, start with 我. Say when, where and then what you will do.
#At a tea shop|Subject + 想 + verb + object|Use 想 before the action you want to do. To ask a price, put 多少钱 after the item.
您想喝什么？|Nín xiǎng hē shén-me?|What would you like to drink?|我 想 喝 茶。|Wǒ xiǎng hē chá.|I’d like some tea.|ខ្ញុំចង់ផឹកតែ។|Put 想 before 喝 and the drink after it.
还想买什么？|Hái xiǎng mǎi shén-me?|What else would you like to buy?|我 想 买 一个 杯子。|Wǒ xiǎng mǎi yí-ge bēi-zi.|I’d like to buy a cup.|ខ្ញុំចង់ទិញកែវមួយ។|一个 comes before 杯子. 买 means to buy.
这个杯子怎么样？|Zhè-ge bēi-zi zěn-me-yàng?|How about this cup?|这个 杯子 多少 钱？|Zhè-ge bēi-zi duō-shao qián?|How much is this cup?|កែវនេះតម្លៃប៉ុន្មាន?|Begin with the item, then ask 多少钱.
#Your father’s job|Subject + 在 + place + verb|Place 在 and the location together before the action. If you only want to say where someone is, stop after the place.
你爸爸在哪儿工作？|Nǐ bà-ba zài nǎr gōng-zuò?|Where does your dad work?|我爸爸 在 医院 工作。|Wǒ bà-ba zài yī-yuàn gōng-zuò.|My dad works at a hospital.|ឪពុកខ្ញុំធ្វើការនៅមន្ទីរពេទ្យ។|在医院 comes before 工作.
他是医生吗？|Tā shì yī-shēng ma?|Is he a doctor?|他 是 医生。|Tā shì yī-shēng.|He’s a doctor.|គាត់ជាគ្រូពេទ្យ។|Use 是 to give a profession.
他现在在哪儿？|Tā xiàn-zài zài nǎr?|Where is he now?|他 现在 在 家。|Tā xiàn-zài zài jiā.|He’s at home now.|ឥឡូវនេះគាត់នៅផ្ទះ។|Use the order person, time, 在, place.
#Finding a seat|Place + 有 + noun|Put the place first when describing what is there. For an empty space, use 没有.
这儿有人吗？|Zhèr yǒu rén ma?|Is anyone sitting here?|这儿 没有 人。|Zhèr méi-yǒu rén.|Nobody is here.|ទីនេះគ្មានមនុស្សទេ។|Use 没有 for absence. 人 comes after it.
我能坐这儿吗？|Wǒ néng zuò zhèr ma?|Can I sit here?|请 坐。|Qǐng zuò.|Please sit down.|សូមអង្គុយ។|Put 请 before the action to invite someone politely.
桌子上有什么？|Zhuō-zi shang yǒu shén-me?|What’s on the table?|桌子 上 有 书 和 杯子。|Zhuō-zi shang yǒu shū hé bēi-zi.|There are books and cups on the table.|នៅលើតុមានសៀវភៅនិងកែវ។|上 follows 桌子. 和 joins the two things you see.
#Lunch plans|Subject + time + action|Say the hour first with 点, then the number of minutes with 分.
现在几点？|Xiàn-zài jǐ diǎn?|What time is it now?|现在 十一 点 十 分。|Xiàn-zài shí-yī diǎn shí fēn.|It’s 11:10 now.|ឥឡូវនេះម៉ោង១១ និង១០នាទី។|Put 点 after the hour and 分 after the minutes.
我们几点吃饭？|Wǒ-men jǐ diǎn chī fàn?|When are we eating?|我们 十二 点 吃饭。|Wǒ-men shí-èr diǎn chī fàn.|We eat at twelve.|យើងញ៉ាំបាយម៉ោងដប់ពីរ។|Start with 我们 and put 十二点 before 吃饭.
你几点回家？|Nǐ jǐ diǎn huí jiā?|When are you going home?|我 五 点 前 回家。|Wǒ wǔ diǎn qián huí jiā.|I’ll go home before five.|ខ្ញុំត្រឡប់ទៅផ្ទះមុនម៉ោងប្រាំ។|前 follows the time. 五点前 means “before five.”
#Tomorrow’s weather|太 + adjective + 了|Wrap an adjective with 太 and 了 to express a strong feeling, such as “too hot!”
今天天气怎么样？|Jīn-tiān tiān-qì zěn-me-yàng?|What’s the weather like today?|今天 太 热 了！|Jīn-tiān tài rè le!|It’s too hot today!|ថ្ងៃនេះក្តៅពេកហើយ!|Use 太 before 热 and close the expression with 了.
明天会下雨吗？|Míng-tiān huì xià yǔ ma?|Will it rain tomorrow?|明天 会 下雨。|Míng-tiān huì xià yǔ.|It will rain tomorrow.|ថ្ងៃស្អែកនឹងមានភ្លៀងធ្លាក់។|会 before 下雨 makes a prediction.
你想喝水吗？|Nǐ xiǎng hē shuǐ ma?|Would you like some water?|我 想 喝 水。|Wǒ xiǎng hē shuǐ.|I’d like some water.|ខ្ញុំចង់ផឹកទឹក។|Use 想 to express a wish, then 喝水 for the action.
#A phone call|Subject + 在 + action + 呢|在 before a verb describes something happening now. 呢 at the end is optional.
喂，你在做什么呢？|Wèi, nǐ zài zuò shén-me ne?|Hello, what are you doing?|我 在 看书 呢。|Wǒ zài kàn shū ne.|I’m reading right now.|ខ្ញុំកំពុងអានសៀវភៅ។|在 before 看书 tells us that the reading is in progress.
你妈妈呢？|Nǐ mā-ma ne?|What about your mother?|她 在 学 做 中国菜。|Tā zài xué zuò Zhōng-guó cài.|She’s learning to cook Chinese food.|គាត់កំពុងរៀនធ្វើម្ហូបចិន។|在 marks the ongoing action. 学做 means to learn to make.
我什么时候给你打电话？|Wǒ shén-me shí-hou gěi nǐ dǎ diàn-huà?|When should I call you?|你 晚上 给我 打电话 吧。|Nǐ wǎn-shang gěi wǒ dǎ diàn-huà ba.|Call me this evening.|ទូរស័ព្ទមកខ្ញុំល្ងាចនេះចុះ។|Place the recipient after 给. 吧 softens the suggestion.
#After shopping|Subject + verb + 了 + object|When reporting a completed purchase, put 了 directly after 买 and give the quantity before the item.
你买了什么？|Nǐ mǎi le shén-me?|What did you buy?|我 买 了 三 件 衣服。|Wǒ mǎi le sān jiàn yī-fu.|I bought three items of clothing.|ខ្ញុំបានទិញសម្លៀកបំពាក់បីឈុត។|了 marks the completed purchase. 件 counts items of clothing.
这些衣服怎么样？|Zhè-xiē yī-fu zěn-me-yàng?|How are these clothes?|这些 衣服 都 很 漂亮。|Zhè-xiē yī-fu dōu hěn piào-liang.|These clothes are all beautiful.|សម្លៀកបំពាក់ទាំងនេះស្អាតទាំងអស់។|Put 都 after the group and before 很漂亮.
你什么时候回来？|Nǐ shén-me shí-hou huí-lái?|When will you be back?|我 十 分钟 后 回来。|Wǒ shí fēn-zhōng hòu huí-lái.|I’ll be back in ten minutes.|ខ្ញុំនឹងត្រឡប់មកវិញនៅដប់នាទីទៀត។|Place 后 after the duration 十分钟.
#Arriving in Beijing|Subject + 是 + detail + verb + 的|Use this pattern when the listener already knows the event happened and you want to highlight one detail.
你是怎么来的？|Nǐ shì zěn-me lái de?|How did you get here?|我 是 坐飞机 来 的。|Wǒ shì zuò fēi-jī lái de.|I came by plane.|ខ្ញុំបានមកតាមយន្តហោះ។|Put the method 坐飞机 after 是. End with 的.
你是什么时候来的？|Nǐ shì shén-me shí-hou lái de?|When did you arrive?|我 是 昨天 来 的。|Wǒ shì zuó-tiān lái de.|I arrived yesterday.|ខ្ញុំបានមកដល់ម្សិលមិញ។|昨天 sits between 是 and 来 to highlight when you arrived.
你们是在哪儿认识的？|Nǐ-men shì zài nǎr rèn-shi de?|Where did you two meet?|我们 是 在大学 认识 的。|Wǒ-men shì zài dà-xué rèn-shi de.|We met at university.|យើងបានស្គាល់គ្នានៅសាកលវិទ្យាល័យ។|The phrase 在大学 highlights where you met. 的 closes the pattern.
`

const sceneBook=[null,...scenes.trim().slice(1).split('\n#').map((chunk,n)=>{
 const [head,...lines]=chunk.trim().split('\n')
 const [title,form,rule]=head.split('|')
 const turns=lines.map((line,i)=>{
  const [cn,py,en,reply,rpy,ren,km,why]=line.split('|')
  return {cn,py:py.replaceAll('-',''),en,tiles:reply.slice(0,-1).split(' '),reply:reply.replaceAll(' ',''),rpy:rpy.replaceAll('-',''),ren,km,why,voice:`talk${n+1}-${i}-`}
 })
 return {title,form,rule,turns}
})]
modes.splice(4,0,['grammar','Grammar','BookText','Grammar'],['sentences','Build sentences','NotebookPen','Sentences'],['conversation','Conversation','MessageCircle','Chat'])
const practiceName=k=>({pinyin:'Pinyin',tones:'Tones',quiz:'Quiz',sentences:'Sentences',conversation:'Conversation',mixed:'Final review'}[k]||'Practice')
for(const l of courseIds){
 const {turns}=sceneBook[l]
 turns.forEach((t,i)=>{
  for(const mode of ['sentences','conversation']){
   const id=l+mode+i
   const answer=(l*3+i)%4
   const choices=[...new Set([...turns,...sceneBook[l%15+1].turns].map(x=>x.reply))].filter(s=>s!==t.reply).slice(0,3)
   choices.splice(answer,0,t.reply)
   questions[id]={...t,id,l,mode,turn:i,answer,options:choices,
    prompt:mode==='sentences'?`Build “${t.ren}”`:`${t.cn} · Reply “${t.ren}”`,
    why:`${t.reply} ${t.rpy} · ${t.ren} ${t.why}`,
    sound:mode==='conversation'?t.voice+'0':undefined}
  }
 })
}
function grammarView(){
 const g=current(),s=sceneBook[lesson],complete=state.grammar[lesson]
 const [,pattern,rule,use,note]=explanations[lesson]
 const example=s.turns[[null,1,0,0,0,2,0,2,0,0,2,1,0,0,0,0][lesson]]
 return `<article class="exercise guide">
 <div class="row"><h2>Grammar</h2>${btn('guide',ic('BookOpen',17)+'Lesson guide','link')}</div>
 <h3 class="pattern">${tr(s.form,pattern)}</h3><p>${tr(s.rule,rule)}</p>
 <div class="sample"><div class="row">${zh(example.reply)}${audioButton(example.voice+'1','Listen to the example')}</div><b>${example.rpy}</b>${khSound(phraseSyllables[example.reply])}<span>${example.ren}</span><span lang="km">${example.km}</span>${breakdown(example.tiles)}</div>
 <h3>How to use it</h3><p>${tr(g.rule,use)}</p>
 <div class="actions">${btn('learnRule',ic(complete?'CircleCheck':'Check',18)+(complete?'Reviewed':'Mark as read'),'outline')}${btn('practiceRule','Build sentences'+ic('ChevronRight',17),'primary')}</div>
 <details><summary>Pronunciation and speaking</summary><p>${tr(g.note,note)}</p><p>${tr(g.task,explanations[lesson][5])}</p></details>
 <details><summary>Pages in your books</summary><p>Student Book · pp. ${g.sb}<br>Workbook · pp. ${g.wb}<br>Character Book · PDF ${g.cb}</p></details>
 </article>`
}
function lineBubble(t,you=false,practice=false){
 const hidden=practice&&listenFirst
 const hint=`<div>${zh(you?t.reply:t.cn)}</div><b>${you?t.rpy:t.py}</b>${khSound(phraseSyllables[you?t.reply:t.cn])}<p class="keep">${you?t.ren:t.en}</p><span lang="km">${you?t.km:t.partnerKm}</span>${breakdown(you?t.tiles:splitLine(t.cn))}`
 return `<div class="bubble ${you?'you':''}"><div class="row"><div><small>${you?'You':'Partner'}</small></div><div class="voicecontrols">${iconBtn('slow:'+t.voice+Number(you),'Turtle',tr('Play slowly','ស្ដាប់យឺតៗ'),'slowCard',18)}${audioButton(t.voice+Number(you),you?'Hear your line':'Hear your partner')}</div></div>${hidden?`<details><summary>${tr('Show text & meaning','បង្ហាញអត្ថបទនិងអត្ថន័យ')}</summary>${hint}</details>`:hint}</div>`
}
function sceneLines(l,n=3){
 return sceneBook[l].turns.slice(0,n).map(t=>lineBubble(t)+lineBubble(t,true)).join('')
}
function tileLine(q,r,answered){
 const tiles=r.tiles||[]
 const shuffled=q.tiles.map((_,n)=>n)
 const shift=1+(q.l+q.turn)%(shuffled.length-1)
 shuffled.push(...shuffled.splice(0,shift))
 const chip=(n,used)=>btn((used?'untile:':'tile:')+n,zh(q.tiles[n]),'chip',answered||(!used&&tiles.includes(n))?'disabled':'')
 return `<div class="assembly" aria-label="Your sentence">${tiles.length?tiles.map(n=>chip(n,true)).join(''):'<small>Tap words below to build your sentence</small>'}</div>
 ${answered?'':`<div class="pieces">${shuffled.map(n=>chip(n,false)).join('')}</div>
 ${breakdown(shuffled.map(n=>q.tiles[n]),tr('Need a hint? See word meanings','ត្រូវការជំនួយ? មើលអត្ថន័យពាក្យ'))}
 <div class="row tail">${btn('clearTiles',ic('Undo2',16)+'Clear','link',tiles.length?'':'disabled')}${btn('checkTiles','Check sentence','primary',tiles.length===q.tiles.length?'':'disabled')}</div>`}`
}
function studioQuestion(q,r,score){
 const chat=q.mode==='conversation',target=sceneBook[q.l],chosen=r.chosen[r.i],answered=chosen!==undefined,good=chosen===q.answer
 const response=chat?`<div class="answers">${q.options.map((opt,n)=>{
  const sign=!answered?'':n===q.answer?'correct':n===chosen?'incorrect':''
  return btn('choose:'+n,zh(opt)+(sign?ic(sign==='correct'?'CircleCheck':'CircleX',18):''),sign,answered?'disabled':'')
 }).join('')}</div>`:tileLine(q,r,answered)
 return `<div class="exercise studio">
 <div class="row"><h2>${retry?'Review mistakes':chat?'Conversation':'Build sentences'}</h2><b>${r.i+1} / ${r.ids.length}</b></div>
 <div class="quizbar">${bar(100*r.chosen.length/r.ids.length,'Questions answered')}</div>
 ${chat?`<div class="row topic"><b>${tr(target.title,explanations[q.l][5])}</b>${!retry&&q.turn?btn('earlier','Earlier lines','link'):''}</div>${btn("listenFirst",ic(listenFirst?"EyeOff":"Ear",16)+(listenFirst?tr("Show text","បង្ហាញអត្ថបទ"):tr("Listen first","ស្ដាប់សិន")),"link listenFirst",`aria-pressed="${listenFirst}"`)}${lineBubble(q,false,true)}`:''}
 <div class="target"><small>${chat?'Your reply':'Put the words in order'}</small>${kh?`<h3>${q.km}</h3><span class="keep">${q.ren}</span>`:`<h3>${q.ren}</h3><span lang="km">${q.km}</span>`}</div>
 ${response}
 ${answered?`<div class="feedback ${good?'positive':'negative'}" role="status"><b>${good?'Correct!':chat?'Try this reply':'Model word order'}</b> ${qWhy(q)}${pyFeedback(q)}${breakdown(q.tiles)}</div>
 <div class="row tail">${btn('play:'+q.voice+'1',ic('Volume2',19)+'Listen & repeat','link')}${btn('nextQ',r.i+1===r.ids.length?'See results':chat?'Next line':'Next sentence','primary')}</div>`:''}
 <div class="studiofoot">${btn('create:'+q.mode,ic('PencilLine',16)+(chat?'Create a conversation':'Write your own sentence'),'link')}${!retry?btn('mode:grammar','Grammar','link'):''}</div>
 </div>`
}
function editTiles(action,n){
 const r=run(),q=questions[r.ids[r.i]]
 if(q?.mode!=='sentences'||r.chosen.length!==r.i)return
 const tiles=r.tiles??=[]
 if(action==='checkTiles'){
  if(tiles.length!==q.tiles.length)return
  const result=tiles.map(i=>q.tiles[i]).join('')+q.reply.slice(-1)
  const alternative=q.reply.replace(/^(我们|我|你|他)(今天|今年|明天|现在|晚上|十二点|五点前|十分钟后)/,'$2$1')
  const correct=result===q.reply||result===alternative
  if(!correct)state.draft['miss'+q.id]=result
  choose(correct?q.answer:(q.answer+1)%4)
  return
 }
 if(action==='tile'&&!tiles.includes(n))tiles.push(n)
 if(action==='untile')r.tiles=tiles.filter(i=>i!==n)
 if(action==='clearTiles')r.tiles=[]
 store();render()
}
function studioResults(){
 if(retry||page!=='study'||!['sentences','conversation'].includes(mode))return ''
 const chat=mode==='conversation'
 return `<div class="actions nextAct">${btn('create:'+mode,ic('PencilLine',16)+'Create your own','outline')}${btn(chat?'mode:quiz':'mode:conversation',chat?'Lesson quiz':'Conversation','primary')}</div>
 ${chat?`<details><summary>Listen to all six lines</summary>${sceneLines(lesson)}</details>`:''}`
}
function openComposer(k){
 const chat=k==='conversation',s=sceneBook[lesson]
 const vocab=[...new Set([...current().deck.map(i=>words[i].zh),...s.turns.flatMap(t=>t.tiles),'我','你','吗','。','？','！','，'])]
 const id=lesson+k
 openDialog(chat?'Create a conversation':'Write your own sentence',`<div class="compose">
 <p>${chat?'Write both parts. Start each speaker on a new line.':'Try the pattern below. Type or tap words to add them.'}</p>
 <b>${chat?tr(s.title,explanations[lesson][5]):tr(s.form,explanations[lesson][1])}</b>
 <textarea id="draft" aria-label="Your ${chat?'conversation':'sentence'}" data-key="${id}" rows="${chat?5:3}" maxlength="800" placeholder="${chat?'A  你好！\nB  你好！':'…'}">${esc(state.draft[id]??(chat?'A  ':''))}</textarea>
 <div class="row"><small>Private draft · autosaved</small>${chat?btn('newline','Next speaker','link'):''}</div>
 <div class="pieces">${vocab.map(w=>btn('addWord',zh(w),'chip')).join('')}</div>
 <div class="row"><small>Free practice · ungraded</small>${btn('close','Done','primary')}</div></div>`)
 const field=$('#draft')
 field.setSelectionRange(field.value.length,field.value.length)
}
function saveDraft(node){
 state.draft[node.dataset.key]=node.value
 store(true)
}
function insertWord(word){
 const input=$('#draft')
 if(input.value.length+word.length>800)return
 input.setRangeText(word,input.selectionStart,input.selectionEnd,'end')
 input.scrollTop=input.scrollHeight
 saveDraft(input)
}
document.addEventListener('input',e=>{if(e.target.id==='draft')saveDraft(e.target)})
