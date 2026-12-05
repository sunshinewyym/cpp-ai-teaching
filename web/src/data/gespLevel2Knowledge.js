export const knowledgeGroups = [
  { id: 'computer', title: '计算机基础' },
  { id: 'data', title: '编码与表达' },
  { id: 'control', title: '流程与控制' },
  { id: 'practice', title: '数学与应用' },
];

export const knowledgeTopics = [
  {
    id: 'computer',
    group: 'computer',
    title: '计算机系统与存储',
    description: '区分处理、存储、输入和输出，理解 CPU 为什么需要不同层级的存储器。',
    points: [
      ['存储层级', 'RAM 暂存正在运行的程序与数据，断电后通常丢失。ROM 通常保存固件等固定内容，断电后能保留。Cache 靠近 CPU，容量通常更小，读写更快。'],
      ['外部存储', '硬盘、固态硬盘和 U 盘都能长期保存文件。根据读写机制来区分磁性存储和闪存。'],
      ['容量与设备', '1 字节是 8 位。做容量换算先确认题目给出的单位口径。识别摄像头、传感器、显示设备分别承担的输入或输出功能。'],
      ['硬件与软件', '操作系统负责管理计算机资源。识别题目中的设备、操作系统、应用程序和开发工具各自承担的工作。'],
    ],
    pitfall: '程序运行时提示内存不足，与硬盘剩余容量不足是两种情况。',
    examples: [
      ['gesp-cpp2-2026-09-choice-2', '判断 Cache 保存哪些数据'],
      ['gesp-cpp2-2025-06-choice-2', '选择用于扩展主存的硬件'],
      ['gesp-cpp2-2024-12-choice-2', '识别存储单位 B'],
    ],
  },
  {
    id: 'network',
    group: 'computer',
    title: '网络与协议',
    description: '分辨网络范围、网络设备和协议所处的层次，读懂 IP 地址与域名。',
    points: [
      ['网络范围', 'LAN、MAN、WAN 分别指局域网、城域网和广域网。区分家庭或校园局域网与互联网。'],
      ['协议分层', 'TCP/IP 通常分为应用、传输、网络和网络接口四层。OSI 将相应功能细分为七层。HTTP 和 DNS 属于应用层，TCP 和 UDP 属于传输层，IP 提供网络层寻址。'],
      ['地址和子网', 'IPv4 地址由 32 位组成，常用四段点分十进制表示。每段范围为 0 到 255。子网掩码区分网络部分和主机部分。'],
      ['域名和路由', '从右端识别顶级域名。DNS 可将域名解析为 IP 地址，路由器负责在网络之间转发数据。'],
    ],
    pitfall: '区分地址每一段的合法范围与一个地址能否分给设备。涉及 A 类网络的题按原题指定的历史分类规则判断。',
    examples: [
      ['gesp-cpp2-2025-12-choice-2', '按覆盖范围划分校园网络'],
      ['gesp-cpp2-2025-09-choice-2', '识别 TCP 连接建立过程'],
      ['gesp-cpp2-2023-03-judgment-2', '检查 IPv4 各段的数值范围'],
    ],
  },
  {
    id: 'languages',
    group: 'computer',
    title: '程序设计语言与工具',
    description: '认识语言的层次、从源程序到运行的过程，复查标识符与输入输出。',
    points: [
      ['语言分类', '机器语言由机器指令组成。汇编语言用助记符表达指令。C++ 和 Python 都属于高级语言。'],
      ['程序运行', '常见的 C++ 构建流程会编译源文件，再链接得到可执行程序。IDE 通常整合编辑、构建和调试功能。'],
      ['命名与初始化', '区分大小写，标识符可以由字母、数字和下划线组成，数字不能放在开头。编写代码时避开关键字和保留名称，读变量之前先给它有效的值。'],
      ['输入与输出', '按题意选择 cin 或 scanf 读取变量，使用 cout 或 printf 输出。读题时跟踪数据类型、输出分隔符及换行位置。'],
    ],
    pitfall: 'main 是程序入口的函数名，cout 是标准库中的名字。区分这些名称和 if、return 等语言关键字。',
    examples: [
      ['gesp-cpp2-2026-09-choice-1', '识别 IDE 的实际功能'],
      ['gesp-cpp2-2026-03-choice-3', '检查变量名的大小写'],
      ['gesp-cpp2-2023-06-choice-1', '识别从源代码到可执行程序的步骤'],
    ],
  },
  {
    id: 'flowcharts',
    group: 'control',
    title: '流程图与程序结构',
    description: '用图形表达程序执行顺序，把分支箭头和循环回边翻译成代码。',
    points: [
      ['识别图形', '起止框标记开始或结束，平行四边形表示输入或输出，矩形表示赋值或计算，菱形表示条件判断。'],
      ['沿箭头走', '把具体输入代入，从开始框沿箭头执行。遇到菱形先判断真假，再进入对应分支。'],
      ['辨认结构', '连续向前的步骤构成顺序结构。判断后的不同路径构成选择结构。返回前方条件或步骤的箭头提示循环。'],
      ['图与代码互换', '先写出条件、分支体和更新变量的步骤，再用 if 或循环翻译。用一个会进入循环和一个不会进入循环的输入检查。'],
    ],
    pitfall: '判断框的两个出口对应两条路径。手算时先看真假标注，再顺着箭头走。',
    examples: [
      ['gesp-cpp2-2026-03-choice-2', '把代码行对应到流程图图形'],
      ['gesp-cpp2-2024-06-choice-2', '补齐闰年判断的菱形框'],
      ['gesp-cpp2-2023-03-choice-2', '从箭头辨认程序结构'],
    ],
  },
  {
    id: 'characters',
    group: 'data',
    title: '字符与 ASCII 编码',
    description: '掌握数字字符、字母和编码之间的转换，区分算术结果与输出字符。',
    prerequisites: ['conversions'],
    points: [
      ['常用编码', '掌握空格 32、0 的字符编码 48、A 的编码 65 和 a 的编码 97。同一组数字、大写字母或小写字母的编码连续。'],
      ['数字字符', '用字符减去字符 0 得到数字值。判断字符是否在某个区间时分别检查上下界，再用 && 连接。'],
      ['大小写转换', '从相应的字母起点求偏移，再加到另一组字母的起点。先确认字符确实属于需要转换的范围。'],
      ['算术提升', '字符参加加减后通常得到整数。如果要输出结果对应的字符，需要把结果转换为 char。'],
    ],
    pitfall: '字符 7 的编码、整数 7 和字符串 "7" 有不同的类型和含义。',
    code: [
      "char ch = 'c';",
      "int digit = '7' - '0';",
      "char upper = static_cast<char>(ch - 'a' + 'A');",
      "std::cout << digit << ' ' << upper;  // 7 C",
    ].join('\n'),
    examples: [
      ['gesp-cpp2-2025-09-judgment-6', '判断字符运算的输出类型'],
      ['gesp-cpp2-2023-06-choice-10', '跟踪字符做加法后的输出'],
      ['gesp-cpp2-2023-03-judgment-9', '用字母偏移转换大小写'],
    ],
  },
  {
    id: 'conversions',
    group: 'data',
    title: '数据类型与转换',
    description: '读出每一步运算的类型，再判断赋值或显式转换是否改变结果。',
    points: [
      ['隐式转换', '混合运算时先按运算规则统一参与运算的类型。把结果赋给其他类型的变量时，还可能有一次转换。'],
      ['整数除法', '整型相除的商向零截断。计算保留小数的平均值时，应在除法之前让至少一个操作数成为浮点类型。'],
      ['显式转换', '可以用 static_cast<int>(x) 将可表示的浮点值转为整数，结果向零截断。数值 0 转为 false，其他数值转为 true。'],
      ['浮点表示', '许多十进制小数只能近似表示。比较近似计算结果时，结合题目的精度要求判断差值是否足够小。'],
    ],
    pitfall: '转换整个整数商只会改变结果类型，已经截去的小数部分不会回来。',
    code: [
      'int sum = 7, count = 2;',
      'double whole = sum / count;                       // 3.0',
      'double mean = static_cast<double>(sum) / count;   // 3.5',
      'int truncated = static_cast<int>(-3.8);           // -3',
    ].join('\n'),
    examples: [
      ['gesp-cpp2-2026-09-choice-4', '跟踪数值向 bool 的转换'],
      ['gesp-cpp2-2023-09-choice-5', '判断负数显式转 int 的结果'],
      ['gesp-cpp2-2023-03-choice-8', '分析整型求平均值的写法'],
    ],
  },
  {
    id: 'expressions',
    group: 'data',
    title: '运算符与逻辑条件',
    description: '用括号表达条件意图，为多层分支和循环准备可验证的判断式。',
    prerequisites: ['conversions'],
    points: [
      ['比较与赋值', '用 == 比较相等，用 = 改写变量。将区间上下界写成两个比较式。'],
      ['逻辑运算', '&& 在左侧为假时不计算右侧，|| 在左侧为真时不计算右侧。取反合取或析取时，同时翻转连接方式和两侧条件。'],
      ['计算顺序', '先看括号，再区分 !、乘除取余、加减、比较和逻辑连接的优先级。and、or、not 分别对应 &&、||、!。'],
      ['取模与整除', 'a % b 等于 0 可用于测试整除，前提是 b 非零。检查负数取余和作为条件时的真假。'],
    ],
    pitfall: '单写一个数字作为 && 的右操作数时，它只按真假使用。表达两个比较条件时，写全两侧的变量和比较符。',
    code: [
      'int score = 76;',
      'bool valid = 0 <= score && score <= 100;',
      'bool passed = valid && score >= 60;',
    ].join('\n'),
    examples: [
      ['gesp-cpp2-2026-09-choice-5', '用组合条件表示闰年规则'],
      ['gesp-cpp2-2026-06-choice-8', '识别 not 与取余、比较的优先级'],
      ['gesp-cpp2-2025-09-judgment-3', '检查 and 两侧分别在判断什么'],
    ],
  },
  {
    id: 'branches',
    group: 'control',
    title: '多层分支结构',
    description: '从互斥条件到嵌套判断，读准真正会被执行的分支。',
    prerequisites: ['flowcharts', 'expressions'],
    points: [
      ['多路选择', 'if、else if、else 按出现顺序判断。命中一支后跳过同一组后续分支。并列的多个 if 会分别判断。'],
      ['嵌套分支', '在某条件成立之后再检查第二个条件，可以用内层 if。用花括号清楚标明 else 对应的 if 和各自的范围。'],
      ['switch', '按匹配的 case 进入，必要时用 break 退出。留意缺失 break 后继续执行下一个 case 的情况。'],
      ['边界与择优', '分段计分和最优值更新常需要先比较主条件，再处理相等时的次条件。检查临界值和完全相等时应该保留哪一个。'],
    ],
    pitfall: '读嵌套代码时先配对花括号。缩进可帮助阅读，实际执行范围由语法和花括号决定。',
    code: [
      'int score = 76;',
      'if (score >= 90) {',
      '    std::cout << "A";',
      '} else if (score >= 60) {',
      '    std::cout << "B";',
      '} else {',
      '    std::cout << "C";',
      '}',
    ].join('\n'),
    examples: [
      ['gesp-cpp2-2026-09-choice-15', '平局时用内层分支比较身高'],
      ['gesp-cpp2-2024-09-choice-9', '代入两个输入追踪多路分支'],
      ['gesp-cpp2-2024-06-choice-6', '跟踪 switch 的分支贯穿'],
    ],
  },
  {
    id: 'loops',
    group: 'control',
    title: '循环、计数与跳转',
    description: '写出初始化、继续条件和更新顺序，数清实际执行次数。',
    prerequisites: ['flowcharts', 'expressions'],
    points: [
      ['循环选择', 'for 适用于步骤清楚的重复过程。while 先检查条件，do...while 先执行一次循环体，再判断能否继续。'],
      ['执行次序', 'for 先初始化，再判断、执行循环体、执行更新，然后再次判断。用表格记录循环变量、计数器和累加量。'],
      ['跳转语句', 'break 退出当前所在的循环或 switch。continue 跳过本轮余下语句。对于 for，continue 后执行更新部分，再检查条件。'],
      ['次数与边界', '先列举首值、末个满足条件的值和退出后的值。计数器通常从 0 开始，累加和与累乘积应选择各自正确的初值。'],
    ],
    pitfall: '在 while 中把变量更新放在 continue 之后，可能因为跳过更新而使循环一直重复。',
    code: [
      'int count = 0;',
      'for (int i = 1; i <= 6; ++i) {',
      '    if (i % 2 == 0) continue;',
      '    ++count;',
      '}',
      'std::cout << count;  // 3',
    ].join('\n'),
    examples: [
      ['gesp-cpp2-2026-03-choice-11', '跟踪 while 中的 continue 和 break'],
      ['gesp-cpp2-2025-03-judgment-6', '找出 for 退出后的循环变量'],
      ['gesp-cpp2-2023-03-judgment-7', '确认 while 何时检查条件'],
    ],
  },
  {
    id: 'nested-loops',
    group: 'control',
    title: '嵌套循环与图形输出',
    description: '把每次外层迭代与一整轮内层过程对应起来，逐行构造图形。',
    prerequisites: ['loops', 'branches'],
    points: [
      ['内外层分工', '外层确定一行、一个候选数或一个对象。内层确定本轮每列、每位或每个候选操作。'],
      ['依赖外层的范围', '当内层上界依赖 i 时，把各轮内层次数分别列出来相加。观察内层变量在哪重新初始化。'],
      ['坐标与换行', '画图时，用条件描述边框、对角线和填充。按题意处理每行的前导空格、分隔符和行末换行。'],
      ['局部跳转', '内层的 break 只退出内层循环。遇到外层的 continue 时，要检查该轮是否会进入内层。先手算 1 至 3 行确认。'],
    ],
    pitfall: '只有每轮内层次数相同，才能直接把两层的次数相乘。',
    code: [
      'for (int row = 1; row <= 4; ++row) {',
      '    for (int col = 1; col <= row; ++col) {',
      "        std::cout << '*';",
      '    }',
      "    std::cout << '\\n';",
      '}',
    ].join('\n'),
    application: '2023 年 9 月「小杨的 X 字矩阵」和 2025 年 9 月「菱形」都可以先确定当前格的行列位置，再决定输出内容。',
    examples: [
      ['gesp-cpp2-2026-06-choice-12', '按坐标条件填充 0/1 图形'],
      ['gesp-cpp2-2026-03-choice-8', '判断 break 实际退出哪一层'],
      ['gesp-cpp2-2024-06-choice-9', '把逐轮变化的内层次数相加'],
    ],
  },
  {
    id: 'math-functions',
    group: 'practice',
    title: '常用数学函数',
    description: '掌握函数的参数、返回值和使用条件，把函数组合进判断与循环。',
    prerequisites: ['conversions'],
    points: [
      ['求绝对值和开平方', '用 std::abs 求数值到 0 的距离，用 std::sqrt 对非负数求算术平方根。两者可从 <cmath> 使用。'],
      ['取极值', '用 <algorithm> 中的 std::max 和 std::min 比较同类型的值。比较三个值可嵌套调用。'],
      ['完全平方数', '对于题目给定的小范围非负整数，可以取开方结果的整数部分，再检查这个整数的平方是否等于原数。做乘法前核对数据范围。'],
      ['随机数', '了解 <cstdlib> 中的 rand 和 srand。设置种子后按序取值。若只要求生成落在区间内的整数，可以用取余再平移检查上下界。'],
    ],
    pitfall: 'sqrt 的结果是浮点数。只比较转换成整数后的平方根，可能把非完全平方数也算进去。',
    code: [
      'int n = 50;',
      'int root = static_cast<int>(std::sqrt(n));',
      'bool square = 1LL * root * root == n;  // false',
      'int largest = std::max(std::max(4, 7), 2);',
    ].join('\n'),
    application: '2025 年 12 月「黄金格」把两层枚举与开平方结合。逐格代入不等式时，先看清楚等号边界。',
    examples: [
      ['gesp-cpp2-2026-09-judgment-10', '检查开平方后取整的判断是否充分'],
      ['gesp-cpp2-2025-03-choice-14', '验证随机整数区间的上下界'],
      ['gesp-cpp2-2024-12-choice-15', '跟踪 min、max 和 sqrt 的表达式'],
    ],
  },
  {
    id: 'applications',
    group: 'practice',
    title: '数位、枚举与模拟',
    description: '把一段题目规则拆成重复的一步和少量状态，用小样例逐步验证。',
    prerequisites: ['nested-loops', 'math-functions', 'characters'],
    points: [
      ['数位处理', '对非负整数用 % 10 取末位、用 / 10 去掉末位。位数、数位和、数字出现次数和逆序数各自需要不同的状态与更新式。'],
      ['枚举统计', '先确定候选范围，再对每个候选检查条件，最后更新计数或答案。判断因数、质数或组合条件时关注起止点和重复计数。'],
      ['规则模拟', '把日期进位、周期编号、评分或状态更新写成循环。记录每步输入、分支、更新后的状态和该输出的内容。'],
      ['边界样例', '至少手算最小输入、一个普通输入，以及达到边界或并列的输入；遇到结束标记，先确认它是否计入统计。'],
    ],
    pitfall: '判断一个数是否包含某数字和统计该数字一共出现几次，是两种不同的计数任务。',
    code: [
      'int n = 7025, digitSum = 0;',
      'while (n > 0) {',
      '    digitSum += n % 10;',
      '    n /= 10;',
      '}',
      'std::cout << digitSum;  // 14',
    ].join('\n'),
    application: '2024 年 9 月「数位之和」先拆位再判断。2025 年 3 月「时间跨越」顺着时、日、月、年的进位更新状态。',
    examples: [
      ['gesp-cpp2-2026-09-judgment-9', '核对鸡兔同笼的变量和约束'],
      ['gesp-cpp2-2025-09-choice-12', '合并整除与含有指定数字的条件'],
      ['gesp-cpp2-2024-09-choice-12', '逐位构造整数的逆序数'],
    ],
  },
];

// Each array follows the original question numbering, with one primary topic per question.
export const questionTopics = {
  '2023-03': {
    choice: [
      'computer', 'flowcharts', 'conversions', 'languages', 'languages',
      'expressions', 'characters', 'conversions', 'characters', 'expressions',
      'expressions', 'characters', 'expressions', 'characters', 'applications',
    ],
    judgment: [
      'computer', 'network', 'languages', 'languages', 'characters',
      'branches', 'loops', 'expressions', 'characters', 'conversions',
    ],
  },
  '2023-06': {
    choice: [
      'languages', 'flowcharts', 'conversions', 'loops', 'languages',
      'expressions', 'conversions', 'conversions', 'loops', 'characters',
      'expressions', 'characters', 'characters', 'loops', 'expressions',
    ],
    judgment: [
      'computer', 'network', 'math-functions', 'languages', 'conversions',
      'branches', 'loops', 'expressions', 'characters', 'math-functions',
    ],
  },
  '2023-09': {
    choice: [
      'computer', 'flowcharts', 'branches', 'languages', 'conversions',
      'applications', 'nested-loops', 'applications', 'loops', 'nested-loops',
      'nested-loops', 'loops', 'nested-loops', 'nested-loops', 'applications',
    ],
    judgment: [
      'network', 'computer', 'conversions', 'expressions', 'loops',
      'expressions', 'loops', 'loops', 'loops', 'languages',
    ],
  },
  '2023-12': {
    choice: [
      'languages', 'loops', 'applications', 'applications', 'applications',
      'nested-loops', 'nested-loops', 'loops', 'loops', 'nested-loops',
      'math-functions', 'nested-loops', 'computer', 'computer', 'applications',
    ],
    judgment: [
      'conversions', 'characters', 'expressions', 'math-functions', 'loops',
      'loops', 'conversions', 'conversions', 'languages', 'loops',
    ],
  },
  '2024-03': {
    choice: [
      'flowcharts', 'languages', 'branches', 'loops', 'math-functions',
      'loops', 'applications', 'applications', 'applications', 'applications',
      'applications', 'applications', 'nested-loops', 'computer', 'computer',
    ],
    judgment: [
      'conversions', 'languages', 'expressions', 'loops', 'conversions',
      'characters', 'conversions', 'math-functions', 'network', 'loops',
    ],
  },
  '2024-06': {
    choice: [
      'languages', 'flowcharts', 'languages', 'loops', 'expressions',
      'branches', 'branches', 'applications', 'nested-loops', 'nested-loops',
      'loops', 'applications', 'nested-loops', 'loops', 'applications',
    ],
    judgment: [
      'characters', 'expressions', 'conversions', 'expressions', 'languages',
      'loops', 'nested-loops', 'nested-loops', 'applications', 'languages',
    ],
  },
  '2024-09': {
    choice: [
      'computer', 'network', 'languages', 'loops', 'expressions',
      'conversions', 'applications', 'loops', 'branches', 'loops',
      'nested-loops', 'applications', 'applications', 'applications', 'applications',
    ],
    judgment: [
      'languages', 'expressions', 'expressions', 'math-functions', 'characters',
      'loops', 'applications', 'nested-loops', 'applications', 'applications',
    ],
  },
  '2024-12': {
    choice: [
      'computer', 'computer', 'expressions', 'loops', 'languages',
      'loops', 'loops', 'expressions', 'applications', 'nested-loops',
      'nested-loops', 'applications', 'applications', 'nested-loops', 'math-functions',
    ],
    judgment: [
      'computer', 'applications', 'expressions', 'math-functions', 'languages',
      'languages', 'loops', 'nested-loops', 'loops', 'loops',
    ],
  },
  '2025-03': {
    choice: [
      'computer', 'flowcharts', 'expressions', 'applications', 'loops',
      'loops', 'loops', 'nested-loops', 'expressions', 'applications',
      'applications', 'applications', 'nested-loops', 'math-functions', 'math-functions',
    ],
    judgment: [
      'languages', 'applications', 'expressions', 'math-functions', 'expressions',
      'loops', 'loops', 'nested-loops', 'loops', 'nested-loops',
    ],
  },
  '2025-06': {
    choice: [
      'computer', 'computer', 'conversions', 'applications', 'languages',
      'applications', 'loops', 'nested-loops', 'loops', 'loops',
      'nested-loops', 'expressions', 'applications', 'applications', 'nested-loops',
    ],
    judgment: [
      'computer', 'applications', 'expressions', 'math-functions', 'conversions',
      'conversions', 'loops', 'loops', 'loops', 'nested-loops',
    ],
  },
  '2025-09': {
    choice: [
      'computer', 'network', 'languages', 'applications', 'expressions',
      'applications', 'nested-loops', 'nested-loops', 'applications', 'loops',
      'applications', 'applications', 'nested-loops', 'characters', 'applications',
    ],
    judgment: [
      'languages', 'applications', 'expressions', 'expressions', 'conversions',
      'characters', 'loops', 'applications', 'nested-loops', 'characters',
    ],
  },
  '2025-12': {
    choice: [
      'computer', 'network', 'languages', 'applications', 'conversions',
      'applications', 'loops', 'nested-loops', 'nested-loops', 'loops',
      'loops', 'nested-loops', 'applications', 'nested-loops', 'applications',
    ],
    judgment: [
      'languages', 'expressions', 'conversions', 'applications', 'expressions',
      'characters', 'applications', 'applications', 'nested-loops', 'nested-loops',
    ],
  },
  '2026-03': {
    choice: [
      'computer', 'flowcharts', 'languages', 'expressions', 'conversions',
      'nested-loops', 'expressions', 'nested-loops', 'nested-loops', 'loops',
      'loops', 'nested-loops', 'applications', 'nested-loops', 'applications',
    ],
    judgment: [
      'computer', 'characters', 'conversions', 'loops', 'loops',
      'loops', 'math-functions', 'nested-loops', 'nested-loops', 'nested-loops',
    ],
  },
  '2026-06': {
    choice: [
      'computer', 'computer', 'conversions', 'expressions', 'conversions',
      'nested-loops', 'nested-loops', 'expressions', 'nested-loops', 'nested-loops',
      'applications', 'nested-loops', 'applications', 'nested-loops', 'applications',
    ],
    judgment: [
      'computer', 'expressions', 'conversions', 'loops', 'branches',
      'nested-loops', 'nested-loops', 'nested-loops', 'applications', 'nested-loops',
    ],
  },
  '2026-09': {
    choice: [
      'languages', 'computer', 'conversions', 'conversions', 'expressions',
      'loops', 'nested-loops', 'loops', 'loops', 'applications',
      'nested-loops', 'nested-loops', 'nested-loops', 'branches', 'branches',
    ],
    judgment: [
      'languages', 'expressions', 'characters', 'expressions', 'expressions',
      'loops', 'loops', 'nested-loops', 'applications', 'math-functions',
    ],
  },
};


export const level2SelfChecks = {
  computer: {
    question: '程序反复读取同一小块数据。为了缩短 CPU 等待的时间，最直接利用的是哪一种存储部件？',
    options: ['U 盘', '高速缓存 Cache', '机械硬盘', '光盘'],
    answer: 1,
    why: '高速缓存容量小、速度快，会保存近期访问的数据。重复访问命中缓存时，CPU 可以更快地取到数据。',
  },
  network: {
    question: '同一间机房的电脑都接到一台交换机。即使机房断开互联网，这些电脑仍能互相通信。这个机房内部使用的是哪类网络？',
    options: ['广域网', '城域网', '局域网', '互联网'],
    answer: 2,
    why: '这个网络的通信范围在一间机房内，属于局域网。是否连接互联网不改变它的覆盖范围。',
  },
  languages: {
    question: '以下代码会输出什么？',
    code: 'int total = 4;\nint Total = 9;\nstd::cout << total;',
    options: ['4', '9', '13', '两个变量重名，编译失败'],
    answer: 0,
    why: 'C++ 区分标识符的大小写。`total` 和 `Total` 是两个变量，输出的是小写名字对应的 4。',
  },
  flowcharts: {
    question: '流程图中的一步要根据 `i < 5` 的真假走向不同的路径。这一步应画在哪种框里？',
    options: ['起止框', '输入输出框', '处理框', '判断框'],
    answer: 3,
    why: '判断框通常画成菱形。它按条件的真假选择出口；变量赋值或计算则写在处理框里。',
  },
  characters: {
    question: '在采用 ASCII 的环境中，执行下面的语句会输出什么？',
    code: "std::cout << ('B' - 'A');",
    options: ['A', 'B', '1', '66'],
    answer: 2,
    why: '同为大写字母的 A、B 编码连续。做减法会先将字符提升为整数，66 − 65 得到 1。',
  },
  conversions: {
    question: '下面两项分别输出什么？',
    code: "std::cout << static_cast<int>(-4.7) << ' ' << (5 / 2.0);",
    options: ['-5 和 2', '-4 和 2.5', '-5 和 2.5', '-4 和 2'],
    answer: 1,
    why: '在可表示范围内，把浮点数转换成整数会向零截断。除法中有浮点操作数 `2.0`，因此右侧执行浮点除法。',
  },
  expressions: {
    question: '执行下列代码时会发生什么？',
    code: 'int divisor = 0;\nbool ok = divisor != 0 && 12 / divisor > 3;',
    options: ['`ok` 是 false，右侧没有执行', '`ok` 是 true', '执行了除以零', '语法错误'],
    answer: 0,
    why: '`&&` 的左侧为假时，整个条件已为假，右侧不再计算，因此不会执行除法。',
  },
  branches: {
    question: '下面的分支会输出什么？',
    code: 'int score = 96;\nif (score >= 60) std::cout << "B";\nelse if (score >= 90) std::cout << "A";\nelse std::cout << "C";',
    options: ['A', 'AB', 'C', 'B'],
    answer: 3,
    why: '第一个条件已成立，执行后结束这一组分支。若想将 90 分以上判为 A，要先判断更严格的条件。',
  },
  loops: {
    question: '循环结束后 `count` 等于多少？',
    code: 'int count = 0;\nfor (int i = 0; i <= 4; ++i) {\n    if (i == 2) continue;\n    ++count;\n}',
    options: ['2', '4', '5', '0'],
    answer: 1,
    why: '`i` 依次取 0 至 4。`i == 2` 时跳过自增，其余四轮各加一次。',
  },
  'nested-loops': {
    question: '下面的内层循环体总共执行几次？',
    code: 'int count = 0;\nfor (int row = 1; row <= 3; ++row)\n    for (int col = 1; col < row; ++col)\n        ++count;',
    options: ['9', '6', '3', '2'],
    answer: 2,
    why: '三轮外层循环对应的内层执行次数分别是 0、1、2。把逐轮次数相加得到 3。',
  },
  'math-functions': {
    question: '下面的表达式值是多少？',
    code: 'std::max(std::abs(-4), 3)',
    options: ['4', '-4', '3', '7'],
    answer: 0,
    why: '先求 `std::abs(-4)` 得到 4，再比较 4 和 3。`std::max` 返回较大的值。',
  },
  applications: {
    question: '执行下面的两条语句后，`digit` 的值是多少？',
    code: 'int n = 7025;\nn /= 10;\nint digit = n % 10;',
    options: ['5', '0', '7', '2'],
    answer: 3,
    why: '第一步整除 10 去掉了原来的个位，`n` 变为 702。第二步取余得到 2，也就是原数的十位。',
  },
};
