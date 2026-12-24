// بيانات الأسئلة — مدمجة في JS لتشغيل اللعبة بدون server
const GAME_DATA = {
  categories: [
    { id: "bible", name: "الكتاب المقدس" },
    { id: "rituals", name: "الطقس" },
    { id: "doctrine", name: "العقيدة" },
    { id: "hymns", name: "الترانيم" },
    { id: "general", name: "معلومات عامة" },
  ],
  questions: [
    // ========== الكتاب المقدس ==========
    {
      id: "bible_20",
      categoryId: "bible",
      value: 20,
      question: "من هو أول ملك على إسرائيل؟",
      answer: "شاول",
    },

    {
      id: "bible_40",
      categoryId: "bible",
      value: 40,
      question: "كم عدد اسفار الكتاب المقدس؟",
      answer: "73",
    },

    {
      id: "bible_60",
      categoryId: "bible",
      value: 60,
      question: "أول تلميذ من تلاميذ السيد المسيح الاثني عشر استشهاداً هو",
      answer: "يعقوب بن زبدي",
    },

    {
      id: "bible_80",
      categoryId: "bible",
      value: 80,
      question: "تسبحة عبور بنى اسرائيل البحر الاحمر ذكر فى السفر و الاصحاح؟",
      answer: "خروج 15",
    },

    {
      id: "bible_100",
      categoryId: "bible",
      value: 100,
      question: "كنت حكيمة واستطعت تهدئة داود الملك وانقذت زوجى",
      answer: "ابيجايل",
    },

    // ========== الطقس ==========
    {
      id: "rituals_20",
      categoryId: "rituals",
      value: 20,
      question: "عدد المرات التي يُحتفل فيها بطقس اللقان خلال السنة الكنسية",
      answer: "ثلاث",
    },

    {
      id: "rituals_40",
      categoryId: "rituals",
      value: 40,
      question: "كيهك هو الشهر القبطي رقم كام؟",
      answer: "الرابع",
    },

    {
      id: "rituals_60",
      categoryId: "rituals",
      value: 60,
      question: "عقد مجمع افسس للرد على بدعة",
      answer: "نسطور",
    },

    {
      id: "rituals_80",
      categoryId: "rituals",
      value: 80,
      question: "واضع حساب الأبقطي هو؟",
      answer:
        "البابا ديمتريوس الكرام، البطريرك الثاني عشر من بطاركة الكنيسة القبطية الأرثوذكسية",
    },

    {
      id: "rituals_100",
      categoryId: "rituals",
      value: 100,
      question: "برامون عيد الميلاد المجيد لعام 2027 ؟ كام يوم؟",
      answer: " يوم واحد فقط",
    },

    // ========== العقيدة ==========
    {
      id: "doctrine_20",
      categoryId: "doctrine",
      value: 20,
      question: "ما المجمع الذي استخدم تعبير «المساوي للآب في الجوهر» ضد أريوس",
      answer: "نيقية",
    },

    {
      id: "doctrine_40",
      categoryId: "doctrine",
      value: 40,
      question: "ما السر الذي يرمز إليه خروف الفصح؟",
      answer: "الإفخارستيا",
    },

    {
      id: "doctrine_60",
      categoryId: "doctrine",
      value: 60,
      question: "ما المجمع الذي أقر ألوهية الروح القدس؟",
      answer: "القسطنطينية",
    },

    {
      id: "doctrine_80",
      categoryId: "doctrine",
      value: 80,
      question: "رتب المجامع الثلاثة حسب ترتيب انعقادها",
      answer: "مجمع نيقية - مجمع القسطنطينية - مجمع أفسس",
    },

    {
      id: "doctrine_100",
      categoryId: "doctrine",
      value: 100,
      question: "كم أسقفًا حضر مجمع نيقية بحسب التقليد القبطي؟",
      answer: "318",
    },

    // ========== الترانيم ==========
    {
      id: "hymns_20",
      categoryId: "hymns",
      value: 20,
      question: "استمع للترنيمة وأجب: ما اسم هذه الترنيمة؟",
      audio: "hymns/ترنيمة أرضى إفرحى.mp3",
      answer: "ترنيمة أرضى إفرحى",
    },

    {
      id: "hymns_40",
      categoryId: "hymns",
      value: 40,
      question: "استمع للترنيمة وأجب: ما اسم هذه الترنيمة؟",
      audio: "hymns/خطرت حمامة فى بيت زكريا.mp3",
      answer: "خطرت حمامة فى بيت زكريا",
    },

    {
      id: "hymns_60",
      categoryId: "hymns",
      value: 60,
      question: "استمع للترنيمة وأجب: ما اسم هذه الترنيمة؟",
      audio: "hymns/ترنيمة يا أم النور يا جميلة.mp3",
      answer: "ترنيمة يا أم النور يا جميلة",
    },

    {
      id: "hymns_80",
      categoryId: "hymns",
      value: 80,
      question: "استمع للترنيمة وأجب: ما اسم هذه الترنيمة؟",
      audio: "hymns/ترنيمة رشوا الورد.mp3",
      answer: "ترنيمة رشوا الورد",
    },

    {
      id: "hymns_100",
      categoryId: "hymns",
      value: 100,
      question: "استمع للترنيمة وأجب: ما اسم هذه الترنيمة؟",
      audio: "hymns/ترنيمة الناس لما شافوكى.mp3",
      answer: "ترنيمة الناس لما شافوكى",
    },

    // ========== معلومات عامة ==========
    {
      id: "general_20",
      categoryId: "general",
      value: 20,
      question: "لو تجاوزت الشخص صاحب المركز الثاني في سباق، أصبحت في أي مركز؟",
      answer: "الثاني",
    },

    {
      id: "general_40",
      categoryId: "general",
      value: 40,
      question: "ما عاصمة اليابان؟",
      answer: "طوكيو",
    },

    {
      id: "general_60",
      categoryId: "general",
      value: 60,
      question: "ما أصغر دولة في العالم من حيث المساحة؟",
      answer: "الفاتيكان",
    },

    {
      id: "general_80",
      categoryId: "general",
      value: 80,
      question: "ما الحيوان الذي يمتلك ثلاثة قلوب؟",
      answer: "الأخطبوط",
    },

    {
      id: "general_100",
      categoryId: "general",
      value: 100,
      question: "ما الشيء الذي يمشي بلا رجلين ويبكي بلا عينين؟",
      answer: "السحاب",
    },
  ],
};
