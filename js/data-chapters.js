/* ============================================================
   Chapters Data — Complete Smart AR + EN Summaries
   Chapters 1, 2, 3 & 4 (Memory Organization & Cache)
   ============================================================ */
window.CHAPTERS_DATA = {
  ch1: {
    id: 'ch1',
    num: '01',
    title: 'Chapter 1: Register Transfer and Microoperations',
    arTitle: 'لغة نقل المسجلات والعمليات الدقيقة (RTL)',
    slides: 'Slides 1 – 50',
    examWeight: '≈ 38%',
    color: '#38bdf8',
    intro: 'الشابتر ده هو الأساس لكل حاجة جاية في المادة! بيعرفك إزاي الداتا بتتنقل بين الـ Registers جوه الـ CPU وإزاي نصمم الدوائر اللي بتعمل الجمع والطرح والمنطق والـ Shift. <strong>أكتر شابتر بييجي في الميد ترم</strong> برسومات وحسابات مضمونة 100%.',
    topics: [
      {
        id: 'c1-t1',
        title: '1. أساسيات RTL والـ Control Functions والـ Timing Diagram',
        hot: 'مضمون في كل امتحان',
        open: true,
        html: `
          <p>الـ <strong>Microoperation</strong> هي عملية بدائية (elementary operation) بتتم خلال <strong>نبضة ساعة واحدة (1 clock pulse)</strong> على البيانات المخزنة في Register واحد أو أكتر، زي: <code>Shift, Load, Clear, Increment, Add, AND</code>. وبنوصفها برمز رياضي اسمه <strong>Register Transfer Language (RTL)</strong>.</p>
          <div class="table-wrap">
            <table>
              <thead><tr><th>الرمز (Symbol)</th><th>معناه (Description)</th><th>مثال (Example)</th></tr></thead>
              <tbody>
                <tr><td><code>Capital Letters</code></td><td>اسم المسجل (Register)</td><td><code>MAR, R2, PC, IR</code></td></tr>
                <tr><td><code>Parentheses ()</code></td><td>جزء معين من المسجل (Subfield/Bits)</td><td><code>R2(0-7), PC(H), PC(L)</code></td></tr>
                <tr><td><code>Arrow ←</code></td><td>نقل البيانات (Non-destructive Copy — المصدر مش بيتغير!)</td><td><code>R2 ← R1</code></td></tr>
                <tr><td><code>Colon :</code></td><td>نهاية شرط التحكم (Control Function)</td><td><code>P: R2 ← R1</code></td></tr>
                <tr><td><code>Comma ,</code></td><td>فصل عمليتين يحصلوا <strong>في نفس اللحظة</strong> (Simultaneous)</td><td><code>P: R3 ← R5, MAR ← IR</code></td></tr>
              </tbody>
            </table>
          </div>
          <div class="callout callout-warning">
            <strong>⚠️ أفخاخ د. نهى في الـ Control Functions:</strong><br>
            1) لو قالك: <code>If (P=1) then (R4←R5) else if (Q=0) then (R4←R6)</code><br>
            • شرط الجملة الأولى = <code>P</code><br>
            • شرط الجملة الثانية = <code>P'Q'</code> (انتبه! كلمة <strong>else</strong> معناها <code>P=0</code>، و<strong>Q=0</strong> معناها <code>Q'</code> — لكن لو قال <code>Q=1</code> يبقى <code>P'Q</code>!).<br>
            2) التبديل <code>P: R3 ← R5, R5 ← R3</code> <strong>صحيح (True)</strong> لأن المسجلات بتشتغل بـ positive-edge-triggered flip-flops.<br>
            3) الكتابة من مصدرين في نفس الهدف <code>T: R1 ← R5, R1 ← R6</code> <strong>خطأ (False)</strong>!<br>
            4) في العملية <code>R1 ← R4</code>: إشارة <strong>Load</strong> بتتفعل على <strong>R1 (المستقبل / اللي على الشمال)</strong> وليس R4!
          </div>
          <h4>📊 رسمة تفاعلية: Hardware Implementation &amp; Timing Diagram (Slide 14)</h4>
          [[DIAGRAM:controlled-transfer]]
        `
      },
      {
        id: 'c1-t2',
        title: '2. الـ Common Bus System وحسابات الـ MUX + نقل الذاكرة (RAM)',
        hot: '7/7 امتحانات',
        open: true,
        html: `
          <p>لو عندك <code>n</code> مسجل وعايز توصل كل مسجل بكل المسجلات التانية مباشرة هتحتاج <code>n(n-1)</code> سلك (تكلفة <code>O(n²)</code> غير عملية!). الحل: نعمل طريق مركزي واحد اسمه <strong>Common Bus</strong> باستخدام الـ <strong>Multiplexers (MUX)</strong>.</p>
          <div class="callout callout-success">
            <strong>🏆 القانون الذهبي للـ Common Bus (لازم ييجي في الامتحان!):</strong><br>
            افترض عندك <strong>K</strong> مسجل، وكل مسجل حجمه <strong>N</strong> بت:<br>
            • <strong>عدد الـ Multiplexers</strong> = <code>N</code> (يساوي حجم المسجل بالبت)<br>
            • <strong>حجم كل Multiplexer</strong> = <code>K × 1</code> (عدد المسجلات × 1)<br>
            • <strong>عدد خطوط الاختيار (Selection lines)</strong> = <code>log₂(K)</code><br>
            • <strong>عرض الـ Data Bus</strong> = <code>N bits</code><br>
            <span class="muted">مثال Slide 19: 32 مسجل × 64 بت ⇒ 64 MUX، حجم 32×1، خطوط الاختيار = 5!</span>
          </div>
          <h4>📊 رسمة تفاعلية: 4-Register × 4-bit Common Bus (Slide 18)</h4>
          [[DIAGRAM:common-bus-4]]
          <h4>عمليات الذاكرة (Memory Read &amp; Write):</h4>
          <div class="grid-2">
            <div class="card" style="margin:0">
              <strong class="accent">Memory Read:</strong> <code>R1 ← M[AR]</code>
              <p class="secondary" style="font-size:0.88rem;margin:0.4rem 0 0">لازم يتفعل إشارتين: <strong>Load(R1)</strong> و <strong>Memory Read</strong>. العنوان بيتحط في <code>AR</code> والبيانات تخرج من الـ RAM لـ <code>R1</code>.</p>
            </div>
            <div class="card" style="margin:0">
              <strong class="warning">Memory Write:</strong> <code>M[AR] ← R1</code>
              <p class="secondary" style="font-size:0.88rem;margin:0.4rem 0 0">لازم يتفعل <strong>Memory Write</strong>، وقيمة <code>R1</code> تتبعت على خطوط الـ Data Input وتتحفظ في العنوان اللي في <code>AR</code>.</p>
            </div>
          </div>
          <p class="muted mt-2" style="font-size:0.86rem">معلومة: RAM حجمها <code>r = 2^k</code> words × <code>n</code> bits تحتاج: <code>k</code> address lines، و<code>n</code> data input، و<code>n</code> data output، وخط Read وخط Write.</p>
        `
      },
      {
        id: 'c1-t3',
        title: '3. الدوائر الحسابية: Adder / Subtractor / Incrementer / Arithmetic Circuit',
        hot: 'أشهر رسمة في المادة!',
        open: true,
        html: `
          <div class="table-wrap">
            <table>
              <thead><tr><th>الدائرة (4-bit Circuit)</th><th>المكونات المطلوبة (احفظها حرفياً!)</th><th>ملاحظة د. نهى المهمة</th></tr></thead>
              <tbody>
                <tr><td><strong>Binary Adder</strong></td><td><code>4 Full Adders (FA)</code></td><td>تجمع <code>A + B + Cin</code></td></tr>
                <tr><td><strong>Binary Adder-Subtractor</strong></td><td><code>4 Full Adders + 4 XOR gates</code></td><td>لما <code>M=0</code> جمع، ولما <code>M=1</code> طرح (<code>A+B'+1</code>)</td></tr>
                <tr><td><strong>Binary Subtractor (فقط!)</strong></td><td><code>4 Full Adders + 4 NOT gates</code></td><td><span class="badge badge-warning">فخ شهير!</span> مفيهاش M، تستخدم NOT مباشرة مع Cin=1</td></tr>
                <tr><td><strong>Binary Incrementer</strong></td><td><code>4 Half Adders (HA) فقط</code></td><td>لأننا بنجمع 1 على LSB فقط! (مضاعف N-bit يحتاج N HA)</td></tr>
                <tr><td><strong>Binary Decrementer</strong></td><td><code>4 Full Adders (FA) فقط</code></td><td>تجمع <code>A + 1111</code> (2's complement للسالب 1)</td></tr>
              </tbody>
            </table>
          </div>
          <h4>📊 محاكي تفاعلي: 4-bit Binary Adder-Subtractor (Slide 29)</h4>
          [[DIAGRAM:adder-subtractor]]
          <h4 class="mt-3">📊 الرسمة الأهم في كل الامتحانات: 4-bit Arithmetic Circuit (Slide 30)</h4>
          <p class="secondary" style="font-size:0.9rem">جرب تضغط على أزرار <code>S1</code> و <code>S0</code> و <code>Cin</code> وشوف الـ MUX بيختار إيه بالظبط وإيه المعادلة اللي بتطلع على الخرج <code>D</code>:</p>
          [[DIAGRAM:arithmetic-circuit]]
        `
      },
      {
        id: 'c1-t4',
        title: '4. العمليات المنطقية (Logic Microoperations) وتطبيقاتها',
        hot: '5/7 امتحانات',
        open: false,
        html: `
          <p>العمليات المنطقية شغالة <strong>bit-wise</strong> (كل بت قصاد اللي مقابله). مع متغيرين ثنائيين يوجد <code>2^(2^n) = 16</code> دالة منطقية (من <code>F0</code> لـ <code>F15</code>)، لكن الهاردوير بينفذ 4 عمليات أساسية بس بـ <code>4×1 MUX</code>: <strong>AND (00), OR (01), XOR (10), Complement (11)</strong>.</p>
          <div class="table-wrap">
            <table>
              <thead><tr><th>العملية (Application)</th><th>المعادلة (RTL)</th><th>القاعدة السهلة</th></tr></thead>
              <tbody>
                <tr><td><strong>Selective-Set</strong></td><td><code>A ← A ∨ B</code> (OR)</td><td>كل <strong>1</strong> في B يخلّي البت في A = <strong>1</strong></td></tr>
                <tr><td><strong>Selective-Complement</strong></td><td><code>A ← A ⊕ B</code> (XOR)</td><td>كل <strong>1</strong> في B <strong>يعكس</strong> البت في A</td></tr>
                <tr><td><strong>Selective-Clear</strong></td><td><code>A ← A ∧ B'</code></td><td>كل <strong>1</strong> في B يصفر البت في A (<code>0</code>)</td></tr>
                <tr><td><strong>Mask (Delete/Retain) ★</strong></td><td><code>A ← A ∧ B</code> (AND)</td><td>كل <strong>0</strong> في B يصفر، وكل <strong>1</strong> في B <strong>يحتفظ</strong> بقيمة A!</td></tr>
                <tr><td><strong>Clear (Compare)</strong></td><td><code>A ← A ⊕ B</code></td><td>البتات المتشابهة تبقى 0، والمختلفة 1</td></tr>
                <tr><td><strong>Insert Operation ★</strong></td><td><code>A ← (A ∧ Mask) ∨ NewBits</code></td><td><strong>أولاً AND (Mask)</strong> لمسح المكان ← <strong>ثانياً OR</strong> لإدخال القيمة الجديدة!</td></tr>
              </tbody>
            </table>
          </div>
          <div class="callout">
            <strong>مثال Slide 41 (جاي في Midterm Model B!):</strong><br>
            لإدخال <code>0110</code> في أول 4 بتات (MSB) من <code>A = 1100 1011</code>:<br>
            1) اعمل Mask بـ <code>AND 0000 1111</code> عشان نصفر أول 4 بتات ونحفظ الباقي.<br>
            2) اعمل <code>OR 0110 0000</code> عشان نحط <code>0110</code> في مكانهم.<br>
            المعادلة: <code>A ← (A ∧ 0000 1111) ∨ 0110 0000</code>
          </div>
          <h4>📊 رسمة تفاعلية: Logic Circuit 4×1 MUX (Slide 33) + Bit Manipulation Lab</h4>
          [[DIAGRAM:logic-unit]]
          <details class="mt-2 card" style="cursor:pointer;padding:0.85rem">
            <summary style="font-weight:800;color:var(--accent)">📋 اضغط هنا لعرض جدول الـ 16 دالة منطقية كاملة (Slide 32)</summary>
            <div class="table-wrap mt-2">
              <table class="ltr-table">
                <thead><tr><th>Fn</th><th>Truth (00,01,10,11)</th><th>Boolean</th><th>RTL Micro-op</th><th>Name</th></tr></thead>
                <tbody>
                  <tr><td>F0</td><td class="mono">0 0 0 0</td><td>0</td><td>F ← 0</td><td>Clear</td></tr>
                  <tr><td>F1</td><td class="mono">0 0 0 1</td><td>xy</td><td>F ← A ∧ B</td><td>AND</td></tr>
                  <tr><td>F2</td><td class="mono">0 0 1 0</td><td>xy'</td><td>F ← A ∧ B'</td><td>Selective-clear</td></tr>
                  <tr><td>F3</td><td class="mono">0 0 1 1</td><td>x</td><td>F ← A</td><td>Transfer A</td></tr>
                  <tr><td>F4</td><td class="mono">0 1 0 0</td><td>x'y</td><td>F ← A' ∧ B</td><td>—</td></tr>
                  <tr><td>F5</td><td class="mono">0 1 0 1</td><td>y</td><td>F ← B</td><td>Transfer B</td></tr>
                  <tr><td>F6</td><td class="mono">0 1 1 0</td><td>x ⊕ y</td><td>F ← A ⊕ B</td><td>XOR</td></tr>
                  <tr><td>F7</td><td class="mono">0 1 1 1</td><td>x + y</td><td>F ← A ∨ B</td><td>OR</td></tr>
                  <tr><td>F8</td><td class="mono">1 0 0 0</td><td>(x + y)'</td><td>F ← (A ∨ B)'</td><td>NOR</td></tr>
                  <tr><td>F9</td><td class="mono">1 0 0 1</td><td>(x ⊕ y)'</td><td>F ← (A ⊕ B)'</td><td>XNOR</td></tr>
                  <tr><td>F10</td><td class="mono">1 0 1 0</td><td>y'</td><td>F ← B'</td><td>Complement B</td></tr>
                  <tr><td>F11</td><td class="mono">1 0 1 1</td><td>x + y'</td><td>F ← A ∨ B'</td><td>—</td></tr>
                  <tr><td>F12</td><td class="mono">1 1 0 0</td><td>x'</td><td>F ← A'</td><td>Complement A</td></tr>
                  <tr><td>F13</td><td class="mono">1 1 0 1</td><td>x' + y</td><td>F ← A' ∨ B</td><td>—</td></tr>
                  <tr><td>F14</td><td class="mono">1 1 1 0</td><td>(xy)'</td><td>F ← (A ∧ B)'</td><td>NAND</td></tr>
                  <tr><td>F15</td><td class="mono">1 1 1 1</td><td>1</td><td>F ← all 1's</td><td>Set all 1's</td></tr>
                </tbody>
              </table>
            </div>
          </details>
        `
      },
      {
        id: 'c1-t5',
        title: '5. عمليات الإزاحة (Shift Microoperations) والـ Overflow والـ ALSU',
        hot: '6/7 امتحانات',
        open: false,
        html: `
          <div class="table-wrap">
            <table>
              <thead><tr><th>النوع</th><th>الرموز</th><th>المدخل التسلسلي (Serial Input)</th><th>ملحوظة امتحان</th></tr></thead>
              <tbody>
                <tr><td><strong>Logical Shift</strong></td><td><code>shl, shr</code></td><td>دايماً <code>0</code></td><td>البت اللي بيخرج بيضيع</td></tr>
                <tr><td><strong>Circular Shift</strong></td><td><code>cil, cir</code></td><td>البت اللي خرج من الطرف التاني</td><td>مفيش بت بيضيع (لف دائري)</td></tr>
                <tr><td><strong>Arithmetic Shift</strong></td><td><code>ashl, ashr</code></td><td><code>ashr</code>: يكرر sign bit | <code>ashl</code>: يدخل 0</td><td>للأرقام <strong>Signed</strong> (×2 و ÷2). <code>ashl</code> فقط يحتاج فحص Overflow!</td></tr>
              </tbody>
            </table>
          </div>
          <div class="callout callout-danger">
            <strong>🚨 قاعدة الـ Overflow في Arithmetic Shift Left (ashl):</strong><br>
            <strong>قبل</strong> تنفيذ الإزاحة: اعمل XOR لأقصى بتّين على الشمال (<code>MSB</code> و البت اللي بعده):<br>
            • لو <strong>مختلفين</strong> (<code>01</code> أو <code>10</code>) ⇒ يوجد <strong>Overflow (V = 1)</strong>!<br>
            • لو <strong>متشابهين</strong> (<code>00</code> أو <code>11</code>) ⇒ لا يوجد Overflow (<code>V = 0</code>)!<br>
            مثال Midterm: <code>10011100</code> → أول بتين <code>1,0</code> (مختلفين) → الناتج <code>00111000</code> + <strong>Overflow!</strong><br>
            مثال Medical: <code>11011100</code> → أول بتين <code>1,1</code> (متشابهين) → الناتج <code>10111000</code> + <strong>No Overflow!</strong>
          </div>
          <h4>📊 رسمة تفاعلية: Arithmetic Logic Shift Unit — ALSU (Slide 50)</h4>
          [[DIAGRAM:alsu]]
        `
      }
    ]
  },

  ch2: {
    id: 'ch2',
    num: '02',
    title: 'Chapter 2: Basic Computer Organization and Design',
    arTitle: 'تنظيم وتصميم الكمبيوتر الأساسي (Morris Mano)',
    slides: 'Slides 51 – 88',
    examWeight: '≈ 42%',
    color: '#818cf8',
    intro: 'قلب المادة كلها! بنتعرف هنا على الـ <strong>Basic Computer</strong> بذاكرة <code>4096 × 16</code>، و8 مسجلات أساسية، و25 تعليمة، ودورة تنفيذ الأمر (Instruction Cycle) من <code>T0</code> لحد <code>T6</code>، وتصميم بوابات التحكم في <code>AR</code> و<code>AC</code> و<code>Common Bus</code>.',
    topics: [
      {
        id: 'c2-t1',
        title: '1. المسجلات (Registers) وتحديد أحجامها في أي كمبيوتر',
        hot: '7/7 امتحانات',
        open: true,
        html: `
          <div class="table-wrap">
            <table>
              <thead><tr><th>المسجل</th><th>الحجم في BC</th><th>الوظيفة</th><th>القاعدة العامة لأي كمبيوتر (<code>2^k</code> words × <code>W</code> bits)</th></tr></thead>
              <tbody>
                <tr><td><code>PC</code></td><td><strong>12 bits</strong></td><td>Program Counter — عنوان الأمر القادم</td><td><code>k bits</code> (= عرض Address Bus)</td></tr>
                <tr><td><code>AR</code></td><td><strong>12 bits</strong></td><td>Address Register — عنوان الذاكرة الحالي</td><td><code>k bits</code> (= عرض Address Bus)</td></tr>
                <tr><td><code>DR</code></td><td><strong>16 bits</strong></td><td>Data Register — يحفظ الـ Operand من الذاكرة</td><td><code>W bits</code> (= طول الكلمة = Data Bus)</td></tr>
                <tr><td><code>AC</code></td><td><strong>16 bits</strong></td><td>Accumulator — المسجل الرئيسي للعمليات</td><td><code>W bits</code></td></tr>
                <tr><td><code>IR</code></td><td><strong>16 bits</strong></td><td>Instruction Register — يحفظ كود الأمر الحالي</td><td><code>W bits</code></td></tr>
                <tr><td><code>TR</code></td><td><strong>16 bits</strong></td><td>Temporary Register — تخزين مؤقت</td><td><code>W bits</code></td></tr>
                <tr><td><code>INPR</code></td><td><strong>8 bits</strong></td><td>Input Register — حرف من الكيبورد</td><td><strong>8 bits دائماً!</strong> (فخ شهير!)</td></tr>
                <tr><td><code>OUTR</code></td><td><strong>8 bits</strong></td><td>Output Register — حرف للطابعة</td><td><strong>8 bits دائماً!</strong></td></tr>
              </tbody>
            </table>
          </div>
          <p class="secondary" style="font-size:0.9rem">ويوجد <strong>7 Status Flip-Flops</strong> (كل واحد 1-bit): <code>I</code> (Indirect), <code>S</code> (Start/Stop), <code>E</code> (Carry/Extend), <code>R</code> (Interrupt flip-flop), <code>IEN</code> (Interrupt Enable), <code>FGI</code> (Input Flag = <strong>0</strong> مبدئياً), <code>FGO</code> (Output Flag = <strong>1</strong> مبدئياً).</p>
          <h4>📊 رسمة تفاعلية: Basic Computer 16-bit Common Bus (Slide 61)</h4>
          [[DIAGRAM:bc-bus]]
        `
      },
      {
        id: 'c2-t2',
        title: '2. شكل التعليمة (Instruction Format) وتصنيفها الفوري من الـ Hex',
        hot: 'السؤال #1 في كل امتحان',
        open: true,
        html: `
          <div class="callout callout-success">
            <strong>⚡ سر التقفيل: إزاي تعرف نوع أي أمر 16-bit في ثانيتين؟ بص على أول رقم Hex فقط!</strong><br>
            • <code>0 – 6</code> (Bit 15 = <code>0</code>, Opcode ≠ <code>111</code>) ⇒ <strong>Direct Memory-Reference</strong> (وصول واحد للذاكرة)<br>
            • <code>8 – E</code> (Bit 15 = <code>1</code>, Opcode ≠ <code>111</code>) ⇒ <strong>Indirect Memory-Reference</strong> (<strong>وصولين</strong> للذاكرة!)<br>
            • <code>7xxx</code> (<code>0111</code> ⇒ <code>D7=1, I=0</code>) ⇒ <strong>Register-Reference Instruction (RRI)</strong><br>
            • <code>Fxxx</code> (<code>1111</code> ⇒ <code>D7=1, I=1</code>) ⇒ <strong>Input-Output Instruction (I/O)</strong>
          </div>
          <h4>📊 رسمة تفاعلية: Direct vs Indirect Addressing (Slide 56) + Live Instruction Format</h4>
          [[DIAGRAM:addressing-modes]]
          <div class="callout callout-warning">
            <strong>⚠️ انتبه جداً:</strong><br>
            • في <strong>Direct Addressing</strong>: خانة العنوان تحتوي على <strong>عنوان الـ Operand</strong> في الذاكرة (<code>EA = Address</code>).<br>
            • في <strong>Indirect Addressing</strong>: خانة العنوان تحتوي على <strong>عنوان العنوان</strong> (<code>EA = M[Address]</code>) ومحتاجة <strong>2 memory accesses</strong> عشان توصل للـ operand.<br>
            • في <strong>Immediate Addressing</strong> (بتيجي في الجدول المقالي!): القيمة نفسها هي الـ operand (مفيش قراءة من الذاكرة!).<br>
            • في <strong>Indexed Addressing</strong>: <code>EA = Address + XR</code> (بتجمع قيمة Index Register!).
          </div>
        `
      },
      {
        id: 'c2-t3',
        title: '3. وحدة التحكم (Hardwired vs Microprogrammed) ودورة الأمر (Instruction Cycle)',
        hot: '5/7 امتحانات',
        open: false,
        html: `
          <div class="table-wrap">
            <table>
              <thead><tr><th>وجه المقارنة</th><th>Hardwired Control</th><th>Micro-programmed Control</th></tr></thead>
              <tbody>
                <tr><td>التكوين</td><td>Sequential &amp; combinational circuits (Gates/Decoders)</td><td>معلومات التحكم مخزنة في <strong>Control Memory</strong></td></tr>
                <tr><td>السرعة</td><td><strong>أسرع (Fast)</strong></td><td>أبطأ نسبياً</td></tr>
                <tr><td>التعديل (Modification)</td><td>صعب — يحتاج تغيير في الأسلاك (Wiring)</td><td>سهل — بتعديل البرنامج (microprogram) في الذاكرة</td></tr>
              </tbody>
            </table>
          </div>
          <p class="secondary"><strong>مراحل دورة الأمر بالترتيب (أهم True/False!):</strong> 1️⃣ <strong>Fetch</strong> (T0, T1) ← 2️⃣ <strong>Decode</strong> (T2) ← 3️⃣ <strong>Read Effective Address</strong> if indirect (T3) ← 4️⃣ <strong>Execute</strong> (T3 for RRI/IO, T4-T6 for MRI).</p>
          <h4>📊 خريطة تفاعلية: Instruction Cycle Flowchart (Slide 71) — جرب كل المسارات!</h4>
          [[DIAGRAM:instruction-cycle]]
          <h4 class="mt-3">مخطط تنفيذ أمر <code>BSA</code> (Branch and Save Return Address — Slide 75)</h4>
          [[DIAGRAM:bsa-diagram]]
        `
      },
      {
        id: 'c2-t4',
        title: '4. الجدول الكامل لكل الـ 25 تعليمة + Complete Computer Description',
        hot: 'مرجع الحفظ الذهبي',
        open: false,
        html: `
          <p>ابحث أو فلتر أي تعليمة من أوامر الـ Basic Computer وشوف كودها بالـ Hex ووظيفتها والـ RTL بتاعها:</p>
          <div class="diagram-controls">
            <button class="btn btn-sm btn-primary" onclick="Diagrams.filterInstructions('all', this)">الكل (25)</button>
            <button class="btn btn-sm" onclick="Diagrams.filterInstructions('mri', this)">Memory-Ref (7)</button>
            <button class="btn btn-sm" onclick="Diagrams.filterInstructions('rri', this)">Register-Ref (12)</button>
            <button class="btn btn-sm" onclick="Diagrams.filterInstructions('io', this)">I/O (6)</button>
          </div>
          <div id="bc-instructions-table-wrap"></div>
          <div class="callout callout-danger mt-2">
            <strong>أشهر 5 أسئلة على الجدول ده:</strong><br>
            1) <code>STA</code>: ينقل من <strong>AC → Memory</strong> (وليس من الذاكرة للـ AC!).<br>
            2) <code>SPA (7010)</code>: يعمل Skip لو <strong>AC(15) = 0</strong> (AC موجب ≥ 0).<br>
            3) <code>INC (7020)</code>: يزود <strong>AC</strong> بـ 1 (وليس PC!).<br>
            4) <code>FGI, FGO, IEN</code>: دي <strong>Flags</strong> وليست Instructions! و<code>ORG, END, DEC, HEX</code> <strong>Pseudo-instructions</strong>!<br>
            5) <code>HLT (7001)</code>: <strong>Machine instruction</strong> (Register-ref) وليست Pseudo!
          </div>
        `
      },
      {
        id: 'c2-t5',
        title: '5. الـ I/O والـ Interrupt + تصميم معادلات AR / PC / Common Bus / AC',
        hot: 'مهم للفاينل',
        open: false,
        html: `
          <div class="grid-2">
            <div class="card" style="margin:0">
              <strong class="accent">Input Operation (FGI)</strong>
              <ul style="margin:0.4rem 0 0;padding-right:1.2rem;font-size:0.88rem">
                <li>مبدئياً <code>FGI = 0</code></li>
                <li>عند الضغط على زرار الكيبورد ← يتحط 8-bit في <code>INPR</code> وتصبح <code>FGI = 1</code></li>
                <li>طالما <code>FGI = 1</code> مينفعش حرف جديد يكتب فوق <code>INPR</code></li>
                <li>أمر <code>INP</code>: ينقل <code>AC(0-7) ← INPR</code> ويصفّر <code>FGI ← 0</code></li>
              </ul>
            </div>
            <div class="card" style="margin:0">
              <strong class="success">Output Operation (FGO)</strong>
              <ul style="margin:0.4rem 0 0;padding-right:1.2rem;font-size:0.88rem">
                <li>مبدئياً <code>FGO = 1</code> <span class="badge badge-warning">فخ شهير!</span></li>
                <li>أمر <code>OUT</code>: ينقل <code>OUTR ← AC(0-7)</code> ويصفّر <code>FGO ← 0</code></li>
                <li>طالما <code>FGO = 0</code> الطابعة مشغولة ومينفعش نبعت حرف جديد</li>
                <li>لما الطابعة تخلص طباعة ← تعيد <code>FGO = 1</code></li>
              </ul>
            </div>
          </div>
          <div class="table-wrap mt-3">
            <table class="ltr-table">
              <thead><tr><th>Control Signal</th><th>Boolean Logic Equation</th><th>Source RTL Statements</th></tr></thead>
              <tbody>
                <tr><td><strong>LD(AR)</strong></td><td><code>R'T0 + R'T2 + D7'IT3</code></td><td>AR←PC, AR←IR(0-11), AR←M[AR]</td></tr>
                <tr><td><strong>CLR(AR)</strong></td><td><code>RT0</code></td><td>AR ← 0 (Interrupt)</td></tr>
                <tr><td><strong>INR(AR)</strong></td><td><code>D5T4</code></td><td>AR ← AR + 1 (BSA)</td></tr>
                <tr><td><strong>CLR(PC)</strong></td><td><code>RT1</code></td><td>PC ← 0 (Interrupt)</td></tr>
                <tr><td><strong>INR(PC)</strong></td><td><code>R'T1 + RT2</code> (+ skips)</td><td>Fetch &amp; Interrupt (Watch: <code>+</code> NOT <code>^</code>!)</td></tr>
                <tr><td><strong>Bus Select S0,S1,S2</strong></td><td><code>S0=x1+x3+x5+x7</code> | <code>S1=x2+x3+x6+x7</code> | <code>S2=x4+x5+x6+x7</code></td><td>x1=AR, x2=PC, x3=DR, x4=AC, x5=IR, x6=TR, x7=Mem</td></tr>
                <tr><td><strong>Interrupt Set (R←1)</strong></td><td><code>T0'T1'T2'(IEN)(FGI + FGO)</code></td><td>Then RT0: AR←0, TR←PC | RT1: M[AR]←TR, PC←0 | RT2: PC←PC+1, IEN←0, R←0, SC←0</td></tr>
              </tbody>
            </table>
          </div>
          <div class="callout callout-purple">
            <strong>💡 دوائر AC Logic (Slide 87-88):</strong><br>
            • <code>LD(AC)</code> = <code>D0T5 (AND) + D1T5 (ADD) + D2T5 (DR) + pB11 (INPR) + rB9 (COM) + rB7 (SHR) + rB6 (SHL)</code><br>
            • <code>INR(AC)</code> = <code>rB5 (INC)</code> &nbsp;|&nbsp; <code>CLR(AC)</code> = <code>rB11 (CLA)</code>
          </div>
        `
      }
    ]
  },

  ch3: {
    id: 'ch3',
    num: '03',
    title: 'Chapter 3: Programming the Basic Computer',
    arTitle: 'برمجة الكمبيوتر الأساسي (Assembly & Two-Pass Assembler)',
    slides: 'Slides 89 – 113',
    examWeight: '≈ 15%',
    color: '#34d399',
    intro: 'الشابتر العملي الممتع اللي بيضمّنلك <strong>الأسئلة المقالية الكبيرة (10–15 درجة في الفاينل!)</strong>. هتتعلم تكتب Assembly على معمارية Morris Mano، تعمل Address Symbol Table في <strong>Pass 1</strong>، وتحول الكود لـ Hex Machine Code في <strong>Pass 2</strong>، وتفهم الـ Loops والـ Subroutines.',
    topics: [
      {
        id: 'c3-t1',
        title: '1. قواعد Assembly والـ 4 Pseudo-Instructions',
        hot: 'أساسي لكل سؤال',
        open: true,
        html: `
          <p>كل سطر في لغة Assembly للـ Basic Computer بيتكون من <strong>3 خانات (Fields)</strong>: <code>Label,</code> (اختياري، حتى 3 حروف، ينتهي بفاصلة) | <code>Instruction</code> (Machine أو Pseudo، ولو Indirect نحط حرف <code>I</code> في الآخر زي <code>ADD X I</code>) | <code>/Comment</code> (اختياري).</p>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Pseudo-Instruction</th><th>الوظيفة</th><th>هل يأخذ خانة في الذاكرة؟</th></tr></thead>
              <tbody>
                <tr><td><code>ORG N</code></td><td>يضبط عنوان البداية (بالـ <strong>Hex</strong>) للسطر اللي بعده</td><td><span class="badge badge-danger">لا!</span> يضبط LC فقط</td></tr>
                <tr><td><code>END</code></td><td>ينهي البرنامج الرمزي للـ Assembler</td><td><span class="badge badge-danger">لا!</span></td></tr>
                <tr><td><code>DEC N</code></td><td>يحجز كلمة ويخزن فيها رقم عشري Signed (مثال: <code>-23 → FFE9</code>)</td><td><span class="badge badge-success">نعم (1 word)</span></td></tr>
                <tr><td><code>HEX N</code></td><td>يحجز كلمة ويخزن فيها رقم Hexadecimal</td><td><span class="badge badge-success">نعم (1 word)</span></td></tr>
              </tbody>
            </table>
          </div>
          <div class="callout callout-success">
            <strong>🆚 تدرّج لغات البرمجة (مثال 83 + (-23) = 60 من Slide 94-95):</strong>
            <div class="grid-3 mt-1" style="gap:0.7rem">
              <pre style="font-size:0.78rem">// High-Level (Fortran)
INTEGER A, B, C
DATA A,83 / B,-23
C = A + B
END</pre>
              <pre style="font-size:0.78rem">// Assembly Language
ORG 0
LDA A
ADD B
STA C
HLT
A, DEC 83
B, DEC -23
C, DEC 0
END</pre>
              <pre style="font-size:0.78rem">// Hex Machine Code
000: 2004  (LDA 004)
001: 1005  (ADD 005)
002: 3006  (STA 006)
003: 7001  (HLT)
004: 0053  (83)
005: FFE9  (-23)
006: 0000  (C)</pre>
            </div>
          </div>
        `
      },
      {
        id: 'c3-t2',
        title: '2. أهم قوالب البرمجة بالـ Assembly (أمثلة السلايدز + الفاينل)',
        hot: 'أسئلة مقالي مضمونة',
        open: true,
        html: `
          <div class="grid-2">
            <div class="card" style="margin:0">
              <strong class="accent">1) تصفير متغير: <code>X = 0;</code></strong>
              <pre class="mt-1">CLA       / AC ← 0
STA X     / M[X] ← AC</pre>
              <small class="danger">❌ غلط تكتب <code>CLA X</code>!</small>
            </div>
            <div class="card" style="margin:0">
              <strong class="accent">2) الطرح: <code>DIF = A - B</code> (Slide 98)</strong>
              <pre class="mt-1">LDA B     / AC ← B
CMA       / 1's complement
INC       / 2's complement (-B)
ADD A     / AC ← A - B
STA DIF   / Save result</pre>
            </div>
            <div class="card" style="margin:0">
              <strong class="success">3) Logical OR (De Morgan: Slide 101)</strong>
              <pre class="mt-1">LDA A
CMA       / A'
STA TMP
LDA B
CMA       / B'
AND TMP   / A' ∧ B'
CMA       / (A' ∧ B')' = A ∨ B</pre>
            </div>
            <div class="card" style="margin:0">
              <strong class="warning">4) Logical Shift (Slide 103)</strong>
              <pre class="mt-1">/ Logical shift right:
CLE
CIR

/ Logical shift left:
CLE
CIL</pre>
              <small class="muted">الـ Basic Computer فيه Circular Shift فقط، فنصفر <code>E</code> الأول!</small>
            </div>
          </div>
          <div class="card mt-2">
            <strong class="accent">5) مثال الفاينل (<code>A = A - B + 2C</code>) + تحويل لـ Hex</strong>
            <div class="grid-2 mt-1">
              <pre>ORG 100
LDA B     / 100: 2109
CMA       / 101: 7200
INC       / 102: 7020
ADD A     / 103: 1108
ADD C     / 104: 110A
ADD C     / 105: 110A
STA A     / 106: 3108
HLT       / 107: 7001
A, DEC 2  / 108: 0002
B, DEC 3  / 109: 0003
C, DEC 9  / 10A: 0009
END</pre>
              <div class="callout callout-success" style="margin:0">
                <strong>💡 خطوات الحل في الامتحان عشان تقفل الدرجة كاملة:</strong><br>
                1) ابدأ بالعد من <code>100</code> عند أول تعليمة فعلية (تخطى <code>ORG</code>!).<br>
                2) عد بالـ <strong>Hexadecimal</strong>: <code>107 → 108 → 109 → 10A → 10B → ...</code><br>
                3) كل ما تلاقي <code>Label,</code> سجله في <strong>Address Symbol Table</strong>!<br>
                4) للـ <strong>Machine Code</strong>: حط أول رقم من جدول الـ Opcode + عنوان الـ Label (مثال: <code>ADD A</code> = <code>1</code> + <code>108</code> = <code>1108</code>)!<br>
                <button class="btn btn-sm btn-primary mt-2" onclick="App.openSimulatorPreset('final3')">▶ شغّل البرنامج ده في معمل Assembly!</button>
              </div>
            </div>
          </div>
        `
      },
      {
        id: 'c3-t3',
        title: '3. الـ Two-Pass Assembler (المخطط التفاعلي Pass 1 & Pass 2)',
        hot: '7/7 امتحانات (MCQ + مقالي)',
        open: false,
        html: `
          <p>الـ Assembler بيحتاج يمر على البرنامج <strong>مرتين (Two Passes)</strong> عشان ممكن تعليمة في أول البرنامج تستدعي Label متعرف في آخره (Forward Reference)!</p>
          <div class="grid-2">
            <div class="card" style="margin:0">
              <strong class="accent">First Pass (المرور الأول)</strong>
              <p class="secondary" style="font-size:0.88rem">هدفه الوحيد بناء جدول <strong>Address Symbol Table</strong> (يربط كل Label بقيمة الـ Location Counter <code>LC</code> بالـ Hex). مبيعملش ترجمة لسه!</p>
            </div>
            <div class="card" style="margin:0">
              <strong class="success">Second Pass (المرور الثاني)</strong>
              <p class="secondary" style="font-size:0.88rem">هدفه الترجمة الفعلية لـ <strong>Binary / Hex Object Program</strong> باستخدام <strong>4 جداول</strong>: 1) Pseudo-Instruction 2) MRI 3) Non-MRI 4) Address Symbol Table.</p>
            </div>
          </div>
          <h4 class="mt-2">📊 رسمة تفاعلية: Two-Pass Assembler Flowchart (Slides 105 &amp; 107)</h4>
          [[DIAGRAM:two-pass]]
        `
      },
      {
        id: 'c3-t4',
        title: '4. الحلقات التكرارية (Loops) والـ Subroutines',
        hot: 'متكرر في الفاينل',
        open: false,
        html: `
          <div class="grid-2">
            <div class="card" style="margin:0">
              <strong class="accent">Loop: Multiply by Repeated Addition (Slide 109)</strong>
              <pre class="mt-1" style="font-size:0.78rem">ORG 100
LDA Y     / Load multiplier
SZA       / If Y=0 skip jump
BUN NZ
STA Z     / Product = 0
HLT
NZ, CMA
INC       / AC = -Y
STA CTR   / Store negative counter
CLA       / AC = 0
LOP, ADD X
ISZ CTR   / Increment CTR, skip if 0
BUN LOP
STA Z
HLT</pre>
              <button class="btn btn-sm btn-primary mt-2" onclick="App.openSimulatorPreset('multiply')">▶ جرّبه في المعمل</button>
            </div>
            <div class="card" style="margin:0">
              <strong class="success">Subroutine: Logical Shift Left 4x (Slide 112)</strong>
              <pre class="mt-1" style="font-size:0.78rem">100: LDA X
101: BSA SH4    / Saves 102 in M[109], PC=10A
102: STA X
...
109: SH4, HEX 0 / Return address stored here!
10A: CIL
10B: CIL
10C: CIL
10D: CIL
10E: AND MSK    / MSK = FFF0
10F: BUN SH4 I  / Indirect return to 102!
110: MSK, HEX FFF0</pre>
              <button class="btn btn-sm btn-primary mt-2" onclick="App.openSimulatorPreset('sh4')">▶ جرّبه في المعمل</button>
            </div>
          </div>
          <div class="callout mt-2">
            <strong>📌 لاحظ في Final #1 Q34–38:</strong> عند تنفيذ <code>BSA FUN</code> من العنوان <code>101</code> حيث <code>FUN</code> عند <code>107</code>:<br>
            • القيمة المخزنة جوه <code>FUN</code> (المكان 107) = <strong>102</strong> (عنوان الرجوع!).<br>
            • قيمة <code>PC</code> بعد تنفيذ <code>BSA FUN</code> مباشرة = <strong>108</strong> (أول تعليمة جوه الـ Subroutine!).
          </div>
        `
      }
    ]
  },

  ch4: {
    id: 'ch4',
    num: '04',
    title: 'Chapter 4: Memory Organization',
    arTitle: 'تنظيم الذاكرة (RAM/ROM، أوضاع العنونة، والكاش)',
    slides: 'Slides 1 – 33',
    examWeight: '≈ 12% (Final + Addressing)',
    color: '#fbbf24',
    intro: 'الشابتر ده بيغطي أنواع الذاكرة (<strong>RAM / ROM</strong>)، الهرم الذاكري (<strong>Memory Hierarchy</strong>)، الفرق بين <strong>Word</strong> و<strong>Byte-addressable</strong>، الـ <strong>8 Addressing Modes</strong> بالمسألة الرقمية الكاملة، وكل تفاصيل <strong>Cache Memory</strong> وطرق الربط التلاتة (<strong>Associative, Direct, Set-Associative</strong>) مع آلة حاسبة ومخططات SVG تفاعلية!',
    topics: [
      {
        id: 'c4-t1',
        title: '1. أنواع الذاكرة: RAM (DRAM vs SRAM) و ROM (5 أنواع)',
        hot: 'Final 2026 (3 أسئلة!)',
        open: true,
        html: `
          <p>سرعة الذاكرة لازم تواكب سرعة الـ CPU وإلا الذاكرة بتتحول إلى <strong>عنق زجاجة (Bottleneck)</strong>. الذاكرة الرئيسية نوعين: <strong>RAM</strong> (متطايرة — volatile، قراءة وكتابة، لتخزين البرامج والبيانات أثناء التشغيل) و<strong>ROM</strong> (غير متطايرة — non-volatile، لتخزين برنامج الـ Boot والأنظمة المدمجة زي: <em>Toys, Automobiles, Calculators, Printers</em>).</p>
          <div class="table-wrap">
            <table>
              <thead><tr><th>المقارنة</th><th>DRAM (Dynamic RAM)</th><th>SRAM (Static RAM)</th></tr></thead>
              <tbody>
                <tr><td><strong>التكوين الداخلي</strong></td><td>مكثفات صغيرة تسرّب الكهرباء (Capacitors)</td><td>دوائر تشبه <strong>D Flip-Flops</strong></td></tr>
                <tr><td><strong>الإنعاش (Refresh)</strong></td><td>تحتاج <strong>Recharge</strong> كل بضعة ملّي ثانية</td><td>لا تحتاج Recharge طالما الكهرباء واصلة</td></tr>
                <tr><td><strong>السرعة</strong></td><td>أبطأ نسبياً</td><td><strong>أسرع (Faster)</strong></td></tr>
                <tr><td><strong>التكلفة والكثافة</strong></td><td><strong>أرخص (Less expensive)</strong>، كثافة أعلى، طاقة وحرارة أقل</td><td>أغلى بكثير (Much more expensive)</td></tr>
                <tr><td><strong>الاستخدام</strong></td><td><strong>Main Memory (RAM)</strong></td><td><strong>Cache Memory</strong></td></tr>
              </tbody>
            </table>
          </div>
          <h4 class="mt-2">أنواع الـ ROM الخمسة (Slide 6–7):</h4>
          <div class="table-wrap">
            <table>
              <thead><tr><th>النوع</th><th>البرمجة والمسح (Erasing)</th><th>نقطة امتحان مضمونة</th></tr></thead>
              <tbody>
                <tr><td><strong>ROM</strong></td><td>Hardwired من المصنع — لا تتغير</td><td>Non-volatile</td></tr>
                <tr><td><strong>PROM</strong></td><td>يبرمجها المستخدم <strong>مرة واحدة فقط</strong> (حرق Fuses)</td><td>لا يمكن تعديلها بعد البرمجة</td></tr>
                <tr><td><strong>EPROM</strong></td><td>تُبرمج وتُعاد برمجتها؛ تُمسح بـ <strong>أداة خاصة تصدر UV Light</strong></td><td>يجب مسح الشريحة بالكامل أولاً</td></tr>
                <tr><td><strong>EEPROM</strong></td><td><strong>لا تحتاج أداة خاصة!</strong> تُمسح بمجال كهربائي</td><td><strong>Non-volatile</strong>، تُمسح <strong>byte by byte</strong></td></tr>
                <tr><td><strong>Flash Memory</strong></td><td>أساساً EEPROM لكن تُمسح وتُكتب على شكل <strong>Blocks</strong></td><td><strong>أسرع من EEPROM</strong></td></tr>
              </tbody>
            </table>
          </div>
          <div class="callout callout-warning">
            <strong>⚠️ سؤال Final Spring 2026:</strong> العبارة <em>"EEPROM needs a special tool for erasure"</em> هي <strong>خطأ (NOT correct)</strong>! اللي بتحتاج أداة خاصة (UV) هي <strong>EPROM</strong>.
          </div>
        `
      },
      {
        id: 'c4-t2',
        title: '2. الهرم الذاكري (The Memory Hierarchy) — Slide 8',
        hot: 'Final 2026',
        open: true,
        html: `
          <p>اضغط على أي طبقة في الهرم عشان تشوف سرعتها وحجمها وتكلفتها والتقنية المستخدمة فيها:</p>
          [[DIAGRAM:memory-hierarchy]]
        `
      },
      {
        id: 'c4-t3',
        title: '3. عنونة الذاكرة: Word-Addressable مقابل Byte-Addressable (Slides 10–12)',
        hot: 'Final 2026 (سؤالين!)',
        open: true,
        html: `
          <div class="grid-2">
            <div class="card" style="margin:0">
              <strong class="accent">Word-Addressable</strong>
              <p class="secondary" style="font-size:0.89rem;margin:0.35rem 0 0">كل <strong>Word</strong> (صف كامل من البتات) ليها عنوان مستقل.<br>عدد العناوين = عدد الكلمات فقط.</p>
            </div>
            <div class="card" style="margin:0">
              <strong class="warning">Byte-Addressable</strong>
              <p class="secondary" style="font-size:0.89rem;margin:0.35rem 0 0">كل <strong>Byte (8 bits)</strong> ليه عنوان مستقل.<br>عدد العناوين = عدد الكلمات × (عدد البايتات في الكلمة).</p>
            </div>
          </div>
          <div class="callout callout-success mt-2">
            <strong>📐 أمثلة محلولة (السلايد + الفاينل):</strong><br>
            • <strong>مثال Slide 12 (<code>2M × 32</code> — الكلمة = 4 Bytes):</strong><br>
            &nbsp;&nbsp;أ) Word-addressable: <code>2¹ × 2²⁰ = 2²¹</code> words ⇒ <strong>21 bits</strong>.<br>
            &nbsp;&nbsp;ب) Byte-addressable: <code>2M × 4 = 2¹ × 2²⁰ × 2² = 2²³</code> bytes ⇒ <strong>23 bits</strong>.<br>
            • <strong>مثال Final 2026 (<code>8M × 16</code> — الكلمة = 2 Bytes):</strong><br>
            &nbsp;&nbsp;أ) Word-addressable: <code>2³ × 2²⁰ = 2²³</code> words (23 bits) | ب) Byte-addressable: <code>2³ × 2²⁰ × 2¹ = 2²⁴</code> bytes (24 bits).
          </div>
        `
      },
      {
        id: 'c4-t4',
        title: '4. أوضاع العنونة الثمانية (The 8 Addressing Modes) + مسألة Slide 18 التفاعلية',
        hot: 'مقالي مضمون!',
        open: false,
        html: `
          <p>الأمر بيتقسم إلى <code>[Opcode | Mode | Address]</code>. خانة الـ <strong>Mode</strong> بتحدد قاعدة حساب الـ <strong>Effective Address (EA)</strong> للـ operand:</p>
          <div class="table-wrap">
            <table>
              <thead><tr><th>#</th><th>Mode</th><th>المثال</th><th>القاعدة / حساب EA</th><th>ملاحظة ذهبية</th></tr></thead>
              <tbody>
                <tr><td>1</td><td><strong>Immediate</strong></td><td><code>LD #NBR</code></td><td>الـ operand جوه التعليمة نفسها</td><td>مفيد لتهيئة المسجل بقيمة ثابتة</td></tr>
                <tr><td>2</td><td><strong>Register</strong></td><td><code>LD R1</code></td><td>الـ operand جوه المسجل نفسه</td><td><code>k</code> bits تختار <code>2^k</code> مسجل</td></tr>
                <tr><td>3</td><td><strong>Register Indirect</strong></td><td><code>LD (R1)</code></td><td><code>EA = R1</code></td><td>المسجل يحتوي <em>عنوان</em> البيانات</td></tr>
                <tr><td>4a</td><td><strong>Auto-increment</strong></td><td><code>LD (R1)+</code></td><td><code>EA = R1</code> ثم <code>R1 ← R1 + 1</code></td><td>يُستخدم أولاً ثم يزيد <strong>(after)</strong></td></tr>
                <tr><td>4b</td><td><strong>Auto-decrement</strong></td><td><code>LD -(R1)</code></td><td><code>R1 ← R1 − 1</code> ثم <code>EA = R1</code></td><td>ينقص أولاً ثم يُستخدم <strong>(before)</strong></td></tr>
                <tr><td>5</td><td><strong>Direct</strong></td><td><code>LD ADR</code></td><td><code>EA = ADR</code></td><td>وصول واحد للذاكرة</td></tr>
                <tr><td>6</td><td><strong>Indirect</strong></td><td><code>LD @ADR</code></td><td><code>EA = M[ADR]</code></td><td>وصولان للذاكرة</td></tr>
                <tr><td>7</td><td><strong>Relative</strong></td><td><code>LD $ADR</code></td><td><code>EA = PC + ADR</code></td><td><span class="badge badge-warning">انتبه!</span> PC = قيمة ما بعد Fetch</td></tr>
                <tr><td>8</td><td><strong>Indexed</strong></td><td><code>LD ADR(XR)</code></td><td><code>EA = XR + ADR</code></td><td>يُجمع Index Register على ADR</td></tr>
              </tbody>
            </table>
          </div>
          <h4 class="mt-3">📊 مسألة Slide 18 التفاعلية — اضغط على أي Mode وشوف مسار القيمة بالأسهم!</h4>
          [[DIAGRAM:addressing-example]]
        `
      },
      {
        id: 'c4-t5',
        title: '5. ذاكرة الكاش (Cache Memory) و Locality و AMAT (Slides 19–23)',
        hot: 'Final 2026',
        open: false,
        html: `
          <p>مبدأ <strong>Locality of Reference</strong>: لو المعالج وصل للعنوان <code>X</code> في الزمن <code>t</code>، فهناك احتمال كبير جداً إنه يحتاج <code>X+1</code> قريباً! علشان كده بنجيب البلوك بالكامل (بيانات متجاورة) ونحطه في الذاكرة السريعة الصغيرة (<strong>Cache</strong>).</p>
          [[DIAGRAM:cache-flow]]
          <div class="callout callout-success mt-2">
            <strong>⏱️ القوانين الأساسية للأداء:</strong><br>
            • <strong>Hit Ratio (h)</strong> = عدد الـ Hits ÷ إجمالي الوصول للذاكرة &nbsp;|&nbsp; <strong>Miss Ratio</strong> = <code>1 − h</code><br>
            • <strong>AMAT (Sequential — المعتمد في السلايد وامتحانات د. نهى!):</strong><br>
            &nbsp;&nbsp;<code>AMAT = h × Tc + (1 − h) × (Tc + Tm)</code><br>
            • <strong>مثال Slide 23:</strong> <code>Tc=100ns, Tm=1000ns, h=0.9</code> ⇒ <code>0.9×100 + 0.1×(100+1000) = 90 + 110 = 200 ns</code> (مقارنة بـ <code>1000 ns</code> بدون كاش!).<br>
            • <strong>مثال Final 2026:</strong> <code>Tc=20ns, Tm=100ns, h=0.7</code> ⇒ <code>0.7×20 + 0.3×(20+100) = 14 + 36 = 50 ns</code>!
          </div>
        `
      },
      {
        id: 'c4-t6',
        title: '6. طرق ربط الكاش الثلاثة: Associative, Direct, Set-Associative (Slides 24–33)',
        hot: 'أهم جزء عملي في الشابتر!',
        open: false,
        html: `
          <div class="table-wrap">
            <table>
              <thead><tr><th>الطريقة (Mapping)</th><th>تقسيم العنوان</th><th>المميزات / العيوب / السياسة</th></tr></thead>
              <tbody>
                <tr><td><strong>1) Associative</strong></td><td>العنوان كله كـ Address في <em>Argument Register</em></td><td>أي كلمة في أي مكان. يخزن Address + Data معاً. عند الامتلاء يستبدل بـ <strong>FIFO</strong>.</td></tr>
                <tr><td><strong>2) Direct</strong></td><td><code>[ Tag | Block | Word ]</code> (Index = Block+Word)</td><td>قاعدة البلوك: <code>Y = X mod N</code>. عيبه: كلمتان بنفس <strong>Index</strong> و Tag مختلف لا يمكن وجودهما معاً!</td></tr>
                <tr><td><strong>3) Set-Associative</strong></td><td><code>[ Tag | Set | Word ]</code></td><td>خليط بين الاتنين! الكاش تُقسم إلى <strong>Sets</strong>، كل Set فيها <code>N</code> blocks (N-way). <code>Sets = CacheBlocks / N</code>.</td></tr>
              </tbody>
            </table>
          </div>
          <h4 class="mt-2">📊 مخطط تفاعلي: قارن بصرياً بين الطرق الثلاثة (Slides 25, 29, 32)</h4>
          [[DIAGRAM:cache-mapping-viz]]
          <div class="grid-2 mt-3">
            <div class="callout callout-success" style="margin:0">
              <strong>📝 مثال Direct Mapping (Slide 30):</strong><br>
              RAM = <code>2²⁰</code> words, Cache = <code>32</code> blocks, Block = <code>16</code> words:<br>
              a) RAM blocks = <code>2²⁰ / 2⁴ = 2¹⁶</code> blocks.<br>
              b) <code>Word = 4</code> | <code>Block = 5</code> | <code>Tag = 20 − 5 − 4 = 11</code> bits.<br>
              c) <code>0DB63₁₆ = 00001101101 <strong>10110</strong> 0011</code> ⇒ <strong>Block 22</strong>!
            </div>
            <div class="callout callout-purple" style="margin:0">
              <strong>📝 مثال 4-Way Set-Associative (Slide 33):</strong><br>
              RAM = <code>64M</code> words, Block = <code>64</code> words, Cache = <code>16K</code> blocks, <strong>4-way</strong>:<br>
              • Address = <code>64M = 2²⁶</code> → <strong>26 bits</strong>.<br>
              • Word = <code>64 = 2⁶</code> → <strong>6 bits</strong>.<br>
              • Sets = <code>16K / 4 = 4K = 2¹²</code> → Set = <strong>12 bits</strong>.<br>
              • Tag = <code>26 − (12 + 6)</code> = <strong>8 bits</strong>!
            </div>
          </div>
          <h4 class="mt-3">🧮 الحاسبة الشاملة للشابتر الرابع: Direct / Set-Associative / Word-Byte / AMAT</h4>
          [[DIAGRAM:cache-calc]]
        `
      }
    ]
  }
};
