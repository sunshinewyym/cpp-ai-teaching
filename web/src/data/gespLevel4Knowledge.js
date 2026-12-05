// Content and chapter order from the supplied GESP C++ level 4 handbook.
export const level4Topics = [
  {
    "id": "pointers",
    "title": "指针与引用",
    "group": "语言基础",
    "intro": "从取地址和解引用出发，读懂 const 指针。访问二维数组时，跟踪指针先跨到目标行，再在行内移动到目标列。",
    "sections": [
      {
        "title": "取地址与解引用",
        "text": "`int* p` 声明了一个能指向整数的指针。`&x` 取出 `x` 的地址，把它交给 `p` 后，`*p` 就能读写 `x`。",
        "code": "int x = 10;\nint* p = &x;\n*p = 18;               // x 变为 18",
        "note": "单写 `int* p;` 没有为局部指针指定目标。解引用前，先让它指向仍然存在的对象。"
      },
      {
        "title": "引用是已有变量的别名",
        "text": "`int& r = x;` 让 `r` 和 `x` 指向同一个整数对象。创建引用时就要绑定目标，以后给 `r` 赋值会直接改动 `x`。",
        "code": "int x = 10, y = 6;\nint& r = x;\nr = y;                 // x 变为 6\n++r;                   // x 变为 7，y 仍为 6"
      },
      {
        "title": "在数组中计算地址",
        "text": "指针加一会前进一个元素。若 `p` 指向数组首元素，`*(p + i)` 和 `p[i]` 访问同一项。同一数组中的两个元素指针相减，结果是相隔的元素数。",
        "code": "int a[] = {4, 8, 15};\nint* p = a;\nint value = *(p + 2);   // 15\nint gap = &a[2] - p;    // 2",
        "note": "`a + 3` 位于这个数组的末尾之后，可用作遍历的终点。解引用只允许到最后一个元素 `a[2]`。"
      },
      {
        "title": "指向 C 风格字符串的指针",
        "text": "字符串字面量的末尾有空字符 `\\0`。用 `const char*` 指向它，移动指针即可逐个读取字符。",
        "code": "const char* p = \"GESP\";\nint len = 0;\nwhile (*p != '\\0') {\n    ++len;\n    ++p;\n}\n// len 为 4，p 指向末尾的空字符"
      },
      {
        "title": "const 修饰指向的值还是指针",
        "text": "读声明时以星号为界。`const int* p`（也可写 `int const* p`）叫指向常量的指针，通过 `p` 只读整数，`p` 可以改指向。`int* const p` 叫指针常量，初始化后固定指向，仍可以通过 `*p` 修改那个整数。",
        "table": {
          "wrap": true,
          "headers": [
            "声明",
            "能改 `p` 的指向？",
            "能通过 `*p` 改值？"
          ],
          "rows": [
            [
              "`int* p`",
              "能",
              "能"
            ],
            [
              "`const int* p`",
              "能",
              "不能"
            ],
            [
              "`int* const p`",
              "不能",
              "能"
            ],
            [
              "`const int* const p`",
              "不能",
              "不能"
            ]
          ]
        },
        "code": "int a = 10, b = 20;\nconst int* p = &a;\np = &b;                  // 合法，*p 现在为 20\n// *p = 30;             // 编译错误\nint* const q = &a;\n*q = 30;                 // 合法，a 变为 30\n// q = &b;              // 编译错误",
        "note": "在 `const int* p = &a;` 中，`const` 限制的是通过 `p` 写入。若 `a` 本身是 `int`，仍可以直接给 `a` 赋值。"
      },
      {
        "title": "二维数组的行指针 int (*p)[4]",
        "text": "把 `int goods[3][4]` 看作 3 个元素组成的数组，每个元素都是一整行，类型为 `int[4]`。用 `goods` 初始化指针时，`goods` 转换为指向首行的指针 `&goods[0]`，类型为 `int (*)[4]`。",
        "code": "int goods[3][4] = {};\nint (*p)[4] = goods;     // 指向一个含 4 个 int 的数组\nint* first = goods[0];   // 第一行转换为指向首个整数的指针\nint* slots[4] = {};      // 含 4 个 int* 的数组",
        "table": {
          "wrap": true,
          "headers": [
            "表达式",
            "含义",
            "类型"
          ],
          "rows": [
            [
              "`&goods[0]`",
              "第一行的地址",
              "`int (*)[4]`"
            ],
            [
              "`goods[0]`",
              "第一行。参与指针运算时转成指向首个整数的指针",
              "`int[4]`（转换前）"
            ],
            [
              "`&goods[0][0]`",
              "第一个整数的地址",
              "`int*`"
            ]
          ]
        },
        "note": "括号里的 `*p` 表明 `p` 是指针，后面的 `[4]` 表明它指向一行。`p + 1` 跨一整行，步长为 `sizeof(*p)`，即 `4 * sizeof(int)`。`first + 1` 在第一行内前进一个整数。`int* slots[4]` 是指针数组，`int**` 指向 `int*` 对象。"
      },
      {
        "title": "用指针访问二维数组时先行后列",
        "text": "从 `p = goods` 出发，先用 `p + i` 找到下标为 `i` 的行，对它解引用得到 `goods[i]` 这一行。做 `*(p + i) + j` 时，这一行转换为首元素指针，再向右走 `j` 个整数。最后解引用得到 `goods[i][j]`。",
        "matrix": [
          [
            2,
            4,
            6,
            8
          ],
          [
            10,
            12,
            14,
            16
          ],
          [
            18,
            20,
            22,
            24
          ]
        ],
        "code": "int goods[3][4] = {\n    {2, 4, 6, 8},\n    {10, 12, 14, 16},\n    {18, 20, 22, 24}\n};\nint (*p)[4] = goods;\nint x = *(*(p + 1) + 2);  // 14\nint y = p[1][2];          // 14\nint z = goods[1][2];      // 14",
        "note": "下标从 0 开始。第 2 行、第 3 列写作 `[1][2]`。在本例中 `i` 可取 0 到 2，`j` 可取 0 到 3。可以用 `p + 3` 表示行遍历的终点，终点地址不能解引用。"
      },
      {
        "title": "用行指针遍历二维数组",
        "text": "给函数传入行指针和实际行数，函数就能在 `i` 指定的行里用 `j` 遍历各列。下面的形参也可写成 `int p[][4]`，列数仍是 4。",
        "code": "int totalStock(int (*p)[4], int rows) {\n    int sum = 0;\n    for (int i = 0; i < rows; ++i) {\n        for (int j = 0; j < 4; ++j) {\n            sum += p[i][j];\n        }\n    }\n    return sum;\n}\n// 传入上例：totalStock(goods, 3) 得到 156。",
        "note": "只读函数可以把形参写成 `const int (*p)[4]`。此时 `p[i][j]` 可以取值，通过它赋值会被编译器拒绝。",
        "link": {
          "href": "#topic/functions/3",
          "label": "复习二维数组作为函数参数"
        }
      }
    ],
    "quiz": {
      "question": "执行下面的代码后，变量 `x` 的值是多少？",
      "options": [
        "8",
        "11",
        "14"
      ],
      "answer": 2,
      "why": "`*p` 和 `r` 都访问 `x`。第一次运算得到 7，第二次运算得到 14。",
      "code": "int x = 4;\nint* p = &x;\nint& r = x;\n*p += 3;\nr *= 2;"
    },
    "practice": [
      {
        "id": "practice-const-pointer",
        "label": "原题 2 · const 指针声明",
        "quiz": {
          "question": "关于下面指针声明的说法，正确的是哪一项？",
          "code": "int a = 10;\nint b = 20;\nconst int* p = &a;",
          "options": [
            "可以通过 `p` 修改 `a` 的值",
            "可以令 `p = &b`",
            "`p` 的指向和所指向的值都不能修改",
            "`p` 必须始终指向 `a`"
          ],
          "answer": 1,
          "why": "`const int*` 允许改变指针保存的地址，因此 `p = &b` 合法。通过 `*p` 可以读取整数，给 `*p` 赋值会被编译器拒绝。"
        }
      },
      {
        "id": "practice-row-pointer",
        "label": "原题 3 · 指针访问二维数组",
        "quiz": {
          "question": "小杨用二维数组记录仓库货物数量。执行下面代码后，`x` 的值是多少？",
          "code": "int goods[3][4] = {\n    {2, 4, 6, 8},\n    {10, 12, 14, 16},\n    {18, 20, 22, 24}\n};\nint (*p)[4] = goods;\nint x = *(*(p + 1) + 2);",
          "options": [
            "12",
            "14",
            "20",
            "22"
          ],
          "answer": 1,
          "why": "`p + 1` 先跨一整行，来到第 2 行。对它解引用得到这一行，随后 `+ 2` 指向该行第 3 个整数，最终读到 `goods[1][2]`，即 14。"
        }
      }
    ],
    "description": "理解 const 如何修饰指针，练习用行指针访问二维数组。"
  },
  {
    "id": "functions",
    "title": "函数与参数",
    "group": "语言基础",
    "intro": "把重复出现的计算写成函数。读一次调用时，可以依次跟踪传入的值、函数里的改动和返回的结果。",
    "sections": [
      {
        "title": "声明、定义与调用",
        "text": "声明给出返回类型、函数名和参数列表。定义写出函数体。调用处填入实参，它们依次对应定义中的形参。`return` 把结果送回调用处，`void` 表示无需返回值。",
        "code": "int area(int w, int h);     // 声明\nint area(int w, int h) {    // 定义，w、h 是形参\n    return w * h;\n}\nint ans = area(3, 4);       // 调用，3、4 是实参，结果为 12"
      },
      {
        "title": "值、引用与指针传参",
        "text": "值形参保存实参的副本。引用形参直接访问原变量。指针形参接收地址的副本，用 `*p` 可以更新地址指向的对象。",
        "code": "void byValue(int x) { ++x; }\nvoid byRef(int& x) { ++x; }\nvoid byPtr(int* p) { ++(*p); }\n\nvoid demo() {\n    int n = 5;\n    byValue(n);         // n 仍为 5\n    byRef(n);           // n 变为 6\n    byPtr(&n);          // n 变为 7\n}"
      },
      {
        "title": "一维数组作为参数",
        "text": "参数位置的 `int a[]` 会被调整为 `int* a`。调用者同时传入有效元素个数，函数就可以控制遍历范围。",
        "code": "void addOne(int a[], int n) {\n    for (int i = 0; i < n; ++i) {\n        ++a[i];\n    }\n}\n// int a[] = {2, 4}; 调用 addOne(a, 2) 后变为 {3, 5}",
        "note": "写成 `void addOne(int* a, int n)` 表示同一函数接口。在函数里对形参 `a` 使用 `sizeof`，得到的是指针占用的字节数。"
      },
      {
        "title": "二维数组作为参数",
        "text": "在普通函数的数组形参中，`const int a[][3]` 会调整为 `const int (*a)[3]`。可以省略第一维，固定列数用来确定跨过一行时要跳过几个整数。",
        "code": "int sumFirstCol(const int a[][3], int rows) {\n    int sum = 0;\n    for (int r = 0; r < rows; ++r) {\n        sum += a[r][0];\n    }\n    return sum;\n}\n// 对 {{1, 2, 3}, {4, 5, 6}} 调用并传入 2 行，结果为 5",
        "link": {
          "href": "#topic/pointers/6",
          "label": "看行指针怎样访问二维数组"
        }
      },
      {
        "title": "同名函数与重载",
        "text": "同名函数可以用不同的参数列表区分，例如改变参数类型、类型的排列顺序或参数个数。只改变形参名字或返回类型，都会保留相同的参数列表，无法形成重载。",
        "code": "int twice(int x) { return x * 2; }\ndouble twice(double x) { return x * 2; }\n// twice(3) 调用整数版本，twice(1.5) 调用 double 版本",
        "extra": true
      }
    ],
    "quiz": {
      "question": "若 `x = 1`、`y = 3`，调用 `move(x, y)` 后，两者分别是多少？",
      "options": [
        "3 和 6",
        "1 和 4",
        "1 和 6"
      ],
      "answer": 2,
      "why": "形参 `a` 得到 `x` 的副本，变为 3 时 `x` 仍为 1。形参 `b` 是 `y` 的别名，所以 `y` 变为 `3 + 3 = 6`。",
      "code": "void move(int a, int& b) {\n    a += 2;\n    b += a;\n}"
    },
    "description": "追踪一次函数调用，弄清哪种传参会改变原变量。"
  },
  {
    "id": "structs",
    "title": "结构体",
    "group": "语言基础",
    "intro": "一个学生有编号和成绩，一个点有横坐标和纵坐标。结构体可以把属于同一个对象的数据放在一起。",
    "sections": [
      {
        "title": "定义结构体与访问成员",
        "text": "`struct` 定义一种新类型，大括号中列出成员，末尾加分号。创建对象后，通过点号访问指定成员。",
        "code": "struct Point {\n    int x, y;\n};\nPoint p{};              // x 和 y 都为 0\np.x = 20;              // 给已有成员赋值",
        "note": "`Point p{};` 在创建对象时初始化成员。随后执行的 `p.x = 20;` 属于赋值。"
      },
      {
        "title": "按成员顺序初始化",
        "text": "对于这里的 `Point`，花括号中的值按声明顺序交给成员，先是 `x`，再是 `y`。",
        "code": "Point a = {10, 20};\nPoint b{30, 40};        // C++11 列表初始化\nPoint c{7};             // c.x 为 7，c.y 为 0"
      },
      {
        "title": "结构体的嵌套",
        "text": "成员也可以是另一个结构体。读 `s.start.y` 时，先找到线段 `s` 的起点，再读取起点的纵坐标。",
        "code": "struct Segment {\n    Point start, end;\n};\nSegment s{{1, 2}, {5, 8}};\nint dy = s.end.y - s.start.y;  // 8 - 2 = 6"
      },
      {
        "title": "使用构造函数初始化",
        "text": "构造函数与类型同名，没有返回类型。下面的写法在创建点时接收两个参数，用成员初始化列表设置坐标。",
        "code": "struct GridPoint {\n    int x, y;\n    GridPoint(int a, int b) : x(a), y(b) {}\n};\nGridPoint p(90, 100);   // p.x 为 90，p.y 为 100",
        "extra": true
      }
    ],
    "quiz": {
      "question": "执行下面的代码后，点 `p` 的坐标是多少？",
      "options": [
        "(6, 5)",
        "(3, 6)",
        "(5, 6)"
      ],
      "answer": 0,
      "why": "先按顺序把 3、5 交给 `x`、`y`，再用 `5 + 1` 更新 `p.x`。纵坐标仍然是 5。",
      "code": "struct Point { int x, y; };\nPoint p{3, 5};\np.x = p.y + 1;"
    },
    "description": "把相关数据组成记录，读懂成员访问和嵌套。"
  },
  {
    "id": "scope",
    "title": "变量作用域",
    "group": "语言基础",
    "intro": "阅读程序时，先确认每个名字在哪一对大括号里声明。即使拼写相同，两处的变量也可能各有一份值。",
    "sections": [
      {
        "title": "全局变量",
        "text": "在所有函数之外定义的变量，其名字从声明处起，可在本文件后续的函数中使用。下面两次调用会更新同一个计数器。",
        "code": "int total = 0;\nvoid record() {\n    ++total;\n}\n// 依次调用 record() 两次，total 变为 2"
      },
      {
        "title": "局部变量与形参",
        "text": "在代码块中声明的名字，从声明处一直可见到该块结束。函数的形参可在函数体中使用，`for` 初始化部分声明的循环变量只在本次循环语句中可见。",
        "code": "int sumTo(int n) {\n    int sum = 0;\n    for (int i = 1; i <= n; ++i) {\n        sum += i;\n    }\n    return sum;         // 此处能用 sum 和 n\n}"
      },
      {
        "title": "同名变量的遮蔽",
        "text": "在内层声明同名变量时，该层的代码优先访问内层变量。离开这个代码块后，外层名字重新可见。`::` 可以指定全局作用域。",
        "code": "int score = 10;\nint result() {\n    int score = 4;\n    {\n        int score = 2;\n        ++score;        // 只修改最内层变量\n    }\n    return score + ::score;  // 4 + 10 = 14\n}"
      }
    ],
    "quiz": {
      "question": "执行下面的代码后，外层变量 `n` 的值是多少？",
      "options": [
        "10",
        "5",
        "8"
      ],
      "answer": 1,
      "why": "内层的 7 加一后成为 8，外层的 `n` 仍然是 3。走出内层后执行 `n += 2`，得到 5。",
      "code": "int n = 3;\n{ int n = 7; ++n; }\nn += 2;"
    },
    "description": "沿大括号寻找声明，分清同名变量各自的值。"
  },
  {
    "id": "arrays",
    "title": "二维与多维数组",
    "group": "语言基础",
    "intro": "从一张座位表开始，学习用多个下标定位元素，再用循环按行、按列处理数据。",
    "sections": [
      {
        "title": "看懂行、列和下标",
        "text": "`int seat[2][3]` 表示两行三列，每行都是一个含三个整数的一维数组。两个下标都从 0 开始，`seat[1][2]` 表示第 2 行第 3 列。",
        "code": "int seat[2][3] = {{12, 15}, {18, 16, 20}};\nint a = seat[0][2];  // 0：第一行缺少的元素补零\nint b = seat[1][2];  // 20",
        "note": "行号应小于 2，列号应小于 3。`seat[0][3]` 已超出第一行的范围。",
        "link": {
          "href": "#topic/pointers/6",
          "label": "用指针在二维数组上选行和列"
        }
      },
      {
        "title": "用两层循环求每行总分",
        "text": "把每行看成一位选手的三轮得分。外层循环更换选手，内层循环依次累加该选手的三轮得分。每换一行就把 `sum` 清零。",
        "code": "int score[2][3] = {{8, 6, 9}, {7, 5, 8}};\nfor (int row = 0; row < 2; ++row) {\n    int sum = 0;\n    for (int col = 0; col < 3; ++col) {\n        sum += score[row][col];\n    }\n    std::cout << sum << '\\n';\n}",
        "note": "输出依次为 23、20。若要算每轮的总分，可让外层循环枚举列，内层循环枚举行。"
      },
      {
        "title": "给数组增加一维",
        "text": "记录两天的分数时，可以把“天”加在最前面。`score[天][选手][轮次]` 用三个下标定位一个分数，遍历所有分数需要三层循环。",
        "code": "int score[2][2][3] = {};\nscore[1][0][2] = 9;  // 第 2 天，第 1 位选手，第 3 轮\nint points = score[1][0][2];  // 9",
        "note": "先写下每一维的含义，再确定访问顺序。这个数组一共能存放 2 × 2 × 3 = 12 个整数。"
      }
    ],
    "quiz": {
      "question": "给定 `int a[2][3] = {{1, 2}, {4, 5, 6}};`，`a[0][2] + a[1][0]` 的值是多少？",
      "options": [
        "3",
        "4",
        "6"
      ],
      "answer": 1,
      "why": "第一行未显式填写的第 3 个元素补零，第二行的第 1 个元素为 4，相加得到 4。"
    },
    "description": "用行、列和多重下标访问元素，按维度遍历数据。"
  },
  {
    "id": "recurrence",
    "title": "递推",
    "group": "算法思维",
    "intro": "爬上一段台阶有多少种走法？从已经算出的小问题出发，每一步只用已知答案。",
    "sections": [
      {
        "title": "从最后一步找规律",
        "text": "每次可以爬 1 级或 2 级。设 `f[i]` 为恰好到达第 `i` 级的走法数。最后跨 1 级的走法来自第 `i-1` 级，最后跨 2 级的走法来自第 `i-2` 级。两组走法互不重叠，所以 `f[i] = f[i-1] + f[i-2]`（`i ≥ 2`）。"
      },
      {
        "title": "给递推式一个起点",
        "text": "`f[0] = 1`，代表从起点出发，什么也不做的那一种走法。`f[1] = 1`，即跨 1 级。依次算出 `f[2] = 2`、`f[3] = 3`、`f[4] = 5`。",
        "table": {
          "headers": [
            "台阶数 i",
            "0",
            "1",
            "2",
            "3",
            "4",
            "5"
          ],
          "rows": [
            [
              "走法数 f[i]",
              "1",
              "1",
              "2",
              "3",
              "5",
              "8"
            ]
          ]
        }
      },
      {
        "title": "沿依赖方向填表",
        "text": "计算第 `i` 项时，前两项都要已经算好，因此按下标从小到大循环。若要取 `f[n]`，数组必须能访问到下标 `n`。",
        "code": "const int n = 5;\nint f[n + 1] = {1, 1};\nfor (int i = 2; i <= n; ++i) {\n    f[i] = f[i - 1] + f[i - 2];\n}\nstd::cout << f[n];  // 输出 8",
        "note": "本例固定 n = 5。若改为读入 n，先处理 n = 0，再写入 f[1]，并根据数据范围选择整数类型。"
      }
    ],
    "quiz": {
      "question": "每次爬 1 级或 2 级。已知到第 4 级有 5 种走法，到第 5 级有 8 种，到第 6 级有几种？",
      "options": [
        "10 种",
        "13 种",
        "16 种"
      ],
      "answer": 1,
      "why": "最后跨 1 级的 8 种来自第 5 级，最后跨 2 级的 5 种来自第 4 级，合计 13 种。"
    },
    "description": "从台阶走法出发，推导初值、转移式和计算顺序。"
  },
  {
    "id": "sorting",
    "title": "排序算法",
    "group": "算法思维",
    "intro": "用同一组数认识三种升序排序，观察每一轮结束后，哪些位置或区间已经排好。",
    "sections": [
      {
        "title": "用相同关键字理解稳定性",
        "text": "把 `2甲、2乙、1` 按数字升序排列。甲、乙是身份标签，只比较数字。稳定排序会得到 `1、2甲、2乙`，保留两个 2 的先后。如果某组输入会让同值元素交换先后，这种排序就不稳定。"
      },
      {
        "title": "冒泡排序 · 相邻比较",
        "text": "从左向右比较相邻元素，左大右小时交换。一趟结束，本趟最大值到达右端。`end` 表示本趟最后一个待排位置。示例中的 `std::swap` 需包含 `<utility>`。",
        "code": "void bubbleSort(int a[], int n) {\n    for (int end = n - 1; end > 0; --end) {\n        bool changed = false;\n        for (int j = 0; j < end; ++j) {\n            if (a[j] > a[j + 1]) {\n                std::swap(a[j], a[j + 1]);\n                changed = true;\n            }\n        }\n        if (!changed) break;\n    }\n}",
        "note": "对 4、2、3、1 做第一趟，依次得到 2、4、3、1 → 2、3、4、1 → 2、3、1、4。相等时跳过交换，可保持稳定。",
        "drill": {
          "question": "补全内层边界：for (int j = 0; ____; ++j)。循环体会读取 a[j + 1]，本趟最右下标是 end。",
          "answer": "j < end。最后一次比较 a[end - 1] 和 a[end]。"
        }
      },
      {
        "title": "选择排序 · 找最小值",
        "text": "第 `i` 轮在 `a[i]` 到 `a[n-1]` 中寻找最小值，记录它的位置，再把它换到 `i`。一轮结束，左边多一个放到最终位置的元素。",
        "code": "void selectionSort(int a[], int n) {\n    for (int i = 0; i + 1 < n; ++i) {\n        int pos = i;\n        for (int j = i + 1; j < n; ++j) {\n            if (a[j] < a[pos]) pos = j;\n        }\n        if (pos != i) std::swap(a[i], a[pos]);\n    }\n}",
        "note": "用 2甲、2乙、1 试一轮。1 和 2甲 交换后得到 1、2乙、2甲。这个例子就能说明常见的交换式选择排序不稳定。",
        "drill": {
          "question": "补全找最小值的语句：if (a[j] < a[pos]) pos = ____。此处要保存什么？",
          "answer": "j。pos 记录下标，之后还需要用它交换两个位置的元素。"
        }
      },
      {
        "title": "插入排序 · 插入有序区",
        "text": "像整理手上的纸牌。保存待插入的 `key`，将左侧有序区中比它大的数依次右移，再把 `key` 放进空出的位置。",
        "code": "void insertionSort(int a[], int n) {\n    for (int i = 1; i < n; ++i) {\n        int key = a[i];\n        int j = i - 1;\n        while (j >= 0 && a[j] > key) {\n            a[j + 1] = a[j];\n            --j;\n        }\n        a[j + 1] = key;\n    }\n}",
        "note": "把 3 插入 2、4 后，4 右移一格，得到 2、3、4。判断时先检查 j 的范围，相等时停止右移。",
        "drill": {
          "question": "右移循环结束后，用 a[____] = key 完成插入。此时 j 可能等于 −1。",
          "answer": "j + 1。当 j 等于 −1 时，空位正是 a[0]。"
        }
      },
      {
        "title": "快速排序与归并排序",
        "extra": true,
        "text": "快速排序选一个基准值，把元素按大小划分，再分别处理子区间。例如以 3 为基准，4、1、3、2 可分成小于 3 的 1、2 和大于 3 的 4。归并排序先对两半分别排序，再合并两个有序区间。合并 1、4 和 2、3 时，依次取出 1、2、3、4。",
        "note": "归并时遇到相等关键字，先取左侧，便可保持稳定。常见原地快排在划分时会跨位置交换，不能保证稳定。"
      }
    ],
    "quiz": {
      "question": "用交换式选择排序把 3甲、3乙、1 升序排列。第一轮结束后是哪一项？",
      "options": [
        "1、3甲、3乙",
        "3乙、1、3甲",
        "1、3乙、3甲"
      ],
      "answer": 2,
      "why": "选中的 1 与首位的 3甲 交换，3乙 留在原处，因此两个 3 的相对顺序改变。"
    },
    "description": "逐趟推演冒泡、选择和插入排序，判断稳定性。"
  },
  {
    "id": "complexity",
    "title": "算法复杂度",
    "group": "算法思维",
    "intro": "先找程序反复执行的操作，再看数据规模 n 增大时，它的次数和额外存储怎样增长。",
    "sections": [
      {
        "title": "数一数循环执行几次",
        "text": "外层 `i` 依次取 0 到 `n-1`。内层分别执行 0、1、2、…、`n-1` 次，总计 `n(n-1)/2` 次。忽略常数和低阶项，时间复杂度记作 `O(n²)`。",
        "code": "const int n = 4;\nint count = 0;\nfor (int i = 0; i < n; ++i) {\n    for (int j = 0; j < i; ++j) {\n        ++count;\n    }\n}\nstd::cout << count;  // 输出 6",
        "note": "两段先后执行的单层循环要把次数相加。各遍历 n 次，总工作量是 2n，仍为 O(n)。"
      },
      {
        "title": "比较多项式与指数增长",
        "text": "`n²` 把 n 放在底数上，属于多项式增长。`2ⁿ` 把 n 放在指数上，例如枚举 n 个物品的所有选取方案会得到 2ⁿ 种组合。n 每增加 1，组合数就翻倍。",
        "table": {
          "headers": [
            "规模 n",
            "线性 n",
            "平方 n²",
            "指数 2ⁿ"
          ],
          "rows": [
            [
              "5",
              "5",
              "25",
              "32"
            ],
            [
              "10",
              "10",
              "100",
              "1,024"
            ],
            [
              "20",
              "20",
              "400",
              "1,048,576"
            ]
          ]
        }
      },
      {
        "title": "比较排序的时间与稳定性",
        "text": "下表给出常见数组实现的时间数量级。冒泡使用提前结束标记，选择排序交换最小值，插入排序仅右移严格较大的元素。平均一列按互异元素的随机排列估计。",
        "table": {
          "headers": [
            "算法",
            "最好",
            "平均",
            "最坏",
            "稳定"
          ],
          "rows": [
            [
              "冒泡",
              "O(n)",
              "O(n²)",
              "O(n²)",
              "是"
            ],
            [
              "选择",
              "O(n²)",
              "O(n²)",
              "O(n²)",
              "否"
            ],
            [
              "插入",
              "O(n)",
              "O(n²)",
              "O(n²)",
              "是"
            ],
            [
              "快速（拓展）",
              "O(n log n)",
              "O(n log n)",
              "O(n²)",
              "否"
            ],
            [
              "归并（拓展）",
              "O(n log n)",
              "O(n log n)",
              "O(n log n)",
              "是"
            ]
          ]
        },
        "note": "升序输入让冒泡一趟结束、插入无需右移；逆序输入让两者达到最坏情况。选择排序始终扫描未排区间。常规快排在每次均衡划分时最好、总把极值选作基准时最坏。标准归并每层都合并，不跳过有序区间。"
      },
      {
        "title": "时间与额外空间分别估计",
        "text": "遍历长度为 n 的数组求和，要看 n 个元素，耗时 `O(n)`。若只用一个变量存放总和，额外空间是 `O(1)`。若把每个前缀和都存入长度为 n 的新数组，额外空间变成 `O(n)`。",
        "note": "这里按固定大小的整数计数。估计额外空间时，关注算法新占用的存储，包括递归调用栈。"
      }
    ],
    "quiz": {
      "question": "一个程序先遍历 n 个数，再做 n × n 次比较。忽略常数后，整体时间复杂度是多少？",
      "options": [
        "O(n²)",
        "O(n³)",
        "O(2ⁿ)"
      ],
      "answer": 0,
      "why": "先后执行的两部分共花 n + n² 量级的操作。n 增大时，最高次项 n² 决定增长速度。"
    },
    "description": "数循环与比较次数，估算时间和额外空间。"
  },
  {
    "id": "files",
    "title": "文件操作",
    "group": "程序实践",
    "intro": "从打开文件开始，跟踪每次读走哪些字符，再判断文件流、标准输入和标准输出各自指向哪里。",
    "sections": [
      {
        "title": "打开输入文件并检查状态",
        "text": "引入 `<fstream>` 后，`std::ifstream` 可读取文件，`std::ofstream` 可写入文件。创建流对象时传入路径即可打开文件，`if (!fin)` 可以检查刚才打开输入文件的操作是否成功。",
        "code": "std::ifstream fin(\"scores.txt\");\nif (!fin) {\n    std::cerr << \"无法打开 scores.txt\\n\";\n    return 1;  // 在 main 中结束程序\n}",
        "note": "相对路径从程序的工作目录开始查找。若想打开已有文件并同时读写，可使用 `std::fstream` 搭配 `std::ios::in | std::ios::out`。"
      },
      {
        "title": "每成功读入一次，就处理一个数",
        "text": "接着使用已打开的 `fin`。将提取表达式直接写进 `while` 条件，只有本次成功读到整数时才进入循环。",
        "code": "int value;\nlong long total = 0;\nwhile (fin >> value) {\n    total += value;\n}\nfin.close();",
        "note": "假设文件内容是 `3 5 8`，结果就是 16。文件末尾或无法转为整数的文本都会使提取失败。只判断 `!fin.eof()` 无法保证下一次读取成功。"
      },
      {
        "title": "写入结果并关闭",
        "text": "`std::ofstream` 默认从头写，打开已有文件时会清空原有内容。若要保留历史记录并在末尾追加，打开时传入 `std::ios::app`。",
        "code": "std::ofstream fout(\"result.txt\");\nif (!fout) return 1;\nfout << total << '\\n';\nfout.close();\nif (!fout) return 1;  // 检查写入和关闭是否成功",
        "note": "承接上例，`result.txt` 的第一行为 `16`。流对象离开作用域时也会自动关闭文件。"
      },
      {
        "title": "用 freopen 重定向标准输入输出",
        "text": "`std::freopen` 定义在 `<cstdio>` 中。把标准输入和标准输出重定向到文件后，后续 `std::cin` 和 `std::cout` 就从指定文件读写。",
        "code": "#include <cstdio>\n#include <iostream>\n\nint main() {\n    if (!std::freopen(\"in.txt\", \"r\", stdin)) return 1;\n    if (!std::freopen(\"out.txt\", \"w\", stdout)) return 1;\n    int x;\n    if (std::cin >> x) std::cout << x + 1 << '\\n';\n}",
        "note": "若 `in.txt` 中有 7，`out.txt` 会得到 8。`\"r\"` 用于读取，`\"w\"` 用于覆盖写入，`\"a\"` 用于追加。第三个参数 `stdin` 对应标准输入，`stdout` 对应标准输出。"
      },
      {
        "title": "按整数、单词和整行读取",
        "text": "`fin >> token` 读一个以空白分隔的单词，变量叫 `line` 时规则也一样。`fin >> x` 把符合格式的字符解析为整数。`std::getline(fin, line)` 从当前读取位置读到换行，保留行内空格并取走换行符。",
        "code": "// 1.txt 的第一行是 50 2024 3.16 I\nstd::ifstream fin(\"1.txt\");\nstd::string first, second, rest;\nint x;\nif (fin >> first >> second >> x) {\n    std::getline(fin, rest);\n    std::cout << x << '\\n';     // 3\n    std::cout << rest << '\\n';  // .16 I\n}",
        "note": "先读到字符串 `\"50\"`、`\"2024\"`。按整数读取 `3.16` 时，`3` 被取走，读取位置停在小数点。若文件第一行是 `01234`，以默认十进制读入 `int` 后输出 `1234`（4 位，换行另计）。以 `getline` 读取原始一行，得到 `\"01234\"`（5 个字符）。"
      },
      {
        "title": "用当前工作目录判断文件路径",
        "text": "相对路径从程序运行时的当前工作目录开始解析。IDE 或启动命令可以设置工作目录。假设当前工作目录为 `C:/course/run`，下面是三种常见相对路径和一个绝对路径。",
        "table": {
          "wrap": true,
          "headers": [
            "路径写法",
            "实际查找的位置"
          ],
          "rows": [
            [
              "`GESP.txt`",
              "`C:/course/run/GESP.txt`"
            ],
            [
              "`./data/GESP.txt`",
              "`C:/course/run/data/GESP.txt`"
            ],
            [
              "`../data/GESP.txt`",
              "`C:/course/data/GESP.txt`"
            ],
            [
              "`C:/archive/GESP.txt`",
              "`C:/archive/GESP.txt`（绝对路径）"
            ]
          ]
        },
        "note": "`.` 表示当前目录，`..` 表示上一级目录。单独的文件名是相对路径。"
      },
      {
        "title": "判断 cout 和 ofstream 的输出去向",
        "text": "看 `<<` 左边的流对象。给 `std::ofstream` 打开文件后，通过这个对象写入文件。`std::cout` 继续使用当前的标准输出目的地，重定向后这个目的地可以是文件。",
        "code": "std::ifstream filein(\"1.txt\");   // 只为 filein 打开输入文件\nstd::ofstream fileout;           // 还未打开输出文件\nfileout.open(\"log.txt\", std::ios::app);\nif (!fileout) return 1;\nstd::cout << \"stdout\\n\";         // 写到当前标准输出\nfileout << \"file\\n\";             // 追加到 log.txt",
        "note": "如果只打开 `filein`，`fileout << \"hello\"` 会因输出流未关联文件而写入失败。单独打开 `log.txt` 后若只执行 `std::cout << ...`，日志内容仍发往原有标准输出。"
      },
      {
        "title": "用 rdbuf 临时重定向 cout",
        "text": "`std::cout.rdbuf()` 取得当前输出缓冲区的地址。先保存这个地址，再把 `cout` 的缓冲区换成文件流的缓冲区。写完日志后，在文件流关闭前恢复原缓冲区。",
        "code": "#include <fstream>\n#include <iostream>\n\nint main() {\n    std::ofstream logFile(\"log.txt\");\n    if (!logFile) return 1;\n\n    std::streambuf* original = std::cout.rdbuf();\n    std::cout.rdbuf(logFile.rdbuf());\n    std::cout << \"Welcome to GESP!\" << std::endl;\n    std::cout.rdbuf(original);\n\n    std::cout << \"Done\\n\";\n}",
        "note": "`Welcome to GESP!` 进入 `log.txt`，`Done` 发往恢复后的标准输出。直接写 `logFile << ...` 同样能写进文件。题目要求演示 `cout` 的重定向时，观察更换缓冲区之后的 `cout << ...`。"
      }
    ],
    "quiz": {
      "question": "文件有三个整数 `3 5 8`。以下哪种条件能保证每次进入循环体时，都刚刚读到了一个新的整数？",
      "options": [
        "`while (!fin.eof())`",
        "`while (fin.is_open())`",
        "`while (fin >> x)`"
      ],
      "answer": 2,
      "why": "`fin >> x` 执行本次读取并检查流状态。文件已打开或上次尚未遇到文件末尾，都不能保证这次提取成功。"
    },
    "practice": [
      {
        "id": "practice-file-input",
        "label": "题集改编 · 跟踪读取位置",
        "quiz": {
          "question": "假设 `1.txt` 成功打开，第一行为 `50 2024 3.16 I`。执行后 `x` 的值和下一处待读字符分别是什么？",
          "code": "std::string a, b;\nint x;\nfin >> a >> b >> x;",
          "options": [
            "`2024` 和空格",
            "`3` 和 `.`",
            "`3` 和空格",
            "读取失败"
          ],
          "answer": 1,
          "why": "两次字符串提取依次取走 `50` 和 `2024`。整数提取成功得到 `3`，读取位置留在 `.`，下一次读取会从那里继续。"
        }
      },
      {
        "id": "practice-file-rdbuf",
        "label": "题集改编 · 判断输出去向",
        "quiz": {
          "question": "假设 `log.txt` 成功打开，执行后写入这个文件的文字是哪一项？",
          "code": "std::ofstream logFile(\"log.txt\");\nstd::streambuf* original = std::cout.rdbuf();\nstd::cout.rdbuf(logFile.rdbuf());\nstd::cout << \"A\" << std::endl;\nstd::cout.rdbuf(original);\nstd::cout << \"B\" << std::endl;",
          "options": [
            "只有 `A`",
            "只有 `B`",
            "`A` 和 `B`",
            "两者都没有"
          ],
          "answer": 0,
          "why": "输出 `A` 时 `cout` 使用文件缓冲区。输出 `B` 前已恢复为原标准输出缓冲区。"
        }
      }
    ],
    "description": "跟踪文件读取位置和工作目录，判断 cout 重定向后的输出去向。"
  },
  {
    "id": "exceptions",
    "title": "异常处理",
    "group": "程序实践",
    "intro": "跟踪异常从哪句抛出、怎样沿调用链传播、哪个 catch 能接住，以及处理完后程序从哪里继续。",
    "sections": [
      {
        "title": "在计算前主动抛出异常",
        "text": "算平均值时，人数为零就无法完成除法。可以先检查人数，再用 `throw` 把异常交给调用者。下面这个函数需引入 `<stdexcept>`。",
        "code": "double average(int total, int count) {\n    if (count == 0) {\n        throw std::invalid_argument(\"人数不能为零\");\n    }\n    return static_cast<double>(total) / count;\n}",
        "note": "`average(7, 2)` 返回 3.5。`average(7, 0)` 触发的是主动写出的 `throw`。整数除以零在 C++ 中属于未定义行为，应在除法之前判断分母。"
      },
      {
        "title": "沿着 try、throw、catch 跟踪执行顺序",
        "text": "`try` 中可以写普通语句，也可以调用可能抛出异常的函数。正常执行到块末尾时，跳过全部 `catch`。如果抛出异常，跳过 `try` 中尚未执行的语句，寻找匹配的 `catch`。处理完后从整个结构的下一条语句继续。",
        "code": "try {\n    std::cout << average(7, 0) << '\\n';\n    std::cout << \"计算成功\\n\";\n} catch (const std::invalid_argument& e) {\n    std::cout << e.what() << '\\n';\n}\nstd::cout << \"本次结束\\n\";",
        "note": "输出两行，依次是“人数不能为零”和“本次结束”。`e.what()` 可以取得异常对象保存的说明。"
      },
      {
        "title": "按异常类型匹配处理分支",
        "text": "同一个 `try` 可跟多个 `catch`。程序按书写顺序寻找匹配项。具体的异常类型应放在更通用的基类之前。`catch (...)` 能接住任意类型，须写在最后。",
        "code": "try {\n    throw 4;\n} catch (double x) {\n    std::cout << \"double\";\n} catch (int x) {\n    std::cout << \"int \" << x;\n}",
        "note": "输出 `int 4`。抛出的是 `int`，匹配处理器时不会像普通函数传参那样自动把它转为 `double`。"
      },
      {
        "title": "文件读取失败时查看流状态",
        "text": "标准文件流默认用状态标志记录打开或读取失败，单独包一层 `try` 无法接到这类失败。可以先检查流状态，再按程序需要主动抛出异常。",
        "code": "try {\n    std::ifstream fin(\"scores.txt\");\n    if (!fin) throw std::runtime_error(\"文件打开失败\");\n} catch (const std::runtime_error& e) {\n    std::cerr << e.what() << '\\n';\n}",
        "note": "这段示例需要 `<fstream>`、`<stdexcept>` 和 `<iostream>`。找不到文件时，程序会显示“文件打开失败”。"
      },
      {
        "title": "异常沿调用链向外传播",
        "text": "调用可能抛出异常的函数是合法的。运行到 `throw` 时，程序从当前执行位置沿调用链向外找匹配的 `catch`。如果整条调用链上都没有匹配的处理器，C++ 会调用 `std::terminate()` 终止程序。",
        "code": "#include <iostream>\n\ndouble divide(int a, int b) {\n    if (b == 0) throw \"Division by zero condition!\";\n    return static_cast<double>(a) / b;\n}\n\nvoid run() {\n    double result = divide(10, 0);\n    std::cout << result << '\\n';\n}\n\nint main() {\n    try {\n        run();\n    } catch (const char* message) {\n        std::cout << message << '\\n';\n    }\n}",
        "note": "`divide` 抛出异常，`run` 的输出语句被跳过，`main` 的 `catch` 输出 `Division by zero condition!`。如果改用 `divide(10, 2)`，程序正常输出 5，跳过 `catch`。"
      },
      {
        "title": "辨认抛出的异常值和接收类型",
        "text": "`throw` 后面的表达式决定异常类型。整数、字符串字面量、结构体对象和标准库异常对象都能抛出。一个 `try` 可以接多个处理器，运行时按书写顺序选中第一个匹配的处理器。",
        "code": "struct ErrorInfo { int code; };\ntry {\n    throw ErrorInfo{7};\n} catch (const ErrorInfo& e) {\n    std::cout << e.code << '\\n';  // 7\n}",
        "table": {
          "wrap": true,
          "headers": [
            "抛出的表达式",
            "示例处理器",
            "怎样读取信息"
          ],
          "rows": [
            [
              "`throw 4;`",
              "`catch (int n)`",
              "直接使用 `n`"
            ],
            [
              "`throw \"error\";`",
              "`catch (const char* msg)`",
              "直接使用 `msg`"
            ],
            [
              "`throw ErrorInfo{7};`",
              "`catch (const ErrorInfo& e)`",
              "访问 `e.code`"
            ],
            [
              "`throw std::runtime_error(\"error\");`",
              "`catch (const std::runtime_error& e)`",
              "调用 `e.what()`"
            ],
            [
              "任意类型",
              "`catch (...)`",
              "作为最后一个处理器兜底"
            ]
          ]
        },
        "note": "字符串字面量抛出时转换为 `const char*`。`std::runtime_error` 定义在 `<stdexcept>`，构造时传入的文字可用 `e.what()` 读取。题目里的错误说明由 `catch` 内的输出语句打印。"
      }
    ],
    "quiz": {
      "question": "调用 `average(7, 0)` 抛出异常，并被相应的 `catch` 接住。处理结束后，接下来执行哪里？",
      "options": [
        "回到 `throw` 的下一行",
        "从整个 try-catch 结构后的语句继续",
        "重新调用 `average(7, 0)`"
      ],
      "answer": 1,
      "why": "抛出异常会离开这次调用，跳过尚未执行的 try 代码。处理器正常结束后，程序继续执行整个结构之后的语句。"
    },
    "practice": [
      {
        "id": "practice-exception-chain",
        "label": "题集改编 · 追踪调用链",
        "quiz": {
          "question": "以下代码执行时会输出什么？",
          "code": "void run() {\n    throw \"error\";\n}\n\nint main() {\n    try {\n        run();\n        std::cout << \"done\";\n    } catch (const char* msg) {\n        std::cout << msg;\n    } catch (...) {\n        std::cout << \"unknown\";\n    }\n}",
          "options": [
            "`done`",
            "`error`",
            "`unknown`",
            "程序调用 `std::terminate()`"
          ],
          "answer": 1,
          "why": "异常从 `run()` 传播到 `main`，匹配第一个 `catch`。`try` 内的 `done` 那句被跳过，兜底处理器也不执行。"
        }
      },
      {
        "id": "practice-exception-unhandled",
        "label": "题集改编 · 未捕获的异常",
        "quiz": {
          "question": "下面代码编译通过。运行时，假定调用链上没有其他处理器，会发生什么？",
          "code": "try {\n    throw 4;\n} catch (double n) {\n    std::cout << n;\n}\nstd::cout << \"end\";",
          "options": [
            "输出 `4`",
            "输出 `end`",
            "调用 `std::terminate()` 终止程序",
            "把 `4` 转成 `double` 后重新运行 `try`"
          ],
          "answer": 2,
          "why": "抛出的 `int` 与 `catch (double)` 不匹配。沿调用链向外找不到处理器时，程序调用 `std::terminate()`。"
        }
      }
    ],
    "description": "跟踪异常如何跨函数传播，判断 catch 匹配和未捕获时的结果。"
  }
];
