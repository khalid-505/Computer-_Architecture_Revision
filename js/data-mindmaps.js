/* ============================================================
   Mind Maps Data — Chapters 1, 2, 3 (Interactive Nodes + Notes)
   ============================================================ */
window.MINDMAPS_DATA = {
  ch1: {
    id: 'ch1',
    title: 'Chapter 1: Register Transfer & Microoperations',
    subtitle: 'لغة نقل المسجلات والعمليات الدقيقة — اضغط على أي فرع أو عنصر لفتح ملخصه السريع',
    root: 'Chapter 1: RTL & Microoperations',
    branches: [
      {
        title: '1. RTL & Control Functions',
        color: '#38bdf8',
        hot: 'مضمون في كل ميد ترم',
        items: [
          { label: 'Register Designation', code: 'MAR, R2, PC(H), PC(L)', note: 'المسجلات بتتكتب حروف كابيتال. الأقواس () معناها جزء من المسجل زي <code>R2(0-7)</code> أو <code>PC(L)</code>.' },
          { label: 'Transfer & Simultaneous', code: 'P: R3 ← R5, R5 ← R3', note: 'الفاصلة معناها إن العمليتين يحصلوا في نفس الـ Clock Pulse. التبديل (Swap) صح 100%! لكن لو الاتنين بيكتبوا في نفس الـ Destination (زي <code>R1 ← R5, R1 ← R6</code>) يبقى خطأ!' },
          { label: 'Control Functions (if/else)', code: 'If P then A else if Q then B', note: 'احفظ القاعدة: الأول شرطه <code>P</code>. التاني شرطه <code>P\'Q</code> لو كان <code>Q=1</code>، أو <code>P\'Q\'</code> لو كان <code>Q=0</code>! فخ شهير في امتحانات د. نهى.' },
          { label: 'Active Load Control', code: 'R1 ← R4 ⇒ Load(R1)', note: 'دايماً الـ <strong>Load</strong> بيتفعل على المسجل <strong>المستقبل (اللي على الشمال)</strong>، مش المصدر!' },
          { label: 'Hardware Timing Diagram', code: 'positive-edge triggered', note: 'نفس الـ Clock بتتحكم في الـ Control Circuit والـ Destination Register. النقل الفعلي بيحصل عند الحافة الموجبة التالية (<code>t+1</code>).' }
        ]
      },
      {
        title: '2. Common Bus & Memory Transfers',
        color: '#818cf8',
        hot: '7/7 امتحانات',
        items: [
          { label: 'Direct Cost vs Bus', code: 'n(n-1) = O(n²)', note: 'ربط كل المسجلات ببعض مباشرة مكلف جداً، عشان كده بنستخدم <strong>Common Bus</strong> واحد مركزي.' },
          { label: 'MUX Bus Laws ★', code: 'K registers × N bits', note: '<strong>عدد الـ MUX</strong> = عدد البتات (<code>N</code>)<br><strong>حجم كل MUX</strong> = عدد المسجلات × 1 (<code>K × 1</code>)<br><strong>عدد خطوط الاختيار</strong> = <code>log₂(K)</code><br><strong>عرض الـ Data Bus</strong> = <code>N</code> bits.' },
          { label: 'Memory Read', code: 'R1 ← M[MAR]', note: 'لازم يتفعل حاجتين: <strong>Load(R1)</strong> و <strong>Memory Read</strong>. والعنوان لازم يكون في <code>AR/MAR</code>.' },
          { label: 'Memory Write', code: 'M[MAR] ← R1', note: 'لازم يتفعل <strong>Memory Write</strong>، وقيمة <code>R1</code> تتحط على خطوط الـ Data Input.' }
        ]
      },
      {
        title: '3. Arithmetic Circuits & ALU',
        color: '#34d399',
        hot: 'أشهر رسمة في الامتحانات',
        items: [
          { label: 'Binary Adder (4-bit)', code: '4 Full Adders (FA)', note: 'كل FA بيجمع <code>A_i + B_i + C_i</code> ويطلع <code>S_i, C_{i+1}</code>.' },
          { label: 'Adder-Subtractor ★', code: '4 FA + 4 XOR gates', note: 'المدخل <code>M</code>: لو <code>M=0</code> جمع (<code>A+B</code>)، ولو <code>M=1</code> طرح (<code>A + B\' + 1</code>). بوابات XOR هي اللي بتعمل Complement عند M=1!' },
          { label: 'Subtractor ONLY ★', code: '4 FA + 4 NOT gates', note: 'فخ د. نهى الشهير! لو قال <strong>Subtractor</strong> بس (مش Adder-Subtractor) بتختار <code>FA + NOT</code>.' },
          { label: 'Incrementer / Decrementer', code: 'Inc: 4 HA | Dec: 4 FA', note: 'الـ Incrementer بياخد <strong>4 Half Adders فقط</strong> (لأنه بيجمع +1 على LSB)، بينما الـ Decrementer بيحتاج <strong>4 Full Adders فقط</strong> (بيجمع 1111 = -1 في 2\'s complement).' },
          { label: 'Arithmetic Circuit (S1S0Cin)', code: '000..111', note: '<code>000: A+B</code> | <code>001: A+B+1</code> | <code>010: A+B\' (A-B-1)</code> | <code>011: A-B</code> | <code>100: A</code> | <code>101: A+1</code> | <code>110: A-1</code> | <code>111: A</code>.' }
        ]
      },
      {
        title: '4. Logic Microoperations',
        color: '#fbbf24',
        hot: 'مضمون',
        items: [
          { label: '16 Functions Formula', code: '2^(2^n) = 16 for n=2', note: 'مع متغيرين ثنائيين فيه 16 دالة منطقية (F0 إلى F15). بنطبق عملياً 4 بس: AND, OR, XOR, NOT.' },
          { label: 'Selective Set', code: 'A ← A ∨ B (OR)', note: 'كل بت في B قيمته 1 بيخلي البت المقابل في A يساوي <strong>1</strong>.' },
          { label: 'Selective Complement', code: 'A ← A ⊕ B (XOR)', note: 'كل بت في B قيمته 1 بيعكس (<strong>flip</strong>) البت المقابل في A.' },
          { label: 'Selective Clear', code: 'A ← A ∧ B\'', note: 'كل بت في B قيمته 1 بيصفّر (<strong>0</strong>) البت المقابل في A.' },
          { label: 'Mask Operation ★', code: 'A ← A ∧ B (AND)', note: 'الـ 0 في B بيمسح (0)، والـ 1 في B <strong>بيحتفظ</strong> بقيمة A كما هي!' },
          { label: 'Insert Operation ★', code: 'AND ثم OR', note: 'أولاً بنمسح المكان اللي هنغيره بـ <strong>AND (Mask)</strong>، وبعدين نحط القيمة الجديدة بـ <strong>OR</strong>.' }
        ]
      },
      {
        title: '5. Shift Microoperations & ALSU',
        color: '#fb7185',
        hot: '6/7 امتحانات',
        items: [
          { label: 'Logical Shift (shl/shr)', code: 'Serial input = 0', note: 'البت اللي بيدخل جديد دايماً <code>0</code>.' },
          { label: 'Circular Shift (cil/cir)', code: 'Wrap-around bit', note: 'البت اللي بيخرج من طرف بيلف ويدخل من الطرف التاني بدون ما يضيع أي بت.' },
          { label: 'Arithmetic Shift (ashl/ashr)', code: 'Signed numbers ×2 / ÷2', note: '<code>ashr</code> بيحافظ على الـ <strong>Sign bit</strong> (بيكرر البت الأيسر)، ومفيش فيه Overflow أبداً! <code>ashl</code> بيضرب في 2 وممكن يعمل Overflow.' },
          { label: 'Overflow Rule ★', code: 'V = R(n-1) ⊕ R(n-2)', note: '<strong>قبل</strong> عملية الـ <code>ashl</code>: لو آخر بتّين على الشمال <strong>مختلفين</strong> (01 أو 10) ⇒ فيه <strong>Overflow</strong>! لو متشابهين (00 أو 11) ⇒ مفيش.' },
          { label: 'ALSU (S3 S2 S1 S0 Cin)', code: '00xx: Arith | 01xx: Logic | 10: shr | 11: shl', note: 'وحدة واحدة تجمع الحساب والمنطق والإزاحة عبر <code>4×1 MUX</code> في الخرج.' }
        ]
      }
    ]
  },

  ch2: {
    id: 'ch2',
    title: 'Chapter 2: Basic Computer Organization & Design',
    subtitle: 'تصميم الكمبيوتر الأساسي (Morris Mano) — أهم شابتر في الميد والفاينل!',
    root: 'Chapter 2: Basic Computer (4096 × 16)',
    branches: [
      {
        title: '1. Memory & Registers Sizes',
        color: '#38bdf8',
        hot: '7/7 امتحانات',
        items: [
          { label: 'BC Memory', code: '4096 × 16 (2^12 words)', note: 'الذاكرة 4096 كلمة × 16 بت. لذلك عنوان الذاكرة يحتاج <strong>12 بت</strong>.' },
          { label: 'Address Registers (12-bit)', code: 'PC (12), AR (12)', note: 'في أي كمبيوتر ذاكرته <code>2^k</code> كلمة: عرض <code>PC = AR = Address Bus = k</code> bits.' },
          { label: 'Data Registers (word-bit)', code: 'DR, AC, IR, TR = 16', note: 'في أي كمبيوتر طول كلمته <code>W</code> بت: عرض <code>DR = AC = IR = TR = Data Bus = W</code> bits.' },
          { label: 'I/O Registers (8-bit)', code: 'INPR (8), OUTR (8)', note: 'دايماً <strong>8 bits</strong> في كل مسائل د. نهى حتى لو تغير حجم الكلمة إلى 24 أو 32 بت! فخ مضمون!' },
          { label: 'Common Bus Select', code: 'S2 S1 S0 → 1..7', note: '<code>001: AR</code> | <code>010: PC</code> | <code>011: DR</code> | <code>100: AC</code> | <code>101: IR</code> | <code>110: TR</code> | <code>111: Memory</code>.' }
        ]
      },
      {
        title: '2. Instruction Format & Classification',
        color: '#fbbf24',
        hot: 'السؤال رقم 1 في كل امتحان',
        items: [
          { label: '16-bit Format', code: '[I:15] [Op:14-12] [Addr:11-0]', note: 'بت 15 هو Addressing Mode. بتات 14..12 هما Opcode (3 بت). بتات 11..0 هما Address (12 بت).' },
          { label: 'Direct MRI', code: '0xxx – 6xxx (I=0, D7=0)', note: 'أول رقم Hex من <strong>0 إلى 6</strong>! مثال: <code>1250, 534A, 6400</code>. عدد الوصول للذاكرة = 1.' },
          { label: 'Indirect MRI', code: '8xxx – Exxx (I=1, D7=0)', note: 'أول رقم Hex من <strong>8 إلى E</strong>! مثال: <code>97FF, A755, B150, D34A</code>. عدد الوصول للذاكرة = 2.' },
          { label: 'Register-Reference (RRI)', code: '7xxx (D7=1, I=0)', note: 'يبدأ دايماً بـ <strong>7</strong> (بالباينري <code>0111</code>). مثل: <code>CLA 7800, CMA 7200, INC 7020, HLT 7001</code>.' },
          { label: 'Input-Output (I/O)', code: 'Fxxx (D7=1, I=1)', note: 'يبدأ دايماً بـ <strong>F</strong> (بالباينري <code>1111</code>). مثل: <code>INP F800, OUT F400, SKI F200</code>.' },
          { label: 'NOT Instructions!', code: 'FGI, FGO, IEN, ORG, HEX, DEC', note: '<code>FGI/FGO/IEN</code> دي <strong>Flags (Flip-Flops)</strong> مش Instructions! و <code>ORG/END/DEC/HEX</code> دي <strong>Pseudo-instructions</strong>!' }
        ]
      },
      {
        title: '3. Control Unit & Instruction Cycle',
        color: '#818cf8',
        hot: '5/7 امتحانات',
        items: [
          { label: 'Hardwired vs Microprogrammed', code: 'Gates vs Control Memory', note: 'الـ Hardwired أسرع بس تعديله يحتاج تغيير أسلاك. الـ Microprogrammed أسهل في التعديل عبر تحديث الـ Control Memory.' },
          { label: 'Fetch Phase (T0, T1)', code: 'T0: AR←PC | T1: IR←M[AR], PC←PC+1', note: 'إزاي تتأكد؟ <code>IR ← M[PC]</code> غلط! لازم تعدي الأول على <code>AR</code>.' },
          { label: 'Decode Phase (T2)', code: 'D0..D7, AR←IR(0-11), I←IR(15)', note: 'تاني خطوة هي Decode مش Execute! (فخ في True/False).' },
          { label: 'Determine Type (T3)', code: 'D7\'IT3: AR←M[AR]', note: 'لو Indirect بنجيب العنوان الفعلي في T3. لو Direct مفيش حاجة في T3. لو RRI/IO بننفذ ونصفر SC.' },
          { label: 'Execute MRI (T4-T6)', code: 'AND/ADD/LDA/STA/BUN/BSA/ISZ', note: 'بعد نهاية كل أمر لازم ننفذ <code>SC ← 0</code> للرجوع لـ T0.' }
        ]
      },
      {
        title: '4. The 25 Instructions RTL',
        color: '#34d399',
        hot: 'مضمون',
        items: [
          { label: 'STA / LDA / AND / ADD', code: 'D3: M[AR]←AC | D2: AC←DR', note: '<strong>STA</strong> ينقل من <code>AC</code> إلى <code>M[AR]</code>. <strong>LDA</strong> ينقل من <code>M[AR]</code> إلى <code>DR</code> ثم <code>AC</code>.' },
          { label: 'BUN (Branch)', code: 'D4T4: PC ← AR, SC ← 0', note: 'قفز غير مشروط عن طريق وضع العنوان في <code>PC</code>.' },
          { label: 'BSA (Subroutine) ★', code: 'D5T4: M[AR]←PC, AR←AR+1 | D5T5: PC←AR', note: 'يحفظ عنوان الرجوع (PC) في <code>M[AR]</code> ويقفز إلى <code>AR + 1</code>!' },
          { label: 'ISZ (Loop Counter)', code: 'D6T4-T6: M[AR]+1, if 0 skip', note: 'يزود قيمة الذاكرة بـ 1 ولو بقت صفر يزود PC كمان مرة (Skip) — أساس كل الـ Loops!' },
          { label: 'SPA / SNA / SZA / SZE', code: 'SPA: AC(15)=0 (≥0)', note: '<strong>SPA</strong> يعمل Skip لو <code>AC ≥ 0</code> (Positive)! مش لو AR ولا لو AC=0. <strong>INC</strong> يزود <code>AC</code> مش PC!' }
        ]
      },
      {
        title: '5. I/O, Interrupt & Design Logic',
        color: '#fb7185',
        hot: 'مهم جداً',
        items: [
          { label: 'FGI & FGO Initial Values ★', code: 'FGI = 0 | FGO = 1', note: '<strong>FGI</strong> بيبدأ بـ 0 (مفيش حرف اتكتب لسه). <strong>FGO</strong> بيبدأ بـ 1 (الطابعة فاضية وجاهزة).' },
          { label: 'Interrupt Condition', code: 'T0\'T1\'T2\'(IEN)(FGI+FGO): R←1', note: 'بيحفظ PC في <code>M[0]</code> وينفذ <code>PC ← 1</code> ويقفل <code>IEN, R, SC</code>.' },
          { label: 'AR Control Equations ★', code: 'LD(AR) = R\'T0 + R\'T2 + D7\'IT3', note: '<code>CLR(AR) = RT0</code> | <code>INR(AR) = D5T4</code>. بتتكرر في الفاينل!' },
          { label: 'PC Control Equations', code: 'CLR(PC) = RT1 | INR(PC) = R\'T1+RT2', note: 'انتبه لفخ علامة <code>^</code> (AND) بدل <code>+</code> (OR) في الاختيارات!' },
          { label: 'Bus Encoder x1..x7', code: 'S0=x1+x3+x5+x7', note: '<code>S1=x2+x3+x6+x7</code> | <code>S2=x4+x5+x6+x7</code>.' }
        ]
      }
    ]
  },

  ch3: {
    id: 'ch3',
    title: 'Chapter 3: Programming the Basic Computer',
    subtitle: 'برمجة الكمبيوتر الأساسي بلغة Assembly والـ Two-Pass Assembler',
    root: 'Chapter 3: Assembly & Assembler',
    branches: [
      {
        title: '1. Syntax & Pseudo-Instructions',
        color: '#38bdf8',
        hot: '7/7 امتحانات',
        items: [
          { label: '3 Columns per Line', code: 'Label, | Instruction | /Comment', note: 'الـ Label بيكون حتى 3 حروف وبينتهي بفاصلة <code>,</code>.' },
          { label: 'Indirect MRI Syntax ★', code: 'ADD X I', note: 'حرف الـ <code>I</code> بيتكتب <strong>في الآخر بعد اسم المتغير</strong>! مثال: <code>BUN FUN I</code>.' },
          { label: 'ORG N', code: 'Origin = Hex addr N', note: 'بيحدد للـ Assembler عنوان البداية (بالـ <strong>Hex</strong>) للسطر اللي بعده. مش بيتحول لـ Machine Code!' },
          { label: 'END', code: 'End of program', note: 'نهاية الكود الرمزي للـ Assembler.' },
          { label: 'DEC N / HEX N', code: 'Signed dec / hex data', note: 'لتعريف الثوابت والمتغيرات في الذاكرة (مثال: <code>DEC -23 → FFE9</code>).' }
        ]
      },
      {
        title: '2. Essential Coding Patterns',
        color: '#34d399',
        hot: 'أسئلة مقالي 10 درجات',
        items: [
          { label: 'X = 0;', code: 'CLA  /  STA X', note: 'بنصفر AC الأول وبعدين نخزنه في X. مفيش أمر اسمه <code>CLA X</code>!' },
          { label: 'Subtraction: A - B', code: 'LDA B / CMA / INC / ADD A', note: 'علشان الكمبيوتر مفيهوش أمر SUB! بنجيب 2\'s complement لـ B ونجمعه على A.' },
          { label: 'Increment Memory: z++', code: 'INC / STA Z (أو ISZ Z)', note: 'لو الناتج لسه في AC اعمل <code>INC</code> ثم <code>STA Z</code>.' },
          { label: 'Multiply / Multiply ×2', code: 'ADD C / ADD C', note: 'زي سؤال الفاينل <code>A = A - B + 2C</code>! بتكتب <code>ADD C</code> مرتين.' },
          { label: 'OR & XOR in Assembly', code: '(A\' ∧ B\')\'  |  CLE+CIR/CIL', note: 'الكمبيوتر فيه <code>AND</code> و <code>CMA</code> بس، و<code>OR</code> بتتعمل بقانون دي مورجان. وكمان Shift المنطقي بـ <code>CLE</code> ثم <code>CIR/CIL</code>.' }
        ]
      },
      {
        title: '3. Two-Pass Assembler',
        color: '#fbbf24',
        hot: 'مضمون في كل فاينل',
        items: [
          { label: 'First Pass ★', code: 'Address Symbol Table', note: 'بيستخدم <code>LC</code> (Location Counter) وبيمر على كل سطر عشان يبني جدول الـ <strong>Address Symbol Table</strong> (كل Label قصاد عنوانه بالـ Hex!).' },
          { label: 'LC Counting Rule', code: 'ORG لا يُعدّ في LC', note: 'خلي بالك! <code>ORG 100</code> بتظبط LC=100 بس ومش بتاخد خانة. كل تعليمة أو متغير بعد كده ياخد خانة ويزود LC بالـ <strong>Hex</strong> (بعد 109 يجي <strong>10A</strong>!).' },
          { label: 'Second Pass', code: 'Binary / Hex Translation', note: 'بيترجم الكود لـ Machine Code باستخدام <strong>4 جداول</strong>: Pseudo-Instruction, MRI, Non-MRI, و Address Symbol Table.' },
          { label: 'Converting to Hex', code: 'Opcode + Symbol Addr', note: 'مثال: <code>ADD DIF</code> (DIF=50B) ⇒ <code>150B</code>. <code>STA DIF</code> ⇒ <code>350B</code>. <code>CMA</code> ⇒ <code>7200</code>.' }
        ]
      },
      {
        title: '4. Loops & Subroutines',
        color: '#818cf8',
        hot: 'متكرر في الفاينل',
        items: [
          { label: 'Loop Counter Pattern', code: 'CTR = -N | ISZ CTR | BUN LOP', note: 'بنخزن القيمة <strong>السالبة</strong> لعدد التكرارات في CTR. كل لفة <code>ISZ CTR</code> يزودها بـ 1 ولما توصل 0 بيعمل Skip ويخرج من اللوب!' },
          { label: 'Pointer (Array Sum)', code: 'ADD PTR I / ISZ PTR', note: 'بنستخدم Indirect Addressing <code>PTR I</code> عشان نقرأ عنصر المصفوفة وبعدين نزود العنوان.' },
          { label: 'Subroutine Call', code: 'BSA SUB  ...  SUB, HEX 0', note: 'أول مكان في الـ Subroutine لازم يكون فاضي (<code>HEX 0</code>) عشان يخزن عنوان الرجوع.' },
          { label: 'Subroutine Return', code: 'BUN SUB I', note: 'رجوع غير مباشر لعنوان السطر التالي للاستدعاء.' }
        ]
      }
    ]
  },

  ch4: {
    id: 'ch4',
    title: 'Chapter 4: Memory Organization',
    subtitle: 'تنظيم الذاكرة (RAM/ROM، الهرم، أوضاع العنونة الـ 8، و Cache Mapping) — اضغط على أي عنصر للشرح السريع',
    root: 'Chapter 4: Memory Organization & Cache',
    branches: [
      {
        title: '1. Types of Memory (RAM & ROM)',
        color: '#38bdf8',
        hot: 'Final 2026',
        items: [
          { label: 'DRAM (Main Memory)', code: 'Capacitors + Refresh', note: 'مكثفات صغيرة تسرّب الشحنة وتحتاج <strong>Recharge/Refresh</strong> كل بضعة ملّي ثانية. مميزاتها: أعلى كثافة، أقل طاقة، <strong>أرخص</strong>، وحرارة أقل من SRAM.' },
          { label: 'SRAM (Cache Memory)', code: 'D Flip-Flops, No Refresh', note: 'تحتفظ بالبيانات طالما الكهرباء واصلة. تشبه <strong>D flip-flops</strong>، أسرع وأغلى بكثير، تُستخدم للـ <strong>Cache</strong>.' },
          { label: 'ROM & PROM', code: 'Non-volatile | Fuses', note: '<strong>ROM</strong>: مبرمجة مصنعياً (boot/embedded). <strong>PROM</strong>: تُبرمج مرة واحدة بحرق فيوزات ولا تتغير بعدها.' },
          { label: 'EPROM vs EEPROM ★', code: 'UV Tool vs Electric Field', note: '<strong>EPROM</strong>: تحتاج <strong>أداة UV خاصة</strong> وتُمسح بالكامل. <strong>EEPROM</strong>: <strong>لا تحتاج أداة خاصة</strong>، تُمسح بمجال كهربائي <strong>بايت ببايت</strong>.' },
          { label: 'Flash Memory', code: 'Block Erasable', note: 'تعتمد على EEPROM لكن تُمسح وتُكتب على شكل <strong>Blocks</strong> كاملة، لذلك هي <strong>أسرع من EEPROM</strong>.' }
        ]
      },
      {
        title: '2. Hierarchy & Memory Addressing',
        color: '#818cf8',
        hot: 'مهم جداً',
        items: [
          { label: 'Memory Hierarchy', code: 'Regs > Cache > RAM > SSD > HDD > Optical', note: 'كلما صعدنا للأعلى: <strong>أسرع + أغلى (More costly) + أصغر حجماً (Smaller in size)</strong>.' },
          { label: 'Word vs Byte Addressable ★', code: '2M×32 → 21b / 23b', note: '<strong>Word-addressable</strong>: كل كلمة عنوان (مثال: 8M×16 → 2²³ = <strong>23 bit</strong>).<br><strong>Byte-addressable</strong>: كل بايت عنوان (8M×2 = 2²⁴ = <strong>24 bit</strong>).' }
        ]
      },
      {
        title: '3. The 8 Addressing Modes',
        color: '#34d399',
        hot: 'مقالي 10 درجات',
        items: [
          { label: 'Immediate & Register', code: 'LD #NBR | LD R1', note: '<strong>Immediate</strong>: الـ Operand داخل التعليمة نفسها.<br><strong>Register</strong>: الـ Operand داخل مسجل (<code>k</code> بت تختار <code>2^k</code> مسجل).' },
          { label: 'Reg-Indirect & Auto Inc/Dec', code: 'LD (R1) | LD (R1)+', note: '<strong>Reg Indirect</strong>: المسجل يحوي العنوان.<br><strong>Auto-increment</strong>: يُستخدم العنوان أولاً ثم يُزاد.<br><strong>Auto-decrement</strong>: يُنقص أولاً ثم يُستخدم!' },
          { label: 'Direct & Indirect', code: 'LD ADR | LD @ADR', note: '<strong>Direct</strong>: <code>EA = ADR</code> (وصول واحد).<br><strong>Indirect</strong>: <code>EA = M[ADR]</code> (وصولين للذاكرة).' },
          { label: 'Relative & Indexed', code: 'EA = PC+ADR | EA = XR+ADR', note: '<strong>Relative</strong>: يُجمع <code>PC</code> (بعد Fetch!) على ADR.<br><strong>Indexed</strong>: يُجمع <code>XR</code> على ADR.' }
        ]
      },
      {
        title: '4. Cache Memory & AMAT',
        color: '#fbbf24',
        hot: 'Final 2026',
        items: [
          { label: 'Locality of Reference', code: 'Access X ⇒ Soon X+1', note: 'البيانات المستخدمة غالباً متجاورة، لذا عند الـ Miss نجلب البلوك بالكامل (<code>X, X+1, X+2...</code>) إلى الكاش.' },
          { label: 'Hit / Miss / Ratio', code: 'Miss Ratio = 1 − Hit Ratio', note: '<strong>Hit</strong>: الكلمة موجودة في الكاش. <strong>Miss</strong>: غير موجودة فتُجلب من RAM.' },
          { label: 'AMAT Formula ★', code: 'h·Tc + (1−h)·(Tc+Tm)', note: 'مثال السلايد: 100ns, 1000ns, h=0.9 ⇒ <strong>200 ns</strong>.<br>مثال Final 2026: 20ns, 100ns, h=0.7 ⇒ <strong>50 ns</strong>.' }
        ]
      },
      {
        title: '5. Cache Mapping (3 Schemes)',
        color: '#fb7185',
        hot: '4–5 أسئلة في الفاينل',
        items: [
          { label: 'Associative Mapping', code: 'Any word anywhere | FIFO', note: 'يخزن العنوان والبيانات معاً في الكاش. يبحث بالتوازي عن التطابق. عند الامتلاء يستخدم سياسة استبدال <strong>FIFO</strong>.' },
          { label: 'Direct Mapping ★', code: 'Y = X mod N | [Tag|Block|Word]', note: '<code>Word = log₂(BlockSize)</code> | <code>Block = log₂(#CacheBlocks)</code> | <code>Tag = Addr − Block − Word</code>.' },
          { label: 'Set-Associative (N-way)', code: 'Sets = Blocks / N | [Tag|Set|Word]', note: 'حل مشكلة تعارض Direct Mapping! مثال 64M, 64W/blk, 16K blks, 4-way ⇒ <code>Tag=8, Set=12, Word=6</code>.' }
        ]
      }
    ]
  }
};
