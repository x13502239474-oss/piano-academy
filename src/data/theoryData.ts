import type { LessonItem } from '../types';

export const THEORY_LESSONS: LessonItem[] = [
  {
    id: 'theory-1',
    category: 'theory',
    chapterNumber: 1,
    chapterLabel: '乐理 · 第一部分',
    title: '认识五线谱',
    subtitle: '把高低音符映射到五条线、四个间与钢琴键盘上',
    durationMinutes: 9,
    difficulty: '入门',
    objectives: [
      '掌握五条线与四个间“自下而上”的数法',
      '认识高音谱号（G谱号）与低音谱号（F谱号）的锚点音',
      '理解中央 C 与加线读谱技巧，建立“看谱找键”的直觉',
    ],
    blocks: [
      {
        heading: '1.1 五条线、四个间与“越往上音越高”',
        paragraphs: [
          '五线谱其实是一张极其直观的“声音高度坐标图”：音符画得越靠上，琴键越往右（声音越高）；音符画得越靠下，琴键越往左（声音越低）。',
          '数线和间永远遵守一个铁律：**从下往上数**——最底下一条叫“第一线”，最上面叫“第五线”；线与线之间的空隙叫“间”，从下往上依次是第一间到第四间。音符沿着“线 → 间 → 线 → 间”逐级攀升，每走一步就对应钢琴上紧邻的下一个白键！',
        ],
        staffExample: {
          clef: 'treble',
          notes: [
            { midi: 60, duration: 'q', label: 'C4(下加一线)' },
            { midi: 62, duration: 'q', label: 'D4' },
            { midi: 64, duration: 'q', label: 'E4(一线)' },
            { midi: 65, duration: 'q', label: 'F4(一间)' },
            { midi: 67, duration: 'q', label: 'G4(二线)' },
            { midi: 69, duration: 'q', label: 'A4(二间)' },
            { midi: 71, duration: 'q', label: 'B4(三线)' },
            { midi: 72, duration: 'q', label: 'C5(三间)' },
          ],
          caption: '点击谱上任意音符即可试听：观察音符如何沿线、间逐级上行',
        },
      },
      {
        heading: '1.2 高音谱号、低音谱号与中央 C 桥梁',
        paragraphs: [
          '钢琴音域太宽，单独 5 条线装不下，所以钢琴谱使用“大谱表”：上面一行带高音谱号（通常由右手弹奏），下面一行带低音谱号（通常由左手弹奏），左侧用花括号连成一体。',
        ],
        bulletPoints: [
          {
            term: '高音谱号（G 谱号 𝄞）',
            detail: '画图起点绕在第二线上，直接锁定第二线就是中央 C 上方的 G4（Sol）。高音谱表“间上的音”从下往上拼起来恰好是英文单词 F-A-C-E（脸）！',
          },
          {
            term: '低音谱号（F 谱号 𝄢）',
            detail: '右侧两个圆点上下夹住第四线，直接锁定第四线是中央 C 下方的 F3（低音 Fa）。低音谱表四个间从下往上对应 A-C-E-G。',
          },
          {
            term: '加线与中央 C',
            detail: '当音高超出五条线范围时，可以临时添画短短的小横线，叫做“加线”。中央 C（C4）恰好位于高音谱表“下加一线”，同时也等于低音谱表“上加一线”——它就像连接上下两行谱表的桥梁！',
          },
        ],
        staffExample: {
          clef: 'bass',
          notes: [
            { midi: 48, duration: 'q', label: 'C3(二间)' },
            { midi: 50, duration: 'q', label: 'D3(三线)' },
            { midi: 52, duration: 'q', label: 'E3(三间)' },
            { midi: 53, duration: 'q', label: 'F3(四线)' },
            { midi: 55, duration: 'q', label: 'G3(四间)' },
            { midi: 57, duration: 'q', label: 'A3(五线)' },
            { midi: 59, duration: 'q', label: 'B3' },
            { midi: 60, duration: 'q', label: 'C4(上加一线)' },
          ],
          caption: '低音谱表常用音域 C3–C4：记住四线是 F3、二间是 C3，识谱提速一倍',
        },
        interactiveKeyboard: {
          startMidi: 48,
          endMidi: 72,
          highlightMidis: [60],
          secondaryMidis: [53, 67],
          caption: '黄金三锚点：蓝色 F3（低音四线）— 金色 C4（中央C）— 蓝色 G4（高音二线）',
          playSequenceOnHint: true,
        },
      },
    ],
    summary: [
      '五线谱自下而上数 1–5 线、1–4 间，音符位置越高，琴键越靠右。',
      '高音谱号定位第二线为 G4，间上音符为 F-A-C-E；低音谱号两点夹住第四线为 F3。',
      '中央 C（C4）位于高音谱表下加一线，也是低音谱表上加一线。',
    ],
    quiz: [
      {
        id: 't1-q1',
        prompt: '在高音谱表中，第一间、第二间、第三间、第四间的音符从下往上依次是？',
        options: ['C - D - E - F', 'F - A - C - E', 'E - G - B - D', 'A - C - E - G'],
        correctIndex: 1,
        explanation: '高音谱表四个间由下至上正好组成英文单词 FACE，是非常经典的快速识谱口诀。',
      },
      {
        id: 't1-q2',
        prompt: '低音谱号（F 谱号）右侧两个小圆点上下夹住的是哪一条线，它代表什么音？',
        options: ['第二线，G4', '第四线，F3', '第一线，C3', '第三线，C4'],
        correctIndex: 1,
        explanation: '低音谱号又称 F 谱号，两点紧夹第四线，直接确定第四线为 F3。',
      },
    ],
  },
  {
    id: 'theory-2',
    category: 'theory',
    chapterNumber: 2,
    chapterLabel: '乐理 · 第二部分',
    title: '认识音符与时值',
    subtitle: '全音符到十六分音符、附点音符、延音线与连音线',
    durationMinutes: 8,
    difficulty: '入门',
    objectives: [
      '掌握全、二分、四分、八分、十六分音符的写法与拍数比例',
      '学会计算附点音符的实际时值',
      '准确分辨外观相似但作用完全不同的延音线与连音线',
    ],
    blocks: [
      {
        heading: '2.1 音符的长短：二分法比例关系',
        paragraphs: [
          '音符在五线谱上的“上下位置”决定弹哪个键，而音符的“长相（空心还是实心、有没有符干和符尾）”则决定这个音要按住多长时间（时值）。',
          '所有基础音符遵循干净的 2 倍递减规律：1 个全音符 = 2 个二分音符 = 4 个四分音符 = 8 个八分音符 = 16 个十六分音符。在最常见的 4/4 拍中，以四分音符为 1 拍来数：',
        ],
        illustration: 'note-values',
        staffExample: {
          clef: 'treble',
          notes: [
            { midi: 60, duration: 'w', label: '全(4拍)' },
            { midi: 64, duration: 'h', label: '二分(2拍)' },
            { midi: 67, duration: 'q', label: '四分(1拍)' },
            { midi: 72, duration: '8', label: '八分(半拍)' },
          ],
          caption: '观察符头（空心/实心）、符干与符尾的变化',
        },
        audioDemos: [
          {
            label: '试听时值长短：二分(2拍) → 四分(1拍) → 连续八分(半拍)',
            description: '感受同样音高下，不同时值带来的疏密节奏感',
            notes: [60, 60, 64, 64, 67, 67, 67, 67],
            mode: 'sequence',
            tempoMs: 360,
          },
        ],
      },
      {
        heading: '2.2 附点音符、延音线与连音线',
        paragraphs: [
          '除了整齐的 1 拍、2 拍、4 拍，音乐中还常出现 3 拍或 1.5 拍，这时就要请出附点和弧线记号：',
        ],
        bulletPoints: [
          {
            term: '附点音符（音符右侧的小圆点）',
            detail: '规则极其简单：加在任何音符右边的附点，都等于延长该音符本身时值的一半！例如：二分音符（2 拍）加附点 = 2 + 1 = 3 拍；四分音符（1 拍）加附点 = 1 + 0.5 = 1.5 拍。',
          },
          {
            term: '延音线（Tie，连接相同音高）',
            detail: '一条弧线连接两个完全相同音高的音符时，只弹第一个音，手指按住把两个音的拍数合并保持，第二个音不要重复再按！',
          },
          {
            term: '连音线（Slur，连接不同音高）',
            detail: '一条弧线罩在几个不同音高的音符上方或下方时，表示“连奏（Legato）”——要求音与音之间无缝衔接、圆润歌唱，像拉小提琴一弓拉完一样不要断开。',
          },
        ],
        tip: '一眼分清延音线和连音线的方法：只看弧线两端的音高是不是同一个音！相同音高 = 延音线（合成一个长音只弹一次）；不同音高 = 连音线（圆滑连贯地依次弹奏）。',
      },
    ],
    summary: [
      '以四分音符为 1 拍计：全音符 4 拍、二分 2 拍、四分 1 拍、八分 0.5 拍、十六分 0.25 拍。',
      '附点 = 增加原音符时值的一半（如附点二分音符 = 3 拍）。',
      '相同音高的弧线是延音线（时值相加只弹一次）；不同音高的弧线是连音线（圆润连奏）。',
    ],
    quiz: [
      {
        id: 't2-q1',
        prompt: '在 4/4 拍中，一个“附点二分音符”一共占几拍？',
        options: ['2 拍', '2.5 拍', '3 拍', '4 拍'],
        correctIndex: 2,
        explanation: '二分音符为 2 拍，附点延长其一半（1 拍），所以 2 + 1 = 3 拍。',
      },
      {
        id: 't2-q2',
        prompt: '一条弧线连接着相邻的两个 C4 音符，演奏时应该怎么做？',
        options: [
          '快速连续弹两次 C4',
          '只弹第一个 C4，并按住保持两个音符的总时值',
          '跳过不弹',
          '同时用双手弹奏',
        ],
        correctIndex: 1,
        explanation: '连接相同音高的弧线是延音线（Tie），只需弹奏第一个音并保持合并后的拍数。',
      },
    ],
  },
  {
    id: 'theory-3',
    category: 'theory',
    chapterNumber: 3,
    chapterLabel: '乐理 · 第三部分',
    title: '休止符：音乐中的呼吸',
    subtitle: '掌握五种常见休止符的形状、时值与精准默数方法',
    durationMinutes: 6,
    difficulty: '入门',
    objectives: [
      '认识全休止符到十六分休止符的五线谱记号',
      '区分极易混淆的全休止符与二分休止符',
      '在演奏中学会“停手但不停拍”的默数习惯',
    ],
    blocks: [
      {
        heading: '3.1 休止不是“发呆”，而是有拍数的静默',
        paragraphs: [
          '好的音乐就像讲话一样需要停顿和换气。五线谱里用来标记“此时不发声，但拍子依然在走”的符号叫做休止符（Rest）。每种音符都有一个时值完全对应的休止符：',
        ],
        illustration: 'rests-chart',
      },
      {
        heading: '3.2 妙记易混点：全休止 vs 二分休止',
        paragraphs: [
          '全休止符和二分休止符都是一个实心小长方形，初学者最容易搞反。记住这个生活画面就不会错：',
        ],
        bulletPoints: [
          {
            term: '全休止符（4 拍 / 整小节休止）',
            detail: '它比较“重”（4 拍），所以倒挂在第四线的下面！只要某一整小节完全不弹，无论几拍子都会记一个全休止符。',
          },
          {
            term: '二分休止符（2 拍）',
            detail: '它比较“轻”（2 拍），所以稳稳坐在第三线的上面，像一顶正着放的黑色礼帽。',
          },
          {
            term: '演奏要点',
            detail: '遇到休止符时，手指必须真正抬离琴键（同时抬起延音踏板）让声音彻底停下，嘴里或心里继续稳稳数完拍子，千万不要抢拍提前进入下一个音。',
          },
        ],
        staffExample: {
          clef: 'treble',
          notes: [
            { midi: 60, duration: 'q', label: '弹(1)' },
            { midi: 60, duration: 'q', isRest: true, label: '休(2)' },
            { midi: 64, duration: 'q', label: '弹(3)' },
            { midi: 64, duration: 'q', isRest: true, label: '休(4)' },
          ],
          caption: '四分音符与四分休止符交替：弹 1 拍、空 1 拍、弹 1 拍、空 1 拍',
        },
        audioDemos: [
          {
            label: '试听带休止呼吸的节奏句',
            description: '感受“弹—空—弹—空—连弹”的律动空间',
            notes: [60, 64, 67, 72],
            mode: 'sequence',
            tempoMs: 700,
          },
        ],
      },
    ],
    summary: [
      '休止符代表有严格时值的静默，与五种音符时值一一对应。',
      '全休止符“重”，挂在第四线下方；二分休止符“轻”，放在第三线上方。',
      '遇到休止符应果断离键止音，同时内心保持稳定的节拍默数。',
    ],
    quiz: [
      {
        id: 't3-q1',
        prompt: '平放在五线谱第三线上方、像一顶正放礼帽的黑色小方块是什么符号？',
        options: ['全休止符（4拍）', '二分休止符（2拍）', '四分休止符（1拍）', '升号'],
        correctIndex: 1,
        explanation: '二分休止符在第三线上方，休止 2 拍；全休止符则挂在第四线下方。',
      },
    ],
  },
  {
    id: 'theory-4',
    category: 'theory',
    chapterNumber: 4,
    chapterLabel: '乐理 · 第四部分',
    title: '节拍与律动',
    subtitle: '2/4、3/4、4/4 拍、小节线、强弱规律与节奏组合',
    durationMinutes: 8,
    difficulty: '入门',
    objectives: [
      '看懂拍号上下两个数字的含义',
      '体会 2/4、3/4、4/4 拍不同的强弱律动感',
      '认识小节线并学会用节拍器培养稳定内拍感',
    ],
    blocks: [
      {
        heading: '4.1 拍号里的两个数字代表什么？',
        paragraphs: [
          '乐谱开头谱号右侧常写着像分数一样的数字，比如 4/4、3/4、2/4，这就是拍号（Time Signature）。它其实非常直白：',
          '· **下面的数字**决定“以几分音符作为 1 拍”（写 4 就是以四分音符为 1 拍）。\n· **上面的数字**决定“每一个小节里一共有几拍”（写 3 就是每小节 3 拍）。',
          '竖直穿过五线谱的细线叫做“小节线（Barline）”，它把音乐切成一个个拍数相等的小房间（小节），每一小节的第 1 拍几乎总是重音（强拍），这就是人听到音乐忍不住点头打拍子的根源！',
        ],
        illustration: 'time-signatures',
      },
      {
        heading: '4.2 听辨三种经典拍子的性格',
        paragraphs: [
          '不同拍号赋予音乐截然不同的性格。点击下面三个示范，跟着心里默念强弱规律：',
        ],
        audioDemos: [
          {
            label: '2/4 拍示范（强—弱，行进感）',
            description: '像齐步走：1(强) - 2(弱) | 1(强) - 2(弱)',
            notes: [48, 60, 48, 64, 48, 67, 48, 60],
            mode: 'sequence',
            tempoMs: 420,
          },
          {
            label: '3/4 拍示范（强—弱—弱，圆舞曲感）',
            description: '像《生日快乐》与华尔兹：蓬—擦—擦 | 蓬—擦—擦',
            notes: [48, 64, 67, 53, 65, 69, 55, 67, 71],
            mode: 'sequence',
            tempoMs: 420,
          },
          {
            label: '4/4 拍示范（强—弱—次强—弱，平稳舒展）',
            description: '《小星星》《欢乐颂》与绝大多数流行歌采用的拍号',
            notes: [60, 64, 67, 64, 65, 69, 67, 64],
            mode: 'sequence',
            tempoMs: 420,
          },
        ],
        tip: '练新曲子时，强烈建议先打开本应用内置的节拍器，从 60–70 BPM 的慢速开始跟着打拍。慢而稳的节奏，远比快而乱的弹奏更有音乐感。',
      },
    ],
    summary: [
      '拍号下方数字决定以何种音符为一拍，上方数字决定每小节有几拍。',
      '小节线将乐谱分为拍数相等的小节，每小节第 1 拍通常是强拍。',
      '2/4 拍干脆行进（强弱），3/4 拍摇曳优雅（强弱弱），4/4 拍均衡大方（强弱次强弱）。',
    ],
    quiz: [
      {
        id: 't4-q1',
        prompt: '《生日快乐》是一首经典的 3/4 拍歌曲，它的强弱规律和每小节拍数是？',
        options: [
          '每小节 4 拍，强—弱—次强—弱',
          '每小节 3 拍，强—弱—弱（以四分音符为一拍）',
          '每小节 2 拍，强—弱',
          '每小节 3 拍，弱—弱—强',
        ],
        correctIndex: 1,
        explanation: '3/4 拍表示以四分音符为一拍，每小节 3 拍，典型强弱律动是“强—弱—弱”。',
      },
    ],
  },
  {
    id: 'theory-5',
    category: 'theory',
    chapterNumber: 5,
    chapterLabel: '乐理 · 第五部分',
    title: '音程：音与音的距离',
    subtitle: '从半音全音到二度、三度、四度、五度与八度',
    durationMinutes: 8,
    difficulty: '初级',
    objectives: [
      '学会用“含首尾”数白键的方法快速判断音程度数',
      '用耳朵分辨二度、三度、纯四度、纯五度与纯八度的听感特征',
      '理解三度是构成和弦的基础积木',
    ],
    blocks: [
      {
        heading: '5.1 什么是音程？如何数“度”？',
        paragraphs: [
          '两个音之间的高低距离叫做“音程（Interval）”。计算“几度”只需要记住一个朴素原则：**把起点和终点都算进去，看包含几个音名（白键级数）**。',
          '例如从 C 到 E：数 C(1)、D(2)、E(3)，包含 3 个音名，所以是“三度”；从 C 到 G：数 C(1)、D(2)、E(3)、F(4)、G(5)，就是“五度”。在五线谱上更快：相邻的线和间是二度，相邻的两条线（或两个间）正好是三度！',
        ],
        staffExample: {
          clef: 'treble',
          notes: [
            { midi: 60, duration: 'q', label: '一度 C' },
            { midi: 62, duration: 'q', label: '二度 D' },
            { midi: 64, duration: 'q', label: '三度 E' },
            { midi: 65, duration: 'q', label: '四度 F' },
            { midi: 67, duration: 'q', label: '五度 G' },
            { midi: 72, duration: 'q', label: '八度 C5' },
          ],
          caption: '以 C4 为根音，依次感受二度、三度、四度、五度与八度在五线谱上的跨度',
        },
      },
      {
        heading: '5.2 常见音程的半音数与听觉联想',
        paragraphs: [
          '同样是“三度”，C–E 之间跨了 4 个半音（大三度，听起来明亮甜美），而 D–F 之间只跨了 3 个半音（小三度，听起来略带温柔或忧伤）。下面这五个最核心的音程，点击键盘并结合熟悉旋律一听就忘不掉：',
        ],
        bulletPoints: [
          { term: '大二度（2 半音，如 C–D）', detail: '相邻全音，《两只老虎》开头“两只”的音程。' },
          { term: '大三度（4 半音，如 C–E）', detail: '明朗丰满，《婚礼进行曲》或门铃常见的温暖三度。' },
          { term: '纯四度（5 半音，如 C–F）', detail: '坚定上扬，《义勇军进行曲》开头“起来！”的跨度。' },
          { term: '纯五度（7 半音，如 C–G）', detail: '空旷洪亮，《小星星》前两个字“一闪（C）一闪（G）”的跳跃！' },
          { term: '纯八度（12 半音，如 C4–C5）', detail: '高度融合如同一个声音，《彩虹之上》开头前两个音。' },
        ],
        interactiveKeyboard: {
          startMidi: 60,
          endMidi: 72,
          highlightMidis: [60, 64, 67, 72],
          caption: '点击对比：C4–E4（大三度）、C4–G4（纯五度）、C4–C5（纯八度）',
          playSequenceOnHint: true,
        },
        audioDemos: [
          {
            label: '和声听辨：大三度（C+E）',
            notes: [60, 64],
            mode: 'chord',
          },
          {
            label: '和声听辨：纯五度（C+G）',
            notes: [60, 67],
            mode: 'chord',
          },
          {
            label: '和声听辨：纯八度（C4+C5）',
            notes: [60, 72],
            mode: 'chord',
          },
        ],
      },
    ],
    summary: [
      '音程度数按“含首尾音名数”计算：C–D 二度、C–E 三度、C–F 四度、C–G 五度、C4–C5 八度。',
      '大三度 = 4 个半音（明亮），小三度 = 3 个半音（柔和）；纯五度 = 7 个半音（《小星星》开头）。',
      '掌握音程既能帮你“看间距读谱”，也是下一步构建和弦的直接基础。',
    ],
    quiz: [
      {
        id: 't5-q1',
        prompt: '从 C4 到 G4 包含 C、D、E、F、G 五个音名，它们构成什么音程？',
        options: ['大三度', '纯四度', '纯五度', '纯八度'],
        correctIndex: 2,
        explanation: 'C 到 G 包含 5 个音名且跨越 7 个半音，是极其稳固的纯五度。',
      },
    ],
  },
  {
    id: 'theory-6',
    category: 'theory',
    chapterNumber: 6,
    chapterLabel: '乐理 · 第六部分',
    title: '音阶与调性',
    subtitle: '揭秘大调和小调公式，轻松看懂 C、G、D、F 大调与 A 小调',
    durationMinutes: 10,
    difficulty: '初级',
    objectives: [
      '掌握大调音阶“全-全-半-全-全-全-半”的黄金结构',
      '理解为什么 G、D、F 大调需要用到黑键以及调号的由来',
      '听辨大调明亮开朗与小调柔和抒情的核心色彩差别',
    ],
    blocks: [
      {
        heading: '6.1 大调的万能密码：全-全-半-全-全-全-半',
        paragraphs: [
          '把一组有秩序的音按从低到高排成阶梯，就叫“音阶（Scale）”。为什么 C 大调（C–D–E–F–G–A–B–C）全部用白键弹出来就那么顺耳？秘诀不在“全白键”，而在于相邻两音之间的半音/全音间距恰好符合大调公式：',
          '**全音 — 全音 — 半音 — 全音 — 全音 — 全音 — 半音**（其中 E–F 与 B–C 恰好是天然半音）。',
          '一旦我们换一个起点音（例如从 G 开始），为了保持完全相同的“全全半全全全半”听感，就必须在第 7 音把 F 升高半音变成黑键 F#——这就是 **G 大调**！同理，从 F 出发必须在第 4 音把 B 降成 Bb，形成 **F 大调**；从 D 出发则需要 F# 和 C#，形成 **D 大调**。',
        ],
        illustration: 'key-signatures',
        interactiveKeyboard: {
          startMidi: 55,
          endMidi: 72,
          highlightMidis: [55, 57, 59, 60, 62, 64, 66, 67],
          caption: 'G 大调音阶：注意看第 7 音亮起的黑键 F#4！点击试听明亮的 G 大调',
          playSequenceOnHint: true,
        },
      },
      {
        heading: '6.2 大调 vs 小调：色彩的明暗对比',
        paragraphs: [
          '如果同样全部只用白键，但把起点和落脚点从 C 换成 A（A–B–C–D–E–F–G–A），间距结构就变成了“全-半-全-全-半-全-全”，这就是 **A 自然小调**。你会立刻听出它的情绪从阳光明朗变成了温婉、深情甚至略带忧郁。',
          '为了免去乐谱里每次遇到 F# 都重复写一个 # 号的麻烦，作曲家把这些固定的升降号统一写在每行五线谱最开头，叫做“调号（Key Signature）”——看到开头 1 个 # 就知道这首曲子遇到所有的 F 都要弹黑键 F#！',
        ],
        audioDemos: [
          {
            label: '试听 C 大调音阶（明亮阳光）',
            notes: [60, 62, 64, 65, 67, 69, 71, 72],
            mode: 'sequence',
            tempoMs: 320,
          },
          {
            label: '试听 A 小调音阶（抒情深邃）',
            notes: [57, 59, 60, 62, 64, 65, 67, 69],
            mode: 'sequence',
            tempoMs: 320,
          },
          {
            label: '试听 F 大调音阶（含 1 个降号 Bb）',
            notes: [53, 55, 57, 58, 60, 62, 64, 65],
            mode: 'sequence',
            tempoMs: 320,
          },
        ],
      },
    ],
    summary: [
      '大调音阶遵循“全-全-半-全-全-全-半”间距，听感明亮开阔；自然小调听感柔和抒情。',
      'C 大调与 A 小调无升降号；G 大调 1 个升号（F#）；D 大调 2 个升号（F#、C#）；F 大调 1 个降号（Bb）。',
      '调号写在五线谱开头，省去了乐曲中反复标注升降号的麻烦。',
    ],
    quiz: [
      {
        id: 't6-q1',
        prompt: 'G 大调的调号有 1 个升号，它要求全曲遇到哪一个音时默认升高半音弹黑键？',
        options: ['C 升为 C#', 'F 升为 F#', 'B 降为 Bb', 'G 升为 G#'],
        correctIndex: 1,
        explanation: 'G 大调按“全全半全全全半”推算，第七音需将 F 升半音为 F#。',
      },
      {
        id: 't6-q2',
        prompt: 'A 自然小调与 C 大调一样都只使用白键，它们听起来情绪截然不同的根本原因是？',
        options: [
          '弹奏速度不同',
          '主音（起止中心）与全半音排列位置不同',
          '使用的踏板不同',
          '一个用左手，一个用右手',
        ],
        correctIndex: 1,
        explanation: '以 A 为中心时，半音落在 2–3 音和 5–6 音之间，形成小三度色彩，带来抒情忧郁的小调听感。',
      },
    ],
  },
  {
    id: 'theory-7',
    category: 'theory',
    chapterNumber: 7,
    chapterLabel: '乐理 · 第七部分',
    title: '和弦与实用伴奏',
    subtitle: '三和弦构造、大小三和弦、转位与黄金和弦进行',
    durationMinutes: 10,
    difficulty: '初级',
    objectives: [
      '掌握大三和弦与小三和弦的“隔一弹一”和半音构成法',
      '理解原位与转位和弦如何让左手伴奏更省力流畅',
      '听懂经典流行/古典进行 C – G – Am – F 及柱式/分解伴奏织体',
    ],
    blocks: [
      {
        heading: '7.1 什么是三和弦？隔一个白键按三个音！',
        paragraphs: [
          '当三个或以上不同音高的音同时（或依次分解）响起，形成丰满的立体支撑，就叫“和弦（Chord）”。最基础也最常用的是**三和弦**：由根音、三音、五音按三度叠置组成。在 C 大调白键上非常直观——随便选一个白键，隔一个按一个，一共按三个键就是一个三和弦！',
        ],
        bulletPoints: [
          {
            term: '大三和弦（Major，例如 C = C–E–G）',
            detail: '结构为“大三度（4半音）+ 小三度（3半音）”。色彩明亮、稳定、充满力量。常见白键大三和弦有 C（C-E-G）、F（F-A-C）、G（G-B-D）。',
          },
          {
            term: '小三和弦（Minor，例如 Am = A–C–E）',
            detail: '结构反过来：“小三度（3半音）+ 大三度（4半音）”。色彩柔和、浪漫或略带感伤。常见白键小三和弦有 Dm（D-F-A）、Em（E-G-B）、Am（A-C-E）。',
          },
        ],
        staffExample: {
          clef: 'treble',
          notes: [
            { midi: 60, duration: 'h', label: 'C(大)' },
            { midi: 64, duration: 'h', label: 'E' },
            { midi: 67, duration: 'h', label: 'G' },
          ],
          caption: 'C 大三和弦的三个构成音：C4（根音）、E4（三音）、G4（五音）',
        },
        interactiveKeyboard: {
          startMidi: 57,
          endMidi: 72,
          highlightMidis: [60, 64, 67],
          secondaryMidis: [57, 60, 64],
          caption: '金色：C 大三和弦 (C-E-G)；试听对比大三和弦的明亮与小三和弦的温柔',
          playSequenceOnHint: false,
        },
        audioDemos: [
          {
            label: '听辨 C 大三和弦 (C–E–G，明亮)',
            notes: [48, 60, 64, 67],
            mode: 'chord',
          },
          {
            label: '听辨 Cm 小三和弦 (C–Eb–G，柔和忧郁)',
            notes: [48, 60, 63, 67],
            mode: 'chord',
          },
        ],
      },
      {
        heading: '7.2 原位、转位与黄金伴奏进行',
        paragraphs: [
          '如果左手从 C 和弦（C-E-G）一路跳到 G 和弦（G-B-D），手腕要大幅横移容易按错。聪明的办法叫“和弦转位”——和弦里的三个音还是那三个，只需把其中某个音挪高或挪低一个八度！例如 G 和弦把 D、B 挪到下方变成 **B–D–G（第一转位）** 或 **D–G–B（第二转位）**，左手几乎不用离开原位就能丝滑切换！',
          '下面这组 **C → G → Am → F**（1–5–6–4 进行）被成百上千首经典歌曲使用。点击感受“柱式和弦（一起按）”与“分解和弦（依次流水般弹开）”两种伴奏织体：',
        ],
        audioDemos: [
          {
            label: '柱式和弦进行：C → G → Am → F',
            description: '用四个稳健的根音驱动，感受流行与古典通用的黄金和声走向',
            notes: [48, 60, 64, 67, 55, 59, 62, 67, 57, 60, 64, 69, 53, 60, 65, 69],
            mode: 'sequence',
            tempoMs: 240,
          },
          {
            label: '分解和弦（琶音伴奏）：C 和弦流水织体',
            description: '将 C–G–C–E–G–E 依次柔和弹开，常用于抒情慢歌左手伴奏',
            notes: [48, 55, 60, 64, 67, 64, 60, 55],
            mode: 'sequence',
            tempoMs: 260,
          },
        ],
        tip: '学完本节后，强烈建议去“曲目”页试试《梦的序曲（C-Am-F-G 双手和弦练习）》，亲手用左手弹这组黄金和弦！',
      },
    ],
    summary: [
      '三和弦由根音、三音、五音三度叠置而成；大三和弦为 4+3 半音（明亮），小三和弦为 3+4 半音（柔和）。',
      '和弦转位保持构成音不变、调整高低排列顺序，是左手伴奏丝滑衔接的关键。',
      '柱式和弦稳健有力，分解和弦流动抒情；C–G–Am–F 是最实用的入门和弦进行。',
    ],
    quiz: [
      {
        id: 't7-q1',
        prompt: '把 C 大三和弦（C–E–G）中的哪一个音降低半音，就会变成 C 小三和弦（Cm）？',
        options: ['根音 C', '中间的三音 E（降为 Eb）', '五音 G', '三个音一起降'],
        correctIndex: 1,
        explanation: '大三和弦与小三和弦唯一区别就是三音相差半音：C–E–G 降三音得到 C–Eb–G（Cm）。',
      },
      {
        id: 't7-q2',
        prompt: '在左手伴奏中使用“和弦转位”的主要好处是？',
        options: [
          '让声音变得更大',
          '减少左手在键盘上的大距离跳跃，使和弦连接更顺畅自然',
          '可以把大调变成小调',
          '省去使用五线谱',
        ],
        correctIndex: 1,
        explanation: '通过转位保持共同音、就近移动其余手指，既降低按错率又让声部连接更好听。',
      },
    ],
  },
];
