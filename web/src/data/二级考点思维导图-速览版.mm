<?xml version='1.0' encoding='UTF-8'?>
<map version="1.0.1">
  <node ID="ID_root" TEXT="GESP C++ 二级" COLOR="#ffffff" BACKGROUND_COLOR="#008378" STYLE="bubble">
    <font NAME="SansSerif" SIZE="18" BOLD="true" />
    <node ID="ID_computer" TEXT="计算机系统与存储" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_computer_1" TEXT="常见存储器">
        <node ID="ID_computer_1_1" TEXT="RAM">
          <node ID="ID_computer_1_1_note" TEXT="暂存运行中的程序与数据，通常断电丢失。" COLOR="#384545" />
        </node>
        <node ID="ID_computer_1_2" TEXT="ROM">
          <node ID="ID_computer_1_2_note" TEXT="常存放固件等内容，断电后可保留。" COLOR="#384545" />
        </node>
        <node ID="ID_computer_1_3" TEXT="Cache">
          <node ID="ID_computer_1_3_note" TEXT="缓存 CPU 常用的数据和指令，容量小、速度快。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_computer_2" TEXT="外部存储">
        <node ID="ID_computer_2_note" TEXT="硬盘、固态硬盘和 U 盘可长期保存文件。" COLOR="#384545" />
      </node>
      <node ID="ID_computer_3" TEXT="容量单位">
        <node ID="ID_computer_3_note" TEXT="1 B = 8 bit。容量换算按题目给定的单位。" COLOR="#384545" />
      </node>
      <node ID="ID_computer_4" TEXT="设备与软件">
        <node ID="ID_computer_4_note" TEXT="键盘和摄像头输入信息，显示器输出。操作系统管理资源。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_network" TEXT="网络与协议" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_network_1" TEXT="按范围分类">
        <node ID="ID_network_1_1" TEXT="LAN 局域网">
          <node ID="ID_network_1_1_note" TEXT="覆盖家庭、教室或校园等较小范围。" COLOR="#384545" />
        </node>
        <node ID="ID_network_1_2" TEXT="MAN 城域网">
          <node ID="ID_network_1_2_note" TEXT="覆盖城市范围。" COLOR="#384545" />
        </node>
        <node ID="ID_network_1_3" TEXT="WAN 广域网">
          <node ID="ID_network_1_3_note" TEXT="连接跨城市或国家的网络。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_network_2" TEXT="TCP/IP 四层">
        <node ID="ID_network_2_1" TEXT="应用层">
          <node ID="ID_network_2_1_note" TEXT="HTTP 用于网页请求，DNS 可将域名解析为 IP。" COLOR="#384545" />
        </node>
        <node ID="ID_network_2_2" TEXT="传输层">
          <node ID="ID_network_2_2_note" TEXT="TCP、UDP 提供端到端通信。" COLOR="#384545" />
        </node>
        <node ID="ID_network_2_3" TEXT="网际层">
          <node ID="ID_network_2_3_note" TEXT="IP 提供寻址，路由器在网络之间转发。" COLOR="#384545" />
        </node>
        <node ID="ID_network_2_4" TEXT="网络接口层">
          <node ID="ID_network_2_4_note" TEXT="例如以太网，在链路上收发数据帧。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_network_3" TEXT="OSI 七层">
        <node ID="ID_network_3_note" TEXT="自上而下为应用、表示、会话、传输、网络、数据链路、物理。" COLOR="#384545" />
      </node>
      <node ID="ID_network_4" TEXT="IPv4 与子网">
        <node ID="ID_network_4_note" TEXT="IPv4 四段共 32 位，每段 0 至 255。/24 表示地址前 24 位是网络前缀。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_languages" TEXT="程序设计语言与工具" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_languages_1" TEXT="三类语言">
        <node ID="ID_languages_1_1" TEXT="机器语言">
          <node ID="ID_languages_1_1_note" TEXT="由机器指令组成，CPU 可直接执行。" COLOR="#384545" />
        </node>
        <node ID="ID_languages_1_2" TEXT="汇编语言">
          <node ID="ID_languages_1_2_note" TEXT="用助记符表示指令，由汇编器转换。" COLOR="#384545" />
        </node>
        <node ID="ID_languages_1_3" TEXT="高级语言">
          <node ID="ID_languages_1_3_note" TEXT="便于表达算法，如 C++、Python。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_languages_2" TEXT="编译与链接">
        <node ID="ID_languages_2_note" TEXT="源文件先编译再链接为可执行程序。IDE 整合编辑、构建与调试。" COLOR="#384545" />
      </node>
      <node ID="ID_languages_3" TEXT="标识符">
        <node ID="ID_languages_3_note" TEXT="区分大小写，数字不能开头，避开关键字和保留名称。" COLOR="#384545" />
      </node>
      <node ID="ID_languages_4" TEXT="输入与输出">
        <node ID="ID_languages_4_note" TEXT="cin、scanf 读入，cout、printf 输出，留意格式与换行。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_flowcharts" TEXT="流程图与程序结构" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_flowcharts_1" TEXT="常用符号">
        <node ID="ID_flowcharts_1_1" TEXT="起止框">
          <node ID="ID_flowcharts_1_1_note" TEXT="椭圆或圆角框标记开始、结束。" COLOR="#384545" />
        </node>
        <node ID="ID_flowcharts_1_2" TEXT="平行四边形">
          <node ID="ID_flowcharts_1_2_note" TEXT="表示输入或输出。" COLOR="#384545" />
        </node>
        <node ID="ID_flowcharts_1_3" TEXT="矩形">
          <node ID="ID_flowcharts_1_3_note" TEXT="表示赋值、计算等处理。" COLOR="#384545" />
        </node>
        <node ID="ID_flowcharts_1_4" TEXT="菱形">
          <node ID="ID_flowcharts_1_4_note" TEXT="判断条件，按真假走对应出口。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_flowcharts_2" TEXT="三种结构">
        <node ID="ID_flowcharts_2_note" TEXT="顺序沿箭头前进，分支按条件选路，循环有回边。" COLOR="#384545" />
      </node>
      <node ID="ID_flowcharts_3" TEXT="图与代码互换">
        <node ID="ID_flowcharts_3_note" TEXT="标明条件、执行步骤和更新。代入具体输入沿箭头核对。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_characters" TEXT="字符与 ASCII 编码" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_characters_1" TEXT="常用 ASCII 码">
        <node ID="ID_characters_1_1" TEXT="空格">
          <node ID="ID_characters_1_1_note" TEXT="编码为 32。" COLOR="#384545" />
        </node>
        <node ID="ID_characters_1_2" TEXT="'0' 至 '9'">
          <node ID="ID_characters_1_2_note" TEXT="编码连续，从 48 到 57。" COLOR="#384545" />
        </node>
        <node ID="ID_characters_1_3" TEXT="'A' 至 'Z'">
          <node ID="ID_characters_1_3_note" TEXT="编码连续，从 65 到 90。" COLOR="#384545" />
        </node>
        <node ID="ID_characters_1_4" TEXT="'a' 至 'z'">
          <node ID="ID_characters_1_4_note" TEXT="编码连续，从 97 到 122。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_characters_2" TEXT="字符与编码">
        <node ID="ID_characters_2_note" TEXT="int('A') 得 65，char(65) 得 'A'。字符加减的结果通常为 int。" COLOR="#384545" />
      </node>
      <node ID="ID_characters_3" TEXT="数字字符">
        <node ID="ID_characters_3_note" TEXT="若 ch 在 '0' 到 '9'，ch - '0' 得对应数值。" COLOR="#384545" />
      </node>
      <node ID="ID_characters_4" TEXT="字母大小写">
        <node ID="ID_characters_4_note" TEXT="确认 ch 是小写字母，再用 char(ch - 'a' + 'A') 得大写。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_conversions" TEXT="数据类型与转换" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_conversions_1" TEXT="两种转换">
        <node ID="ID_conversions_1_1" TEXT="隐式转换">
          <node ID="ID_conversions_1_1_note" TEXT="int 与 double 混算时先转为 double，赋值时还可能转换。" COLOR="#384545" />
        </node>
        <node ID="ID_conversions_1_2" TEXT="显式转换">
          <node ID="ID_conversions_1_2_note" TEXT="static_cast&lt;int&gt;(-3.8) 得到 -3，向零截断。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_conversions_2" TEXT="整型除法">
        <node ID="ID_conversions_2_note" TEXT="7 / 2 得 3。先让一个操作数是浮点数，如 7.0 / 2 得 3.5。" COLOR="#384545" />
      </node>
      <node ID="ID_conversions_3" TEXT="转为 bool">
        <node ID="ID_conversions_3_note" TEXT="数值 0 转为 false，其他数值转为 true。" COLOR="#384545" />
      </node>
      <node ID="ID_conversions_4" TEXT="浮点误差">
        <node ID="ID_conversions_4_note" TEXT="许多小数只能近似表示，按题目要求的精度比较差值。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_expressions" TEXT="运算符与逻辑条件" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_expressions_1" TEXT="比较与赋值">
        <node ID="ID_expressions_1_note" TEXT="== 比较，= 赋值。区间条件写成 0 &lt;= x &amp;&amp; x &lt;= 100。" COLOR="#384545" />
      </node>
      <node ID="ID_expressions_2" TEXT="逻辑运算">
        <node ID="ID_expressions_2_1" TEXT="&amp;&amp; / and">
          <node ID="ID_expressions_2_1_note" TEXT="两侧都真才真，左侧为假就跳过右侧。" COLOR="#384545" />
        </node>
        <node ID="ID_expressions_2_2" TEXT="|| / or">
          <node ID="ID_expressions_2_2_note" TEXT="至少一侧为真就真，左侧为真就跳过右侧。" COLOR="#384545" />
        </node>
        <node ID="ID_expressions_2_3" TEXT="! / not">
          <node ID="ID_expressions_2_3_note" TEXT="取反。!(A &amp;&amp; B) 等价于 !A || !B。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_expressions_3" TEXT="优先级">
        <node ID="ID_expressions_3_note" TEXT="用括号明确顺序，留意 !、乘除余、加减、比较、&amp;&amp;、|| 的优先级。" COLOR="#384545" />
      </node>
      <node ID="ID_expressions_4" TEXT="取模与整除">
        <node ID="ID_expressions_4_note" TEXT="b 非零时，a % b == 0 表示整除。非零余数与 a 同号。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_branches" TEXT="多层分支结构" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_branches_1" TEXT="分支写法">
        <node ID="ID_branches_1_1" TEXT="if">
          <node ID="ID_branches_1_1_note" TEXT="条件为真就执行该分支。并列的 if 会分别判断。" COLOR="#384545" />
        </node>
        <node ID="ID_branches_1_2" TEXT="if / else if / else">
          <node ID="ID_branches_1_2_note" TEXT="按顺序判断，一个分支命中后跳过同组其余分支。" COLOR="#384545" />
        </node>
        <node ID="ID_branches_1_3" TEXT="switch">
          <node ID="ID_branches_1_3_note" TEXT="从匹配的 case 开始执行，无匹配时走 default（若有）。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_branches_2" TEXT="case 贯穿">
        <node ID="ID_branches_2_note" TEXT="缺少 break 会继续执行后面的语句。break 可退出 switch。" COLOR="#384545" />
      </node>
      <node ID="ID_branches_3" TEXT="嵌套与配对">
        <node ID="ID_branches_3_note" TEXT="else 跟最近未配对的 if。用花括号明确嵌套范围。" COLOR="#384545" />
      </node>
      <node ID="ID_branches_4" TEXT="边界与并列">
        <node ID="ID_branches_4_note" TEXT="检查分段端点是否包含，按题意处理相等时的第二条件。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_loops" TEXT="循环、计数与跳转" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_loops_1" TEXT="三种循环">
        <node ID="ID_loops_1_1" TEXT="for">
          <node ID="ID_loops_1_1_note" TEXT="初始化、判断、执行循环体、更新。更新后回到判断。" COLOR="#384545" />
        </node>
        <node ID="ID_loops_1_2" TEXT="while">
          <node ID="ID_loops_1_2_note" TEXT="先判断条件，初始条件为假时一次也不执行。" COLOR="#384545" />
        </node>
        <node ID="ID_loops_1_3" TEXT="do...while">
          <node ID="ID_loops_1_3_note" TEXT="先执行再判断，至少执行一次，末尾写分号。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_loops_2" TEXT="两种跳转">
        <node ID="ID_loops_2_1" TEXT="break">
          <node ID="ID_loops_2_1_note" TEXT="退出最近一层循环或 switch。" COLOR="#384545" />
        </node>
        <node ID="ID_loops_2_2" TEXT="continue">
          <node ID="ID_loops_2_2_note" TEXT="跳过本轮余下语句。for 先更新再判断。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_loops_3" TEXT="次数与边界">
        <node ID="ID_loops_3_note" TEXT="列出首值、最后一个满足条件的值和退出时的值。" COLOR="#384545" />
      </node>
      <node ID="ID_loops_4" TEXT="累计初值">
        <node ID="ID_loops_4_note" TEXT="计数和累加和通常从 0 开始，累乘从 1 开始。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_nested-loops" TEXT="嵌套循环与图形输出" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_nested-loops_1" TEXT="内外层分工">
        <node ID="ID_nested-loops_1_note" TEXT="外层定行，内层走列。每换一行通常重新初始化列号。" COLOR="#384545" />
      </node>
      <node ID="ID_nested-loops_2" TEXT="执行次数">
        <node ID="ID_nested-loops_2_note" TEXT="内层次数固定可相乘，随外层变化时逐轮相加。" COLOR="#384545" />
      </node>
      <node ID="ID_nested-loops_3" TEXT="坐标与换行">
        <node ID="ID_nested-loops_3_note" TEXT="由行列决定边框、对角线和填充，留意前导空格与换行。" COLOR="#384545" />
      </node>
      <node ID="ID_nested-loops_4" TEXT="局部跳转">
        <node ID="ID_nested-loops_4_note" TEXT="内层 break 只退出内层。外层 continue 可能跳过整个内层。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_math-functions" TEXT="常用数学函数" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_math-functions_1" TEXT="常用函数">
        <node ID="ID_math-functions_1_1" TEXT="abs(x)">
          <node ID="ID_math-functions_1_1_note" TEXT="取绝对值，整数版本可用 &lt;cstdlib&gt;。" COLOR="#384545" />
        </node>
        <node ID="ID_math-functions_1_2" TEXT="sqrt(x)">
          <node ID="ID_math-functions_1_2_note" TEXT="对非负数开平方，结果为浮点数，使用 &lt;cmath&gt;。" COLOR="#384545" />
        </node>
        <node ID="ID_math-functions_1_3" TEXT="max(a, b)">
          <node ID="ID_math-functions_1_3_note" TEXT="取较大值，通常传入同类型参数，使用 &lt;algorithm&gt;。" COLOR="#384545" />
        </node>
        <node ID="ID_math-functions_1_4" TEXT="min(a, b)">
          <node ID="ID_math-functions_1_4_note" TEXT="取较小值，通常传入同类型参数，使用 &lt;algorithm&gt;。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_math-functions_2" TEXT="随机数">
        <node ID="ID_math-functions_2_1" TEXT="srand(seed)">
          <node ID="ID_math-functions_2_1_note" TEXT="设置伪随机数种子，通常在程序开头设置一次。" COLOR="#384545" />
        </node>
        <node ID="ID_math-functions_2_2" TEXT="rand()">
          <node ID="ID_math-functions_2_2_note" TEXT="返回 0 到 RAND_MAX。rand() % 6 + 1 的范围是 1 到 6。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_math-functions_3" TEXT="完全平方数">
        <node ID="ID_math-functions_3_note" TEXT="小范围非负整数可取 r = int(sqrt(n))，再检查 r * r == n。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_applications" TEXT="数位、枚举与模拟" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_applications_1" TEXT="数位处理">
        <node ID="ID_applications_1_note" TEXT="非负整数 % 10 取末位，/ 10 去掉末位。注意输入为 0。" COLOR="#384545" />
      </node>
      <node ID="ID_applications_2" TEXT="枚举统计">
        <node ID="ID_applications_2_note" TEXT="确定候选范围，逐个检验条件，更新计数或最优值。" COLOR="#384545" />
      </node>
      <node ID="ID_applications_3" TEXT="规则模拟">
        <node ID="ID_applications_3_note" TEXT="记录当前状态，按题意逐步更新。如日期进位先检查月长和闰年。" COLOR="#384545" />
      </node>
      <node ID="ID_applications_4" TEXT="小样例验证">
        <node ID="ID_applications_4_note" TEXT="先手算最小输入和临界输入，核对并列情况和结束标记。" COLOR="#384545" />
      </node>
    </node>
  </node>
</map>
