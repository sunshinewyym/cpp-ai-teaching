<?xml version='1.0' encoding='UTF-8'?>
<map version="1.0.1">
  <node ID="ID_root" TEXT="GESP C++ 四级" COLOR="#ffffff" BACKGROUND_COLOR="#008378" STYLE="bubble">
    <font NAME="SansSerif" SIZE="18" BOLD="true" />
    <node ID="ID_pointers" TEXT="指针与引用" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_pointers_1" TEXT="定义与解引用">
        <node ID="ID_pointers_1_note" TEXT="int* p = &amp;x 保存地址，*p 读写 x。解引用前确认对象仍有效。" COLOR="#384545" />
      </node>
      <node ID="ID_pointers_2" TEXT="数组内移动">
        <node ID="ID_pointers_2_note" TEXT="p + i 按元素跨步。同一数组内的指针相减得到元素间距，尾后地址不能解引用。" COLOR="#384545" />
      </node>
      <node ID="ID_pointers_3" TEXT="引用">
        <node ID="ID_pointers_3_note" TEXT="int&amp; r = x 在初始化时绑定 x，r = y 是给 x 赋值。" COLOR="#384545" />
      </node>
      <node ID="ID_pointers_4" TEXT="const 限定">
        <node ID="ID_pointers_4_target" TEXT="const int* p">
          <node ID="ID_pointers_4_target_note" TEXT="可改指向，不能通过 p 改所指对象。" COLOR="#384545" />
        </node>
        <node ID="ID_pointers_4_pointer" TEXT="int* const p">
          <node ID="ID_pointers_4_pointer_note" TEXT="指向固定，可通过 p 改所指对象。" COLOR="#384545" />
        </node>
        <node ID="ID_pointers_4_both" TEXT="const int* const p">
          <node ID="ID_pointers_4_both_note" TEXT="指向固定，不能通过 p 改所指对象。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_pointers_5" TEXT="C 风格字符串">
        <node ID="ID_pointers_5_note" TEXT="const char* 可指向字符串字面量，'\0' 标记结束。" COLOR="#384545" />
      </node>
      <node ID="ID_pointers_6" TEXT="二维行指针">
        <node ID="ID_pointers_6_note" TEXT="int (*p)[C] 指向一行，p + 1 跨一整行。*(*(p + i) + j) 等价于 p[i][j]。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_functions" TEXT="函数与参数" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_functions_1" TEXT="模块化">
        <node ID="ID_functions_1_note" TEXT="把输入、计算、输出分成职责明确的函数。" COLOR="#384545" />
      </node>
      <node ID="ID_functions_2" TEXT="声明和定义">
        <node ID="ID_functions_2_note" TEXT="声明给出返回类型和参数列表，定义提供函数体。调用前要有可见声明。" COLOR="#384545" />
      </node>
      <node ID="ID_functions_3" TEXT="调用与返回">
        <node ID="ID_functions_3_note" TEXT="按位置用实参初始化形参。return 带回结果，void 函数无需返回值。" COLOR="#384545" />
      </node>
      <node ID="ID_functions_4" TEXT="三种传参">
        <node ID="ID_functions_4_value" TEXT="值传递（int x）">
          <node ID="ID_functions_4_value_note" TEXT="形参是副本，修改 x 不影响原变量。" COLOR="#384545" />
        </node>
        <node ID="ID_functions_4_reference" TEXT="引用传递（int&amp; x）">
          <node ID="ID_functions_4_reference_note" TEXT="形参绑定原变量，修改 x 就是修改原变量。" COLOR="#384545" />
        </node>
        <node ID="ID_functions_4_pointer" TEXT="指针传递（int* p）">
          <node ID="ID_functions_4_pointer_note" TEXT="p 是地址的副本，改 p 只改副本，改 *p 会修改所指对象。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_functions_5" TEXT="数组形参">
        <node ID="ID_functions_5_note" TEXT="int a[] 调整为 int*，长度另传。int a[][C] 要给出列数。" COLOR="#384545" />
      </node>
      <node ID="ID_functions_6" TEXT="重载与默认实参">
        <node ID="ID_functions_6_note" TEXT="同名函数靠参数表区分，只改返回类型不成立。默认实参可补足省略的尾部参数。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_structs" TEXT="结构体" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_structs_1" TEXT="定义与访问">
        <node ID="ID_structs_1_note" TEXT="struct 定义末尾有分号。对象用 .，指针用 -&gt;。" COLOR="#384545" />
      </node>
      <node ID="ID_structs_2" TEXT="初始化">
        <node ID="ID_structs_2_note" TEXT="聚合按成员声明顺序填值。构造函数可用成员初始化列表。" COLOR="#384545" />
      </node>
      <node ID="ID_structs_3" TEXT="数组与嵌套">
        <node ID="ID_structs_3_note" TEXT="a[i].score 访问第 i 个对象的成员，s.start.y 逐层取成员。" COLOR="#384545" />
      </node>
      <node ID="ID_structs_4" TEXT="函数传参">
        <node ID="ID_structs_4_value" TEXT="Point p">
          <node ID="ID_structs_4_value_note" TEXT="复制结构体，修改成员只影响副本。" COLOR="#384545" />
        </node>
        <node ID="ID_structs_4_reference" TEXT="Point&amp; p">
          <node ID="ID_structs_4_reference_note" TEXT="绑定原对象，可修改它的成员。" COLOR="#384545" />
        </node>
        <node ID="ID_structs_4_const" TEXT="const Point&amp; p">
          <node ID="ID_structs_4_const_note" TEXT="不复制对象，通过引用只读。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_structs_5" TEXT="const 成员与对象">
        <node ID="ID_structs_5_note" TEXT="const 成员在初始化时确定，const 对象的普通成员不可修改。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_scope" TEXT="变量作用域" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_scope_1" TEXT="全局与局部">
        <node ID="ID_scope_1_global" TEXT="全局变量">
          <node ID="ID_scope_1_global_note" TEXT="定义在函数外，可由能看到声明的函数访问。" COLOR="#384545" />
        </node>
        <node ID="ID_scope_1_local" TEXT="局部变量">
          <node ID="ID_scope_1_local_note" TEXT="从声明处可见到所在语句块结束。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_scope_2" TEXT="形参与循环变量">
        <node ID="ID_scope_2_note" TEXT="形参可在函数体内使用，for 头部声明的变量到整个循环结束为止。" COLOR="#384545" />
      </node>
      <node ID="ID_scope_3" TEXT="同名遮蔽">
        <node ID="ID_scope_3_note" TEXT="内层先用自己的声明，出块恢复外层名字。::x 明确访问全局 x。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_arrays" TEXT="二维与多维数组" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_arrays_1" TEXT="维数与下标">
        <node ID="ID_arrays_1_note" TEXT="int a[2][3] 有两行三列。显式维长用编译期常量，下标从 0 开始且小于维长。" COLOR="#384545" />
      </node>
      <node ID="ID_arrays_2" TEXT="初始化">
        <node ID="ID_arrays_2_note" TEXT="可用花括号分行初始化，缺项补零。有初始化时可推断首维。" COLOR="#384545" />
      </node>
      <node ID="ID_arrays_3" TEXT="存储与寻址">
        <node ID="ID_arrays_3_note" TEXT="按行连续存放，a[i][j] 相对首元素偏移 i × 列数 + j 个元素。" COLOR="#384545" />
      </node>
      <node ID="ID_arrays_4" TEXT="多层遍历">
        <node ID="ID_arrays_4_note" TEXT="一维对应一层下标。按行求和时，每换一行重置本行累加值。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_recurrence" TEXT="递推" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_recurrence_1" TEXT="状态">
        <node ID="ID_recurrence_1_note" TEXT="先说清 f[i] 表示第 i 项、方案数还是其他量。" COLOR="#384545" />
      </node>
      <node ID="ID_recurrence_2" TEXT="关系式">
        <node ID="ID_recurrence_2_note" TEXT="从已知项推出下一项。一步或两步爬台阶时，按最后一步得到 f[i] = f[i−1] + f[i−2]。" COLOR="#384545" />
      </node>
      <node ID="ID_recurrence_3" TEXT="初值">
        <node ID="ID_recurrence_3_note" TEXT="按题意确定起点。在上述台阶模型中，f[0] = f[1] = 1。" COLOR="#384545" />
      </node>
      <node ID="ID_recurrence_4" TEXT="求解顺序">
        <node ID="ID_recurrence_4_note" TEXT="先算依赖项，再算目标项。检查 n 的最小值、数组范围和整数溢出。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_sorting" TEXT="排序算法" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_sorting_1" TEXT="冒泡排序">
        <node ID="ID_sorting_1_note" TEXT="相邻逆序才交换，每趟把当前最大值移到右端。整趟未交换可停止。" COLOR="#384545" />
      </node>
      <node ID="ID_sorting_2" TEXT="选择排序">
        <node ID="ID_sorting_2_note" TEXT="在未排序区找最小元素的下标，再和区间首位交换。" COLOR="#384545" />
      </node>
      <node ID="ID_sorting_3" TEXT="插入排序">
        <node ID="ID_sorting_3_note" TEXT="保存 key，把有序区中严格大于 key 的项右移，再填入空位。" COLOR="#384545" />
      </node>
      <node ID="ID_sorting_4" TEXT="稳定性">
        <node ID="ID_sorting_4_note" TEXT="相同关键字的记录保持原顺序。常见实现中冒泡、插入稳定，交换式选择不稳定。" COLOR="#384545" />
      </node>
      <node ID="ID_sorting_5" TEXT="内排序与外排序">
        <node ID="ID_sorting_5_internal" TEXT="内排序">
          <node ID="ID_sorting_5_internal_note" TEXT="待排数据装得进内存，排序在内存中完成。" COLOR="#384545" />
        </node>
        <node ID="ID_sorting_5_external" TEXT="外排序">
          <node ID="ID_sorting_5_external_note" TEXT="待排数据装不进内存，借助外存分批处理。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_sorting_6" TEXT="拓展 · 快排与归并">
        <node ID="ID_sorting_6_note" TEXT="快排先按基准划分。归并合并有序段，同值先取左段可保持稳定。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_complexity" TEXT="算法复杂度" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_complexity_1" TEXT="估算次数">
        <node ID="ID_complexity_1_note" TEXT="顺序步骤相加，嵌套循环按每轮工作的次数求和。保留主导增长项。" COLOR="#384545" />
      </node>
      <node ID="ID_complexity_2" TEXT="增长类型">
        <node ID="ID_complexity_2_log" TEXT="对数级（log n）">
          <node ID="ID_complexity_2_log_note" TEXT="如每轮将范围减半，约需 log₂ n 轮。" COLOR="#384545" />
        </node>
        <node ID="ID_complexity_2_poly" TEXT="多项式（n²）">
          <node ID="ID_complexity_2_poly_note" TEXT="外层走 n 次，内层每轮再走 n 次。" COLOR="#384545" />
        </node>
        <node ID="ID_complexity_2_exp" TEXT="指数级（2ⁿ）">
          <node ID="ID_complexity_2_exp_note" TEXT="如 n 个元素，每个元素选或不选，共 2ⁿ 种。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_complexity_3" TEXT="排序用时">
        <node ID="ID_complexity_3_note" TEXT="冒泡、选择、插入平均和最坏均为 O(n²)。有序时，带标记冒泡和插入最好为 O(n)。" COLOR="#384545" />
      </node>
      <node ID="ID_complexity_4" TEXT="额外空间">
        <node ID="ID_complexity_4_note" TEXT="数辅助数组、临时变量和调用栈的峰值。三种基础排序的原地实现通常为 O(1)。" COLOR="#384545" />
      </node>
      <node ID="ID_complexity_5" TEXT="常见数量级">
        <node ID="ID_complexity_5_note" TEXT="从小到大依次为 O(1)、O(log n)、O(n)、O(n log n)、O(n²)、O(2ⁿ)。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_files" TEXT="文件操作" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_files_1" TEXT="路径与存储格式">
        <node ID="ID_files_1_note" TEXT="相对路径从工作目录解析。文本按字符格式解释，二进制模式按原始字节访问。" COLOR="#384545" />
      </node>
      <node ID="ID_files_2" TEXT="文件流类型">
        <node ID="ID_files_2_input" TEXT="ifstream">
          <node ID="ID_files_2_input_note" TEXT="读文件，打开后可用 if (!fin) 判断失败。" COLOR="#384545" />
        </node>
        <node ID="ID_files_2_output" TEXT="ofstream">
          <node ID="ID_files_2_output_note" TEXT="写文件，用 ios::app 从文件末尾追加。" COLOR="#384545" />
        </node>
        <node ID="ID_files_2_both" TEXT="fstream">
          <node ID="ID_files_2_both_note" TEXT="用 ios::in | ios::out 打开可同时读写。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_files_3" TEXT="读取方式">
        <node ID="ID_files_3_extraction" TEXT="&gt;&gt;">
          <node ID="ID_files_3_extraction_note" TEXT="按类型读取，用 while (fin &gt;&gt; x) 判断每次是否读到值。" COLOR="#384545" />
        </node>
        <node ID="ID_files_3_line" TEXT="getline">
          <node ID="ID_files_3_line_note" TEXT="读到换行并取走换行符，保留行内空格。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_files_4" TEXT="写入与关闭">
        <node ID="ID_files_4_note" TEXT="用 &lt;&lt; 写入文件流。ofstream 默认覆盖，ios::trunc 可显式清空。close() 或对象销毁时关闭。" COLOR="#384545" />
      </node>
      <node ID="ID_files_5" TEXT="freopen 重定向">
        <node ID="ID_files_5_read" TEXT="r">
          <node ID="ID_files_5_read_note" TEXT="读取已有文件，通常重定向 stdin。" COLOR="#384545" />
        </node>
        <node ID="ID_files_5_write" TEXT="w">
          <node ID="ID_files_5_write_note" TEXT="清空或创建文件后写入，通常重定向 stdout。" COLOR="#384545" />
        </node>
        <node ID="ID_files_5_append" TEXT="a">
          <node ID="ID_files_5_append_note" TEXT="从末尾追加，通常重定向 stdout。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_files_6" TEXT="rdbuf 重定向">
        <node ID="ID_files_6_note" TEXT="更换 cout 的缓冲区前保存旧值，文件流关闭前恢复。" COLOR="#384545" />
      </node>
    </node>
    <node ID="ID_exceptions" TEXT="异常处理" COLOR="#262c2c" POSITION="right" BACKGROUND_COLOR="#eeeeee" STYLE="bubble">
      <edge COLOR="#4e5657" STYLE="bezier" WIDTH="thin" />
      <font NAME="SansSerif" SIZE="13" BOLD="true" />
      <node ID="ID_exceptions_1" TEXT="try / throw / catch">
        <node ID="ID_exceptions_1_try" TEXT="try">
          <node ID="ID_exceptions_1_try_note" TEXT="保护可能抛出异常的代码，正常执行完就跳过 catch。" COLOR="#384545" />
        </node>
        <node ID="ID_exceptions_1_throw" TEXT="throw">
          <node ID="ID_exceptions_1_throw_note" TEXT="抛出异常，跳过当前 try 中余下的语句。" COLOR="#384545" />
        </node>
        <node ID="ID_exceptions_1_catch" TEXT="catch">
          <node ID="ID_exceptions_1_catch_note" TEXT="进入第一个匹配的处理块。" COLOR="#384545" />
        </node>
      </node>
      <node ID="ID_exceptions_2" TEXT="类型匹配">
        <node ID="ID_exceptions_2_note" TEXT="从前往后找首个匹配项。派生类放基类前，catch (...) 放最后。int 异常不自动转成 double。" COLOR="#384545" />
      </node>
      <node ID="ID_exceptions_3" TEXT="处理与传播">
        <node ID="ID_exceptions_3_note" TEXT="捕获后从整组结构之后继续。未匹配的异常向调用者传播，未捕获时程序终止。" COLOR="#384545" />
      </node>
      <node ID="ID_exceptions_4" TEXT="主动检查">
        <node ID="ID_exceptions_4_note" TEXT="先检查分母、下标和流状态，按需 throw。文件流默认用状态位记录失败。" COLOR="#384545" />
      </node>
      <node ID="ID_exceptions_5" TEXT="常用写法">
        <node ID="ID_exceptions_5_note" TEXT="可抛 std::runtime_error，用 const std::exception&amp; 捕获，并用 e.what() 读取说明。" COLOR="#384545" />
      </node>
    </node>
  </node>
</map>
