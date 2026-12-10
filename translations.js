
/* ==========================================
   AUTOVEX — MULTILINGUAL SYSTEM
   7 LANGUAGES
========================================== */

(function () {
    "use strict";

    const STORAGE_KEY = "autovexLanguage";

    const languages = {
        en: "English",
        fr: "Français",
        sw: "Kiswahili",
        zh: "中文",
        rw: "Kinyarwanda",
        es: "Español",
        ar: "العربية"
    };

    const translations = {
        fr: {
            "HOME": "ACCUEIL",
            "PARTS": "PIÈCES",
            "MARKETPLACE": "BOUTIQUE",
            "VEHICLES": "VÉHICULES",
            "ABOUT": "À PROPOS",
            "ABOUT US": "À PROPOS",
            "CONTACT": "CONTACT",
            "FIND YOUR PART": "TROUVEZ VOTRE PIÈCE",
            "ASK FOR PRICE": "DEMANDER LE PRIX",
            "VIEW DETAILS": "VOIR LES DÉTAILS",
            "ENQUIRE ON WHATSAPP": "CONTACTER SUR WHATSAPP",
            "SEND ENQUIRY VIA WHATSAPP": "ENVOYER UNE DEMANDE SUR WHATSAPP",
            "THE AUTOVEX COLLECTION": "LA COLLECTION AUTOVEX",
            "EVERY COMPONENT MATTERS.": "CHAQUE COMPOSANT COMPTE.",
            "THE PARTS COLLECTION": "LA COLLECTION DE PIÈCES",
            "QUICK LINKS": "LIENS RAPIDES",
            "EXPLORE AUTOVEX": "EXPLOREZ AUTOVEX",
            "GET IN TOUCH": "CONTACTEZ-NOUS",
            "NEW": "NEUF",
            "USED": "OCCASION",
            "REFURBISHED": "RECONDITIONNÉ",
            "CONDITION": "ÉTAT",
            "PRODUCT": "PRODUIT",
            "SEARCH": "RECHERCHER",
            "SEARCH PARTS": "RECHERCHER DES PIÈCES",
            "SELECT BRAND": "CHOISIR LA MARQUE",
            "SELECT MODEL": "CHOISIR LE MODÈLE",
            "SELECT YEAR": "CHOISIR L'ANNÉE",
            "No matching spare parts found. Try another search.": "Aucune pièce correspondante trouvée. Essayez une autre recherche.",
            "Contact AUTOVEX for more product information.": "Contactez AUTOVEX pour plus d'informations sur ce produit.",
            "Contact AUTOVEX for more information.": "Contactez AUTOVEX pour plus d'informations.",
            "Loading live AUTOVEX inventory...": "Chargement du stock AUTOVEX...",
            "Unable to load inventory. Please refresh the page.": "Impossible de charger le stock. Veuillez actualiser la page.",
            "Please select your vehicle brand and model.": "Veuillez choisir la marque et le modèle de votre véhicule.",
            "Please select your vehicle year.": "Veuillez choisir l'année de votre véhicule.",
            "No verified compatible parts are currently available for this vehicle.": "Aucune pièce compatible vérifiée n'est actuellement disponible pour ce véhicule.",
            "NAME": "NOM",
            "EMAIL": "E-MAIL",
            "SUBJECT": "SUJET",
            "MESSAGE": "MESSAGE",
            "SEND": "ENVOYER",
            "OUR STORY": "NOTRE HISTOIRE",
            "OUR PURPOSE": "NOTRE OBJECTIF",
            "OUR DRIVE": "NOTRE PASSION",
            "AUTOMOTIVE PARTS. MADE SIMPLE.": "LES PIÈCES AUTO, EN TOUTE SIMPLICITÉ.",
            "FIND WHAT YOU NEED.": "TROUVEZ CE QU'IL VOUS FAUT.",
            "VIEW ALL PARTS →": "VOIR TOUTES LES PIÈCES →",
            "ENGINE & PERFORMANCE": "MOTEUR ET PERFORMANCE",
            "ENGINE COMPONENTS": "COMPOSANTS DU MOTEUR",
            "EXPLORE PARTS →": "EXPLORER LES PIÈCES →",
            "PERFORMANCE & DESIGN": "PERFORMANCE ET DESIGN",
            "EXPLORE VEHICLES →": "EXPLORER LES VÉHICULES →",
            "DISCOVER OUR PLATFORM": "DÉCOUVREZ NOTRE PLATEFORME",
            "THE AUTOVEX EXPERIENCE": "L'EXPÉRIENCE AUTOVEX",
            "DISCOVER AUTOVEX →": "DÉCOUVRIR AUTOVEX →",
            "THE AUTOVEX STANDARD": "LA QUALITÉ AUTOVEX",
            "THE RIGHT PART.": "LA BONNE PIÈCE.",
            "THE RIGHT JOURNEY.": "LE BON VOYAGE.",
            "YOUR NEXT JOURNEY STARTS HERE": "VOTRE PROCHAIN VOYAGE COMMENCE ICI",
            "YOUR VEHICLE DESERVES": "VOTRE VÉHICULE MÉRITE",
            "THE RIGHT PARTS.": "LES BONNES PIÈCES.",
            "BROWSE PARTS →": "PARCOURIR LES PIÈCES →",
            "CONTACT US": "CONTACTEZ-NOUS",
            "SUPPORT": "ASSISTANCE",
            "Need help finding a part?": "Besoin d'aide pour trouver une pièce ?",
            "Home": "Accueil",
            "Parts": "Pièces",
            "Vehicles": "Véhicules",
            "About Us": "À propos",
            "Contact": "Contact",
            "EVERY PART. EVERY DRIVE.": "CHAQUE PIÈCE. CHAQUE TRAJET."
        },

        sw: {
            "HOME": "NYUMBANI",
            "PARTS": "VIPURI",
            "MARKETPLACE": "SOKO",
            "VEHICLES": "MAGARI",
            "ABOUT": "KUHUSU",
            "ABOUT US": "KUHUSU SISI",
            "CONTACT": "WASILIANA NASI",
            "FIND YOUR PART": "TAFUTA KIPURI CHAKO",
            "ASK FOR PRICE": "ULIZA BEI",
            "VIEW DETAILS": "ANGALIA MAELEZO",
            "ENQUIRE ON WHATSAPP": "ULIZA KUPITIA WHATSAPP",
            "SEND ENQUIRY VIA WHATSAPP": "TUMA UJUMBE KUPITIA WHATSAPP",
            "THE AUTOVEX COLLECTION": "MKUSANYO WA AUTOVEX",
            "EVERY COMPONENT MATTERS.": "KILA KIPURI NI MUHIMU.",
            "THE PARTS COLLECTION": "MKUSANYO WA VIPURI",
            "QUICK LINKS": "VIUNGO VYA HARAKA",
            "EXPLORE AUTOVEX": "GUNDUA AUTOVEX",
            "GET IN TOUCH": "WASILIANA NASI",
            "NEW": "MPYA",
            "USED": "KILICHOTUMIKA",
            "REFURBISHED": "KILICHOREKEBISHWA",
            "CONDITION": "HALI",
            "PRODUCT": "BIDHAA",
            "SEARCH": "TAFUTA",
            "SEARCH PARTS": "TAFUTA VIPURI",
            "SELECT BRAND": "CHAGUA CHAPA",
            "SELECT MODEL": "CHAGUA MFANO",
            "SELECT YEAR": "CHAGUA MWAKA",
            "No matching spare parts found. Try another search.": "Hakuna vipuri vinavyolingana vilivyopatikana. Jaribu kutafuta tena.",
            "Contact AUTOVEX for more product information.": "Wasiliana na AUTOVEX kwa maelezo zaidi kuhusu bidhaa hii.",
            "Contact AUTOVEX for more information.": "Wasiliana na AUTOVEX kwa maelezo zaidi.",
            "Loading live AUTOVEX inventory...": "Inapakia bidhaa za AUTOVEX...",
            "Unable to load inventory. Please refresh the page.": "Imeshindwa kupakia bidhaa. Tafadhali onyesha upya ukurasa.",
            "Please select your vehicle brand and model.": "Tafadhali chagua chapa na mfano wa gari lako.",
            "Please select your vehicle year.": "Tafadhali chagua mwaka wa gari lako.",
            "No verified compatible parts are currently available for this vehicle.": "Kwa sasa hakuna vipuri vilivyothibitishwa kwa gari hili.",
            "NAME": "JINA",
            "EMAIL": "BARUA PEPE",
            "SUBJECT": "MADA",
            "MESSAGE": "UJUMBE",
            "SEND": "TUMA",
            "OUR STORY": "HISTORIA YETU",
            "OUR PURPOSE": "LENGO LETU",
            "OUR DRIVE": "SHAUKU YETU",
            "AUTOMOTIVE PARTS. MADE SIMPLE.": "VIPURI VYA MAGARI KWA URAHISI.",
            "FIND WHAT YOU NEED.": "PATA UNACHOHITAJI.",
            "VIEW ALL PARTS →": "ANGALIA VIPURI VYOTE →",
            "ENGINE & PERFORMANCE": "INJINI NA UTENDAJI",
            "ENGINE COMPONENTS": "SEHEMU ZA INJINI",
            "EXPLORE PARTS →": "GUNDUA VIPURI →",
            "PERFORMANCE & DESIGN": "UTENDAJI NA MUUNDO",
            "EXPLORE VEHICLES →": "GUNDUA MAGARI →",
            "DISCOVER OUR PLATFORM": "GUNDUA JUKWAA LETU",
            "THE AUTOVEX EXPERIENCE": "UZOEFU WA AUTOVEX",
            "DISCOVER AUTOVEX →": "GUNDUA AUTOVEX →",
            "THE AUTOVEX STANDARD": "UBORA WA AUTOVEX",
            "THE RIGHT PART.": "KIPURI SAHIHI.",
            "THE RIGHT JOURNEY.": "SAFARI SAHIHI.",
            "YOUR NEXT JOURNEY STARTS HERE": "SAFARI YAKO IJAYO INAANZA HAPA",
            "YOUR VEHICLE DESERVES": "GARI LAKO LINASTAHILI",
            "THE RIGHT PARTS.": "VIPURI SAHIHI.",
            "BROWSE PARTS →": "VINJARI VIPURI →",
            "CONTACT US": "WASILIANA NASI",
            "SUPPORT": "MSAADA",
            "Need help finding a part?": "Unahitaji msaada wa kupata kipuri?",
            "Home": "Nyumbani",
            "Parts": "Vipuri",
            "Vehicles": "Magari",
            "About Us": "Kuhusu Sisi",
            "Contact": "Wasiliana Nasi",
            "EVERY PART. EVERY DRIVE.": "KILA KIPURI. KILA SAFARI."
        },

        zh: {
            "HOME": "首页",
            "PARTS": "汽车配件",
            "MARKETPLACE": "配件商城",
            "VEHICLES": "车型",
            "ABOUT": "关于",
            "ABOUT US": "关于我们",
            "CONTACT": "联系我们",
            "FIND YOUR PART": "查找配件",
            "ASK FOR PRICE": "询价",
            "VIEW DETAILS": "查看详情",
            "ENQUIRE ON WHATSAPP": "通过 WhatsApp 咨询",
            "SEND ENQUIRY VIA WHATSAPP": "通过 WhatsApp 发送咨询",
            "THE AUTOVEX COLLECTION": "AUTOVEX 精选",
            "EVERY COMPONENT MATTERS.": "每一个零件都很重要。",
            "THE PARTS COLLECTION": "配件系列",
            "QUICK LINKS": "快捷链接",
            "EXPLORE AUTOVEX": "探索 AUTOVEX",
            "GET IN TOUCH": "联系我们",
            "NEW": "全新",
            "USED": "二手",
            "REFURBISHED": "翻新",
            "CONDITION": "产品状况",
            "PRODUCT": "产品",
            "SEARCH": "搜索",
            "SEARCH PARTS": "搜索配件",
            "SELECT BRAND": "选择品牌",
            "SELECT MODEL": "选择车型",
            "SELECT YEAR": "选择年份",
            "No matching spare parts found. Try another search.": "没有找到匹配的汽车配件。请尝试其他搜索。",
            "Contact AUTOVEX for more product information.": "请联系 AUTOVEX 获取更多产品信息。",
            "Contact AUTOVEX for more information.": "请联系 AUTOVEX 获取更多信息。",
            "Loading live AUTOVEX inventory...": "正在加载 AUTOVEX 实时库存...",
            "Unable to load inventory. Please refresh the page.": "无法加载库存。请刷新页面。",
            "Please select your vehicle brand and model.": "请选择您的汽车品牌和车型。",
            "Please select your vehicle year.": "请选择您的汽车年份。",
            "No verified compatible parts are currently available for this vehicle.": "目前没有经过验证的适配配件。",
            "NAME": "姓名",
            "EMAIL": "电子邮箱",
            "SUBJECT": "主题",
            "MESSAGE": "留言",
            "SEND": "发送",
            "OUR STORY": "我们的故事",
            "OUR PURPOSE": "我们的宗旨",
            "OUR DRIVE": "我们的动力",
            "AUTOMOTIVE PARTS. MADE SIMPLE.": "汽车配件，轻松选购。",
            "FIND WHAT YOU NEED.": "找到您需要的配件。",
            "VIEW ALL PARTS →": "查看全部配件 →",
            "ENGINE & PERFORMANCE": "发动机与性能",
            "ENGINE COMPONENTS": "发动机零件",
            "EXPLORE PARTS →": "探索配件 →",
            "PERFORMANCE & DESIGN": "性能与设计",
            "EXPLORE VEHICLES →": "探索车型 →",
            "DISCOVER OUR PLATFORM": "了解我们的平台",
            "THE AUTOVEX EXPERIENCE": "AUTOVEX 体验",
            "DISCOVER AUTOVEX →": "探索 AUTOVEX →",
            "THE AUTOVEX STANDARD": "AUTOVEX 品质",
            "THE RIGHT PART.": "正确的配件。",
            "THE RIGHT JOURNEY.": "顺畅的旅程。",
            "YOUR NEXT JOURNEY STARTS HERE": "您的下一段旅程从这里开始",
            "YOUR VEHICLE DESERVES": "您的爱车值得拥有",
            "THE RIGHT PARTS.": "合适的配件。",
            "BROWSE PARTS →": "浏览配件 →",
            "CONTACT US": "联系我们",
            "SUPPORT": "支持",
            "Need help finding a part?": "需要帮助寻找配件吗？",
            "Home": "首页",
            "Parts": "配件",
            "Vehicles": "车型",
            "About Us": "关于我们",
            "Contact": "联系我们",
            "EVERY PART. EVERY DRIVE.": "每个零件，每段旅程。"
        },

        rw: {
            "HOME": "AHABANZA",
            "PARTS": "IBICE BY'IMODOKA",
            "MARKETPLACE": "ISOKO",
            "VEHICLES": "IMODOKA",
            "ABOUT": "IBYEREKEYE",
            "ABOUT US": "IBYEREKEYE TWE",
            "CONTACT": "TWANDIKIRE",
            "FIND YOUR PART": "SHAKA IGICE CY'IMODOKA",
            "ASK FOR PRICE": "BIMBaza IGICIRO",
            "VIEW DETAILS": "REBA IBISOBANURO",
            "ENQUIRE ON WHATSAPP": "TUBAZE KURI WHATSAPP",
            "SEND ENQUIRY VIA WHATSAPP": "OHEREZA UBU BUTUMWA KURI WHATSAPP",
            "THE AUTOVEX COLLECTION": "IBICURUZWA BYA AUTOVEX",
            "EVERY COMPONENT MATTERS.": "BURI GICE GIFITE AGACIRO.",
            "THE PARTS COLLECTION": "URUTONDE RW'IBICE",
            "QUICK LINKS": "IBYIHUTIRWA",
            "EXPLORE AUTOVEX": "MENYA AUTOVEX",
            "GET IN TOUCH": "TWANDIKIRE",
            "NEW": "GISHYA",
            "USED": "CYAKORESHEJWE",
            "REFURBISHED": "CYONGEYE GUTUNGANYWA",
            "CONDITION": "IMIMERERE",
            "PRODUCT": "IGICURUZWA",
            "SEARCH": "SHAKA",
            "SEARCH PARTS": "SHAKA IBICE",
            "SELECT BRAND": "HITAMO IKIRANGO",
            "SELECT MODEL": "HITAMO MODELE",
            "SELECT YEAR": "HITAMO UMWAKA",
            "No matching spare parts found. Try another search.": "Nta bice bihuye n'ibyo ushaka byabonetse. Ongera ugerageze gushaka.",
            "Contact AUTOVEX for more product information.": "Vugana na AUTOVEX kugira ngo umenye byinshi kuri iki gicuruzwa.",
            "Contact AUTOVEX for more information.": "Vugana na AUTOVEX kugira ngo umenye byinshi.",
            "Loading live AUTOVEX inventory...": "Ibicuruzwa bya AUTOVEX birimo gutegurwa...",
            "Unable to load inventory. Please refresh the page.": "Ntibishobotse kwerekana ibicuruzwa. Ongera ufungure uru rubuga.",
            "Please select your vehicle brand and model.": "Hitamo ikirango na modele y'imodoka yawe.",
            "Please select your vehicle year.": "Hitamo umwaka imodoka yawe yakozweho.",
            "No verified compatible parts are currently available for this vehicle.": "Nta bice byemejwe ko bihuye n'iyi modoka bihari ubu.",
            "NAME": "IZINA",
            "EMAIL": "IMELI",
            "SUBJECT": "IMPAMVU",
            "MESSAGE": "UBUTUMWA",
            "SEND": "OHEREZA",
            "OUR STORY": "INKURU YACU",
            "OUR PURPOSE": "INTEGO YACU",
            "OUR DRIVE": "ISHYAKA RYACU",
            "AUTOMOTIVE PARTS. MADE SIMPLE.": "IBICE BY'IMODOKA MU BURYO BWOROSHYE.",
            "FIND WHAT YOU NEED.": "SHAKA ICYO UKENeye.",
            "VIEW ALL PARTS →": "REBA IBICE BYOSE →",
            "ENGINE & PERFORMANCE": "MOTERI N'IMIKORERE",
            "ENGINE COMPONENTS": "IBICE BYA MOTERI",
            "EXPLORE PARTS →": "MENYA IBICE →",
            "PERFORMANCE & DESIGN": "IMIKORERE N'IGISHUSHANYO",
            "EXPLORE VEHICLES →": "MENYA IMODOKA →",
            "DISCOVER OUR PLATFORM": "MENYA URUBUGA RWACU",
            "THE AUTOVEX EXPERIENCE": "UBURYO AUTOVEX IKORA",
            "DISCOVER AUTOVEX →": "MENYA AUTOVEX →",
            "THE AUTOVEX STANDARD": "UBWIZA BWA AUTOVEX",
            "THE RIGHT PART.": "IGICE GIKWIRIYE.",
            "THE RIGHT JOURNEY.": "URUGENDO RWIZA.",
            "YOUR NEXT JOURNEY STARTS HERE": "URUGENDO RWAWE RUTANGIRIRA HANO",
            "YOUR VEHICLE DESERVES": "IMODOKA YAWE IKENEYE",
            "THE RIGHT PARTS.": "IBICE BIKWIRIYE.",
            "BROWSE PARTS →": "REBA IBICE →",
            "CONTACT US": "TWANDIKIRE",
            "SUPPORT": "UBUFASHA",
            "Need help finding a part?": "Ukeneye ubufasha mu gushaka igice?",
            "Home": "Ahabanza",
            "Parts": "Ibice",
            "Vehicles": "Imodoka",
            "About Us": "Ibyerekeye Twe",
            "Contact": "Twandikire",
            "EVERY PART. EVERY DRIVE.": "BURI GICE. BURI RUGENDO."
        },

        es: {
            "HOME": "INICIO",
            "PARTS": "REPUESTOS",
            "MARKETPLACE": "CATÁLOGO",
            "VEHICLES": "VEHÍCULOS",
            "ABOUT": "ACERCA DE",
            "ABOUT US": "SOBRE NOSOTROS",
            "CONTACT": "CONTACTO",
            "FIND YOUR PART": "ENCUENTRA TU REPUESTO",
            "ASK FOR PRICE": "CONSULTAR PRECIO",
            "VIEW DETAILS": "VER DETALLES",
            "ENQUIRE ON WHATSAPP": "CONSULTAR POR WHATSAPP",
            "SEND ENQUIRY VIA WHATSAPP": "ENVIAR CONSULTA POR WHATSAPP",
            "THE AUTOVEX COLLECTION": "LA COLECCIÓN AUTOVEX",
            "EVERY COMPONENT MATTERS.": "CADA COMPONENTE IMPORTA.",
            "THE PARTS COLLECTION": "COLECCIÓN DE REPUESTOS",
            "QUICK LINKS": "ENLACES RÁPIDOS",
            "EXPLORE AUTOVEX": "EXPLORA AUTOVEX",
            "GET IN TOUCH": "CONTÁCTANOS",
            "NEW": "NUEVO",
            "USED": "USADO",
            "REFURBISHED": "REACONDICIONADO",
            "CONDITION": "ESTADO",
            "PRODUCT": "PRODUCTO",
            "SEARCH": "BUSCAR",
            "SEARCH PARTS": "BUSCAR REPUESTOS",
            "SELECT BRAND": "SELECCIONAR MARCA",
            "SELECT MODEL": "SELECCIONAR MODELO",
            "SELECT YEAR": "SELECCIONAR AÑO",
            "No matching spare parts found. Try another search.": "No se encontraron repuestos. Intenta otra búsqueda.",
            "Contact AUTOVEX for more product information.": "Contacta con AUTOVEX para obtener más información sobre este producto.",
            "Contact AUTOVEX for more information.": "Contacta con AUTOVEX para obtener más información.",
            "Loading live AUTOVEX inventory...": "Cargando inventario de AUTOVEX...",
            "Unable to load inventory. Please refresh the page.": "No se pudo cargar el inventario. Actualiza la página.",
            "Please select your vehicle brand and model.": "Selecciona la marca y el modelo de tu vehículo.",
            "Please select your vehicle year.": "Selecciona el año de tu vehículo.",
            "No verified compatible parts are currently available for this vehicle.": "Actualmente no hay repuestos compatibles verificados para este vehículo.",
            "NAME": "NOMBRE",
            "EMAIL": "CORREO ELECTRÓNICO",
            "SUBJECT": "ASUNTO",
            "MESSAGE": "MENSAJE",
            "SEND": "ENVIAR",
            "OUR STORY": "NUESTRA HISTORIA",
            "OUR PURPOSE": "NUESTRO PROPÓSITO",
            "OUR DRIVE": "NUESTRA PASIÓN",
            "AUTOMOTIVE PARTS. MADE SIMPLE.": "REPUESTOS DE AUTOMÓVIL, FÁCILMENTE.",
            "FIND WHAT YOU NEED.": "ENCUENTRA LO QUE NECESITAS.",
            "VIEW ALL PARTS →": "VER TODOS LOS REPUESTOS →",
            "ENGINE & PERFORMANCE": "MOTOR Y RENDIMIENTO",
            "ENGINE COMPONENTS": "COMPONENTES DEL MOTOR",
            "EXPLORE PARTS →": "EXPLORAR REPUESTOS →",
            "PERFORMANCE & DESIGN": "RENDIMIENTO Y DISEÑO",
            "EXPLORE VEHICLES →": "EXPLORAR VEHÍCULOS →",
            "DISCOVER OUR PLATFORM": "DESCUBRE NUESTRA PLATAFORMA",
            "THE AUTOVEX EXPERIENCE": "LA EXPERIENCIA AUTOVEX",
            "DISCOVER AUTOVEX →": "DESCUBRIR AUTOVEX →",
            "THE AUTOVEX STANDARD": "EL ESTÁNDAR AUTOVEX",
            "THE RIGHT PART.": "LA PIEZA ADECUADA.",
            "THE RIGHT JOURNEY.": "EL VIAJE ADECUADO.",
            "YOUR NEXT JOURNEY STARTS HERE": "TU PRÓXIMO VIAJE COMIENZA AQUÍ",
            "YOUR VEHICLE DESERVES": "TU VEHÍCULO MERECE",
            "THE RIGHT PARTS.": "LOS REPUESTOS ADECUADOS.",
            "BROWSE PARTS →": "VER REPUESTOS →",
            "CONTACT US": "CONTÁCTANOS",
            "SUPPORT": "ASISTENCIA",
            "Need help finding a part?": "¿Necesitas ayuda para encontrar una pieza?",
            "Home": "Inicio",
            "Parts": "Repuestos",
            "Vehicles": "Vehículos",
            "About Us": "Sobre nosotros",
            "Contact": "Contacto",
            "EVERY PART. EVERY DRIVE.": "CADA PIEZA. CADA VIAJE."
        },

        ar: {
            "HOME": "الرئيسية",
            "PARTS": "قطع الغيار",
            "MARKETPLACE": "سوق القطع",
            "VEHICLES": "المركبات",
            "ABOUT": "حول",
            "ABOUT US": "من نحن",
            "CONTACT": "اتصل بنا",
            "FIND YOUR PART": "ابحث عن قطعتك",
            "ASK FOR PRICE": "اطلب السعر",
            "VIEW DETAILS": "عرض التفاصيل",
            "ENQUIRE ON WHATSAPP": "استفسر عبر واتساب",
            "SEND ENQUIRY VIA WHATSAPP": "إرسال استفسار عبر واتساب",
            "THE AUTOVEX COLLECTION": "مجموعة أوتوفكس",
            "EVERY COMPONENT MATTERS.": "كل قطعة مهمة.",
            "THE PARTS COLLECTION": "مجموعة قطع الغيار",
            "QUICK LINKS": "روابط سريعة",
            "EXPLORE AUTOVEX": "اكتشف أوتوفكس",
            "GET IN TOUCH": "تواصل معنا",
            "NEW": "جديد",
            "USED": "مستعمل",
            "REFURBISHED": "مجدد",
            "CONDITION": "الحالة",
            "PRODUCT": "المنتج",
            "SEARCH": "بحث",
            "SEARCH PARTS": "ابحث عن قطع الغيار",
            "SELECT BRAND": "اختر العلامة التجارية",
            "SELECT MODEL": "اختر الطراز",
            "SELECT YEAR": "اختر السنة",
            "No matching spare parts found. Try another search.": "لم يتم العثور على قطع غيار مطابقة. حاول البحث مرة أخرى.",
            "Contact AUTOVEX for more product information.": "تواصل مع أوتوفكس للحصول على مزيد من المعلومات عن المنتج.",
            "Contact AUTOVEX for more information.": "تواصل مع أوتوفكس لمزيد من المعلومات.",
            "Loading live AUTOVEX inventory...": "جارٍ تحميل مخزون أوتوفكس...",
            "Unable to load inventory. Please refresh the page.": "تعذر تحميل المخزون. يرجى تحديث الصفحة.",
            "Please select your vehicle brand and model.": "يرجى اختيار العلامة التجارية وطراز سيارتك.",
            "Please select your vehicle year.": "يرجى اختيار سنة سيارتك.",
            "No verified compatible parts are currently available for this vehicle.": "لا تتوفر حاليًا قطع غيار متوافقة تم التحقق منها لهذه السيارة.",
            "NAME": "الاسم",
            "EMAIL": "البريد الإلكتروني",
            "SUBJECT": "الموضوع",
            "MESSAGE": "الرسالة",
            "SEND": "إرسال",
            "OUR STORY": "قصتنا",
            "OUR PURPOSE": "هدفنا",
            "OUR DRIVE": "شغفنا",
            "AUTOMOTIVE PARTS. MADE SIMPLE.": "قطع غيار السيارات بكل سهولة.",
            "FIND WHAT YOU NEED.": "اعثر على ما تحتاجه.",
            "VIEW ALL PARTS →": "عرض جميع القطع →",
            "ENGINE & PERFORMANCE": "المحرك والأداء",
            "ENGINE COMPONENTS": "مكونات المحرك",
            "EXPLORE PARTS →": "اكتشف قطع الغيار →",
            "PERFORMANCE & DESIGN": "الأداء والتصميم",
            "EXPLORE VEHICLES →": "اكتشف المركبات →",
            "DISCOVER OUR PLATFORM": "اكتشف منصتنا",
            "THE AUTOVEX EXPERIENCE": "تجربة أوتوفكس",
            "DISCOVER AUTOVEX →": "اكتشف أوتوفكس →",
            "THE AUTOVEX STANDARD": "معايير أوتوفكس",
            "THE RIGHT PART.": "القطعة المناسبة.",
            "THE RIGHT JOURNEY.": "الرحلة المناسبة.",
            "YOUR NEXT JOURNEY STARTS HERE": "رحلتك القادمة تبدأ هنا",
            "YOUR VEHICLE DESERVES": "سيارتك تستحق",
            "THE RIGHT PARTS.": "قطع الغيار المناسبة.",
            "BROWSE PARTS →": "تصفح قطع الغيار →",
            "CONTACT US": "اتصل بنا",
            "SUPPORT": "الدعم",
            "Need help finding a part?": "هل تحتاج إلى مساعدة في العثور على قطعة؟",
            "Home": "الرئيسية",
            "Parts": "قطع الغيار",
            "Vehicles": "المركبات",
            "About Us": "من نحن",
            "Contact": "اتصل بنا",
            "EVERY PART. EVERY DRIVE.": "كل قطعة. كل رحلة."
        }
    };

    let currentLanguage = "en";

    const originalText = new WeakMap();
    const originalAttributes = new WeakMap();

    function translateText(value, language) {
        if (language === "en") return value;

        const dictionary = translations[language] || {};
        const trimmed = value.trim();

        if (!trimmed) return value;

        const translated = dictionary[trimmed];

        if (!translated) return value;

        const leading = value.match(/^\s*/)[0];
        const trailing = value.match(/\s*$/)[0];

        return leading + translated + trailing;
    }

    function translatePage() {
        if (!document.body) return;

        const walker = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_TEXT
        );

        let node;

        while ((node = walker.nextNode())) {
            if (!originalText.has(node)) {
                originalText.set(node, node.nodeValue);
            }

            const original = originalText.get(node);

            node.nodeValue = translateText(
                original,
                currentLanguage
            );
        }

        translateAttributes();
    }

    function translateAttributes() {
        const attributes = [
            "placeholder",
            "title",
            "aria-label",
            "alt"
        ];

        document.querySelectorAll("*").forEach(element => {
            attributes.forEach(attribute => {
                if (!element.hasAttribute(attribute)) return;

                if (!originalAttributes.has(element)) {
                    originalAttributes.set(element, {});
                }

                const saved = originalAttributes.get(element);

                if (!(attribute in saved)) {
                    saved[attribute] = element.getAttribute(attribute);
                }

                element.setAttribute(
                    attribute,
                    translateText(saved[attribute], currentLanguage)
                );
            });
        });
    }

    function applyDirection() {
        const isArabic = currentLanguage === "ar";

        document.documentElement.lang = currentLanguage;
        document.documentElement.dir = isArabic ? "rtl" : "ltr";

        document.body.classList.toggle(
            "autovex-rtl",
            isArabic
        );
    }

    function changeLanguage(language) {
        if (!languages[language]) return;

        currentLanguage = language;

        try {
            localStorage.setItem(STORAGE_KEY, language);
        } catch (error) {
            console.warn("Language preference could not be saved.");
        }

        applyDirection();
        translatePage();

        const selector = document.getElementById(
            "autovexLanguageSelector"
        );

        if (selector) {
            selector.value = currentLanguage;
        }

        window.dispatchEvent(
            new CustomEvent("autovexLanguageChanged", {
                detail: {
                    language: currentLanguage
                }
            })
        );
    }

    function createLanguageSelector() {
        const header = document.querySelector("header");

        if (!header) return;

        if (document.getElementById("autovexLanguageSelector")) {
            return;
        }

        const wrapper = document.createElement("div");
        wrapper.id = "autovexLanguageWrapper";

        const select = document.createElement("select");
        select.id = "autovexLanguageSelector";

        select.setAttribute(
            "aria-label",
            "Select website language"
        );

        Object.entries(languages).forEach(([code, name]) => {
            const option = document.createElement("option");

            option.value = code;
            option.textContent = name;

            select.appendChild(option);
        });

        select.value = currentLanguage;

        select.addEventListener("change", function () {
            changeLanguage(this.value);
        });

        wrapper.appendChild(select);
        header.appendChild(wrapper);

        const style = document.createElement("style");

        style.textContent = `
            #autovexLanguageWrapper {
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 10px 0;
                flex-shrink: 0;
                position: relative;
                z-index: 10;
            }

            #autovexLanguageSelector {
                background: #7b2638;
                color: #ffffff;
                border: 1px solid #a96b4c;
                border-radius: 6px;
                padding: 9px 12px;
                font-size: 13px;
                cursor: pointer;
                max-width: 160px;
                min-height: 38px;
            }

            #autovexLanguageSelector option {
                background: #ffffff;
                color: #222222;
            }

            html[dir="rtl"] body {
                direction: rtl;
            }

            html[dir="rtl"] header,
            html[dir="rtl"] nav {
                direction: rtl;
            }

            html[dir="rtl"] #autovexLanguageWrapper {
                direction: ltr;
            }

            @media (max-width: 600px) {
                #autovexLanguageWrapper {
                    width: 100%;
                    justify-content: flex-start;
                }
            }
        `;

        document.head.appendChild(style);
    }

    function initialize() {
        try {
            const savedLanguage = localStorage.getItem(STORAGE_KEY);

            if (savedLanguage && languages[savedLanguage]) {
                currentLanguage = savedLanguage;
            }
        } catch (error) {
            currentLanguage = "en";
        }

        createLanguageSelector();
        applyDirection();
        translatePage();

        const selector = document.getElementById(
            "autovexLanguageSelector"
        );

        if (selector) {
            selector.value = currentLanguage;
        }

        /*
          Observe newly added elements only.
          Do not observe characterData because translation
          itself changes text nodes and could cause a loop.
        */

        const observer = new MutationObserver(() => {
            translatePage();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    window.AUTOVEX_I18N = {
        languages,
        translations,
        changeLanguage,
        getLanguage: () => currentLanguage,
        translatePage,
        t: (englishText) => {
            return translateText(
                String(englishText),
                currentLanguage
            );
        }
    };

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initialize
        );
    } else {
        initialize();
    }

})();
