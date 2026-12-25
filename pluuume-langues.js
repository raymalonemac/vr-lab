/* ---------------------------------------------------------------------------
   LA MAGIE DE PLUUUME in English, Spanish, Chinese and Japanese. The French
   game (pluuume-lines.js and its recordings) is left as it is. Here: what he
   says (LINES), the questions with numbers or words in them (made by the same
   functions for the game and for tools/pluuume-voix.mjs, so that every sentence
   the game can say has its recording), and the words of the word games, which
   are each language's own. Words that are only written: tools/lang/13-pluuume.txt.
   --------------------------------------------------------------------------- */
const K = ['en', 'es', 'zh', 'ja'];
const T = s => { const out = { en: [], es: [], zh: [], ja: [] }; for (const l of s.trim().split('\n')) l.split('¦').forEach((x, i) => out[K[i]].push(x.trim())); return out; };
const SETS = {
  praise: T(`Well done! ¦ ¡Muy bien! ¦ 做得好！ ¦ よくできました！
Yes! That's exactly right! ¦ ¡Sí! ¡Eso es exactamente! ¦ 对！完全正确！ ¦ そう！大正解！
You found it! ¦ ¡Lo encontraste! ¦ 你找到了！ ¦ 見つけたね！
Great job! ¦ ¡Buen trabajo! ¦ 真厉害！ ¦ すごいね！
Magnificent! ¦ ¡Magnífico! ¦ 太漂亮了！ ¦ すばらしい！
Now that's magic! ¦ ¡Eso sí que es magia! ¦ 这就是魔法！ ¦ これぞ魔法だね！
The elves are dancing with joy! ¦ ¡Los duendes bailan de alegría! ¦ 小精灵高兴得跳舞了！ ¦ 妖精たちが喜んで踊ってるよ！
Your head is full of stars! ¦ ¡Tienes la cabeza llena de estrellas! ¦ 你的脑袋里全是星星！ ¦ きみの頭は星でいっぱいだね！
I knew you would find it! ¦ ¡Sabía que lo encontrarías! ¦ 我就知道你能找到！ ¦ きっとできると思ってたよ！
Wow, so quick! ¦ ¡Guau, qué rapidez! ¦ 哇，好快！ ¦ わあ、はやい！
High five! ¦ ¡Choca esos cinco! ¦ 击个掌！ ¦ ハイタッチ！
Hooray! ¦ ¡Hurra! ¦ 太棒了！ ¦ やったね！`),
  streak: T(`Another one! Nothing can stop you! ¦ ¡Otra más! ¡Nada te detiene! ¦ 又对了！谁也挡不住你！ ¦ また正解！もう止まらないね！
What a streak! ¦ ¡Qué racha! ¦ 连续答对，真棒！ ¦ 連続正解だね！
You are on fire! ¦ ¡Estás en racha! ¦ 你太厉害了！ ¦ 絶好調だね！
One star after another! ¦ ¡Una estrella tras otra! ¦ 一颗又一颗星星！ ¦ 星がどんどんふえるよ！`),
  after_try: T(`You kept trying, and you did it! ¦ ¡Seguiste intentando y lo lograste! ¦ 你坚持尝试，成功了！ ¦ あきらめないで、できたね！
Bravo for not giving up! ¦ ¡Bravo por no rendirte! ¦ 没有放弃，真棒！ ¦ がんばったね、えらい！
There it is! You got it! ¦ ¡Ahí está! ¡Lo tienes! ¦ 就是它！你答对了！ ¦ それだよ！できたね！
Trying again is how we learn! ¦ ¡Intentarlo otra vez es como se aprende! ¦ 再试一次就是学习！ ¦ もう一度やるのが、学ぶってことだよ！`),
  encourage: T(`Almost! Try again. ¦ ¡Casi! Prueba otra vez. ¦ 差一点！再试一次。 ¦ おしい！もう一度やってみよう。
Not quite. Take your time. ¦ No del todo. Tómate tu tiempo. ¦ 还不对。慢慢来。 ¦ ちょっとちがうよ。ゆっくりでいいよ。
Oops! You can do it. ¦ ¡Uy! Tú puedes. ¦ 哎呀！你可以的。 ¦ おっと！きみならできるよ。
That's all right, look again. ¦ No pasa nada, mira otra vez. ¦ 没关系，再看看。 ¦ だいじょうぶ、もう一度見てみて。
Mistakes help us grow. One more try! ¦ Los errores nos ayudan a crecer. ¡Otra vez! ¦ 错误帮我们成长。再来一次！ ¦ まちがえても平気。もう一回！`),
  hint: T(`Look, something is glowing! ¦ ¡Mira, algo brilla! ¦ 看，有东西在发光！ ¦ 見て、何か光ってるよ！
I'm lighting the way for you. ¦ Te ilumino el camino. ¦ 我给你照亮。 ¦ 光で教えてあげるね。
Follow the light! ¦ ¡Sigue la luz! ¦ 跟着光走！ ¦ 光についていって！`),
  round3: T(`Bravo! A perfect round! ¦ ¡Bravo! ¡Una ronda perfecta! ¦ 太棒了！完美的一轮！ ¦ やった！パーフェクト！
Amazing! You got everything! ¦ ¡Increíble! ¡Lo acertaste todo! ¦ 了不起！全都对了！ ¦ すごい！ぜんぶできたね！
Santa must have seen that! ¦ ¡Papá Noel seguro que lo vio! ¦ 圣诞老人一定看到了！ ¦ サンタさんもきっと見てたよ！`),
  round2: T(`Lovely round! ¦ ¡Qué buena ronda! ¦ 很棒的一轮！ ¦ いい感じだったね！
Good work, the tree is proud of you! ¦ ¡Buen trabajo, el árbol está orgulloso! ¦ 做得好，圣诞树为你骄傲！ ¦ よくがんばったね、ツリーもうれしそう！`),
  round1: T(`You finished the round, bravo! ¦ ¡Terminaste la ronda, bravo! ¦ 你完成了这一轮，真棒！ ¦ さいごまでできたね、えらい！
You tried hard, and that counts! ¦ ¡Te esforzaste, y eso cuenta! ¦ 你很努力，这最重要！ ¦ がんばったことが大事だよ！`),
  levelup: T(`You have reached the next level! ¦ ¡Has subido de nivel! ¦ 你升级了！ ¦ つぎのレベルに上がったよ！
Now it gets a little harder. You are ready! ¦ Ahora es un poco más difícil. ¡Estás listo! ¦ 现在会难一点。你准备好了！ ¦ これから少しむずかしくなるよ。きみならできる！`),
  leveldown: T(`Let's go a little more gently. ¦ Vamos un poco más suave. ¦ 我们慢一点来。 ¦ 少しゆっくりいこうね。
A little practice, and you'll be back up in no time. ¦ Un poco de práctica y volverás a subir. ¦ 练一练，很快就会再升上去。 ¦ 少し練習すれば、すぐまた上がれるよ。`),
  greet: T(`Hello! I'm so happy to see you! ¦ ¡Hola! ¡Qué alegría verte! ¦ 你好！见到你真高兴！ ¦ こんにちは！会えてうれしいよ！
You are back! Shall we play? ¦ ¡Has vuelto! ¿Jugamos? ¦ 你回来啦！我们玩吧？ ¦ おかえり！遊ぼうか？
Open a present, I'm curious! ¦ ¡Abre un regalo, tengo curiosidad! ¦ 打开一个礼物吧，我好奇！ ¦ プレゼントをあけて、わくわくするね！
The tree was waiting for you. ¦ El árbol te estaba esperando. ¦ 圣诞树在等你呢。 ¦ ツリーがきみを待ってたよ。`),
  tickle: T(`Hee hee, that tickles! ¦ ¡Ji, ji, me haces cosquillas! ¦ 嘻嘻，好痒！ ¦ ひひひ、くすぐったい！
I'm a sloth. I do everything slowly. ¦ Soy un perezoso. Lo hago todo despacio. ¦ 我是树懒，做什么都慢慢的。 ¦ ぼくはナマケモノ。なんでもゆっくりだよ。
Oh! You woke me up! ¦ ¡Oh! ¡Me despertaste! ¦ 哦！你把我叫醒了！ ¦ あっ！起こされちゃった！
My wand is full of stars. ¦ Mi varita está llena de estrellas. ¦ 我的魔杖里全是星星。 ¦ ぼくのつえは星でいっぱいだよ。
Do you want a hug? ¦ ¿Quieres un abrazo? ¦ 要抱抱吗？ ¦ ぎゅーってする？`),
  abby: T(`Woof! Abby says hello! ¦ ¡Guau! ¡Abby te saluda! ¦ 汪！Abby 向你问好！ ¦ ワン！アビーがこんにちはって！
Abby is wagging her tail! ¦ ¡Abby mueve la cola! ¦ Abby 在摇尾巴！ ¦ アビーがしっぽをふってるよ！
Woof! Abby is proud of you! ¦ ¡Guau! ¡Abby está orgullosa de ti! ¦ 汪！Abby 为你骄傲！ ¦ ワン！アビーもうれしそう！
Abby would like a biscuit. ¦ Abby quiere una galleta. ¦ Abby 想吃饼干。 ¦ アビーはクッキーがほしいみたい。`) };

/* numbers, in up to two pieces (hundreds, then the rest) */
const H_ES = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'], Z = '零一二三四五六七八九';
const zh = n => n < 10 ? Z[n] : n < 20 ? '十' + (n > 10 ? Z[n - 10] : '') : Z[Math.floor(n / 10)] + '十' + (n % 10 ? Z[n % 10] : '');
const JA = ['ゼロ', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'], ja = n => n < 10 ? JA[n] : (n < 20 ? '' : JA[Math.floor(n / 10)]) + 'じゅう' + (n % 10 ? JA[n % 10] : ''), JH = ['', 'ひゃく', 'にひゃく', 'さんびゃく', 'よんひゃく', 'ごひゃく', 'ろっぴゃく', 'ななひゃく', 'はっぴゃく', 'きゅうひゃく'];
const EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], TE = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const ES = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'], TS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const U = { en: n => n < 20 ? EN[n] : TE[Math.floor(n / 10)] + (n % 10 ? '-' + EN[n % 10] : ''), es: n => n < 30 ? ES[n] : TS[Math.floor(n / 10)] + (n % 10 ? ' y ' + ES[n % 10] : ''), zh, ja };
const up = s => s.charAt(0).toUpperCase() + s.slice(1), dot = { en: '.', es: '.', zh: '。', ja: '。' };
const num = l => n => { const h = Math.floor(n / 100), r = n % 100, u = U[l]; if (!h) return [up(u(r)) + dot[l]]; if (l === 'es') return r ? [up(H_ES[h]), up(u(r)) + '.'] : [h === 1 ? 'Cien.' : up(H_ES[h]) + '.']; if (l === 'en') return r ? [up(EN[h]) + ' hundred', up(u(r)) + '.'] : [up(EN[h]) + ' hundred.']; if (l === 'ja') return r ? [JH[h], ja(r) + '。'] : [JH[h] + '。']; return r ? [Z[h] + '百', (r < 10 ? '零' + Z[r] : r < 20 ? '一' + zh(r) : zh(r)) + '。'] : [Z[h] + '百。']; };

/* the things that are counted, in the game's own order (its French plurals are the keys) */
const THINGS = { tasses: ['mugs', 'tazas', '杯子', 'カップ'], cadeaux: ['presents', 'regalos', '礼物', 'プレゼント'], sapins: ['Christmas trees', 'árboles', '圣诞树', 'ツリー'], étoiles: ['stars', 'estrellas', '星星', '星'], biscuits: ['cookies', 'galletas', '饼干', 'クッキー'], rennes: ['reindeer', 'renos', '驯鹿', 'トナカイ'], cloches: ['bells', 'campanas', '铃铛', 'すず'], bonbons: ['sweets', 'caramelos', '糖果', 'キャンディー'], flocons: ['snowflakes', 'copos', '雪花', '雪の結晶'], chaussettes: ['socks', 'calcetines', '袜子', 'くつ下'], 'bonshommes de neige': ['snowmen', 'muñecos de nieve', '雪人', '雪だるま'] };
const FE = new Set(['tazas', 'estrellas', 'galletas', 'campanas']);
const S = {
  en: { find: p => `Find all the ${p} around you, and touch them. We count together!`, howmany: p => `How many ${p} did you put in the box?`, plus: (a, b) => `How much is ${EN[a] || U.en(a)} plus ${U.en(b)}?`, makes: n => `That makes ${U.en(n)}!`, look: p => `Look at the ${p}! They are coming together.`, there: a => `There are ${U.en(a)}. Oh! Here comes Abby!`, ate: b => `Yum! Abby ate ${U.en(b)}!`, left: 'How many are left?',
    globe: 'Look in the snow globe! Catch all the letters like this one:', not: 'Careful, that is another letter. Look at the board!', order: 'Listen to the word, then put the pieces on the little train, in order!', spell: 'Write this word. Put the letters on the train, in order!', missing: 'Which letter is missing? Put it on the train!', trace: 'Trace it in the frost on the window. Start at the green dot and follow the arrow!', traceL: 'Trace the letter. Start at the green dot!', mirror: 'Like in a mirror! Choose your colour, then press and draw the other half. Go over the little dots!',
    maze: n => `Abby is hungry! With your magic finger, guide her through the maze: pick up the ${U.en(n)} bones, then go to the present!`, bones: n => n === 1 ? 'One bone is still missing for Abby!' : `${up(U.en(n))} bones are still missing for Abby!`, thanks: 'Woof! Thank you, you found my present!', total: ['How many slices is the cake cut into?', 'How many pieces is the chocolate bar cut into?'], pink: 'How many slices are pink?', color: { 2: 'Colour one half!', 3: 'Colour one third!', 4: 'Colour one quarter!' }, over: 'Oops, that is too many! Touch a slice to take it off.', which: { 2: 'Which cake shows one half? One slice out of two.', 3: 'Which cake shows one third? One slice out of three.', 4: 'Which cake shows one quarter? One slice out of four.' },
    write: 'Listen, and write this number:', again: 'Almost! Listen again:', stars: n => n === 1 ? 'You won one star!' : `You won ${U.en(n)} stars!`, ball: 'Look at your new bauble on the tree!', sleeps: 'sleeps until Christmas!', xmas: 'It is Christmas!', coins: 'coins in the jar!', mug: 'What a pretty mug!' },
  es: { find: p => `Encuentra ${FE.has(p) ? 'todas las' : 'todos los'} ${p} a tu alrededor y tócal${FE.has(p) ? 'a' : 'o'}s. ¡Contamos juntos!`, howmany: p => `¿Cuánt${FE.has(p) ? 'a' : 'o'}s ${p} pusiste en la caja?`, plus: (a, b) => `¿Cuánto es ${U.es(a)} más ${U.es(b)}?`, makes: n => `¡Son ${U.es(n)}!`, look: p => `¡Mira ${FE.has(p) ? 'las' : 'los'} ${p}! Se juntan.`, there: a => `Hay ${U.es(a)}. ¡Oh! ¡Aquí viene Abby!`, ate: b => `¡Ñam! ¡Abby se comió ${U.es(b)}!`, left: '¿Cuántos quedan?',
    globe: '¡Mira en la bola de nieve! Atrapa todas las letras como esta:', not: 'Cuidado, esa es otra letra. ¡Mira el tablero!', order: 'Escucha la palabra y pon las sílabas en el trenecito, en orden.', spell: 'Escribe esta palabra. Pon las letras en el tren, en orden.', missing: '¿Qué letra falta? ¡Ponla en el tren!', trace: 'Trázalo en la escarcha de la ventana. Empieza en el punto verde y sigue la flecha.', traceL: 'Traza la letra. ¡Empieza en el punto verde!', mirror: '¡Como en un espejo! Elige tu color, pulsa y dibuja la otra mitad. Pasa por los puntitos.',
    maze: n => `¡Abby tiene hambre! Con tu dedo mágico, guíala por el laberinto: recoge los ${U.es(n)} huesos y luego ve al regalo.`, bones: n => n === 1 ? '¡Todavía falta un hueso para Abby!' : `¡Todavía faltan ${U.es(n)} huesos para Abby!`, thanks: '¡Guau! ¡Gracias, encontraste mi regalo!', total: ['¿En cuántas partes está cortado el pastel?', '¿En cuántas partes está cortada la tableta de chocolate?'], pink: '¿Cuántas partes son rosas?', color: { 2: '¡Colorea la mitad!', 3: '¡Colorea un tercio!', 4: '¡Colorea un cuarto!' }, over: '¡Uy, son demasiadas! Toca una parte para quitarla.', which: { 2: '¿Qué pastel muestra la mitad? Una parte de dos.', 3: '¿Qué pastel muestra un tercio? Una parte de tres.', 4: '¿Qué pastel muestra un cuarto? Una parte de cuatro.' },
    write: 'Escucha y escribe este número:', again: '¡Casi! Escucha otra vez:', stars: n => n === 1 ? '¡Ganaste una estrella!' : `¡Ganaste ${U.es(n)} estrellas!`, ball: '¡Mira tu nueva bola en el árbol!', sleeps: 'noches para Navidad.', xmas: '¡Es Navidad!', coins: 'monedas en el frasco.', mug: '¡Qué taza tan bonita!' },
  zh: { find: p => `找到你周围所有的${p}，碰一碰它们。我们一起数！`, howmany: p => `你放了多少个${p}到盒子里？`, plus: (a, b) => `${zh(a)}加${zh(b)}等于多少？`, makes: n => `一共是${zh(n)}！`, look: p => `看这些${p}！它们合在一起了。`, there: a => `这里有${a === 2 ? '两' : zh(a)}个。哦！Abby 来了！`, ate: b => `好吃！Abby 吃掉了${b === 2 ? '两' : zh(b)}个！`, left: '还剩几个？',
    globe: '看水晶雪球！抓住所有和这个一样的：', not: '小心，那是另一个。看看黑板！', order: '听这个词，然后按顺序把字放上小火车！', spell: '写出这个词。按顺序放上小火车！', missing: '缺了哪一个？把它放上火车！', trace: '在窗户的霜上描出来。从绿点开始，跟着箭头走！', traceL: '描这个字母。从绿点开始！', mirror: '像照镜子一样！选一个颜色，按住画出另一半。经过小圆点！',
    maze: n => `Abby 饿了！用你的魔法手指带她走迷宫：捡起${n === 2 ? '两' : zh(n)}根骨头，再走到礼物那里！`, bones: n => `Abby 还差${n === 2 ? '两' : zh(n)}根骨头！`, thanks: '汪！谢谢你，你找到了我的礼物！', total: ['蛋糕切成了几块？', '巧克力分成了几块？'], pink: '有几块是粉色的？', color: { 2: '涂满二分之一！', 3: '涂满三分之一！', 4: '涂满四分之一！' }, over: '哎呀，太多了！点一块把它去掉。', which: { 2: '哪个蛋糕是二分之一？两块里的一块。', 3: '哪个蛋糕是三分之一？三块里的一块。', 4: '哪个蛋糕是四分之一？四块里的一块。' },
    write: '听一听，写出这个数字：', again: '差一点！再听一次：', stars: n => `你赢得了${n === 2 ? '两' : zh(n)}颗星！`, ball: '看看树上你的新彩球！', sleeps: '个晚上就到圣诞节了！', xmas: '圣诞节到了！', coins: '枚硬币在罐子里！', mug: '多漂亮的杯子！' },
  ja: { find: p => `まわりにある${p}をぜんぶ見つけて、さわってね。いっしょに数えよう！`, howmany: p => `箱に${p}をいくつ入れたかな？`, plus: (a, b) => `${ja(a)}たす${ja(b)}はいくつ？`, makes: n => `${ja(n)}になるよ！`, look: p => `${p}を見て！いっしょになるよ。`, there: a => `${ja(a)}こあるよ。あっ！アビーが来た！`, ate: b => `もぐもぐ！アビーが${ja(b)}こ食べちゃった！`, left: 'のこりはいくつ？',
    globe: 'スノードームを見て！これと同じ文字をぜんぶつかまえてね：', not: 'それはちがう文字だよ。ボードを見てね！', order: 'ことばを聞いて、じゅんばんに汽車にのせてね！', spell: 'このことばを書こう。文字をじゅんばんに汽車にのせてね！', missing: 'たりない文字はどれ？汽車にのせてね！', trace: '窓の霜をなぞってね。緑の点からはじめて、やじるしについていって！', traceL: '文字をなぞってね。緑の点からスタート！', mirror: '鏡みたいに！色をえらんで、おしながら反対がわをかいてね。小さな点を通ってね！',
    maze: n => `アビーはおなかがぺこぺこ！魔法の指で迷路をあんないして、骨を${ja(n)}こひろって、プレゼントまで行こう！`, bones: n => `アビーの骨があと${ja(n)}こたりないよ！`, thanks: 'ワン！ありがとう、プレゼントを見つけてくれたね！', total: ['ケーキはいくつに切れているかな？', 'チョコはいくつに分かれているかな？'], pink: 'ピンクはいくつあるかな？', color: { 2: '半分をぬってね！', 3: '三分の一をぬってね！', 4: '四分の一をぬってね！' }, over: 'おっと、多すぎるよ！さわると消せるよ。', which: { 2: '半分のケーキはどれ？ふたつのうちのひとつ。', 3: '三分の一のケーキはどれ？みっつのうちのひとつ。', 4: '四分の一のケーキはどれ？よっつのうちのひとつ。' },
    write: 'よく聞いて、この数を書いてね：', again: 'おしい！もう一度聞いてね：', stars: n => `星を${ja(n)}こもらったよ！`, ball: 'ツリーの新しいかざりを見て！', sleeps: 'かい寝たらクリスマス！', xmas: 'クリスマスだよ！', coins: 'まいのコインが入ってるよ！', mug: 'かわいいカップだね！' } };

/* the words of the word games: [word, its pieces, picture] */
const w = s => s.trim().split(/\s*;\s*/).map(x => { const [a, b, c] = x.split(/\s*,\s*/); return c ? [a, b, c] : [a, b]; });
const WORDS = {
  en: { mnemo: { b: ['⚽', 'ball', 'b'], d: ['🐶', 'dog', 'd'], p: ['🐷', 'pig', 'p'], q: ['👸', 'queen', 'q'], m: ['🌙', 'moon', 'm'], n: ['👃', 'nose', 'n'] },
    syl1: w('candy, can|dy, 🍬; rabbit, rab|bit, 🐰; cookie, cook|ie, 🍪; present, pres|ent, 🎁; reindeer, rein|deer, 🦌; mitten, mit|ten, 🧤; snowman, snow|man, ⛄; candle, can|dle, 🕯️; penguin, pen|guin, 🐧; tiger, ti|ger, 🐯; robot, ro|bot, 🤖; apple, ap|ple, 🍎'), syl2: w('banana, ba|na|na, 🍌; butterfly, but|ter|fly, 🦋; chocolate, choc|o|late, 🍫; dinosaur, di|no|saur, 🦕; elephant, el|e|phant, 🐘; gingerbread, gin|ger|bread, 🍪; umbrella, um|brel|la, ☂️; strawberry, straw|ber|ry, 🍓'),
    short: w('moon, 🌙; bear, 🧸; king, 👑; milk, 🥛; bowl, 🥣; boot, 👢; bread, 🍞; apple, 🍎; tree, 🎄; snow, ❄️; star, ⭐; bell, 🔔; cake, 🎂; duck, 🦆'), long: w('candle, 🕯️; cookie, 🍪; mitten, 🧤; present, 🎁; rabbit, 🐰; penguin, 🐧; snowman, ⛄; biscuit, 🍪; dragon, 🐉; rocket, 🚀; banana, 🍌; pumpkin, 🎃'),
    letters: { a: ['😇', 'angel'], b: ['⚽', 'ball'], c: ['🎂', 'cake'], d: ['🐶', 'dog'], e: ['🧝', 'elf'], i: ['🧊', 'ice'], l: ['🍋', 'lemon'], m: ['🌙', 'moon'], n: ['👃', 'nose'], o: ['🍊', 'orange'], p: ['🐷', 'pig'], q: ['👸', 'queen'], s: ['⭐', 'star'], t: ['🌳', 'tree'], u: ['☂️', 'umbrella'] }, pool: 'aeioulrstnmbdp', sets: [['b', 'd', 'b', 'd', 'p', 'q'], ['b', 'd', 'p', 'q'], ['b', 'd', 'p', 'q', 'm', 'n']] },
  es: { mnemo: { b: ['👢', 'bota', 'b'], d: ['🎲', 'dado', 'd'], p: ['🦆', 'pato', 'p'], q: ['🧀', 'queso', 'q'], m: ['✋', 'mano', 'm'], n: ['☁️', 'nube', 'n'] },
    syl1: w('gato, ga|to, 🐱; luna, lu|na, 🌙; pino, pi|no, 🎄; nieve, nie|ve, ❄️; regalo, re|ga|lo, 🎁; dulce, dul|ce, 🍬; vela, ve|la, 🕯️; reno, re|no, 🦌; taza, ta|za, ☕; bota, bo|ta, 👢; oso, o|so, 🧸; pato, pa|to, 🦆'), syl2: w('estrella, es|tre|lla, ⭐; campana, cam|pa|na, 🔔; galleta, ga|lle|ta, 🍪; trineo, tri|ne|o, 🛷; mariposa, ma|ri|po|sa, 🦋; chocolate, cho|co|la|te, 🍫; manzana, man|za|na, 🍎; bufanda, bu|fan|da, 🧣'),
    short: w('luna, 🌙; oso, 🧸; rey, 👑; pan, 🍞; bota, 👢; pino, 🎄; pato, 🦆; gato, 🐱; hada, 🧚; reno, 🦌; vela, 🕯️; dado, 🎲; sol, ☀️; mano, ✋'), long: w('regalo, 🎁; nieve, ❄️; estrella, ⭐; campana, 🔔; galleta, 🍪; sombrero, 🎩; duende, 🧝; trineo, 🛷; manzana, 🍎; caramelo, 🍬; queso, 🧀; dragón, 🐉'),
    letters: { a: ['😇', 'ángel'], b: ['👢', 'bota'], c: ['🏠', 'casa'], d: ['🎲', 'dado'], e: ['⭐', 'estrella'], i: ['🏝️', 'isla'], l: ['🌙', 'luna'], m: ['✋', 'mano'], n: ['☁️', 'nube'], o: ['🧸', 'oso'], p: ['🦆', 'pato'], q: ['🧀', 'queso'], s: ['☀️', 'sol'], t: ['☕', 'taza'], u: ['🍇', 'uva'] }, pool: 'aeioulrstnmbdp', sets: [['b', 'd', 'b', 'd', 'p', 'q'], ['b', 'd', 'p', 'q'], ['b', 'd', 'p', 'q', 'm', 'n']] },
  zh: { mnemo: { 大: ['🐘', '大象', '大'], 太: ['☀️', '太阳', '太'], 人: ['🧍', '人', '人'], 入: ['🚪', '入口', '入'], 日: ['📅', '日历', '日'], 目: ['👁️', '目光', '目'] },
    syl1: w('月亮, 月|亮, 🌙; 星星, 星|星, ⭐; 礼物, 礼|物, 🎁; 饼干, 饼|干, 🍪; 雪人, 雪|人, ⛄; 苹果, 苹|果, 🍎; 帽子, 帽|子, 🎩; 小狗, 小|狗, 🐶; 面包, 面|包, 🍞; 蛋糕, 蛋|糕, 🎂; 火车, 火|车, 🚂; 蝴蝶, 蝴|蝶, 🦋'), syl2: w('圣诞树, 圣|诞|树, 🎄; 巧克力, 巧|克|力, 🍫; 冰淇淋, 冰|淇|淋, 🍦; 长颈鹿, 长|颈|鹿, 🦒; 向日葵, 向|日|葵, 🌻; 圣诞老人, 圣|诞|老|人, 🎅; 大象, 大|象, 🐘; 机器人, 机|器|人, 🤖'),
    short: w('月亮, 🌙; 雪花, ❄️; 太阳, ☀️; 小鸟, 🐦; 牛奶, 🥛; 面包, 🍞; 苹果, 🍎; 国王, 👑; 房子, 🏠; 小鱼, 🐟; 花朵, 🌸; 雨伞, ☂️; 铃铛, 🔔; 仙女, 🧚'), long: w('圣诞树, 🎄; 巧克力, 🍫; 机器人, 🤖; 冰淇淋, 🍦; 长颈鹿, 🦒; 向日葵, 🌻; 小火车, 🚂; 生日蛋糕, 🎂; 圣诞老人, 🎅; 自行车, 🚲; 小精灵, 🧝; 棒棒糖, 🍭'),
    letters: { a: ['🍎', 'a'], b: ['⚽', 'b'], c: ['🎂', 'c'], d: ['🐶', 'd'], e: ['🦢', 'e'], i: ['👕', 'i'], l: ['🌙', 'l'], m: ['🐱', 'm'], n: ['🐮', 'n'], o: ['⭕', 'o'], p: ['🍇', 'p'], q: ['🎈', 'q'], s: ['🌳', 's'], t: ['🍬', 't'], u: ['🐟', 'u'] }, pool: '大小天火水木日月山田人口手心', sets: [['大', '太', '大', '太', '人', '入'], ['大', '太', '人', '入'], ['大', '太', '人', '入', '日', '目']] },
  ja: { mnemo: { さ: ['🐟', 'さかな', 'さ'], ち: ['🧀', 'ちーず', 'ち'], は: ['🌸', 'はな', 'は'], ほ: ['⭐', 'ほし', 'ほ'], ね: ['🐱', 'ねこ', 'ね'], れ: ['🍋', 'れもん', 'れ'] },
    syl1: w('ゆき, ゆ|き, ❄️; ほし, ほ|し, ⭐; つき, つ|き, 🌙; くま, く|ま, 🧸; いぬ, い|ぬ, 🐶; ねこ, ね|こ, 🐱; すず, す|ず, 🔔; はな, は|な, 🌸; うみ, う|み, 🌊; かさ, か|さ, ☂️; とり, と|り, 🐦; ぱん, ぱ|ん, 🍞'), syl2: w('りんご, り|ん|ご, 🍎; さかな, さ|か|な, 🐟; ぼうし, ぼ|う|し, 🎩; くるま, く|る|ま, 🚗; うさぎ, う|さ|ぎ, 🐰; ながぐつ, な|が|ぐ|つ, 👢; ろうそく, ろ|う|そ|く, 🕯️; ゆきだるま, ゆ|き|だ|る|ま, ⛄'),
    short: w('ほし, ⭐; つき, 🌙; ゆき, ❄️; くま, 🧸; ねこ, 🐱; いぬ, 🐶; すず, 🔔; はな, 🌸; とり, 🐦; かさ, ☂️; さかな, 🐟; りんご, 🍎; うさぎ, 🐰; くるま, 🚗'), long: w('ながぐつ, 👢; ろうそく, 🕯️; おうさま, 👑; にわとり, 🐔; ひまわり, 🌻; たいよう, ☀️; ひこうき, ✈️; ゆきだるま, ⛄; おにぎり, 🍙; てぶくろ, 🧤; ふくろう, 🦉; くつした, 🧦'),
    letters: { a: ['🍎', 'a'], b: ['⚽', 'b'], c: ['🎂', 'c'], d: ['🐶', 'd'], e: ['🥚', 'e'], i: ['🧊', 'i'], l: ['🍋', 'l'], m: ['🌙', 'm'], n: ['👃', 'n'], o: ['🍊', 'o'], p: ['🐷', 'p'], q: ['👸', 'q'], s: ['⭐', 's'], t: ['🌳', 't'], u: ['☂️', 'u'] }, pool: 'あいうえおかきくけこさしすせそたちつてとなにぬねの', sets: [['さ', 'ち', 'さ', 'ち', 'は', 'ほ'], ['さ', 'ち', 'は', 'ほ'], ['さ', 'ち', 'は', 'ほ', 'ね', 'れ']] } };

/* everything for one language; null in French */
export function pluuumeIn(l) { const i = K.indexOf(l); if (i < 0) return null; const lines = {}; for (const k in SETS) lines[k] = SETS[k][l]; return { l, lines, S: S[l], num: num(l), thing: pl => THINGS[pl][i], W: WORDS[l] }; }
/* every sentence the game can say in that language, the shortest way round: for the recordings */
export function allOf(l) { const p = pluuumeIn(l); if (!p) return null; const out = new Set(), add = s => [].concat(s).forEach(x => out.add(x)); for (const k in p.lines) add(p.lines[k]); const Q = p.S; for (const k in Q) if (typeof Q[k] === 'string') add(Q[k]); add(Q.total); add(Object.values(Q.color)); add(Object.values(Q.which));
  for (const t of Object.keys(THINGS)) { const x = p.thing(t); add([Q.find(x), Q.howmany(x), Q.look(x)]); } for (let n = 0; n <= 30; n++) add(Q.makes(n)); for (let n = 3; n <= 20; n++) add(Q.there(n)); for (let n = 1; n <= 9; n++) add(Q.ate(n)); for (let n = 1; n <= 8; n++) { add(Q.maze(n)); add(Q.bones(n)); } for (let n = 1; n <= 3; n++) add(Q.stars(n));
  for (let n = 0; n <= 999; n++) if (n < 100 || n % 100 < 20) add(p.num(n)); for (let a = 1; a <= 15; a++) for (let b = 1; a + b <= 20; b++) if ((a < 10 && b < 10 && a + b <= 10) || a >= 5) add(Q.plus(a, b));
  const W = p.W; for (const k of ['syl1', 'syl2', 'short', 'long']) for (const x of W[k]) { add(x[0]); } for (const [, x] of [...Object.values(W.mnemo), ...Object.values(W.letters)]) add(x); for (const k in W.letters) add(k); for (const k in W.mnemo) add(k); return [...out]; }
