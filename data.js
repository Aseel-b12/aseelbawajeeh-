/* =====================================================================
   data.js — كل محتوى الموقع هنا (عربي / إنجليزي) + المشاريع + إعدادات النموذج
   عدّلي هذا الملف فقط لتغيير النصوص أو إضافة مشاريع.
   ===================================================================== */

window.SITE = {

  /* ---------- الإعدادات العامة ---------- */
  config: {
    email: "bawajeehaseel75@gmail.com",
    phone: "0582895721",
    year: 2026,
    // رابط نموذج Formspree — انظري README.md (الخطوة 1) لإنشائه واستبدال YOUR_FORM_ID
    formEndpoint: "https://formspree.io/f/mbgoedry",
    // أقل مدة (بالثواني) بين فتح الصفحة والإرسال — حماية إضافية من الروبوتات
    minFillSeconds: 3
  },

  /* ---------- المشاريع ----------
     لإضافة مشروع جديد: انسخي أحد العناصر أدناه وعدّلي القيم.
     image: مسار الصورة داخل assets/projects/  (اتركيه "" لعرض مكان مخصص)
     url:   رابط المشروع الحقيقي (اتركيه "" ويظهر الزر معطّلاً "قريباً")
  */
  projects: [
    {
      id: "jeddah-explorer",
      image: "",
      url: "",
      tech: ["HTML5", "CSS3", "Responsive"],
      ar: {
        title: "اكتشف جدة | Jeddah Explorer",
        desc: "منصة سياحية تهدف إلى تعريف الزوار بمدينة جدة، واستكشاف أبرز الأماكن السياحية والمطاعم والشواطئ والفعاليات.",
        details: "منصة سياحية تعرّف الزوار بمدينة جدة وتساعدهم على استكشاف أبرز الأماكن السياحية والمطاعم والشواطئ والفعاليات في مكان واحد."
      },
      en: {
        title: "Jeddah Explorer | اكتشف جدة",
        desc: "A tourism platform that introduces visitors to Jeddah and helps them explore top attractions, restaurants, beaches and events.",
        details: "A tourism platform that introduces visitors to the city of Jeddah and helps them explore its top attractions, restaurants, beaches and events in one place."
      }
    },
    {
      id: "hub-hash-city",
      image: "",
      url: "",
      tech: ["HTML5", "CSS3", "UI/UX"],
      ar: {
        title: "HUB – HASH CITY",
        desc: "منصة رقمية تفاعلية تتضمن مدينة افتراضية وتجربة تسجيل المواطنين، مع اهتمام بتجربة المستخدم والهوية الرقمية.",
        details: "منصة رقمية تفاعلية تتضمن مدينة افتراضية وتجربة لتسجيل المواطنين، مع اهتمام خاص بتجربة المستخدم والهوية الرقمية."
      },
      en: {
        title: "HUB – HASH CITY",
        desc: "An interactive digital platform featuring a virtual city and a citizen registration experience, with a focus on user experience and digital identity.",
        details: "An interactive digital platform featuring a virtual city and a citizen registration experience, with particular attention to user experience and digital identity."
      }
    },
    {
      id: "muqtabas",
      image: "",
      url: "",
      tech: ["HTML5", "CSS3", "UI Design"],
      ar: {
        title: "مقتبس | Muqtabas",
        desc: "فكرة موقع عربي أنيق لعرض الاقتباسات والعبارات الملهمة بتصميم هادئ وعصري.",
        details: "فكرة موقع عربي أنيق لعرض الاقتباسات والعبارات الملهمة، بتصميم هادئ وعصري."
      },
      en: {
        title: "Muqtabas | مقتبس",
        desc: "An elegant Arabic website concept for showcasing quotes and inspiring phrases with a calm, modern design.",
        details: "An elegant Arabic website concept for showcasing quotes and inspiring phrases, with a calm and modern design."
      }
    }
  ],

  /* ---------- النصوص ---------- */
  ar: {
    dir: "rtl",
    langBtn: "EN | English",
    meta: {
      title: "أسيل باوجيه | مطورة ويب ومصممة UI/UX",
      description: "موقع أعمال أسيل أيمن باوجيه، مطورة ويب ومصممة واجهات وتجربة مستخدم من جدة، المملكة العربية السعودية."
    },
    skip: "انتقل إلى المحتوى",
    nav: { about: "نبذة عني", skills: "المهارات", projects: "أعمالي", experience: "الخبرات", education: "التعليم", services: "الخدمات", contact: "تواصل معي" },
    hero: {
      hi: "مرحباً، أنا أسيل 👋",
      title: "أحوّل الأفكار إلى تجارب رقمية مميزة.",
      intro: "أنا أسيل باوجيه، مطورة ويب ومصممة واجهات وتجربة مستخدم، أهتم ببناء المواقع الإلكترونية وتصميم تجارب رقمية تجمع بين الإبداع والتقنية. أعمل على تحويل الأفكار إلى حلول رقمية مبتكرة باستخدام التقنيات الحديثة وأدوات الذكاء الاصطناعي.",
      cta1: "اكتشف أعمالي",
      cta2: "تواصل معي",
      photoAlt: "صورة أسيل باوجيه"
    },
    about: {
      title: "نبذة عني",
      paras: [
        "أنا أسيل أيمن باوجيه، متخصصة في برمجة وتطوير الويب وتصميم واجهات وتجربة المستخدم (UI/UX).",
        "أعمل على بناء وتصميم المواقع الإلكترونية، وأسعى إلى تقديم تجارب رقمية تجمع بين الإبداع والمهارات التقنية.",
        "شاركت في معسكرات ودورات تقنية، وأهتم بتوظيف أدوات الذكاء الاصطناعي في تطوير المشاريع الرقمية، والعمل ضمن فرق تقنية لتقديم حلول مبتكرة.",
        "أؤمن بأن التصميم الجيد لا يقتصر على المظهر، بل يشمل سهولة الاستخدام وتقديم تجربة مميزة للمستخدم."
      ]
    },
    skills: {
      title: "المهارات",
      techTitle: "المهارات التقنية",
      softTitle: "المهارات الشخصية",
      tech: ["HTML5", "CSS3", "Responsive Web Design", "أساسيات UI/UX", "أساسيات التعامل مع قواعد البيانات Oracle", "توظيف الذكاء الاصطناعي في التطوير باستخدام Claude Code"],
      soft: ["العمل الجماعي", "حل المشكلات", "التواصل الفعال", "الإبداع وتطوير الأفكار", "التنظيم وتنسيق المهام"]
    },
    projectsUi: {
      title: "معرض أعمالي",
      sub: "مجموعة من المشاريع التي عملت عليها.",
      view: "عرض المشروع",
      soon: "الرابط قريباً",
      details: "مشاهدة التفاصيل",
      placeholder: "مكان صورة المشروع",
      close: "إغلاق"
    },
    experience: {
      title: "الخبرات والأنشطة",
      items: [
        { org: "فندق هوليدي إن – Holiday Inn", role: "متدربة في خدمة العملاء والأنظمة", date: "", points: ["التعامل مع الأنظمة وإدارة الحجوزات المؤسسية عبر Oracle Opera."] },
        { org: "نادي هاش التقني – Hash Club", role: "عضوة فعالة", date: "أكتوبر 2026 – حتى الآن", text: "المشاركة في الفعاليات والمبادرات التقنية وتبادل الخبرات البرمجية والتصميمية." },
        { org: "مبادرة سوق العمل", role: "مشرفة", date: "أكتوبر 2026", points: ["القيادة والتنظيم.", "تنسيق فرق العمل.", "المشاركة في المبادرات والأنشطة."] }
      ]
    },
    education: {
      title: "التعليم والمعسكرات والدورات",
      degreeLabel: "المؤهل العلمي",
      degree: "تخصص برمجة وتطوير الويب",
      coursesTitle: "المعسكرات والدورات",
      courses: [
        "معسكر البرمجة والتطوير – أكاديمية طويق بالتعاون مع جامعة أم القرى",
        "دورة تطوير الأفكار وبناء المشاريع باستخدام Claude Code",
        "دورة أساسيات تصميم واجهة وتجربة المستخدم UI/UX",
        "دورة أساسيات تطوير الواجهات الأمامية HTML & CSS",
        "دورات مساندة في التصوير الفوتوغرافي وخدمة العملاء"
      ]
    },
    services: {
      title: "الخدمات",
      items: [
        { icon: "layout", title: "تصميم واجهات المواقع UI Design", desc: "تصميم واجهات أنيقة وواضحة تعكس هوية مشروعك وتسهّل على الزائر الوصول لما يريد." },
        { icon: "users", title: "تصميم تجربة المستخدم UX", desc: "تصميم رحلة مستخدم سلسة تجعل استخدام موقعك بسيطاً وممتعاً." },
        { icon: "code", title: "تطوير صفحات الويب بـ HTML وCSS", desc: "بناء صفحات ويب نظيفة ومنظمة باستخدام HTML وCSS." },
        { icon: "devices", title: "تصميم مواقع متجاوبة", desc: "مواقع تعمل بشكل جيد على الجوال والتابلت والكمبيوتر." },
        { icon: "repeat", title: "تحويل التصاميم إلى واجهات ويب", desc: "تحويل الأفكار والتصاميم إلى واجهات ويب حقيقية قابلة للاستخدام." },
        { icon: "bulb", title: "تطوير الأفكار والمشاريع الرقمية", desc: "مساعدتك في تحويل فكرتك إلى مشروع رقمي واضح الملامح." }
      ]
    },
    contact: {
      title: "هل لديك فكرة أو مشروع؟ لنعمل معاً!",
      sub: "أرسلي لي تفاصيل فكرتك وسأعود إليك في أقرب وقت.",
      name: "الاسم الكامل",
      email: "البريد الإلكتروني",
      service: "نوع الخدمة المطلوبة",
      servicePlaceholder: "اختر الخدمة",
      subject: "عنوان الرسالة",
      message: "تفاصيل المشروع أو الاستفسار",
      send: "إرسال الرسالة",
      sending: "جاري الإرسال...",
      other: "أخرى / استفسار عام",
      emailLabel: "البريد الإلكتروني",
      phoneLabel: "رقم الجوال",
      locationLabel: "الموقع",
      location: "جدة، السعودية",
      errRequired: "هذا الحقل مطلوب.",
      errEmail: "يرجى إدخال بريد إلكتروني صحيح.",
      errMin: "الرسالة قصيرة جداً، اكتب 10 أحرف على الأقل.",
      success: "تم إرسال رسالتك بنجاح! شكراً لتواصلك، سأرد عليك قريباً.",
      error: "تعذّر إرسال الرسالة. يرجى المحاولة لاحقاً أو مراسلتي مباشرة على",
      notConfigured: "نموذج التواصل غير مفعّل بعد. يمكنك مراسلتي مباشرة على",
      spam: "تعذّر إرسال الرسالة."
    },
    footer: {
      rights: "جميع الحقوق محفوظة"
    },
    toTop: "العودة للأعلى"
  },

  en: {
    dir: "ltr",
    langBtn: "العربية | AR",
    meta: {
      title: "Aseel Bawajeeh | Web Developer & UI/UX Designer",
      description: "Portfolio of Aseel Ayman Bawajeeh, a web developer and UI/UX designer based in Jeddah, Saudi Arabia."
    },
    skip: "Skip to content",
    nav: { about: "About", skills: "Skills", projects: "Projects", experience: "Experience", education: "Education", services: "Services", contact: "Contact" },
    hero: {
      hi: "Hi, I'm Aseel 👋",
      title: "I turn ideas into distinctive digital experiences.",
      intro: "I'm Aseel Bawajeeh, a web developer and UI/UX designer. I build websites and craft digital experiences that blend creativity with technology, turning ideas into innovative digital solutions using modern technologies and AI tools.",
      cta1: "Explore my work",
      cta2: "Contact me",
      photoAlt: "Portrait of Aseel Bawajeeh"
    },
    about: {
      title: "About Me",
      paras: [
        "I'm Aseel Ayman Bawajeeh, specializing in web programming and development, and UI/UX design.",
        "I build and design websites, aiming to deliver digital experiences that combine creativity with technical skills.",
        "I've taken part in tech bootcamps and courses, and I care about using AI tools in developing digital projects and working within tech teams to deliver innovative solutions.",
        "I believe good design isn't only about looks — it's about usability and delivering a great experience to the user."
      ]
    },
    skills: {
      title: "Skills",
      techTitle: "Technical Skills",
      softTitle: "Soft Skills",
      tech: ["HTML5", "CSS3", "Responsive Web Design", "UI/UX Fundamentals", "Oracle Database Fundamentals", "AI-assisted development with Claude Code"],
      soft: ["Teamwork", "Problem solving", "Effective communication", "Creativity & idea development", "Organization & task coordination"]
    },
    projectsUi: {
      title: "My Projects",
      sub: "A selection of projects I've worked on.",
      view: "View project",
      soon: "Link coming soon",
      details: "View details",
      placeholder: "Project image placeholder",
      close: "Close"
    },
    experience: {
      title: "Experience & Activities",
      items: [
        { org: "Holiday Inn Hotel", role: "Customer Service & Systems Trainee", date: "", points: ["Worked with hotel systems and managed corporate reservations using Oracle Opera."] },
        { org: "Hash Tech Club", role: "Active Member", date: "October 2026 – Present", text: "Participating in tech events and initiatives, and exchanging programming and design knowledge." },
        { org: "Labor Market Initiative", role: "Supervisor", date: "October 2026", points: ["Leadership and organization.", "Coordinating work teams.", "Taking part in initiatives and activities."] }
      ]
    },
    education: {
      title: "Education, Bootcamps & Courses",
      degreeLabel: "Qualification",
      degree: "Major in Web Programming & Development",
      coursesTitle: "Bootcamps & Courses",
      courses: [
        "Programming & Development Bootcamp – Tuwaiq Academy in cooperation with Umm Al-Qura University",
        "Developing Ideas & Building Projects with Claude Code course",
        "UI/UX Design Fundamentals course",
        "Front-End Development Fundamentals (HTML & CSS) course",
        "Supporting courses in photography and customer service"
      ]
    },
    services: {
      title: "Services",
      items: [
        { icon: "layout", title: "Website UI Design", desc: "Clean, elegant interfaces that reflect your brand and help visitors find what they need." },
        { icon: "users", title: "UX Design", desc: "Smooth user journeys that make your website simple and enjoyable to use." },
        { icon: "code", title: "Web Pages with HTML & CSS", desc: "Clean, well-structured web pages built with HTML and CSS." },
        { icon: "devices", title: "Responsive Websites", desc: "Websites that work well on mobile, tablet and desktop." },
        { icon: "repeat", title: "Designs to Web Interfaces", desc: "Turning ideas and designs into real, usable web interfaces." },
        { icon: "bulb", title: "Digital Idea Development", desc: "Helping you shape your idea into a well-defined digital project." }
      ]
    },
    contact: {
      title: "Have an idea or a project? Let's work together!",
      sub: "Send me the details of your idea and I'll get back to you soon.",
      name: "Full name",
      email: "Email address",
      service: "Service needed",
      servicePlaceholder: "Select a service",
      subject: "Subject",
      message: "Project details or inquiry",
      send: "Send message",
      sending: "Sending...",
      other: "Other / General inquiry",
      emailLabel: "Email",
      phoneLabel: "Phone",
      locationLabel: "Location",
      location: "Jeddah, Saudi Arabia",
      errRequired: "This field is required.",
      errEmail: "Please enter a valid email address.",
      errMin: "Your message is too short — please write at least 10 characters.",
      success: "Your message was sent successfully! Thank you, I'll reply soon.",
      error: "Couldn't send your message. Please try again later or email me directly at",
      notConfigured: "The contact form isn't activated yet. You can email me directly at",
      spam: "Couldn't send the message."
    },
    footer: {
      rights: "All rights reserved"
    },
    toTop: "Back to top"
  }
};
