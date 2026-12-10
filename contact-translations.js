
/* ==========================================
   AUTOVEX — CONTACT PAGE TRANSLATIONS
   7 LANGUAGE SUPPORT
========================================== */

(function () {
    "use strict";

    const i18n = window.AUTOVEX_I18N;

    if (!i18n) {
        console.error("AUTOVEX shared translation system was not loaded.");
        return;
    }

    const contactTranslations = {

        fr: {
            "CONTACT AUTOVEX": "CONTACTER AUTOVEX",
            "We're ready to hear from you.": "Nous sommes prêts à vous écouter.",
            "Get In Touch": "Contactez-nous",
            "Your Name": "Votre nom",
            "Your Email": "Votre adresse e-mail",
            "Subject": "Sujet",
            "Your Message": "Votre message",
            "SEND ENQUIRY VIA WHATSAPP": "ENVOYER UNE DEMANDE VIA WHATSAPP",
            "Your destination for automotive spare parts. Discover components and keep every journey moving.": "Votre destination pour les pièces automobiles. Découvrez des composants et poursuivez chaque voyage.",
            "QUICK LINKS": "LIENS RAPIDES",
            "EXPLORE AUTOVEX": "EXPLOREZ AUTOVEX",
            "GET IN TOUCH": "CONTACTEZ-NOUS",
            "All Spare Parts": "Toutes les pièces",
            "Vehicle Discovery": "Recherche de véhicules",
            "Customer Support": "Service client",
            "Have questions about our products or services?": "Vous avez des questions sur nos produits ou services ?",
            "CONTACT US →": "CONTACTEZ-NOUS →",
            "Home": "Accueil",
            "Marketplace": "Catalogue",
            "Vehicles": "Véhicules",
            "About Us": "À propos",
            "Contact": "Contact",
            "Every Part. Every Drive.": "Chaque pièce. Chaque trajet.",
            "© 2026 AUTOVEX. All Rights Reserved.": "© 2026 AUTOVEX. Tous droits réservés."
        },

        sw: {
            "CONTACT AUTOVEX": "WASILIANA NA AUTOVEX",
            "We're ready to hear from you.": "Tuko tayari kusikia kutoka kwako.",
            "Get In Touch": "Wasiliana Nasi",
            "Your Name": "Jina Lako",
            "Your Email": "Barua Pepe Yako",
            "Subject": "Mada",
            "Your Message": "Ujumbe Wako",
            "SEND ENQUIRY VIA WHATSAPP": "TUMA UJUMBE KUPITIA WHATSAPP",
            "Your destination for automotive spare parts. Discover components and keep every journey moving.": "Mahali pako pa kupata vipuri vya magari. Gundua vipuri na uendelee na kila safari.",
            "QUICK LINKS": "VIUNGO VYA HARAKA",
            "EXPLORE AUTOVEX": "GUNDUA AUTOVEX",
            "GET IN TOUCH": "WASILIANA NASI",
            "All Spare Parts": "Vipuri Vyote",
            "Vehicle Discovery": "Ugunduzi wa Magari",
            "Customer Support": "Huduma kwa Wateja",
            "Have questions about our products or services?": "Una maswali kuhusu bidhaa au huduma zetu?",
            "CONTACT US →": "WASILIANA NASI →",
            "Home": "Nyumbani",
            "Marketplace": "Soko",
            "Vehicles": "Magari",
            "About Us": "Kuhusu Sisi",
            "Contact": "Mawasiliano",
            "Every Part. Every Drive.": "Kila Sehemu. Kila Safari.",
            "© 2026 AUTOVEX. All Rights Reserved.": "© 2026 AUTOVEX. Haki zote zimehifadhiwa."
        },

        zh: {
            "CONTACT AUTOVEX": "联系 AUTOVEX",
            "We're ready to hear from you.": "我们期待收到您的联系。",
            "Get In Touch": "联系我们",
            "Your Name": "您的姓名",
            "Your Email": "您的电子邮箱",
            "Subject": "主题",
            "Your Message": "您的留言",
            "SEND ENQUIRY VIA WHATSAPP": "通过 WhatsApp 发送咨询",
            "Your destination for automotive spare parts. Discover components and keep every journey moving.": "您寻找汽车零配件的目的地。发现所需零件，让每段旅程继续前行。",
            "QUICK LINKS": "快速链接",
            "EXPLORE AUTOVEX": "探索 AUTOVEX",
            "GET IN TOUCH": "联系我们",
            "All Spare Parts": "所有汽车零件",
            "Vehicle Discovery": "车辆查询",
            "Customer Support": "客户支持",
            "Have questions about our products or services?": "对我们的产品或服务有疑问吗？",
            "CONTACT US →": "联系我们 →",
            "Home": "首页",
            "Marketplace": "零件市场",
            "Vehicles": "车辆",
            "About Us": "关于我们",
            "Contact": "联系",
            "Every Part. Every Drive.": "每个零件。每段旅程。",
            "© 2026 AUTOVEX. All Rights Reserved.": "© 2026 AUTOVEX。版权所有。"
        },

        rw: {
            "CONTACT AUTOVEX": "WASILIANA NA AUTOVEX",
            "We're ready to hear from you.": "Twiteguye kwakira ubutumwa bwawe.",
            "Get In Touch": "Twandikire",
            "Your Name": "Amazina Yawe",
            "Your Email": "Imeyili Yawe",
            "Subject": "Umutwe w'Ubutumwa",
            "Your Message": "Ubutumwa Bwawe",
            "SEND ENQUIRY VIA WHATSAPP": "OHEREZA UBUTUMWA KURI WHATSAPP",
            "Your destination for automotive spare parts. Discover components and keep every journey moving.": "Aho ubonera ibice by'imodoka. Menya ibice bikenewe kandi ukomeze urugendo rwawe.",
            "QUICK LINKS": "AHO WAKANDA VUBA",
            "EXPLORE AUTOVEX": "MENYA AUTOVEX",
            "GET IN TOUCH": "TWANDIKIRE",
            "All Spare Parts": "Ibice Byose by'Imodoka",
            "Vehicle Discovery": "Gushaka Imodoka",
            "Customer Support": "Ubufasha ku Bakiriya",
            "Have questions about our products or services?": "Hari ibibazo ufite ku bicuruzwa cyangwa serivisi byacu?",
            "CONTACT US →": "TWANDIKIRE →",
            "Home": "Ahabanza",
            "Marketplace": "Isoko",
            "Vehicles": "Imodoka",
            "About Us": "Abo Turibo",
            "Contact": "Twandikire",
            "Every Part. Every Drive.": "Buri Kintu. Buri Ruzinduko.",
            "© 2026 AUTOVEX. All Rights Reserved.": "© 2026 AUTOVEX. Uburenganzira bwose burabitswe."
        },

        es: {
            "CONTACT AUTOVEX": "CONTACTA CON AUTOVEX",
            "We're ready to hear from you.": "Estamos listos para escucharte.",
            "Get In Touch": "Ponte en contacto",
            "Your Name": "Tu nombre",
            "Your Email": "Tu correo electrónico",
            "Subject": "Asunto",
            "Your Message": "Tu mensaje",
            "SEND ENQUIRY VIA WHATSAPP": "ENVIAR CONSULTA POR WHATSAPP",
            "Your destination for automotive spare parts. Discover components and keep every journey moving.": "Tu destino para repuestos automotrices. Descubre componentes y mantén cada viaje en movimiento.",
            "QUICK LINKS": "ENLACES RÁPIDOS",
            "EXPLORE AUTOVEX": "EXPLORA AUTOVEX",
            "GET IN TOUCH": "CONTÁCTANOS",
            "All Spare Parts": "Todos los repuestos",
            "Vehicle Discovery": "Búsqueda de vehículos",
            "Customer Support": "Atención al cliente",
            "Have questions about our products or services?": "¿Tienes preguntas sobre nuestros productos o servicios?",
            "CONTACT US →": "CONTÁCTANOS →",
            "Home": "Inicio",
            "Marketplace": "Catálogo",
            "Vehicles": "Vehículos",
            "About Us": "Sobre nosotros",
            "Contact": "Contacto",
            "Every Part. Every Drive.": "Cada pieza. Cada viaje.",
            "© 2026 AUTOVEX. All Rights Reserved.": "© 2026 AUTOVEX. Todos los derechos reservados."
        },

        ar: {
            "CONTACT AUTOVEX": "تواصل مع AUTOVEX",
            "We're ready to hear from you.": "نحن مستعدون للاستماع إليك.",
            "Get In Touch": "تواصل معنا",
            "Your Name": "اسمك",
            "Your Email": "بريدك الإلكتروني",
            "Subject": "الموضوع",
            "Your Message": "رسالتك",
            "SEND ENQUIRY VIA WHATSAPP": "إرسال الاستفسار عبر واتساب",
            "Your destination for automotive spare parts. Discover components and keep every journey moving.": "وجهتك لقطع غيار السيارات. اكتشف المكونات المناسبة واجعل كل رحلة مستمرة.",
            "QUICK LINKS": "روابط سريعة",
            "EXPLORE AUTOVEX": "اكتشف AUTOVEX",
            "GET IN TOUCH": "تواصل معنا",
            "All Spare Parts": "جميع قطع الغيار",
            "Vehicle Discovery": "البحث عن المركبات",
            "Customer Support": "دعم العملاء",
            "Have questions about our products or services?": "هل لديك أسئلة حول منتجاتنا أو خدماتنا؟",
            "CONTACT US →": "اتصل بنا →",
            "Home": "الرئيسية",
            "Marketplace": "سوق القطع",
            "Vehicles": "المركبات",
            "About Us": "من نحن",
            "Contact": "اتصل بنا",
            "Every Part. Every Drive.": "كل قطعة. كل رحلة.",
            "© 2026 AUTOVEX. All Rights Reserved.": "© 2026 AUTOVEX. جميع الحقوق محفوظة."
        }

    };

    Object.entries(contactTranslations).forEach(([language, entries]) => {
        if (i18n.translations[language]) {
            Object.assign(i18n.translations[language], entries);
        }
    });

    i18n.translatePage();

    window.addEventListener("autovexLanguageChanged", function () {
        i18n.translatePage();
    });

    console.log("AUTOVEX Contact page translations loaded.");

})();
