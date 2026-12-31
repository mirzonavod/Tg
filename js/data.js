(function (global) {
  'use strict';

  const App = (global.GrammarApp = global.GrammarApp || {});

  const LEVELS = [
    {
      id: 'A1',
      name: 'Boshlang‘ich (Beginner)',
      shortDesc: 'Eng asosiy gap tuzish, hozirgi va o‘tgan oddiy zamonlar, artikllar va olmoshlar.'
    },
    {
      id: 'A2',
      name: 'Asosiy (Elementary)',
      shortDesc: 'Kundalik muloqot zamonlari, qiyoslash, miqdor so‘zlari va asosiy modallar.'
    },
    {
      id: 'B1',
      name: 'O‘rta (Intermediate)',
      shortDesc: 'Zamonlarni farqlash, majhul nisbat, shart gaplar va o‘zlashtirma gap.'
    },
    {
      id: 'B2',
      name: 'Yuqori o‘rta (Upper-Intermediate)',
      shortDesc: 'Murakkab zamonlar, afsus/istak shakllari, o‘tmish modallari va sifatdosh iboralar.'
    },
    {
      id: 'C1',
      name: 'Ilg‘or (Advanced)',
      shortDesc: 'Inversiya, urg‘u gaplar, subjunctive, akademik bog‘lovchilar va ehtiyotkor uslub.'
    },
    {
      id: 'C2',
      name: 'Mukammal (Mastery)',
      shortDesc: 'Ritorik grammatika, murakkab uslub almashinuvi, nozik modallar va korrelyativlar.'
    }
  ];

  const RULES = [
    // ==================== A1 ====================
    {
      id: 'a1-to-be',
      level: 'A1',
      title: 'Verb "To Be" (am / is / are)',
      formula: 'Subject + am / is / are + Noun / Adjective / Place',
      summary: 'Shaxs yoki narsa kimligini, qandayligini va qayerdaligini aytish uchun asosiy bog‘lovchi feʼl.',
      rule: 'Ingliz tilida har bir gapda feʼl bo‘lishi shart. Agar gapda harakat (borish, o‘qish, yozish) bo‘lmasa, holatni bog‘lash uchun "to be" feʼlining hozirgi shakllari ishlatiladi: I bilan "am", he/she/it va birlik otlar bilan "is", you/we/they va ko‘plik otlar bilan "are" qo‘llanadi. Inkor shaklda "not" qo‘shiladi (am not, isn‘t, aren‘t), so‘roq shaklda esa am/is/are egadan oldinga chiqadi.',
      usage: [
        'Ism, kasb va millatni aytishda (I am a student).',
        'Sifat, yosh va kayfiyatni tasvirlashda (She is 20. They are happy).',
        'Joylashuvni ko‘rsatishda (The book is on the table).'
      ],
      encounters: [
        'Tanishuv va salomlashish dialoglarida (Where are you from?).',
        'Anketalar, pasport suhbatlari va kundalik oddiy savol-javoblarda.',
        'Narx, ob-havo va vaqtni aytishda (It is cold. It is 5 dollars).'
      ],
      examples: [
        { en: 'I am from Tashkent, and my brother is an engineer.', uz: 'Men Toshkentdanman, akam esa muhandis.' },
        { en: 'Are they ready for the lesson? — No, they aren‘t.', uz: 'Ular darsga tayyormi? — Yo‘q, tayyor emas.' },
        { en: 'This café is very quiet in the morning.', uz: 'Bu qahvaxona ertalab juda tinch bo‘ladi.' }
      ],
      tip: 'Ko‘p uchraydigan xato: "I student" yoki "He is work" deb yozish. Harakatsiz gapda "am/is/are" ni tushirib qoldirmang, lekin oddiy harakat feʼli (work, go) yoniga "is" qo‘shmang.'
    },
    {
      id: 'a1-pronouns',
      level: 'A1',
      title: 'Kishilik, egalik va ko‘rsatish olmoshlari',
      formula: 'I / me / my / mine  |  this / that / these / those',
      summary: 'Kim haqida gap ketayotganini, narsa kimga tegishliligini va masofasini bildiradi.',
      rule: 'Ega o‘rnida I, you, he, she, it, we, they keladi; feʼl yoki predlogdan keyin esa to‘ldiruvchi shakli (me, you, him, her, it, us, them) ishlatiladi. Otdan oldin egalik sifati (my, your, his, her, its, our, their), otsiz yakka o‘zi esa egalik olmoshi (mine, yours, his, hers, ours, theirs) keladi. Yaqindagi narsa uchun this (birlik) / these (ko‘plik), uzoqdagi uchun that (birlik) / those (ko‘plik) ishlatiladi.',
      usage: [
        'Harakat egasi va qabul qiluvchisini ajratishda (She called me).',
        'Narsaning egasini aytishda (my phone vs That phone is mine).',
        'Yaqin va uzoq buyumlarni ko‘rsatishda (these keys, those houses).'
      ],
      encounters: [
        'Do‘konda buyum so‘rashda (How much are these shoes?).',
        'Oilani va do‘stlarni tanishtirishda (This is my sister. Her name is Laylo).',
        'Telefon va kundalik yozishmalarda.'
      ],
      examples: [
        { en: 'Please give this notebook to him; it is his.', uz: 'Iltimos, bu daftarni unga bering; bu uniki.' },
        { en: 'Those apples on the top shelf look fresh.', uz: 'Yuqori javondagi ana u olmalar yangidek ko‘rinadi.' },
        { en: 'Our office is near the metro. Where is yours?', uz: 'Bizning ofisimiz metro yaqinida. Sizniki qayerda?' }
      ],
      tip: '"It‘s" (it is qisqartmasi) bilan "its" (uning — narsa/hayvonga tegishli) so‘zlarini aralashtirmang. Egalik "its" da apostrof bo‘lmaydi.'
    },
    {
      id: 'a1-articles-plurals',
      level: 'A1',
      title: 'Artikllar (a / an / the) va otlarning ko‘pligi',
      formula: 'a + undosh tovush | an + unli tovush | the + aniq ot',
      summary: 'Birlik sanaladigan ot oldidan artikl tanlash va otlarni ko‘plikka aylantirish qoidasi.',
      rule: 'Birlikdagi sanaladigan ot yolg‘iz kelmaydi. Birinchi marta tilga olingan noaniq narsa oldidan undosh tovush bilan boshlansa "a", unli tovush bilan boshlansa "an" qo‘yiladi (harfga emas, talaffuzga qaraladi: an hour, a university). Suhbatdoshga maʼlum, aniq yoki yagona narsalar oldidan "the" ishlatiladi. Ko‘plik uchun otga -s/-es qo‘shiladi; ayrim otlar tartibsiz o‘zgaradi (child -> children, man -> men, person -> people).',
      usage: [
        'Kasb va umumiy tushunchalar oldidan (a doctor, an umbrella).',
        'Avval aytilgan yoki yagona narsalar uchun (the sun, Open the door).',
        'Umumiy ko‘plik va sanalmaydigan otlar (water, music, books) artiklsiz keladi.'
      ],
      encounters: [
        'Restoran menyusida buyurtma berishda (a coffee and an orange juice).',
        'Yo‘l so‘rash va joy tasvirlashda (at the bank, in a small street).',
        'Barcha yozma va og‘zaki matnlarda — eng ko‘p tekshiriladigan baza qoida.'
      ],
      examples: [
        { en: 'I bought a jacket yesterday. The jacket is warm.', uz: 'Kecha kurtka sotib oldim. O‘sha kurtka issiq ekan.' },
        { en: 'He waited for an hour at a university gate.', uz: 'U universitet darvozasi oldida bir soat kutdi.' },
        { en: 'Two women and three children are waiting outside.', uz: 'Ikki ayol va uch bola tashqarida kutib turibdi.' }
      ],
      tip: 'Sanalmaydigan otlarga (information, advice, water, money) hech qachon "a/an" yoki ko‘plik "-s" qo‘shmang!'
    },
    {
      id: 'a1-there-is-are',
      level: 'A1',
      title: 'There is / There are va joy predloglari',
      formula: 'There is + birlik/sanalmas ot | There are + ko‘plik ot',
      summary: 'Biror joyda narsa borligini aytish va joylashuv predloglari (in, on, under, next to).',
      rule: 'Biror xona, shahar yoki joyda nima borligini aytish uchun gap "There is" (birlik yoki sanalmaydigan ot uchun) yoki "There are" (ko‘plik ot uchun) bilan boshlanadi. Savolda "Is there...?" / "Are there...?", inkorda esa "There isn‘t" / "There aren‘t" ishlatiladi. Joylashuvni aniqlash uchun in (ichida), on (ustida), under (ostida), next to (yonida), behind (orqasida), between (orasida) predloglari qo‘llanadi.',
      usage: [
        'Xona, bino yoki shaharda nimalar borligini tasvirlashda.',
        'Biror joyda biror narsa bor-yo‘qligini so‘rashda (Is there a pharmacy near here?).',
        'Buyumlarning aniq o‘rnini ko‘rsatishda.'
      ],
      encounters: [
        'Uy yoki mehmonxona xonasini tasvirlashda.',
        'Shaharda manzil yoki muassasa qidirganda.',
        'IELTS Speaking Part 1 da tug‘ilgan shahar yoki xona tasvirida.'
      ],
      examples: [
        { en: 'There is a supermarket next to our building.', uz: 'Binomiz yonida supermarket bor.' },
        { en: 'There are two chairs between the sofa and the window.', uz: 'Divan va deraza orasida ikkita stul bor.' },
        { en: 'Is there any milk in the fridge? — No, there isn‘t.', uz: 'Muzlatkichda sut bormi? — Yo‘q, yo‘q.' }
      ],
      tip: 'Gapni "In my room has a bed" deb tuzmang — to‘g‘risi: "There is a bed in my room."'
    },
    {
      id: 'a1-present-simple',
      level: 'A1',
      title: 'Present Simple (Oddiy hozirgi zamon)',
      formula: 'I/You/We/They + V1 | He/She/It + V1-s/-es (do / does)',
      summary: 'Kundalik odatlar, doimiy holatlar va umumiy haqiqatlar uchun zamon.',
      rule: 'Doimiy takrorlanadigan ish-harakatlar va o‘zgarmas faktlar uchun ishlatiladi. Darak gapda "he, she, it" dan keyin feʼlga -s yoki -es qo‘shiladi (works, goes, studies). Inkor va so‘roq gaplarda I/you/we/they uchun "do (don‘t)", he/she/it uchun esa "does (doesn‘t)" yordamchi feʼli keladi va asosiy feʼlning -s qo‘shimchasi tushib qoladi.',
      usage: [
        'Kundalik tartib va odatlar (I wake up at 7 a.m.).',
        'Doimiy faktlar va kasblar (She lives in Samarkand. Water boils at 100°C).',
        'Jadval va qatnov vaqtlari (The train leaves at 9:15).'
      ],
      encounters: [
        'O‘zingiz va kun tartibingiz haqida gapirganda.',
        'Yo‘riqnomalar, foydalanish qo‘llanmalari va ilmiy faktlarda.',
        'always, usually, often, sometimes, never so‘zlari bilan.'
      ],
      examples: [
        { en: 'My father reads the news every morning before work.', uz: 'Otam har kuni ertalab ishdan oldin yangiliklarni o‘qiydi.' },
        { en: 'Does she speak Turkish? — Yes, she speaks it well.', uz: 'U turkcha gapiradimi? — Ha, yaxshi gapiradi.' },
        { en: 'I don‘t drink coffee late at night.', uz: 'Men kechasi kech payt kofe ichmayman.' }
      ],
      tip: '"Does he works?" deyish xato. "Does" ishlatilgandan keyin asosiy feʼl har doim boshlang‘ich shaklda (work) bo‘ladi: "Does he work?"'
    },
    {
      id: 'a1-present-continuous',
      level: 'A1',
      title: 'Present Continuous (Hozirgi davomli zamon)',
      formula: 'Subject + am / is / are + Verb-ing',
      summary: 'Aynan hozir sodir bo‘layotgan yoki vaqtinchalik davom etayotgan harakat.',
      rule: 'Gapirilayotgan paytda davom etib turgan harakatlarni bildirish uchun am/is/are + feʼl-ing ishlatiladi. Inkor shaklda "not" qo‘shiladi (is not working), so‘roqda am/is/are oldinga chiqadi. Diqqat: his-tuyg‘u va fikr feʼllari (know, want, like, understand, need) odatda -ing olmaydi.',
      usage: [
        'Aynan shu soniyada bo‘layotgan harakat (Look! It is snowing).',
        'Shu kunlarda vaqtincha davom etayotgan ish (I am reading a great book this week).',
        'Rasm yoki videoda nima bo‘layotganini tasvirlashda.'
      ],
      encounters: [
        'Telefon suhbatlarida (What are you doing right now?).',
        'Now, at the moment, right now, Look!, Listen! so‘zlari yonida.',
        'Foto yoki rasm tasvirida.'
      ],
      examples: [
        { en: 'Be quiet, please. The baby is sleeping.', uz: 'Iltimos, jim bo‘ling. Chaqaloq uxlayapti.' },
        { en: 'Why are you wearing a coat? It isn‘t cold today.', uz: 'Nega palto kiyib oldingiz? Bugun sovuq emas-ku.' },
        { en: 'We are staying at a hotel until Friday.', uz: 'Biz jumagacha mehmonxonada qolyapmiz.' }
      ],
      tip: '"I am knowing the answer" demang. "Know, want, love, need" kabi holat feʼllari Present Simple da keladi: "I know the answer."'
    },
    {
      id: 'a1-can-imperatives',
      level: 'A1',
      title: 'Can / Can‘t va Buyruq gaplar (Imperatives)',
      formula: 'Subject + can / can‘t + V1  |  V1! / Don‘t + V1!',
      summary: 'Qobiliyat, iltimos, ruxsatni aytish hamda ko‘rsatma yoki buyruq berish.',
      rule: '"Can" barcha shaxslar (I, he, they...) bilan bir xil qoladi va "-s" olmaydi; undan keyin feʼl "to" siz keladi (can swim). So‘roqda "Can you...?" oldinga chiqadi. Buyruq yoki iltimos gaplarda ega tushib qoladi va gap to‘g‘ridan-to‘g‘ri V1 bilan boshlanadi (Open the window), taqiqlashda esa "Don‘t + V1" ishlatiladi.',
      usage: [
        'Nimani uddalay olishingizni aytishda (I can drive).',
        'Muloyim ruxsat yoki iltimos so‘rashda (Can I sit here?).',
        'Ko‘rsatma, ogohlantirish va retsept yozishda (Don‘t touch!).'
      ],
      encounters: [
        'Ko‘cha belgilari va qoidalarda (You can‘t park here).',
        'Darsxonada o‘qituvchi ko‘rsatmalarida (Listen carefully, don‘t talk).',
        'Kafeda yoki do‘konda xizmat so‘rashda (Can I have the bill, please?).'
      ],
      examples: [
        { en: 'Can you speak slowly, please? I can‘t understand.', uz: 'Iltimos, sekinroq gapira olasizmi? Tushunmayapman.' },
        { en: 'Turn left at the traffic lights and go straight.', uz: 'Svetofordan chapga buriling va to‘g‘riga yuring.' },
        { en: 'Don‘t forget your passport before leaving home.', uz: 'Uydan chiqishdan oldin pasportingizni unutmang.' }
      ],
      tip: '"He cans swim" yoki "Can you to help me?" xato. Modal feʼldan keyin hech qachon "-s" yoki "to" qo‘yilmaydi.'
    },
    {
      id: 'a1-past-simple',
      level: 'A1',
      title: 'Past Simple (O‘tgan oddiy zamon)',
      formula: 'Subject + V2 (-ed) | Did + Subject + V1? | was / were',
      summary: 'O‘tmishda tugallangan aniq bir harakat yoki holatni ifodalovchi zamon.',
      rule: 'O‘tmishda bo‘lib o‘tgan va tugagan ish-harakatlar uchun ishlatiladi. To‘g‘ri feʼllarga "-ed" qo‘shiladi (worked, played), noto‘g‘ri feʼllarning esa 2-shakli (V2: went, saw, bought) yodlanadi. So‘roq va inkor gaplarda "did / didn‘t" kelib, asosiy feʼl yana V1 shakliga qaytadi. "To be" feʼlining o‘tgan shakli esa was (I/he/she/it) va were (you/we/they) dir.',
      usage: [
        'Aniq vaqt bilan tugagan voqealar (yesterday, last week, in 2022, two days ago).',
        'Ketma-ket sodir bo‘lgan voqealarni aytib berishda.',
        'O‘tmishdagi holatni aytishda (The exam was easy).'
      ],
      encounters: [
        'Kuningiz yoki dam olish kuningiz qanday o‘tganini aytganda.',
        'Hikoyalar, tarjimai hollar va yangiliklarda.',
        'Barcha so‘zlashuvlarda o‘tmish haqida gap ketganda.'
      ],
      examples: [
        { en: 'We visited Bukhara last autumn and took many photos.', uz: 'Biz o‘tgan kuzda Buxoroga bordik va ko‘p rasm oldik.' },
        { en: 'Did you finish the homework? — No, I didn‘t have time.', uz: 'Uy vazifasini tugatdingizmi? — Yo‘q, vaqtim bo‘lmadi.' },
        { en: 'They weren‘t at home when I arrived.', uz: 'Men kelganimda ular uyda emas edilar.' }
      ],
      tip: '"Did you went?" — eng ko‘p uchraydigan xato. "Did" yoki "didn‘t" bor gapda V2 emas, faqat V1 ishlatiladi: "Did you go?"'
    },

    // ==================== A2 ====================
    {
      id: 'a2-past-continuous',
      level: 'A2',
      title: 'Past Continuous va when / while',
      formula: 'Subject + was / were + V-ing',
      summary: 'O‘tmishning maʼlum bir lahzasida davom etib turgan jarayon.',
      rule: 'O‘tmishdagi aniq bir vaqtda davom etayotgan harakat uchun was/were + V-ing ishlatiladi. Ko‘pincha uzun davom etgan fon harakati (Past Continuous) ichida qisqa harakat (Past Simple) sodir bo‘ladi: "while" ko‘proq davomli harakat bilan, "when" esa qisqa harakat bilan keladi.',
      usage: [
        'O‘tmishdagi aniq soatda davom etayotgan ish (At 8 p.m. I was cooking).',
        'Ikki harakat bir vaqtda davom etganda (While I was reading, he was listening to music).',
        'Boshqa bir voqea uzib qo‘ygan fon harakati (I was walking when it started to rain).'
      ],
      encounters: [
        'Voqea yoki hodisani jonli tasvirlab berishda.',
        'Hikoya va detektiv matnlarda sahna muhitini chizishda.',
        'Suhbatda "Nega qo‘ng‘iroqni ko‘tarmading?" kabi savollarga javobda.'
      ],
      examples: [
        { en: 'I was driving to work when you called me.', uz: 'Siz qo‘ng‘iroq qilganingizda men ishga mashina haydab ketayotgan edim.' },
        { en: 'While they were having dinner, the lights went out.', uz: 'Ular kechki ovqat yeyishayotgan paytda chiroq o‘chib qoldi.' },
        { en: 'What were you doing at 10 o‘clock last night?', uz: 'Kecha kechqurun soat 10 da nima qilayotgan edingiz?' }
      ],
      tip: 'Ikkala harakat ketma-ket bo‘lsa Past Simple ishlating; biri davom etib turganda ikkinchisi yuz bersa, davomlisiga Past Continuous bering.'
    },
    {
      id: 'a2-future-basics',
      level: 'A2',
      title: 'Kelasi zamon: "be going to" va "will"',
      formula: 'am/is/are + going to + V1  |  will + V1',
      summary: 'Oldindan tuzilgan rejalar (going to) va hozir chiqarilgan qaror/vaʼdalar (will).',
      rule: 'Ingliz tilida kelajak bitta shakl bilan cheklanmaydi. Agar ishni oldindan rejalashtirgan bo‘lsangiz yoki aniq alomat ko‘rinsa (qora bulutlar — yomg‘ir yog‘moqchi), "be going to" ishlatiladi. Agar qarorni aynan gapirayotgan paytda qabul qilsangiz, vaʼda bersangiz yoki shaxsiy fikringizcha taxmin qilsangiz ("I think..."), "will" qo‘llanadi.',
      usage: [
        'Going to: oldindan o‘ylangan reja (I‘m going to learn Python next month).',
        'Going to: ko‘rinib turgan dalilga asoslangan bashorat (Look at the sky! It‘s going to rain).',
        'Will: tezkor qaror (The phone is ringing — I‘ll answer it), vaʼda va taklif.'
      ],
      encounters: [
        'Dam olish yoki ish rejalarini muhokama qilganda.',
        'Restoran, do‘kon va ofisdagi tezkor yordam takliflarida (I‘ll help you).',
        'Ob-havo va kelajak taxminlari haqidagi suhbatlarda.'
      ],
      examples: [
        { en: 'We are going to move to a larger apartment in May.', uz: 'May oyida kattaroq kvartiraga ko‘chib o‘tmoqchimiz.' },
        { en: 'Don‘t worry, I‘ll send you the file tonight.', uz: 'Xavotir olmang, faylni bugun kechqurun yuboraman.' },
        { en: 'Watch out! That glass is going to fall.', uz: 'Ehtiyot bo‘ling! Anavi stakan tushib ketayapti.' }
      ],
      tip: 'Oldindan belgilab qo‘yilgan vaqt va joyli uchrashuvlar uchun Present Continuous ham ishlatiladi: "I‘m meeting Ali at 5 p.m."'
    },
    {
      id: 'a2-present-perfect',
      level: 'A2',
      title: 'Present Perfect asoslari (have/has + V3)',
      formula: 'Subject + have / has + V3 (Past Participle)',
      summary: 'Hozir bilan bog‘liq o‘tgan harakatlar, hayotiy tajriba va yangi natija.',
      rule: 'Harakat o‘tmishda bo‘lgan, lekin aniq vaqti aytilmaydi yoki uning natijasi aynan hozir ko‘rinib turibdi: I/you/we/they bilan "have + V3", he/she/it bilan "has + V3" ishlatiladi. Ko‘p uchraydigan kalit so‘zlar: ever (qachondir), never (hech qachon), just (hozirgina), already (allaqachon), yet (hali — inkor va so‘roqda).',
      usage: [
        'Hayotiy tajriba haqida gapirganda (Have you ever been to London?).',
        'Yaqinda tugagan va hozirga taʼsir qilgan ish (I have lost my keys — hozir kirolmayapman).',
        'Hozirgina bajarilgan ishlar (She has just arrived).'
      ],
      encounters: [
        'Ish suhbatlarida tajriba so‘raganda (Have you ever used Excel?).',
        'Yangi xabarlar va kundalik natijalarni aytganda (I‘ve already paid).',
        'Sayohatlar va yutuqlar haqida gapirganda.'
      ],
      examples: [
        { en: 'I have never tried sushi before.', uz: 'Men ilgari hech qachon sushi tatib ko‘rmaganman.' },
        { en: 'Has the courier arrived yet? — Yes, he has just left the box.', uz: 'Kuryer hali keldimi? — Ha, hozirgina qutini tashlab ketdi.' },
        { en: 'We have already finished two chapters.', uz: 'Biz allaqachon ikkita bobni tugatib bo‘ldik.' }
      ],
      tip: 'Gapda "yesterday, last year, in 2020, two hours ago" kabi tugagan aniq vaqt bo‘lsa, Present Perfect emas, faqat Past Simple ishlating!'
    },
    {
      id: 'a2-comparatives',
      level: 'A2',
      title: 'Qiyosiy va orttirma darajalar (Comparatives & Superlatives)',
      formula: 'adj-er / more + adj + than  |  the + adj-est / the most + adj',
      summary: 'Ikki yoki undan ko‘p narsani sifat bo‘yicha solishtirish qoidasi.',
      rule: 'Ikki narsani solishtirganda qisqa (1 bo‘g‘inli) sifatlarga "-er + than" (faster than), uzun (2+ bo‘g‘inli) sifatlarga esa "more + sifat + than" (more interesting than) qo‘yiladi. Uch va undan ko‘p narsa ichida eng yuqorisini aytishda "the + -est" (the fastest) yoki "the most + sifat" (the most expensive) ishlatiladi. Tenglik uchun "as + sifat + as", tartibsizlar: good -> better -> the best, bad -> worse -> the worst, far -> further -> the furthest.',
      usage: [
        'Mahsulotlar, shaharlar yoki narxlarni taqqoslashda.',
        'Bir guruh ichida "eng..." ni ajratib ko‘rsatishda.',
        'Ikki narsaning teng yoki teng emasligini aytishda (not as big as).'
      ],
      encounters: [
        'Onlayn do‘kon va xaridlardagi sharhlarda (cheaper, the best quality).',
        'IELTS Speaking va Writing Task 1 da ko‘rsatkichlarni solishtirishda.',
        'Sayohat va ob-havo suhbatlarida.'
      ],
      examples: [
        { en: 'This train is faster and more comfortable than the bus.', uz: 'Bu poyezd avtobusdan tezroq va qulayroq.' },
        { en: 'What is the most useful rule in this chapter?', uz: 'Bu bobdagi eng foydali qoida qaysi?' },
        { en: 'Today isn‘t as windy as yesterday.', uz: 'Bugun kechagidek shamolli emas.' }
      ],
      tip: '"More better" yoki "the most fastest" deb ikki qiyos belgisini birdan ishlatmang — bitta qiyos shakli yetarli.'
    },
    {
      id: 'a2-quantifiers',
      level: 'A2',
      title: 'Miqdor so‘zlari (some, any, much, many, a few, a little)',
      formula: 'many / a few + ko‘plik | much / a little + sanalmas',
      summary: 'Sanaladigan va sanalmaydigan otlarning miqdorini to‘g‘ri ifodalash.',
      rule: '"Some" odatda darak gaplarda va muloyim iltimoslarda ("Would you like some tea?"), "any" esa inkor va so‘roq gaplarda keladi. Sanaladigan ko‘plik otlar bilan "many" (ko‘p) va "a few" (bir nechta), sanalmaydigan otlar bilan esa "much" (ko‘p) va "a little" (ozgina) ishlatiladi. "A lot of / lots of" ikkala tur uchun ham darak gaplarda qulay.',
      usage: [
        'Oziq-ovqat, pul, vaqt va buyumlar soni/hajmini aytishda.',
        'Savol va inkor gaplarda aniq miqdor bor-yo‘qligini so‘rashda.',
        '"Oz, yetarli emas" maʼnosini berishda ("few / little" — artiklsiz salbiy maʼno).'
      ],
      encounters: [
        'Bozor, oshxona retseptlari va xarid ro‘yxatlarida.',
        'Vaqt va byudjet haqidagi kundalik suhbatlarda (I don‘t have much time).',
        'Grammatik testlarda eng ko‘p tushadigan savol turlaridan biri.'
      ],
      examples: [
        { en: 'We have a few eggs and a little cheese in the fridge.', uz: 'Muzlatkichda bir nechta tuxum va ozgina pishloq bor.' },
        { en: 'How much money do we need? — Not much, just a lot of patience.', uz: 'Bizga qancha pul kerak? — Ko‘p emas, shunchaki ko‘p sabr.' },
        { en: 'Could I have some water? I didn‘t find any bottles.', uz: 'Biroz suv ichsam bo‘ladimi? Hech qanday shisha topolmadim.' }
      ],
      tip: '"Information, advice, news, furniture, luggage, money" so‘zlari ingliz tilida sanalmaydi — ular bilan "many" emas, "much" yoki "a lot of" ishlating.'
    },
    {
      id: 'a2-modals-obligation',
      level: 'A2',
      title: 'Majburiyat va maslahat modallari (must, have to, should)',
      formula: 'must / have to + V1  |  mustn‘t vs don‘t have to  |  should + V1',
      summary: 'Qatʼiy zarurat, taqiq, shart emaslik va maslahat o‘rtasidagi farq.',
      rule: '"Must" va "have to" ikkalasi ham majburiyatni bildiradi (must — ichki qaror yoki qatʼiy qoida; have to — tashqi shart/qonun, o‘tgan zamoni: had to). Ammo inkorda maʼno butunlay boshqacha: "mustn‘t" — qatʼiy TAQIQLANGAN (mumkin emas), "don‘t have to" — SHART EMAS (xohlasangiz qiling, xohlamasangiz yo‘q). "Should / shouldn‘t" esa do‘stona maslahat beradi.',
      usage: [
        'Qoida va qonunlarni aytishda (Passengers must wear seatbelts).',
        'Taqiqni bildirishda (You mustn‘t smoke here).',
        'Majburiyat yo‘qligini aytishda (You don‘t have to pay today).',
        'Maslahat berishda (You should rest).'
      ],
      encounters: [
        'Yo‘l qoidalari, maktab/ish tartibnomasi va parvoz qoidalarida.',
        'Shifokor yoki do‘st maslahatida.',
        'Testlarda "mustn‘t" va "don‘t have to" farqi juda ko‘p so‘raladi.'
      ],
      examples: [
        { en: 'Tomorrow is Sunday, so I don‘t have to wake up early.', uz: 'Ertaga yakshanba, shuning uchun erta turishim shart emas.' },
        { en: 'You mustn‘t share your password with anyone.', uz: 'Parolingizni hech kimga aytishingiz mumkin emas (taqiqlangan).' },
        { en: 'You look tired; you should take a short break.', uz: 'Charchagan ko‘rinasiz; qisqa tanaffus qilishingiz kerak.' }
      ],
      tip: '"I musted go" deyilmaydi! Majburiyatning o‘tgan va kelasi zamonida faqat "had to" va "will have to" ishlatiladi.'
    },
    {
      id: 'a2-gerund-infinitive',
      level: 'A2',
      title: 'Feʼldan keyin V-ing va to + V1 asoslari',
      formula: 'enjoy / finish / avoid + V-ing  |  want / decide / hope + to + V1',
      summary: 'Ikki feʼl yonma-yon kelganda ikkinchi feʼlning shaklini to‘g‘ri tanlash.',
      rule: 'Bir gapda ikkita feʼl ketma-ket kelsa, ikkinchi feʼl birinchi feʼl turiga qarab yo "-ing" (gerund) yoki "to + V1" (infinitive) shaklini oladi. Tuyg‘u va jarayonni bildiruvchi feʼllar (like, love, hate, enjoy, finish, keep, mind, suggest) ko‘pincha V-ing oladi; reja va maqsad feʼllari (want, need, plan, decide, hope, promise, learn, agree) esa "to + V1" oladi. Predlogdan keyin ham har doim V-ing keladi (interested in learning).',
      usage: [
        'Qiziqish va yoqtirishni aytishda (I enjoy swimming).',
        'Maqsad va kelajak rejasini bildirishda (I decided to study law).',
        'Predlog bilan tugagan iboralardan keyin (good at drawing, before leaving).'
      ],
      encounters: [
        'Sevimli mashg‘ulotlar haqida suhbatda.',
        'Xat va arizalarda maqsad bildirishda (I hope to hear from you).',
        'Kundalik muloqotda juda ko‘p ishlatiladigan tuzilma.'
      ],
      examples: [
        { en: 'She enjoys listening to podcasts while jogging.', uz: 'U yugurayotganda podkast tinglashni yoqtiradi.' },
        { en: 'We decided to postpone the meeting until Monday.', uz: 'Biz uchrashuvni dushanbaga qoldirishga qaror qildik.' },
        { en: 'Thank you for helping me with this task.', uz: 'Bu vazifada yordam berganingiz uchun rahmat.' }
      ],
      tip: '"I want going" yoki "I enjoy to read" xato. Shuningdek, "for + V-ing" qoidasini eslang — predlogdan keyin hech qachon "to + V1" qo‘yilmaydi.'
    },
    {
      id: 'a2-prepositions-adverbs',
      level: 'A2',
      title: 'Vaqt predloglari (at, on, in, for, since) va ravishlar',
      formula: 'at (soat) | on (kun/sana) | in (oy/yil/fasl) | adj + -ly',
      summary: 'Vaqtni aniq ko‘rsatish va harakat qanday bajarilganini tasvirlash.',
      rule: 'Vaqt predloglari uchburchagi: "at" — aniq soat va daqiqalar (at 7:30, at night, at the weekend); "on" — kunlar va sanalar (on Monday, on May 12); "in" — oylar, yillar, fasllar va kun qismlari (in July, in 2026, in the morning). "For" davomiylikni (for three years), "since" esa boshlanish nuqtasini (since 2021) bildiradi. Ravish (adverb) feʼlni tasvirlaydi va ko‘pincha sifatga "-ly" qo‘shib yasaladi (slow -> slowly), lekin istisnolar bor: good -> well, fast -> fast, hard -> hard.',
      usage: [
        'Uchrashuv va voqealarning sanasi hamda vaqtini belgilashda.',
        'Ish qancha vaqt davom etganini aytishda (for vs since).',
        'Harakat qay tarzda bajarilganini tasvirlashda (She drives carefully).'
      ],
      encounters: [
        'Kalendar, chipta va uchrashuv belgilashda.',
        'Rezyume va tajriba muddatini ko‘rsatishda (for 4 years / since 2022).',
        'Har qanday hikoya va tavsiflarda.'
      ],
      examples: [
        { en: 'The workshop starts at 10 a.m. on Tuesday in April.', uz: 'Seminar aprel oyining seshanba kuni soat 10:00 da boshlanadi.' },
        { en: 'He has worked at this hospital since 2020.', uz: 'U 2020-yildan beri shu shifoxonada ishlaydi.' },
        { en: 'Please speak clearly and check your answers carefully.', uz: 'Iltimos, aniq gapiring va javoblaringizni diqqat bilan tekshiring.' }
      ],
      tip: '"Last, next, this, every" so‘zlari oldidan at/on/in qo‘yilmaydi: "in next week" emas, shunchaki "next week" deng.'
    },

    // ==================== B1 ====================
    {
      id: 'b1-perfect-vs-past',
      level: 'B1',
      title: 'Present Perfect vs Past Simple va Perfect Continuous',
      formula: 'have/has + V3 vs V2  |  have/has + been + V-ing',
      summary: 'Tugagan o‘tmish, hozir bilan bog‘liq natija va hozirgacha davom etayotgan jarayon farqi.',
      rule: 'Past Simple — hozirdan uzilgan, aniq tugagan o‘tmish ("I lived there in 2018"). Present Perfect — o‘tmishda boshlangan yoki bo‘lgan, lekin hozirga bog‘liq natija ("I have lost my card"). Present Perfect Continuous (have/has been + V-ing) esa o‘tmishda boshlanib aynan hozirgacha to‘xtamay davom etayotgan jarayon yoki qancha vaqtdan beri davom etayotganiga urg‘u beradi ("I have been waiting for 40 minutes").',
      usage: [
        'Natija muhim bo‘lsa — Present Perfect (I‘ve painted the room — xona tayyor).',
        'Jarayon va davomiylik muhim bo‘lsa — Present Perfect Continuous (I‘ve been painting all morning).',
        'O‘tmishdagi aniq vaqt aytilsa — Past Simple (I painted it yesterday).'
      ],
      encounters: [
        'Ish intervyularida ("How long have you been working in IT?").',
        'Yangiliklar va hisobotlarda (Natija + qachon bo‘lgani tafsiloti).',
        'B1/B2 darajadagi imtihonlarning eng asosiy bo‘limi.'
      ],
      examples: [
        { en: 'She has been learning English for two years, and last month she passed B1.', uz: 'U ikki yildan beri ingliz tilini o‘rganmoqda va o‘tgan oy B1 dan o‘tdi.' },
        { en: 'How many pages have you written so far? — I‘ve written ten.', uz: 'Hozirgacha nechta sahifa yozdingiz? — O‘nta yozdim.' },
        { en: 'Your hands are dirty. Have you been fixing the bike?', uz: 'Qo‘llaringiz kir ekan. Velosiped tuzatayotganmidingiz?' }
      ],
      tip: 'Nechta / necha marta natijasini aytganda Continuous ishlatilmaydi: "I have been reading 3 books" xato, to‘g‘risi: "I have read 3 books."'
    },
    {
      id: 'b1-used-to',
      level: 'B1',
      title: 'Used to, Be used to va Get used to',
      formula: 'used to + V1 | be used to + V-ing/Noun | get used to + V-ing/Noun',
      summary: 'Ilgarigi odat (endi yo‘q), hozirgi ko‘nikma va yangi sharoitga moslashish jarayoni.',
      rule: 'Bu uch ibora o‘xshash ko‘rinsa ham, tuzilishi va maʼnosi har xil: 1) "used to + V1" — o‘tmishda muntazam bo‘lgan, lekin hozir to‘xtagan odat (inkori: didn‘t use to); 2) "be used to + ot/V-ing" — biror narsaga allaqachon o‘rganib qolganlik (to bu yerda predlog!); 3) "get used to + ot/V-ing" — sekin-asta ko‘nikish jarayoni.',
      usage: [
        'Bolalik yoki ilgarigi yillar odatlarini eslaganda (used to + V1).',
        'Shovqinga, sovuqqa yoki erta turishga ko‘nikib qolganingizni aytganda (be used to + V-ing).',
        'Yangi ish, shahar yoki tizimga moslashayotganda (get used to + V-ing).'
      ],
      encounters: [
        'Hayotdagi o‘zgarishlar haqida suhbat va insholarda.',
        'Yangi shaharga ko‘chish yoki yangi ishga kirish mavzularida.',
        'CEFR/IELTS testlarida "to + V1" vs "to + V-ing" tuzog‘i sifatida.'
      ],
      examples: [
        { en: 'I used to drink a lot of soda, but now I prefer water.', uz: 'Ilgari ko‘p gazli ichimlik ichardim, lekin hozir suvni afzal ko‘raman.' },
        { en: 'She is used to working in a busy hospital.', uz: 'U gavjum shifoxonada ishlashga o‘rganib qolgan.' },
        { en: 'It takes a few weeks to get used to driving on the left.', uz: 'Chap tomonda haydashga ko‘nikish uchun bir necha hafta ketadi.' }
      ],
      tip: '"I am used to wake up early" xato! "am/is/are" yoki "get" bor joyda "to" dan keyin V-ing keladi: "I am used to waking up early."'
    },
    {
      id: 'b1-passive-basic',
      level: 'B1',
      title: 'Majhul nisbat (Passive Voice: be + V3)',
      formula: 'Subject + be (zamon bo‘yicha) + V3 (+ by Agent)',
      summary: 'Harakatni kim qilgani emas, nima qilingani va natijasi muhim bo‘lganda ishlatiladi.',
      rule: 'Oddiy gapda ega harakatni bajaradi (Active). Majhul nisbatda esa harakat obyekt ustida bajariladi va zamon "be" feʼli orqali o‘zgaradi: Present Simple (is/are + V3), Past Simple (was/were + V3), Future (will be + V3), Present Perfect (have/has been + V3), Modallar (must be + V3). Bajaruvchi kerak bo‘lsa oxiriga "by ..." qo‘shiladi.',
      usage: [
        'Bajaruvchi nomaʼlum yoki ahamiyatsiz bo‘lganda (My bike was stolen).',
        'Yangiliklar, ilmiy maqola va rasmiy eʼlonlarda (The bridge was built in 1995).',
        'Ishlab chiqarish jarayonini tasvirlashda (IELTS Writing Task 1 process diagrams).'
      ],
      encounters: [
        'Mahsulot yorliqlarida (Made in Uzbekistan, Tested carefully).',
        'Yangilik maqolalari va rasmiy xabarlarda.',
        'Texnik ko‘rsatmalar va qonun matnlarida.'
      ],
      examples: [
        { en: 'English is spoken in dozens of countries around the world.', uz: 'Ingliz tili dunyoning o‘nlab mamlakatlarida gapiriladi.' },
        { en: 'The report will be sent to all managers tomorrow morning.', uz: 'Hisobot ertaga ertalab barcha menejerlarga yuboriladi.' },
        { en: 'Has the room been cleaned yet?', uz: 'Xona hali tozalandimi?' }
      ],
      tip: 'Majhul nisbatda "be" feʼli tushib qolsa, gap Active bo‘lib qoladi. Har doim "be + V3" juftligini tekshiring.'
    },
    {
      id: 'b1-conditionals',
      level: 'B1',
      title: 'Shart ergash gaplar (Zero, First, Second Conditionals)',
      formula: '0: If + V1, V1 | 1: If + V1, will V1 | 2: If + V2, would V1',
      summary: 'Umumiy qonuniyat, real kelajak sharti va xayoliy/noreal vaziyatlarni aytish.',
      rule: 'Zero Conditional (If + Present Simple, Present Simple) — har doim to‘g‘ri faktlar uchun. First Conditional (If + Present Simple, will + V1) — kelajakdagi real, ehtimoliy vaziyat uchun ("if" qismida "will" ishlatilmaydi!). Second Conditional (If + Past Simple, would + V1) — hozirgi yoki kelajakdagi xayoliy, amalga oshishi qiyin vaziyatlar uchun; "be" feʼli ko‘pincha barcha shaxslarga "were" bo‘ladi (If I were you).',
      usage: [
        'Zero: tabiat qonunlari va avtomatik qoidalar (If you press this button, it saves).',
        'First: real reja, ogohlantirish va vaʼdalar (If it rains, we will stay inside).',
        'Second: orzu, maslahat va farazlar (If I had more time, I would learn Japanese).'
      ],
      encounters: [
        'Shartnoma va xizmat shartlarida (If you cancel early, you get a refund).',
        'Maslahat berishda (If I were you, I would accept the offer).',
        'Muzokaralar va muammo yechish suhbatlarida.'
      ],
      examples: [
        { en: 'If you heat ice, it melts quickly.', uz: 'Muzni isitsangiz, u tez eriydi.' },
        { en: 'If we leave now, we will catch the 6 o‘clock train.', uz: 'Agar hozir chiqsak, soat 6 dagi poyezdga ulguramiz.' },
        { en: 'If I lived closer to the office, I wouldn‘t need a car.', uz: 'Agar ofisga yaqinroq yashaganimda, menga mashina kerak bo‘lmas edi.' }
      ],
      tip: '"If it will rain..." deb yozmang! Oddiy shart gapning "if" qismida kelajak maʼnosi bo‘lsa ham Present Simple turadi.'
    },
    {
      id: 'b1-relative-clauses',
      level: 'B1',
      title: 'Aniqlovchi ergash gaplar (who, which, that, where, whose)',
      formula: 'Noun + who/that (odam) | which/that (narsa) | where (joy) | whose (egasi)',
      summary: 'Qaysi odam, narsa yoki joy haqida gapirayotganimizni bitta gap ichida aniqlash.',
      rule: 'Ikki qisqa gapni birlashtirib, otga aniq taʼrif berish uchun ishlatiladi: odamlar uchun "who / that", narsa va hayvonlar uchun "which / that", joy uchun "where" (= in which), egalik uchun "whose" ishlatiladi. Agar olmosh yangi ergash gapning to‘ldiruvchisi bo‘lsa, og‘zaki nutqda uni tushirib qoldirish mumkin (The book [that] I bought).',
      usage: [
        'Biror so‘zni tushuntirish va taʼriflashda (A dentist is a person who fixes teeth).',
        'Qaysi buyum yoki odam nazarda tutilganini aniq ajratishda.',
        'Matnni silliq va bog‘liq qilishda.'
      ],
      encounters: [
        'Lug‘at taʼriflari va so‘zlashuvda so‘z esdan chiqqanda tushuntirish uchun.',
        'Kitob, film yoki mahsulot tavsiflarida.',
        'B1–B2 Writing ishlarida murakkab gap tuzishda.'
      ],
      examples: [
        { en: 'The woman who runs this bakery speaks four languages.', uz: 'Bu novvoyxonani boshqaradigan ayol to‘rt tilda gaplashadi.' },
        { en: 'I still remember the town where I grew up.', uz: 'Men o‘sib-ulg‘aygan shaharchani hamon eslayman.' },
        { en: 'That is the colleague whose laptop was repaired yesterday.', uz: 'Ana u kecha noutbuki tuzatilgan hamkasbimiz.' }
      ],
      tip: '"The man who he lives next door" demang — "who" allaqachon o‘sha odam o‘rnini bosadi, ortiqcha "he" qo‘shilmaydi.'
    },
    {
      id: 'b1-modals-deduction',
      level: 'B1',
      title: 'Taxmin va imkoniyat modallari (must, might, could, can‘t)',
      formula: 'must (95% ha) | might/may/could (50% balki) | can‘t (95% yo‘q)',
      summary: 'Dalillarga qarab mantiqiy xulosa chiqarish va taxmin darajasini bildirish.',
      rule: 'Hozirgi holat haqida taxmin qilayotganda: agar dalillarga ko‘ra deyarli amin bo‘lsangiz "must + V1", aksincha mutlaqo bo‘lishi mumkin emas deb hisoblasangiz "can‘t + V1" (mustn‘t emas!) ishlatiladi. Gumon va ehtimol (50/50) uchun "may, might, could + V1" qo‘llanadi. Qobiliyatning kelajak yoki Perfect shakli uchun esa "can" o‘rniga "be able to" ishlatiladi.',
      usage: [
        'Ishonchli taxmin: He hasn‘t eaten all day — he must be hungry.',
        'Inkor xulosa: That can‘t be true! It‘s impossible.',
        'Ehtimollik: Take an umbrella, it might rain later.'
      ],
      encounters: [
        'Kundalik hayotda sabablarni taxmin qilishda (Why isn‘t he answering?).',
        'Biznes va loyihalarda xavf yoki imkoniyatni baholashda.',
        'Speaking imtihonlarida fikr bildirishda.'
      ],
      examples: [
        { en: 'She works twelve hours a day; she must feel exhausted.', uz: 'U kuniga o‘n ikki soat ishlaydi; charchagan bo‘lishi aniq.' },
        { en: 'That can‘t be Aziz — he is in London this week.', uz: 'U Aziz bo‘lishi mumkin emas — u bu hafta Londonda.' },
        { en: 'With enough practice, you will be able to speak fluently.', uz: 'Yetarli mashq bilan ravon gapira oladigan bo‘lasiz.' }
      ],
      tip: 'Mantiqiy inkor taxminda "mustn‘t" ishlatilmaydi! "He mustn‘t be at home" emas, "He can‘t be at home" bo‘ladi.'
    },
    {
      id: 'b1-reported-speech',
      level: 'B1',
      title: 'O‘zlashtirma gap (Reported Speech)',
      formula: 'said (that) / told + Object + Backshifted Tense',
      summary: 'Birovning aytgan gapini yoki savolini uchinchi shaxs nomidan yetkazish.',
      rule: 'Birovning so‘zini o‘tmishda yetkazayotganda (said / told) zamon bir pog‘ona orqaga suriladi: Present Simple -> Past Simple, Present Continuous -> Past Continuous, Past Simple / Present Perfect -> Past Perfect, will -> would, can -> could. Olmoshlar va vaqt so‘zlari ham o‘zgaradi (today -> that day, tomorrow -> the next day). So‘roq gaplarda darak gap tartibi saqlanadi (if/whether + S + V) va so‘roq belgisi qo‘yilmaydi.',
      usage: [
        'Suhbat, xabar yoki qo‘ng‘iroq mazmunini boshqasiga aytib berishda.',
        '"Say" obyektsiz (He said that...), "tell" esa kimligini aytish bilan (He told me that...) keladi.',
        'So‘roq va buyruqlarni yetkazishda (asked me to wait / asked where I lived).'
      ],
      encounters: [
        'Ish uchrashuvlari yakunini hamkasblarga yetkazishda.',
        'Yangiliklar va intervyular bayonida.',
        'Kundalik hayotda "U menga ... dedi" degan vaziyatlarda.'
      ],
      examples: [
        { en: 'Direct: "I am busy today." -> She said she was busy that day.', uz: 'U bugun band ekanligini aytdi.' },
        { en: 'He told me that he had already booked the tickets.', uz: 'U menga chiptalarni allaqachon band qilib qo‘yganini aytdi.' },
        { en: 'The manager asked whether we could meet on Friday.', uz: 'Menejer juma kuni uchrasha olamizmi-yo‘qmi, deb so‘radi.' }
      ],
      tip: '"He said me" xato! "Say" dan keyin "me" kelmaydi (faqat "said to me" yoki yaxshisi "told me").'
    },
    {
      id: 'b1-connectors',
      level: 'B1',
      title: 'Too / Enough, So / Such va qarama-qarshi bog‘lovchilar',
      formula: 'too + adj | adj + enough | so + adj | such + (a) adj + noun | although vs despite',
      summary: 'Meʼyor, kuchaytirish va qarama-qarshi fikrlarni to‘g‘ri bog‘lash.',
      rule: '"Too" — keragidan ortiq (salbiy: too cold to swim); "enough" — yetarli darajada (sifatdan KEYIN: warm enough, otdan OLDIN: enough time). "So + sifat/ravish + that", "such + (a/an) + sifat + ot + that". Qarama-qarshi bog‘lovchilardan "although / even though" dan keyin to‘liq gap (S + V), "despite / in spite of" dan keyin esa ot yoki V-ing keladi.',
      usage: [
        'Muammo va sababni ko‘rsatishda (too expensive to buy).',
        'Taassurotni kuchaytirishda (such a useful book / so clear).',
        'Qarama-qarshi fikrlarni silliq bog‘lashda (Although it rained, we went out).'
      ],
      encounters: [
        'Mahsulot va xizmatlarni baholashda.',
        'Insho (essay) va argument yozishda.',
        'B1–B2 darajadagi testlarda "despite + gap" tuzog‘ida.'
      ],
      examples: [
        { en: 'The explanation was clear enough for every student to follow.', uz: 'Tushuntirish har bir o‘quvchi tushunishi uchun yetarlicha aniq edi.' },
        { en: 'It was such a long journey that we fell asleep immediately.', uz: 'Sayohat shunchalik uzoq ediki, darhol uxlab qoldik.' },
        { en: 'Despite feeling tired, he finished the presentation.', uz: 'Charchaganini his qilganiga qaramay, u taqdimotni tugatdi.' }
      ],
      tip: '"Despite of" deb yozmang! "In spite of" da "of" bor, lekin "despite" ning o‘zida hech qachon "of" bo‘lmaydi.'
    },

    // ==================== B2 ====================
    {
      id: 'b2-past-perfect',
      level: 'B2',
      title: 'Past Perfect va Past Perfect Continuous',
      formula: 'had + V3  |  had been + V-ing',
      summary: 'O‘tmishdagi bir voqeadan HAM OLDINROQ sodir bo‘lgan ish yoki jarayon.',
      rule: 'O‘tmishdagi ikki voqeaning qaysi biri birinchi yuz berganini ko‘rsatish uchun "had + V3" (Past Perfect) ishlatiladi; ikkinchi (keyingi) voqea esa Past Simple da bo‘ladi. Agar o‘tmishdagi voqeagacha biror jarayon maʼlum muddat davom etib kelganiga urg‘u berilsa, "had been + V-ing" qo‘llanadi.',
      usage: [
        'Hikoyada vaqt ketma-ketligini orqaga qaytarishda (When I arrived, the train had already left).',
        'O‘tmishdagi natijaning sababini aytishda (The streets were wet because it had been raining).',
        'By the time, before, after, until so‘zlari bilan aniqlik kiritishda.'
      ],
      encounters: [
        'Hikoyalar, romanlar va tarjimai hollarda.',
        'Voqea tahlili va hisobotlarda (sabab-oqibatni aniq ko‘rsatish uchun).',
        'IELTS Writing va Reading matnlarida voqealar tartibini anglashda.'
      ],
      examples: [
        { en: 'By the time we reached the cinema, the film had already started.', uz: 'Biz kinoteatrga yetib borganimizda, film allaqachon boshlanib bo‘lgan edi.' },
        { en: 'She had been studying for four hours before she took a break.', uz: 'U tanaffus qilishdan oldin to‘rt soat davomida o‘qiyotgan edi.' },
        { en: 'I realized I had left my wallet at the café.', uz: 'Hamyonimni qahvaxonada qoldirib ketganimni angladim.' }
      ],
      tip: 'Faqat bitta o‘tgan voqea bo‘lsa yoki voqealar oddiy ketma-ketlikda aytilsa (I came, I sat, I worked), Past Perfect shart emas — Past Simple ishlating.'
    },
    {
      id: 'b2-future-advanced',
      level: 'B2',
      title: 'Future Continuous va Future Perfect',
      formula: 'will be + V-ing  |  will have + V3',
      summary: 'Kelajakdagi aniq bir paytda davom etayotgan ish vs o‘sha paytgacha tugagan ish.',
      rule: 'Future Continuous (will be + V-ing) — kelajakdagi maʼlum bir vaqtda harakat jarayonida bo‘lishimizni bildiradi ("This time tomorrow I will be flying"). Shuningdek, birovning rejasini muloyim so‘rashda ham qo‘llanadi. Future Perfect (will have + V3) esa kelajakdagi bir vaqtdan ("by Friday", "by 2030") oldin ishning to‘liq tugab bo‘lishini anglatadi.',
      usage: [
        'Kelajakdagi ayni soatdagi jarayon (At 9 p.m. tonight, we will be watching the match).',
        'Muddatgacha yakunlanadigan maqsad (By next month, I will have saved enough).',
        'Muloyim savol (Will you be using the car tonight?).'
      ],
      encounters: [
        'Loyiha muddatlari (deadlines) va biznes rejalarda.',
        'Sayohat jadvallari va kelajak maqsadlarini belgilashda.',
        'B2/C1 imtihonlarida "by + kelajak vaqti" kalit so‘zi bilan.'
      ],
      examples: [
        { en: 'Don‘t call at 3 p.m. — I‘ll be having an important interview.', uz: 'Soat 15:00 da qo‘ng‘iroq qilmang — muhim suhbatda bo‘laman.' },
        { en: 'By the end of this year, they will have built the new school.', uz: 'Bu yil oxiriga kelib, ular yangi maktabni qurib bitkazgan bo‘lishadi.' },
        { en: 'Will you be staying in Samarkand long?', uz: 'Samarqandda uzoq qolasizmi?' }
      ],
      tip: '"By + kelajak vaqti" (by tomorrow, by 5 o‘clock) ko‘pincha Future Perfect (will have + V3) talab qiladi.'
    },
    {
      id: 'b2-third-mixed-cond',
      level: 'B2',
      title: 'Third Conditional va Mixed Conditionals',
      formula: '3rd: If + had V3, would have V3 | Mixed: If + had V3, would V1 (now)',
      summary: 'O‘tmishdagi o‘zgartirib bo‘lmaydigan afsus va uning hozirga taʼsiri.',
      rule: 'Third Conditional (If + Past Perfect, would have + V3) — o‘tmishda bo‘lmagan narsa haqida faraz va afsus ("Agar o‘shanda o‘qiganimda, o‘tgan bo‘lardim"). Mixed Conditional ikki vaqtni bog‘laydi: 1) O‘tmishdagi sabab -> hozirgi natija: "If + had V3, would + V1 (now)"; 2) Doimiy holat -> o‘tmishdagi natija: "If + V2, would have + V3".',
      usage: [
        'O‘tmishdagi xatolar yoki omad haqida mulohaza qilishda.',
        'O‘tmishdagi qarorning bugungi kunga taʼsirini ko‘rsatishda (Mixed).',
        'Tanqid yoki pushaymonlikni madaniy ifodalashda.'
      ],
      encounters: [
        'Tarixiy tahlillar, biznes xulosalari va intervyularda.',
        'Film/kitob syujetini muhokama qilishda.',
        'C1 darajaga ko‘prik bo‘luvchi muhim B2 grammatikasi.'
      ],
      examples: [
        { en: 'If I had checked the weather, I would have brought a raincoat.', uz: 'Agar ob-havoni tekshirganimda, yomg‘irpo‘sh olib kelgan bo‘lardim.' },
        { en: 'If she had accepted that job last year, she would be living in Berlin now.', uz: 'Agar u o‘tgan yili o‘sha ishga rozi bo‘lganida, hozir Berlinda yashayotgan bo‘lardi.' },
        { en: 'If he weren‘t so impatient, he wouldn‘t have quit so soon.', uz: 'Agar u bunchalik sabrsiz bo‘lmaganida, bunchalik tez ishdan ketmas edi.' }
      ],
      tip: '"If I would have known" xato! "If" bo‘lagida hech qachon "would have" qo‘yilmaydi — faqat "had + V3" ishlatiladi.'
    },
    {
      id: 'b2-wish-unreal',
      level: 'B2',
      title: 'Wish / If only, Would rather va It‘s time',
      formula: 'wish + V2 (hozir) | wish + had V3 (o‘tmish) | wish + would V1 (shikoyat)',
      summary: 'Hozirgi holatni boshqacha bo‘lishini xohlash, o‘tmishdan afsuslanish va tanbeh.',
      rule: '"Wish" va kuchliroq "If only" dan keyin zamon bir qadam orqaga suriladi: hozirgi holat o‘zgarishini xohlash — Past Simple/were ("I wish I knew"); o‘tmishdagi afsus — Past Perfect ("I wish I hadn‘t said that"); boshqa odamning odati yoqmaganda shikoyat — "wish + someone + would + V1" (o‘zingizga "I wish I would" deyilmaydi!). "Would rather + S + V2" va "It‘s (high) time + S + V2" ham noreal hozirgi zamonni bildiradi.',
      usage: [
        'Hozir yetishmayotgan narsa haqida orzu (I wish I had a bigger desk).',
        'O‘tgan xato uchun afsus (If only I had backed up my files!).',
        'Birovning shovqini yoki odatidan norozilik (I wish you would listen).'
      ],
      encounters: [
        'Kundalik suhbatlarda afsus va istak aytishda.',
        'Shaxsiy bloglar, hikoyalar va dialoglarda.',
        'B2 FCE va IELTS testlarida.'
      ],
      examples: [
        { en: 'I wish I spoke Spanish fluently.', uz: 'Qaniydi ispan tilida ravon gapira olsam.' },
        { en: 'If only we had booked the hotel a week earlier!', uz: 'Qaniydi mehmonxonani bir hafta oldin band qilganimizda!' },
        { en: 'It‘s high time you updated your résumé.', uz: 'Rezyumengizni yangilashingizning ayni vaqti bo‘ldi.' }
      ],
      tip: '"I wish I would be taller" xato — o‘z holatingizga "would" emas, "were / had / could" ishlating: "I wish I were taller."'
    },
    {
      id: 'b2-past-modals',
      level: 'B2',
      title: 'O‘tmish modallari (modal + have + V3)',
      formula: 'must / can‘t / might / should / needn‘t + have + V3',
      summary: 'O‘tmishda nima bo‘lganini taxmin qilish yoki noto‘g‘ri qarorni baholash.',
      rule: 'Hozir turib o‘tmish haqida xulosa qilish: "must have V3" — shunday bo‘lgani aniq; "can‘t/couldn‘t have V3" — bo‘lishi mumkin emas; "might/may/could have V3" — balki shunday bo‘lgandir. Baho berishda: "should have V3" — qilish kerak edi, lekin qilinmadi (afsus); "shouldn‘t have V3" — qilmaslik kerak edi; "needn‘t have V3" — bekorga qilibsiz, aslida shart emas edi (didn‘t need to — kerak emasligini bilib qilmadi).',
      usage: [
        'O‘tmish hodisasi sababini taxmin qilishda.',
        'Qilinmagan to‘g‘ri ish uchun tanbeh yoki afsusda (You should have called).',
        'Keraksiz bajarilgan ishni aytishda (You needn‘t have bought more bread).'
      ],
      encounters: [
        'Detektiv va tergov hikoyalarida, kundalik muhokamalarda.',
        'Ishdagi xatolarni tahlil qilishda (post-mortem).',
        'B2–C1 grammatika imtihonlarining asosiy mavzularidan biri.'
      ],
      examples: [
        { en: 'The ground is dry; it can‘t have rained much last night.', uz: 'Yer quruq; kecha kechasi ko‘p yomg‘ir yog‘gan bo‘lishi mumkin emas.' },
        { en: 'You should have backed up your phone before resetting it.', uz: 'Telefonni tozalashdan oldin zaxira nusxa olishingiz kerak edi.' },
        { en: 'She might have missed the bus because of the traffic.', uz: 'Tirbandlik sabab u avtobusdan qolib ketgan bo‘lishi mumkin.' }
      ],
      tip: 'Og‘zaki nutqda "should have" tez aytilganda "should of" ga o‘xshab eshitiladi, lekin yozuvda hech qachon "should of" deb yozmang!'
    },
    {
      id: 'b2-causative-reporting',
      level: 'B2',
      title: 'Causative (have/get something done) va Reporting Passive',
      formula: 'have/get + Object + V3  |  It is said that... / He is said to...',
      summary: 'Ishni birovga bajartirish va rasmiy xabarlarda manbani umumlashtirish.',
      rule: 'Agar ishni o‘zingiz emas, usta yoki mutaxassisga qildirgan bo‘lsangiz: "Subject + have/get + narsa + V3" ishlatiladi ("I had my hair cut" — sochimni oldirdim). Xabar va mish-mishlarni rasmiy yetkazishda esa ikki xil Passive qo‘llanadi: "It is believed/thought/reported that + gap" yoki "Subject + is believed/reported + to + V1 / to have + V3".',
      usage: [
        'Mashina taʼmirlatish, soch oldirish, hujjat tarjima qildirish kabi xizmatlarda.',
        'O‘g‘irlik yoki kutilmagan zarar holatida (He had his wallet stolen).',
        'Yangilik va ilmiy maqolalarda neytral bayon berishda (It is estimated that...).'
      ],
      encounters: [
        'Kundalik xizmatlardan foydalanish suhbatlarida.',
        'BBC, The Economist kabi yangilik nashrlarida.',
        'IELTS Writing Task 2 da xolis (objective) uslub yaratishda.'
      ],
      examples: [
        { en: 'We need to have the air conditioner serviced before summer.', uz: 'Yozdan oldin konditsionerni ustaga ko‘rsatib tuzattirishimiz kerak.' },
        { en: 'The company is reported to be opening three new branches.', uz: 'Xabarlarga ko‘ra, kompaniya uchta yangi filial ochmoqda.' },
        { en: 'It is widely believed that early sleep improves memory.', uz: 'Erta uxlash xotirani yaxshilashi keng eʼtirof etiladi.' }
      ],
      tip: '"I repaired my car" — o‘zingiz tuzatdingiz; "I had my car repaired" — ustaga tuzattirdingiz. So‘z tartibi hal qiluvchi: narsa V3 dan OLDIN keladi.'
    },
    {
      id: 'b2-participle-clauses',
      level: 'B2',
      title: 'Non-defining Relative va Participle Clauses (V-ing / V3)',
      formula: 'Noun, which/who...,  |  V-ing (active) / V3 (passive) + main clause',
      summary: 'Vergul bilan qo‘shimcha maʼlumot berish va gaplarni ixcham qisqartirish.',
      rule: 'Non-defining relative clause vergullar bilan ajratiladi va faqat qo‘shimcha maʼlumot beradi (unda "that" ishlatilmaydi, olmosh tushirilmaydi: "My sister, who lives in Milan, is an architect"). Participle clauses esa uzun ergash gapni V-ing (faol maʼno, bir vaqtda yoki sabab) yoki V3 (majhul maʼno) bilan ixchamlashtiradi. Muhim shart: ikkala qismning egasi bir xil bo‘lishi kerak.',
      usage: [
        'Butun bir oldingi gapga munosabat bildirishda (He arrived on time, which surprised us).',
        'Ikki harakat bir egaga tegishli bo‘lganda matnni qisqartirishda (Walking down the street, I saw...).',
        'Sabab yoki passiv tavsif berishda (Built in 1920, the museum still stands).'
      ],
      encounters: [
        'Badiiy adabiyot, jurnallar va insholarda.',
        'Rasmiy hisobotlar va xatlar boshida (Having read your letter...).',
        'C1/C2 yozuv darajasiga chiqishda eng kuchli vosita.'
      ],
      examples: [
        { en: 'Our office, which was renovated last year, now uses solar power.', uz: 'O‘tgan yili taʼmirlangan ofisimiz endi quyosh energiyasidan foydalanadi.' },
        { en: 'Having finished all the tasks, she shut down her laptop.', uz: 'Barcha vazifalarni tugatgach, u noutbukini o‘chirdi.' },
        { en: 'Written in simple words, the guide is easy to understand.', uz: 'Oddiy so‘zlarla yozilgan bu qo‘llanmani tushunish oson.' }
      ],
      tip: 'Ega mos kelishini tekshiring! "Walking in the park, a dog bit him" (go‘yo it sayr qilgandek) xato. To‘g‘risi: "Walking in the park, he was bitten by a dog."'
    },
    {
      id: 'b2-gerund-meaning',
      level: 'B2',
      title: 'Maʼnosi o‘zgaradigan Gerund / Infinitive feʼllari',
      formula: 'remember/forget/stop/try/regret + V-ing (o‘tmish/jarayon) vs + to V1 (maqsad/kelajak)',
      summary: 'Bir xil feʼldan keyin V-ing yoki "to + V1" kelishiga qarab maʼno tubdan o‘zgarishi.',
      rule: 'Baʼzi feʼllar ikkalasini ham oladi, lekin maʼno har xil bo‘ladi: "remember/forget + V-ing" — bo‘lib o‘tgan ishni eslash; "remember/forget + to V1" — qilish kerak bo‘lgan ishni eslab bajarish. "Stop + V-ing" — odat/ishni to‘xtatish; "stop + to V1" — biror narsa qilish uchun to‘xtash. "Try + V-ing" — usul sifatida sinab ko‘rish; "try + to V1" — kuch sarflab urinish. "Regret + V-ing" — o‘tgan ishdan afsus; "regret + to say/inform" — rasmiy noxush xabar.',
      usage: [
        'Vazifa eslatish vs xotirani aytish (Remember to lock vs I remember locking).',
        'Yechim taklif qilishda (Try restarting the router).',
        'Rasmiy xatlarda uzr/rad javobida (We regret to inform you...).'
      ],
      encounters: [
        'Texnik yordam va maslahat suhbatlarida.',
        'Rasmiy ish xatlari va rad javoblarida.',
        'B2–C1 testlarining klassik nozik savollarida.'
      ],
      examples: [
        { en: 'Don‘t forget to attach the file before sending the email.', uz: 'Xatni yuborishdan oldin faylni biriktirishni unutmang.' },
        { en: 'I will never forget seeing the mountains at sunrise.', uz: 'Quyosh chiqayotganda tog‘larni ko‘rganimni hech qachon unutmayman.' },
        { en: 'He stopped smoking last year, and now he stops to chat every morning.', uz: 'U o‘tgan yili chekishni tashladi, endi esa har kuni ertalab suhbatlashish uchun to‘xtaydi.' }
      ],
      tip: 'Oddiy qoida: "to + V1" odatda hali bajarilmagan kelasi qadamga, "V-ing" esa allaqachon bo‘lgan yoki tajriba qilingan ishga qaraydi.'
    },

    // ==================== C1 ====================
    {
      id: 'c1-inversion',
      level: 'C1',
      title: 'Salbiy va cheklovchi inversiya (Negative Inversion)',
      formula: 'Never / Seldom / Not only / Little / Only after + Auxiliary + Subject + Verb',
      summary: 'Gapga kuchli urg‘u va rasmiy ohang berish uchun so‘z tartibini savol kabi aylantirish.',
      rule: 'Salbiy yoki cheklovchi ibora (Never, Rarely, Seldom, Hardly, Not only, Little, At no time, Under no circumstances, Only when / Only after) gap boshiga chiqsa, ega va yordamchi feʼl o‘rin almashadi — xuddi so‘roq gapdagi kabi (agar yordamchi feʼl bo‘lmasa do/does/did qo‘shiladi). "Only when / Only after / Not until" iboralarida esa inversiya birinchi qismda emas, ASOSIY gap qismida yuz beradi!',
      usage: [
        'Rasmiy nutq, nutqiy chiqishlar va akademik maqolalarda kuchli urg‘u berishda.',
        'Qoidalar va qatʼiy taqiqlarni rasmiy yozishda (Under no circumstances should data be shared).',
        'IELTS Writing va C1/C2 insholarda uslubni yuqori darajaga olib chiqishda.'
      ],
      encounters: [
        'Siyosiy nutqlar, ilmiy maqolalar va tahliliy matbuotda.',
        'Kompaniya siyosati va xavfsizlik qoidalarida.',
        'Badiiy adabiyotda dramatik taʼsir yaratishda.'
      ],
      examples: [
        { en: 'Never have I seen such a clear explanation of grammar.', uz: 'Men hech qachon grammatikaning bunchalik aniq izohini ko‘rmaganman.' },
        { en: 'Not only did she solve the bug, but she also documented the fix.', uz: 'U nafaqat xatoni tuzatdi, balki tuzatishni hujjatlashtirib ham qo‘ydi.' },
        { en: 'Only after checking the logs did the team find the root cause.', uz: 'Faqat jurnallarni tekshirgandan keyingina jamoa asl sababni topdi.' }
      ],
      tip: '"Only when he arrived did we start" — "Only when" dan keyingi birinchi gapda emas, ikkinchi (asosiy) gapda inversiya bo‘lishini unutmang!'
    },
    {
      id: 'c1-cleft-sentences',
      level: 'C1',
      title: 'Cleft Sentences — urg‘u beruvchi gap tuzilmalari',
      formula: 'It is/was X that/who...  |  What + Subject + Verb + is/was...  |  All I want is...',
      summary: 'Gapning aynan bir bo‘lagini ajratib ko‘rsatish va diqqatni unga qaratish.',
      rule: 'Oddiy gapdagi maʼlum bir so‘zga urg‘u berish uchun gap ikkiga bo‘linadi ("cleft" — bo‘lingan): 1) It-cleft: "It was Sara who noticed the error" (xatoni sezgan aynan Sara edi); 2) Wh-cleft: "What we need is patience" (bizga kerak bo‘lgan narsa — sabr); 3) All-cleft: "All he did was complain" (u qilgan bor ish — shikoyat qilish edi). Bu usul qarama-qarshilikni keskin va aniq ko‘rsatadi.',
      usage: [
        'Noto‘g‘ri tushunishni tuzatishda (It isn‘t the price that bothers me, it‘s the quality).',
        'Nutq va taqdimotlarda asosiy xulosani ajratib ko‘rsatishda.',
        'Suhbatda eng muhim muammo yoki talabni aytishda (What matters most is consistency).'
      ],
      encounters: [
        'Debatlar, biznes taqdimotlari va suhbatlarda.',
        'Maqolalar va sharhlarda muallif pozitsiyasini ko‘rsatishda.',
        'C1 Advanced (CAE) va IELTS Speaking Part 3 da.'
      ],
      examples: [
        { en: 'It was in 2019 that the company launched its first mobile tool.', uz: 'Kompaniya o‘zining ilk mobil vositasini aynan 2019-yilda ishga tushirgan edi.' },
        { en: 'What surprises learners most is how logical English word order can be.', uz: 'O‘rganuvchilarni eng ko‘p hayratlantiradigan narsa — inglizcha so‘z tartibining mantiqiyligidir.' },
        { en: 'All you need to do is review two rules each morning.', uz: 'Siz qilishingiz kerak bo‘lgan yagona ish — har kuni ertalab ikkita qoidani takrorlash.' }
      ],
      tip: 'It-cleft da odam bo‘lsa "who/that", vaqt/joy/sabab bo‘lsa ham "that" ishlatiladi ("It was yesterday that...", "when" o‘rniga rasmiyroq).'
    },
    {
      id: 'c1-conditional-inversion',
      level: 'C1',
      title: 'Shart gaplar inversiyasi va muqobillar (Should/Were/Had)',
      formula: 'Should you need... | Were I to... | Had we known... | Provided that / Unless',
      summary: '"If" so‘zini tushirib, yuqori rasmiy shart gap tuzish va shart bog‘lovchilari.',
      rule: 'Rasmiy yozuvda "if" o‘rniga yordamchi feʼl oldinga chiqariladi: 1-tur: "Should you have any questions..." (= If you have...); 2-tur: "Were I in your position..." / "Were she to resign..." (= If she resigned...); 3-tur: "Had they acted sooner..." (= If they had acted...). Inkor shartda esa "If... not" o‘rniga "Had it not been for..." / "Were it not for..." qo‘llanadi. Muqobil bog‘lovchilar: provided (that), as long as (faqat shu shart bilan), unless (agar...masa), in case (ehtiyot shart).',
      usage: [
        'Rasmiy ish xatlari va shartnomalarda (Should you require further details...).',
        'Siyosiy yoki tahliliy maqolalarda gipotetik ssenariylar uchun.',
        '"But for" va "Were it not for" bilan asosiy sababni ko‘rsatishda.'
      ],
      encounters: [
        'Huquqiy hujjatlar, mijozlarga rasmiy xatlar va biznes takliflarda.',
        'Akademik insholarda.',
        'C1–C2 darajadagi testlarda.'
      ],
      examples: [
        { en: 'Should you experience any delay, please contact support.', uz: 'Agar biror kechikishga duch kelsangiz, yordam xizmatiga murojaat qiling.' },
        { en: 'Had it not been for your quick action, the data would have been lost.', uz: 'Tezkor harakatingiz bo‘lmaganida, maʼlumotlar yo‘qolib ketgan bo‘lardi.' },
        { en: 'We can extend the deadline provided that the draft arrives today.', uz: 'Qoralama bugun yetib kelishi sharti bilan muddatni uzaytira olamiz.' }
      ],
      tip: 'Inversiyali shart gapda inkor qisqartirilmaydi! "Hadn‘t we known" xato — faqat to‘liq shakl: "Had we not known..."'
    },
    {
      id: 'c1-subjunctive',
      level: 'C1',
      title: 'Subjunctive Mood va rasmiy talab tuzilmalari',
      formula: 'demand / insist / suggest / vital that + Subject + (should) + V1 (bare)',
      summary: 'Talab, taklif va muhim zarurat bildiruvchi feʼl/sifatlardan keyin boshlang‘ich feʼl shakli.',
      rule: 'Rasmiy ingliz tilida (ayniqsa Amerika va rasmiy xalqaro uslubda) recommend, suggest, insist, demand, propose feʼllari yoki essential, vital, imperative, advisable sifatlaridan keyin keladigan "that" gapida feʼl shaxs va zamonga qaramay sof boshlang‘ich shaklda (bare infinitive: be, go, remain — "-s" siz, "am/is/are" siz!) keladi. Inkorda "not + V1" ("that he not leave") ishlatiladi. Britaniya inglizchasida ko‘pincha "should + V1" qo‘shiladi.',
      usage: [
        'Qaror, talab va rasmiy tavsiyalarni yozishda (The board insisted that he resign).',
        'Qonun, nizom va standartlarda (It is vital that every file be encrypted).',
        'Rasmiy iboralarda: lest he forget (unutmasligi uchun), be that as it may.'
      ],
      encounters: [
        'Rasmiy qarorlar, yuridik matnlar va tibbiy/texnik ko‘rsatmalarda.',
        'Jiddiy gazeta maqolalari va akademik tavsiyalarda.',
        'C1 daraja grammatikasining ajralmas belgisi.'
      ],
      examples: [
        { en: 'The committee recommended that the policy be reviewed annually.', uz: 'Qo‘mita siyosatni har yili qayta ko‘rib chiqishni tavsiya qildi.' },
        { en: 'It is essential that every applicant submit original documents.', uz: 'Har bir nomzod asl hujjatlarni topshirishi shart.' },
        { en: 'They requested that the details not be disclosed before Friday.', uz: 'Ular tafsilotlar jumagacha oshkor qilinmasligini so‘radilar.' }
      ],
      tip: '"Suggest someone to do" XATO! To‘g‘risi: "suggest that someone (should) do" yoki "suggest doing".'
    },
    {
      id: 'c1-ellipsis-substitution',
      level: 'C1',
      title: 'Ellipsis va Substitution (Takrordan qochish)',
      formula: 'do so / one(s) / so I believe / neither did I / to (reduced infinitive)',
      summary: 'Oldin aytilgan so‘z yoki gapni takrorlamasdan ixcham va tabiiy gapirish usullari.',
      rule: 'Tabiiy ingliz nutqida bir xil ot, feʼl yoki gapni qayta-qayta takrorlash o‘rniga qisqartirish (ellipsis) va almashtirish (substitution) ishlatiladi: sanab bo‘ladigan ot o‘rniga "one / ones"; feʼl iborasi o‘rniga "do so / did so"; butun tasdiq gap o‘rniga "I hope so / I suppose so" (inkori: "I hope not", "I don‘t think so"); infinitivning faqat "to" qismini qoldirish ("I wanted to come, but I wasn‘t able to").',
      usage: [
        'Dialoglarda qisqa va tabiiy javob berishda (Are they ready? — I think so).',
        'Yozma matnda bir xil feʼl birikmasini takrorlamaslikda (Students wishing to apply should do so online).',
        'Qiyoslash va tanlovda (Which cup? — The green one).'
      ],
      encounters: [
        'Barcha tabiiy suhbatlar, filmlar va podkastlarda.',
        'Rasmiy yo‘riqnomalar va ilmiy maqolalarda ("do so" juda ko‘p uchraydi).',
        'Reading matnlarida "so / do so / ones" nimaga ishora qilayotganini topish savollarida.'
      ],
      examples: [
        { en: 'If you haven‘t saved your work yet, please do so immediately.', uz: 'Agar ishingizni hali saqlamagan bo‘lsangiz, darhol shunday qiling.' },
        { en: 'Will the deadline be extended? — I‘m afraid not.', uz: 'Muddat uzaytiriladimi? — Afsuski, yo‘q.' },
        { en: 'I didn‘t attend the lecture, though I had really wanted to.', uz: 'Maʼruzada qatnashmadim, garchi juda xohlagan bo‘lsam ham.' }
      ],
      tip: '"I hope not" to‘g‘ri, lekin "I think not" kamroq; odatda "I don‘t think so" deyiladi. "I don‘t hope so" esa xato!'
    },
    {
      id: 'c1-discourse-markers',
      level: 'C1',
      title: 'Akademik bog‘lovchilar (Albeit, Nevertheless, Thereby, Whereby)',
      formula: 'Albeit + adj/phrase | Nevertheless, ... | , thereby + V-ing | whereby + S + V',
      summary: 'Murakkab fikrlar o‘rtasidagi mantiqiy ko‘priklarni aniq va ilmiy bog‘lash.',
      rule: 'Yuqori darajali yozuvda oddiy "but / so" o‘rniga aniq mantiqiy vositalar qo‘llanadi: "albeit" ("garchi ... bo‘lsa-da", lekin faqat sifat, ravish yoki qisqa ibora oldidan, to‘liq gap oldidan emas!); "nevertheless / nonetheless" ("shunga qaramay"); "notwithstanding" ("...ga qaramasdan"); ", thereby + V-ing" ("shu orqali / natijada ... qilib"); "whereby" ("uning yordamida / shu asosda").',
      usage: [
        'Sabab va bevosita natijani ixcham ko‘rsatishda (They automated billing, thereby cutting errors by 40%).',
        'Qisqa cheklovni gap ichida berishda (progress was slow, albeit steady).',
        'Mexanizm yoki tizim qanday ishlashini tushuntirishda (a system whereby users verify IDs).'
      ],
      encounters: [
        'IELTS Writing Task 2, ilmiy maqolalar va biznes hisobotlarda.',
        'Shartnoma va siyosat hujjatlarida.',
        'Analitik jurnalistika va esselarda.'
      ],
      examples: [
        { en: 'The recovery has been slow, albeit consistent across all regions.', uz: 'Tiklanish sekin bo‘ldi, biroq barcha hududlarda barqaror kechdi.' },
        { en: 'The app caches lessons locally, thereby allowing offline study.', uz: 'Ilova darslarni lokal saqlaydi va shu orqali internetsiz o‘qish imkonini beradi.' },
        { en: 'They introduced a system whereby mentors review each draft.', uz: 'Ular mentorlar har bir qoralamani ko‘rib chiqadigan tizim joriy etdilar.' }
      ],
      tip: '"Albeit" dan keyin ega+feʼl yozmang! "Albeit it was expensive" xato — to‘g‘risi: "albeit expensive" yoki "although it was expensive".'
    },
    {
      id: 'c1-hedging',
      level: 'C1',
      title: 'Ehtiyotkor akademik uslub (Hedging & Modality)',
      formula: 'tend to | appear/seem to | arguably | is thought to have V3',
      summary: 'Qatʼiy, isbotsiz daʼvodan qochib, vazmin va ilmiy asosli fikr bildirish.',
      rule: 'Akademik va professional ingliz tilida "always, proves, everyone" kabi mutlaq so‘zlar o‘rniga mulohazali (hedging) grammatika ishlatiladi: "tend to + V1", "appear / seem to + V1", "is likely to", "may well + V1" (katta ehtimol bilan), "is thought / estimated to have + V3" (o‘tmishdagi holat haqida), va "arguably" (dalillarga ko‘ra). Bu fikringizni ishonchli va tanqidga chidamli qiladi.',
      usage: [
        'Tadqiqot natijalari va statistikani ehtiyotkor talqin qilishda.',
        'Bahsli mavzularda keskin xulosadan qochishda.',
        'Biznes xavflarini muloyim, lekin aniq yetkazishda.'
      ],
      encounters: [
        'Universitet insholari, dissertatsiyalar va ilmiy sharhlarda.',
        'IELTS Writing Task 2 da yuqori ball (Band 7.5–9) mezonlarida.',
        'Konsalting va tahliliy hisobotlarda.'
      ],
      examples: [
        { en: 'Early exposure to spoken English tends to improve pronunciation.', uz: 'Og‘zaki ingliz tiliga erta duch kelish talaffuzni yaxshilashga moyil bo‘ladi.' },
        { en: 'The policy appears to have reduced turnover over the past two years.', uz: 'Siyosat so‘nggi ikki yilda kadrlar almashinuvini kamaytirganga o‘xshaydi.' },
        { en: 'This approach may well offer the most practical solution.', uz: 'Bu yondashuv eng amaliy yechimni taqdim etishi ehtimoldan xoli emas.' }
      ],
      tip: 'Bir gapda 3 ta hedging so‘zini ustma-ust qo‘ymang ("It might possibly seem to tend to...") — bitta aniq vosita yetarli.'
    },

    // ==================== C2 ====================
    {
      id: 'c2-fronting',
      level: 'C2',
      title: 'Fronting va murakkab gap arxitekturasi',
      formula: 'Adj/Adv + as/though + S + may/might + V1  |  Try as I might...',
      summary: 'Ziddiyat va tasvirni kuchaytirish uchun sifat, ravish yoki feʼlni gap boshiga olib chiqish.',
      rule: 'C2 darajasida gap ohangi va ritmini boshqarish uchun sifat, ravish yoki feʼl gap boshiga o‘tkaziladi (fronting). Eng xos qolip: "Sifat/Ravish + as/though + ega + feʼl" ("Strange though it may seem..." = Although it may seem strange) hamda "Feʼl + as + ega + may/might" ("Try as he might, he couldn‘t open it" = No matter how hard he tried). Joy iboralari gap boshiga chiqqanda esa oddiy feʼl bilan to‘liq inversiya ham bo‘ladi ("At the end of the corridor stood an old clock").',
      usage: [
        'Badiiy va jurnalistik matnlarda taʼsirchan kontrast yaratishda.',
        'Qancha urinmasin natija o‘zgarmaganini ixcham aytishda (Hard as we tried...).',
        'Sahna yoki joy tasvirini jonli ochishda (Into the room walked the director).'
      ],
      encounters: [
        'Yuqori saviyali adabiyot, esseistika va "The Economist / New Yorker" maqolalarida.',
        'C2 Proficiency (CPE) imtihonlarining "Key Word Transformation" bo‘limida.',
        'Rasmiy nutqlar va tanqidiy sharhlarda.'
      ],
      examples: [
        { en: 'Hard as she tried to remain calm, her voice betrayed her excitement.', uz: 'Xotirjam qolishga qancha urinmasin, ovozi hayajonini sezdirib qo‘ydi.' },
        { en: 'Unlikely though it may appear, the simplest rule is often the most overlooked.', uz: 'Garchi aqlga sig‘masdek tuyulsa-da, eng oddiy qoida ko‘pincha eng ko‘p eʼtibordan chetda qoladi.' },
        { en: 'Opposite the station stood a bookstore unchanged for decades.', uz: 'Vokzal ro‘parasida o‘n yillab o‘zgarmagan kitob do‘koni qad rostlagan edi.' }
      ],
      tip: 'Joy iborasi inversiyasida ega OLMOSH bo‘lsa inversiya qilinmaydi: "In walked he" emas, "In he walked" bo‘ladi!'
    },
    {
      id: 'c2-absolute-nominal',
      level: 'C2',
      title: 'Absolute Constructions va Nominal Clauses',
      formula: 'Noun + Participle/Adj, Main Clause | That + S + V (Subject) | The fact that...',
      summary: 'Mustaqil ega-sifatdosh iboralari va butun bir gapni bosh gapning egasiga aylantirish.',
      rule: 'Oddiy Participle Clause dan farqli ravishda, "Absolute Construction" da ikkala qismning egasi TURLICHA bo‘ladi: "Weather permitting, we‘ll hike tomorrow"; "The contract signed, both sides shook hands". "Nominal Clause" esa butun bir "that / what / whether" gapini ot o‘rnida (ega yoki to‘ldiruvchi sifatida) ishlatadi: "That she declined the grant puzzled everyone". Qulayroq uslub uchun "The fact that..." yoki "It puzzled everyone that..." ishlatiladi.',
      usage: [
        'Shart yoki fon voqeasini o‘ta ixcham ifodalashda (All things considered...).',
        'Murakkab fikrni gapning egasi qilib qo‘yishda (Whether the plan succeeds depends on timing).',
        'Rasmiy xulosa va tahliliy argumentatsiyada.'
      ],
      encounters: [
        'Akademik dissertatsiyalar, huquqiy xulosalar va badiiy nasrda.',
        'Xalqaro jurnalistika va tahliliy sharhlarda.',
        'C2 darajadagi yozma va og‘zaki nutq baholarida.'
      ],
      examples: [
        { en: 'Time permitting, we will examine the remaining exceptions after the break.', uz: 'Vaqt imkon bersa, tanaffusdan keyin qolgan istisnolarni ko‘rib chiqamiz.' },
        { en: 'That such a minor oversight caused a major delay surprised the board.', uz: 'Bunday kichik eʼtiborsizlik katta kechikishga sabab bo‘lgani kengashni hayratga soldi.' },
        { en: 'The negotiations concluded, the delegates issued a joint statement.', uz: 'Muzokaralar yakunlangach, delegatlar qo‘shma bayonot eʼlon qildilar.' }
      ],
      tip: 'Gap boshida "That..." bilan boshlaganda feʼl birlikda bo‘ladi, lekin ikki narsa bog‘lansa ko‘plik bo‘ladi. Og‘ir tuyulsa "It ... that..." bilan boshlang.'
    },
    {
      id: 'c2-nuanced-modals',
      level: 'C2',
      title: 'Modallar va aspektlarning nozik maʼnolari',
      formula: 'will/would (odat) | might well / might as well | dare / need (semi-modal) | shall',
      summary: 'Oddiy maʼnodan tashqari modallarning nozik uslubiy va hissiy qatlamlari.',
      rule: 'C2 da modallar nozik maʼno tashiydi: 1) "will / would" (urg‘uli) — xos odat yoki o‘jarlik ("He WILL interrupt when I‘m speaking!"; "Boys will be boys"); 2) "might as well" — boshqa yaxshi chorasi yo‘qligidan rozi bo‘lish; 3) "might well" — jiddiy ehtimollik; 4) "shall" — qonuniy majburiyat ("The tenant shall pay...") yoki taklif; 5) "need / dare" inkor va so‘roqda modalsifatida "to" siz keladi ("Need I say more?", "Nobody dare speak").',
      usage: [
        'Birovning takroriy, g‘ashga tegadigan odatini aytishda (She would always arrive late).',
        'Shartnoma va qonun matnlarida majburiy band yozishda (shall).',
        'Mantiqiy "bari bir / shunday qilgan maʼqul" maʼnosida (We might as well start now).'
      ],
      encounters: [
        'Adabiyot va jonli ingliz suhbatlaridagi nozik kinoya/ohanglarda.',
        'Shartnomalar, nizomlar va rasmiy bayonnomalarda.',
        'C2 CPE Reading & Use of English matnlarida.'
      ],
      examples: [
        { en: 'If nobody else is coming, we might as well begin the session.', uz: 'Agar boshqa hech kim kelmayotgan bo‘lsa, mashg‘ulotni boshlayverganimiz maʼqul.' },
        { en: 'Need I remind you that the deadline is strictly enforced?', uz: 'Muddat qatʼiy nazorat qilinishini eslatishim shartmi?' },
        { en: 'The supplier shall notify the client within twenty-four hours.', uz: 'Yetkazib beruvchi mijozni yigirma to‘rt soat ichida xabardor qilishi shart.' }
      ],
      tip: '"Might well" (katta ehtimol bilan shunday bo‘lishi mumkin) va "might as well" (iloj yo‘q, shunday qilaylik) maʼno jihatdan butunlay boshqa-boshqa!'
    },
    {
      id: 'c2-register-precision',
      level: 'C2',
      title: 'Uslubiy aniqlik (Preposition fronting, Whom, Whereby, Thereof)',
      formula: 'prep + which / whom  |  the extent to which  |  the means whereby',
      summary: 'Rasmiy va norasmiy uslub chegarasini aniq saqlash va predloglarni to‘g‘ri joylashtirish.',
      rule: 'Norasmiy nutqda predlog gap oxirida turadi ("the person I spoke to"). Yuqori rasmiy va akademik uslubda esa predlog nisbiy olmosh oldiga chiqadi ("the person to whom I spoke", "the extent to which...", "the criteria upon which..."). Diqqat: predlogdan keyin HECH QACHON "who" yoki "that" ishlatilmaydi — faqat "whom" (odam) yoki "which" (narsa)! Shuningdek, huquqiy va akademik matnlarda "thereof, therein, wherein" kabi aniq ko‘rsatkichlar uchraydi.',
      usage: [
        'Akademik maqolalarda "the degree/extent to which" kabi aniqlik kiritishda.',
        'Rasmiy xatlar va nutqlarda predlogni gap oxirida qoldirmaslikda.',
        'Bir matn ichida uslubni (register) aralashtirib yubormaslikda.'
      ],
      encounters: [
        'Ilmiy tadqiqotlar, yuridik hujjatlar va diplomatik yozishmalarda.',
        'C2 darajadagi rasmiy hisobot va maqolalarda.',
        'TOEFL/IELTS/CPE yozma ishlari tahririda.'
      ],
      examples: [
        { en: 'The extent to which sleep affects memory is still being studied.', uz: 'Uyquning xotiraga qay darajada taʼsir qilishi hamon o‘rganilmoqda.' },
        { en: 'She is the researcher with whom our department collaborated.', uz: 'Bo‘limimiz hamkorlik qilgan tadqiqotchi aynan shu ayol.' },
        { en: 'They outlined the framework within which future projects must operate.', uz: 'Ular kelgusi loyihalar ishlashi shart bo‘lgan doirani belgilab berdilar.' }
      ],
      tip: '"The company with that we work" — QO‘POL XATO! Predlogdan keyin "that" mutlaqo kelmaydi, faqat "which" yoki "whom" qo‘yiladi.'
    },
    {
      id: 'c2-correlative-inversion',
      level: 'C2',
      title: 'Murakkab korrelyativ inversiya (Correlative Inversion)',
      formula: 'No sooner had... than... | Hardly/Scarcely had... when... | Not until... did... | The more..., the more...',
      summary: 'Bir voqea ortidan zudlik bilan ikkinchisi ro‘y berganini va proporsional bog‘liqlikni ifodalash.',
      rule: 'Ikki voqeaning soniyalar ichida ketma-ket yuz berishini taʼsirchan aytishda juft qoliplar ishlatiladi: "No sooner + had + S + V3 + than + Past Simple" (eʼtibor bering: THAN, "when" emas!) va "Hardly / Scarcely + had + S + V3 + when + Past Simple" (WHEN, "than" emas!). Proporsional bog‘liqlikda esa "The + qiyosiy daraja ..., the + qiyosiy daraja ..." ishlatiladi — bunda sifat yoki ravish o‘z otidan ajralib oldinga chiqishi ham mumkin ("The clearer the rule, the faster you learn").',
      usage: [
        'Tezkor ketma-ketlikni dramatik tasvirlashda (No sooner had we launched than users arrived).',
        'Iqtisodiy, psixologik yoki ilmiy bog‘liqlikni ixcham aytishda (The more..., the less...).',
        'Maqol va hikmatli iboralarda (The sooner, the better).'
      ],
      encounters: [
        'Adabiy hikoyalar va tahliliy sharhlarda.',
        'C2 imtihonlarida "No sooner ... than" vs "Hardly ... when" juftliklari.',
        'Taqdimot va nutqlarda yodda qoladigan xulosalar chiqarishda.'
      ],
      examples: [
        { en: 'No sooner had the announcement gone live than inquiries began pouring in.', uz: 'Eʼlon chiqishi bilanoq murojaatlar oqimi boshlandi.' },
        { en: 'Scarcely had he sat down when the alarm rang.', uz: 'U o‘tirib ulgurmasidan signal chalindi.' },
        { en: 'The more systematically you revise, the fewer mistakes you make under pressure.', uz: 'Qanchalik tizimli takrorlasangiz, bosim ostida shunchalik kam xato qilasiz.' }
      ],
      tip: 'Juftliklarni aralashtirmang: "No sooner ... THAN" (chunki "sooner" — qiyosiy daraja!), "Hardly / Scarcely ... WHEN".'
    },
    {
      id: 'c2-rhetorical-grammar',
      level: 'C2',
      title: 'Ritorik va idiomatik grammatika (Extraposition & Fixed Forms)',
      formula: 'It goes without saying that... | Suffice it to say... | Be that as it may | Were it not for',
      summary: 'Yuqori saviyali nutqqa tabiiy ritm, vazn va diplomatik ohang beruvchi grammatik qoliplar.',
      rule: 'C2 nutqining belgisi — og‘ir ega yoki fikrlarni "extraposition" (it + verb + ... + that/to) orqali yengillashtirish va qadimiy/idiomatik subjunctive shakllarni o‘rinli qo‘llashdir: "Suffice it to say (that)..." (shuni aytish kifoyaki...), "Be that as it may..." (nima bo‘lganda ham / bu to‘g‘ri bo‘lsin-bo‘lmasin...), "Far be it from me to..." (menga yarashmasa-da / tanqid qilish niyatim yo‘q, lekin...), "Come what may" (nima bo‘lsa bo‘lsin), "As it were" (taʼbir joiz bo‘lsa).',
      usage: [
        'Diplomatik eʼtiroz bildirishda (Be that as it may, the budget remains fixed).',
        'Uzun tafsilotlarni qisqacha yakunlashda (Suffice it to say, the launch succeeded).',
        'Murakkab maqsad va baholashni ravon yetkazishda (It takes little effort to verify).'
      ],
      encounters: [
        'Xalqaro konferensiya nutqlari, maqolalar va muharrir ustunlarida.',
        'Yuqori darajadagi muzokaralar va bahs-munozaralarda.',
        'Ingliz tilida ona tilidek (native-like) savodli yozuvda.'
      ],
      examples: [
        { en: 'Suffice it to say that the new protocol prevented any further downtime.', uz: 'Shuni aytish kifoyaki, yangi protokol boshqa uzilishlarning oldini oldi.' },
        { en: 'Be that as it may, we still need written confirmation before proceeding.', uz: 'Nima bo‘lganda ham, davom etishdan oldin bizga yozma tasdiq kerak.' },
        { en: 'Far be it from me to question your method, yet the data suggests an alternative.', uz: 'Usulingizga shubha qilish niyatim yo‘q, biroq maʼlumotlar boshqa yo‘lni ko‘rsatmoqda.' }
      ],
      tip: 'Bu iboralarni har gapga tiqishtirmang — ularni faqat nutq yoki insho burilish nuqtalarida ishlatsangiz, taʼsiri kuchli va tabiiy bo‘ladi.'
    }
  ];

  // 42 ta sinov test savoli (har bir darajadan 7 ta — A1 dan C2 gacha)
  const QUIZ_QUESTIONS = [
    // A1 (7)
    {
      id: 'q-a1-1',
      level: 'A1',
      ruleId: 'a1-to-be',
      topic: 'Verb "To Be"',
      question: 'My sister and I ___ in the same English class this semester.',
      options: ['am', 'is', 'are', 'be'],
      correctIndex: 2,
      explanation: 'Ega "My sister and I" (biz = we, ko‘plik) bo‘lgani uchun "are" ishlatiladi.'
    },
    {
      id: 'q-a1-2',
      level: 'A1',
      ruleId: 'a1-pronouns',
      topic: 'Egalik olmoshlari',
      question: 'Excuse me, is this green umbrella ___?',
      options: ['your', 'yours', 'you', 'ourselves'],
      correctIndex: 1,
      explanation: 'Gap oxirida otsiz yakka o‘zi kelgani uchun egalik sifati ("your") emas, egalik olmoshi ("yours") qo‘yiladi.'
    },
    {
      id: 'q-a1-3',
      level: 'A1',
      ruleId: 'a1-articles-plurals',
      topic: 'Artikllar (a / an / the)',
      question: 'He waited for ___ hour near ___ university entrance.',
      options: ['a / an', 'an / a', 'an / an', 'a / the'],
      correctIndex: 1,
      explanation: 'Artikl harfga emas, tovushga qarab qo‘yiladi: "hour" [auə] unli tovush bilan boshlanadi (an hour), "university" [juː...] esa "y" undosh tovushi bilan boshlanadi (a university).'
    },
    {
      id: 'q-a1-4',
      level: 'A1',
      ruleId: 'a1-there-is-are',
      topic: 'There is / There are',
      question: '___ any clean glasses in the cupboard?',
      options: ['Is there', 'Are there', 'There are', 'Have there'],
      correctIndex: 1,
      explanation: '"Glasses" ko‘plik ot bo‘lgani uchun so‘roq gapda "Are there...?" ishlatiladi.'
    },
    {
      id: 'q-a1-5',
      level: 'A1',
      ruleId: 'a1-present-simple',
      topic: 'Present Simple',
      question: 'Where ___ your brother usually ___ on weekends?',
      options: ['do / works', 'does / work', 'does / works', 'is / work'],
      correctIndex: 1,
      explanation: 'Present Simple so‘roq gapida "your brother" (he) uchun "does" qo‘yiladi, asosiy feʼl esa "-s" siz V1 shaklida (work) qoladi.'
    },
    {
      id: 'q-a1-6',
      level: 'A1',
      ruleId: 'a1-present-continuous',
      topic: 'Present Continuous vs State Verbs',
      question: 'Listen! Someone ___ at the door, and I ___ who it is.',
      options: ['knocks / am knowing', 'is knocking / know', 'knocking / know', 'is knocking / am knowing'],
      correctIndex: 1,
      explanation: 'Hozir bo‘layotgan harakat uchun "is knocking" (Present Continuous), lekin "know" holat feʼli bo‘lgani uchun Present Simple ("know") ishlatiladi.'
    },
    {
      id: 'q-a1-7',
      level: 'A1',
      ruleId: 'a1-past-simple',
      topic: 'Past Simple',
      question: 'Did they ___ the train yesterday morning?',
      options: ['caught', 'catching', 'catch', 'catches'],
      correctIndex: 2,
      explanation: '"Did" yordamchi feʼli kelgan so‘roq va inkor gaplarda asosiy feʼl V1 (catch) shakliga qaytadi.'
    },

    // A2 (7)
    {
      id: 'q-a2-1',
      level: 'A2',
      ruleId: 'a2-past-continuous',
      topic: 'Past Continuous & when/while',
      question: 'While I ___ dinner, my friend knocked on the door.',
      options: ['cooked', 'was cooking', 'am cooking', 'cook'],
      correctIndex: 1,
      explanation: 'Fon bo‘lib davom etib turgan o‘tgan harakat ("while" bilan) Past Continuous ("was cooking") shaklida keladi.'
    },
    {
      id: 'q-a2-2',
      level: 'A2',
      ruleId: 'a2-future-basics',
      topic: 'Going to vs Will',
      question: 'Look at those dark clouds! It ___ soon.',
      options: ['will raining', 'is going to rain', 'rains', 'going to rain'],
      correctIndex: 1,
      explanation: 'Hozir ko‘rinib turgan aniq alomatga (qora bulutlarga) asoslangan bashorat uchun "be going to" ishlatiladi.'
    },
    {
      id: 'q-a2-3',
      level: 'A2',
      ruleId: 'a2-present-perfect',
      topic: 'Present Perfect',
      question: 'Have you ___ visited the Registan Square? — No, I haven‘t been there ___.',
      options: ['never / already', 'ever / yet', 'just / ever', 'yet / never'],
      correctIndex: 1,
      explanation: 'Tajriba so‘rashda "ever" (qachondir), inkor gap oxirida esa "yet" (hali) ishlatiladi.'
    },
    {
      id: 'q-a2-4',
      level: 'A2',
      ruleId: 'a2-comparatives',
      topic: 'Sifat darajalari',
      question: 'This route is ___ than the highway, so we can arrive earlier.',
      options: ['more short', 'shorter', 'the shortest', 'short'],
      correctIndex: 1,
      explanation: '"Short" bir bo‘g‘inli sifat bo‘lgani uchun qiyosiy darajada "-er" qo‘shiladi: "shorter than".'
    },
    {
      id: 'q-a2-5',
      level: 'A2',
      ruleId: 'a2-quantifiers',
      topic: 'Miqdor so‘zlari',
      question: 'We don‘t have ___ information yet, only ___ details.',
      options: ['many / a little', 'much / a few', 'a few / much', 'many / a few'],
      correctIndex: 1,
      explanation: '"Information" sanalmaydigan ot (much), "details" esa sanaladigan ko‘plik ot (a few) bilan keladi.'
    },
    {
      id: 'q-a2-6',
      level: 'A2',
      ruleId: 'a2-modals-obligation',
      topic: 'Mustn‘t vs Don‘t have to',
      question: 'Entrance to the museum is free on Sundays, so you ___ buy a ticket.',
      options: ['mustn‘t', 'don‘t have to', 'shouldn‘t to', 'haven‘t to'],
      correctIndex: 1,
      explanation: 'Kirish bepul bo‘lsa, chipta olish TAQIQLANMAGAN, shunchaki SHART EMAS — shuning uchun "don‘t have to" to‘g‘ri.'
    },
    {
      id: 'q-a2-7',
      level: 'A2',
      ruleId: 'a2-gerund-infinitive',
      topic: 'V-ing vs to + V1',
      question: 'She suggested ___ early and promised ___ us at the gate.',
      options: ['to leave / meeting', 'leaving / to meet', 'leaving / meeting', 'to leave / to meet'],
      correctIndex: 1,
      explanation: '"Suggest" feʼlidan keyin V-ing ("leaving"), "promise" feʼlidan keyin esa "to + V1" ("to meet") keladi.'
    },

    // B1 (7)
    {
      id: 'q-b1-1',
      level: 'B1',
      ruleId: 'b1-perfect-vs-past',
      topic: 'Perfect vs Past Simple',
      question: 'How long ___ you ___ in this company before moving to Tashkent? — I moved in 2021.',
      options: ['have / worked', 'did / work', 'have / been working', 'were / worked'],
      correctIndex: 1,
      explanation: 'Gap tugagan o‘tmish (2021-yilga ko‘chishdan oldingi tugagan davr) haqida bo‘lgani uchun Past Simple ("did ... work") ishlatiladi.'
    },
    {
      id: 'q-b1-2',
      level: 'B1',
      ruleId: 'b1-used-to',
      topic: 'Used to / Be used to',
      question: 'At first the night shift felt strange, but now he is used to ___ at night.',
      options: ['work', 'worked', 'working', 'works'],
      correctIndex: 2,
      explanation: '"Be used to" iborasidagi "to" predlog bo‘lgani uchun undan keyin ot yoki V-ing ("working") keladi.'
    },
    {
      id: 'q-b1-3',
      level: 'B1',
      ruleId: 'b1-passive-basic',
      topic: 'Passive Voice',
      question: 'The new metro line ___ by the end of last year.',
      options: ['opened', 'was opened', 'has opened', 'is opened'],
      correctIndex: 1,
      explanation: 'Metro yo‘li o‘zini-o‘zi ochmaydi (majhul nisbat) va "last year" aniq o‘tgan zamon bo‘lgani uchun "was opened" to‘g‘ri.'
    },
    {
      id: 'q-b1-4',
      level: 'B1',
      ruleId: 'b1-conditionals',
      topic: 'First & Second Conditional',
      question: 'If I ___ his number, I would call him right now.',
      options: ['know', 'will know', 'knew', 'would know'],
      correctIndex: 2,
      explanation: 'Hozirgi noreal vaziyat (Second Conditional: "...would call right now") da "if" qismi Past Simple ("knew") bo‘ladi.'
    },
    {
      id: 'q-b1-5',
      level: 'B1',
      ruleId: 'b1-relative-clauses',
      topic: 'Relative Clauses',
      question: 'That is the engineer ___ design won the national award.',
      options: ['who', 'which', 'whose', 'where'],
      correctIndex: 2,
      explanation: '"Muhandisning dizayni" — egalik munosabatini bildirish uchun "whose" ishlatiladi.'
    },
    {
      id: 'q-b1-6',
      level: 'B1',
      ruleId: 'b1-modals-deduction',
      topic: 'Taxmin modallari',
      question: 'All the lights are off and the car is gone. They ___ be at home.',
      options: ['mustn‘t', 'can‘t', 'don‘t have to', 'shouldn‘t'],
      correctIndex: 1,
      explanation: 'Dalillarga asoslanib "bo‘lishi mumkin emas" degan mantiqiy inkor xulosada "mustn‘t" emas, "can‘t" ishlatiladi.'
    },
    {
      id: 'q-b1-7',
      level: 'B1',
      ruleId: 'b1-connectors',
      topic: 'Although vs Despite',
      question: '___ the heavy rain, the outdoor concert continued without delay.',
      options: ['Although', 'Even though', 'Despite', 'However'],
      correctIndex: 2,
      explanation: '"The heavy rain" — gap emas, ot birikmasi; ot birikmasi oldidan esa "Despite" (of siz!) qo‘yiladi.'
    },

    // B2 (7)
    {
      id: 'q-b2-1',
      level: 'B2',
      ruleId: 'b2-past-perfect',
      topic: 'Past Perfect Continuous',
      question: 'Her eyes were red because she ___ for hours before the call.',
      options: ['had been crying', 'has been crying', 'cried', 'was crying'],
      correctIndex: 0,
      explanation: 'O‘tmishdagi holat ("eyes were red") dan oldin davom etgan harakat sababi Past Perfect Continuous ("had been crying") bilan beriladi.'
    },
    {
      id: 'q-b2-2',
      level: 'B2',
      ruleId: 'b2-future-advanced',
      topic: 'Future Perfect',
      question: 'By next September, I ___ all six grammar levels on this app.',
      options: ['will complete', 'will be completing', 'will have completed', 'am completing'],
      correctIndex: 2,
      explanation: '"By + kelajak vaqti" (By next September) o‘sha muddatgacha ish tugab bo‘lishini bildiradi, shuning uchun Future Perfect ("will have completed") to‘g‘ri.'
    },
    {
      id: 'q-b2-3',
      level: 'B2',
      ruleId: 'b2-third-mixed-cond',
      topic: 'Mixed Conditional',
      question: 'If he had taken that scholarship two years ago, he ___ in London today.',
      options: ['would have lived', 'would be living', 'had lived', 'lived'],
      correctIndex: 1,
      explanation: 'O‘tmishdagi shart ("had taken") va hozirgi natija ("today") bog‘langanda Mixed Conditional — "would + V1 / would be living" ishlatiladi.'
    },
    {
      id: 'q-b2-4',
      level: 'B2',
      ruleId: 'b2-wish-unreal',
      topic: 'Wish / If only',
      question: 'I wish I ___ so fast during yesterday‘s presentation.',
      options: ['didn‘t speak', 'wouldn‘t speak', 'hadn‘t spoken', 'haven‘t spoken'],
      correctIndex: 2,
      explanation: 'O‘tmishdagi ("yesterday") amalga oshib bo‘lgan ishdan afsuslanishda "wish + Past Perfect (hadn‘t spoken)" qo‘llanadi.'
    },
    {
      id: 'q-b2-5',
      level: 'B2',
      ruleId: 'b2-past-modals',
      topic: 'O‘tmish modallari',
      question: 'You ___ a new charger — I already had a spare one in my bag.',
      options: ['mustn‘t have bought', 'needn‘t have bought', 'can‘t have bought', 'shouldn‘t buy'],
      correctIndex: 1,
      explanation: 'Bajarilgan, lekin aslida keraksiz bo‘lgan ishni aytish uchun "needn‘t have + V3" ishlatiladi.'
    },
    {
      id: 'q-b2-6',
      level: 'B2',
      ruleId: 'b2-causative-reporting',
      topic: 'Causative',
      question: 'We are going to ___ our office windows ___ next week.',
      options: ['have / replacing', 'have / replaced', 'get / to replace', 'make / replaced'],
      correctIndex: 1,
      explanation: 'Birovga xizmat bajartirish qolipi: "have/get + Object + V3" ("have our office windows replaced").'
    },
    {
      id: 'q-b2-7',
      level: 'B2',
      ruleId: 'b2-gerund-meaning',
      topic: 'Gerund vs Infinitive (Maʼno)',
      question: 'Remember ___ the lights before you lock the studio.',
      options: ['turning off', 'to turn off', 'turned off', 'turn off'],
      correctIndex: 1,
      explanation: 'Hali bajarilmagan vazifani esdan chiqarmaslik maʼnosida "remember + to + V1" ("to turn off") keladi.'
    },

    // C1 (7)
    {
      id: 'q-c1-1',
      level: 'C1',
      ruleId: 'c1-inversion',
      topic: 'Negative Inversion',
      question: 'Not until the final audit ___ the missing transactions.',
      options: ['they discovered', 'did they discover', 'discovered they', 'had they discover'],
      correctIndex: 1,
      explanation: '"Not until + vaqt iborasi" gap boshiga chiqqanda asosiy gapda savol kabi inversiya qilinadi: "did they discover".'
    },
    {
      id: 'q-c1-2',
      level: 'C1',
      ruleId: 'c1-cleft-sentences',
      topic: 'Cleft Sentences',
      question: 'What the team really needs right now ___ clear priorities.',
      options: ['are', 'is', 'were', 'to be'],
      correctIndex: 1,
      explanation: '"What + clause" ega bo‘lib kelganda ko‘pincha birlik ("is") bilan keladi (ayniqsa hozirgi holatda izohlovchi sifatida "is" standart).'
    },
    {
      id: 'q-c1-3',
      level: 'C1',
      ruleId: 'c1-conditional-inversion',
      topic: 'Shart gap inversiyasi',
      question: '___ earlier, we could have avoided the supply shortage.',
      options: ['If we acted', 'Had we acted', 'Were we acted', 'Should we acted'],
      correctIndex: 1,
      explanation: '3-tur shart gapda ("could have avoided") inversiya "Had + Subject + V3" ("Had we acted") bilan yasaladi.'
    },
    {
      id: 'q-c1-4',
      level: 'C1',
      ruleId: 'c1-subjunctive',
      topic: 'Subjunctive Mood',
      question: 'The regulations demand that every new contract ___ signed in duplicate.',
      options: ['is', 'will be', 'be', 'was'],
      correctIndex: 2,
      explanation: '"Demand that" dan keyin rasmiy subjunctive shaklida shaxs va zamondan qatʼi nazar sof "be" ishlatiladi.'
    },
    {
      id: 'q-c1-5',
      level: 'C1',
      ruleId: 'c1-ellipsis-substitution',
      topic: 'Substitution',
      question: 'Will the meeting run past six? — I ___, because everyone has another call.',
      options: ['hope not', 'don‘t hope so', 'not hope', 'hope no'],
      correctIndex: 0,
      explanation: '"Hope" feʼlining inkor qisqa javobi "I hope not" bo‘ladi ("I don‘t hope so" xato).'
    },
    {
      id: 'q-c1-6',
      level: 'C1',
      ruleId: 'c1-discourse-markers',
      topic: 'Akademik bog‘lovchilar',
      question: 'The pilot phase delivered encouraging results, ___ on a modest scale.',
      options: ['nevertheless', 'albeit', 'thereby', 'whereas'],
      correctIndex: 1,
      explanation: 'To‘liq gap emas, faqat qisqa ibora ("on a modest scale") oldidan "garchi ... bo‘lsa-da" maʼnosida "albeit" keladi.'
    },
    {
      id: 'q-c1-7',
      level: 'C1',
      ruleId: 'c1-hedging',
      topic: 'Hedging',
      question: 'The revised curriculum appears ___ student retention significantly.',
      options: ['to have improved', 'that it improved', 'improving', 'improved'],
      correctIndex: 0,
      explanation: '"Appear" feʼlidan keyin o‘tmishdagi natijani mulohazali bildirish uchun Perfect Infinitive ("to have improved") ishlatiladi.'
    },

    // C2 (7)
    {
      id: 'q-c2-1',
      level: 'C2',
      ruleId: 'c2-fronting',
      topic: 'Fronting',
      question: '___, he refused to compromise on the accuracy of the translation.',
      options: ['Although tired he was', 'Tired though he was', 'Though tired was he', 'As tired he was'],
      correctIndex: 1,
      explanation: 'Ziddiyatli fronting qolipi: "Sifat + though/as + ega + feʼl" ("Tired though he was").'
    },
    {
      id: 'q-c2-2',
      level: 'C2',
      ruleId: 'c2-absolute-nominal',
      topic: 'Absolute Constructions',
      question: '___, the summit should open on schedule tomorrow morning.',
      options: ['If weather will permit', 'Weather permitting', 'Permitted weather', 'To permit weather'],
      correctIndex: 1,
      explanation: 'Ikki qismning egasi turlicha bo‘lganda "Noun + V-ing" ("Weather permitting") absolute iborasi qo‘llanadi.'
    },
    {
      id: 'q-c2-3',
      level: 'C2',
      ruleId: 'c2-nuanced-modals',
      topic: 'Nozik modallar',
      question: 'Since the bus has already left, we ___ walk to the next station.',
      options: ['might well', 'might as well', 'dare to', 'shall have to'],
      correctIndex: 1,
      explanation: '"Boshqa iloj yo‘qligi uchun shunday qilaylik" maʼnosida "might as well" ishlatiladi.'
    },
    {
      id: 'q-c2-4',
      level: 'C2',
      ruleId: 'c2-register-precision',
      topic: 'Preposition Fronting',
      question: 'This is the criterion ___ every candidate‘s portfolio will be evaluated.',
      options: ['by that', 'upon which', 'with who', 'on what'],
      correctIndex: 1,
      explanation: 'Rasmiy uslubda predlog nisbiy olmosh oldiga chiqqanda "that" emas, faqat "which" (yoki odamga "whom") keladi: "upon which".'
    },
    {
      id: 'q-c2-5',
      level: 'C2',
      ruleId: 'c2-correlative-inversion',
      topic: 'Korrelyativ inversiya',
      question: 'No sooner had the update rolled out ___ users praised its speed.',
      options: ['when', 'then', 'than', 'that'],
      correctIndex: 2,
      explanation: '"No sooner..." qiyosiy daraja bo‘lgani uchun har doim "than" bilan juftlashadi ("No sooner... than...").'
    },
    {
      id: 'q-c2-6',
      level: 'C2',
      ruleId: 'c2-correlative-inversion',
      topic: 'Scarcely / Hardly',
      question: 'Scarcely ___ the gate when the rain started pouring.',
      options: ['we had reached', 'had we reached', 'did we reach than', 'we reached'],
      correctIndex: 1,
      explanation: '"Scarcely" gap boshida inversiya ("had we reached") talab qiladi va "when" bilan bog‘lanadi.'
    },
    {
      id: 'q-c2-7',
      level: 'C2',
      ruleId: 'c2-rhetorical-grammar',
      topic: 'Ritorik iboralar',
      question: '___, the evidence points to a different conclusion from what was initially assumed.',
      options: ['Be that as it may', 'Be it as that may', 'As may be that', 'So be it as may'],
      correctIndex: 0,
      explanation: '"Nima bo‘lganda ham / avvalgi gap to‘g‘ri bo‘lsin-bo‘lmasin" maʼnosidagi turg‘un subjunctive ibora: "Be that as it may".'
    },
    {
      id: 'q-a1-8',
      level: 'A1',
      ruleId: 'a1-can-imperatives',
      topic: 'Can / Imperatives',
      question: '___ the window, please — it is very hot in this room.',
      options: ['Opens', 'Opening', 'Open', 'To open'],
      correctIndex: 2,
      explanation: 'Buyruq va iltimos gaplar feʼlning asosiy (infinitiv, "to" siz) shakli bilan boshlanadi: "Open the window, please".'
    },
    {
      id: 'q-a2-8',
      level: 'A2',
      ruleId: 'a2-prepositions-adverbs',
      topic: 'Vaqt predloglari',
      question: 'Our English club usually meets ___ Friday evening ___ 6 p.m.',
      options: ['in / at', 'on / at', 'at / on', 'on / in'],
      correctIndex: 1,
      explanation: 'Hafta kunlari bilan "on" (on Friday evening), aniq soat bilan esa "at" (at 6 p.m.) ishlatiladi.'
    },
    {
      id: 'q-b1-8',
      level: 'B1',
      ruleId: 'b1-reported-speech',
      topic: 'Reported Speech',
      question: 'Direct: "I am tired," she said. Reported: She said that she ___ tired.',
      options: ['is', 'was', 'has been', 'will be'],
      correctIndex: 1,
      explanation: 'O‘tgan zamondagi "said" dan keyin zamon bir qadam orqaga suriladi: "am" -> "was".'
    },
    {
      id: 'q-b2-8',
      level: 'B2',
      ruleId: 'b2-participle-clauses',
      topic: 'Participle Clauses',
      question: '___ the report twice, he finally spotted the tiny calculation mistake.',
      options: ['Read', 'Having read', 'To read', 'Being read'],
      correctIndex: 1,
      explanation: 'Birinchi harakat ikkinchisidan oldin tugaganini taʼkidlash uchun "Having + V3" (Having read) ishlatiladi.'
    }
  ];

  // Foydalanuvchi keyinchalik o‘z Vercel api/ai.mjs yoki bot server manzilini shu yerga qo‘yadi.
  // MUHIM: API kalit (AI_API_KEY) yoki bot tokenni bu faylga HECH QACHON yozmang!
  const AI_CONFIG = {
    endpoint: '/api/ai',
    timeoutMs: 22000,
    maxChars: 3500
  };

  // A1–C2 AI Writing Lab mavzulari (12 ta real hayotiy va imtihon prompti)
  const WRITING_PROMPTS = [
    {
      id: 'w-a1-1',
      level: 'A1',
      title: 'My daily routine',
      uzHint: 'Ertalabdan kechgacha nima qilishingizni oddiy gaplarda yozing (Present Simple).',
      targetWords: 45,
      focus: 'Present Simple, am/is/are, time prepositions (at/in/on)'
    },
    {
      id: 'w-a1-2',
      level: 'A1',
      title: 'My family and home',
      uzHint: 'Oilangiz aʼzolari va yashash joyingiz haqida 4–6 ta sodda gap tuzing.',
      targetWords: 45,
      focus: 'There is/are, pronouns, articles (a/an/the)'
    },
    {
      id: 'w-a2-1',
      level: 'A2',
      title: 'My last weekend',
      uzHint: 'O‘tgan dam olish kuningiz qanday o‘tganini va eng yoqqan paytni tasvirlang.',
      targetWords: 65,
      focus: 'Past Simple, linkers (first, then, finally, because)'
    },
    {
      id: 'w-a2-2',
      level: 'A2',
      title: 'Comparing two cities',
      uzHint: 'Ikki shaharni ob-havo, narx va qulaylik jihatidan solishtiring.',
      targetWords: 65,
      focus: 'Comparatives & superlatives (bigger, more peaceful)'
    },
    {
      id: 'w-b1-1',
      level: 'B1',
      title: 'Online vs classroom learning',
      uzHint: 'Onlayn va jonli darsning 1 ta foydasi hamda 1 ta kamchiligini yozib, xulosa bering.',
      targetWords: 90,
      focus: 'Present Perfect, modal verbs, contrast (however, although)'
    },
    {
      id: 'w-b1-2',
      level: 'B1',
      title: 'Advice for a new student',
      uzHint: 'Ingliz tilini endi boshlagan do‘stingizga amaliy maslahat xati yozing.',
      targetWords: 90,
      focus: 'First Conditional, should/must, gerunds'
    },
    {
      id: 'w-b2-1',
      level: 'B2',
      title: 'Should remote work stay?',
      uzHint: 'Masofaviy ishning samaradorlik va ijtimoiy hayotga taʼsirini tahlil qiling.',
      targetWords: 120,
      focus: 'Second Conditional, Passive Voice, complex linkers'
    },
    {
      id: 'w-b2-2',
      level: 'B2',
      title: 'A decision I wish I changed',
      uzHint: 'O‘tmishdagi bir qaror va hozir undan qanday saboq olganingizni yozing.',
      targetWords: 120,
      focus: 'Third Conditional, wish/if only, past modals'
    },
    {
      id: 'w-c1-1',
      level: 'C1',
      title: 'Technology and attention span',
      uzHint: 'Qisqa videolar va bildirishnomalar chuqur fikrlashga qanday taʼsir qiladi? Akademik fikr yozing.',
      targetWords: 150,
      focus: 'Inversion, hedging (appears to, arguably), nominalisation'
    },
    {
      id: 'w-c1-2',
      level: 'C1',
      title: 'Formal proposal for green transport',
      uzHint: 'Shaharda velosiped va jamoat transportini rivojlantirish bo‘yicha rasmiy taklif yozing.',
      targetWords: 150,
      focus: 'Subjunctive, formal connectors, cleft sentences'
    },
    {
      id: 'w-c2-1',
      level: 'C2',
      title: 'Progress without preservation?',
      uzHint: 'Tezkor urbanizatsiya madaniy merosni yo‘qotmasligi uchun muvozanat qanday bo‘lishi kerak?',
      targetWords: 170,
      focus: 'Correlative inversion, nuanced modals, rhetorical framing'
    },
    {
      id: 'w-c2-2',
      level: 'C2',
      title: 'The paradox of choice',
      uzHint: 'Tanlov ko‘pligi erkinlik beradimi yoki qaror charchog‘ini kuchaytiradimi? Esseni yozing.',
      targetWords: 170,
      focus: 'Preposition fronting, emphatic register, cohesive flow'
    }
  ];

  // A1–C2 AI Speaking Studio mavzulari (12 ta amaliy va IELTS/CEFR uslubidagi prompt)
  const SPEAKING_PROMPTS = [
    {
      id: 'sp-a1-1',
      level: 'A1',
      title: 'Introduce yourself',
      uzHint: 'Ismingiz, shahringiz, kasbingiz va bo‘sh vaqtingizdagi mashg‘ulotingizni sodda gaplarda ayting.',
      prepSec: 15,
      speakSec: 45,
      targetWords: 45,
      focus: 'am/is/are, Present Simple, basic prepositions',
      sampleOpener: 'Hello, my name is... I live in... In my free time, I usually...'
    },
    {
      id: 'sp-a1-2',
      level: 'A1',
      title: 'Describe your room',
      uzHint: 'Xonangizda nimalar borligi va ular qayerda joylashganini tasvirlab bering.',
      prepSec: 15,
      speakSec: 45,
      targetWords: 45,
      focus: 'There is/are, articles (a/an/the), in/on/next to',
      sampleOpener: 'My room is small but comfortable. There is a bed next to...'
    },
    {
      id: 'sp-a2-1',
      level: 'A2',
      title: 'A memorable trip or weekend',
      uzHint: 'Oxirgi borgan joyingiz yoki dam olish kuningiz qanday o‘tganini hikoya qiling.',
      prepSec: 20,
      speakSec: 60,
      targetWords: 65,
      focus: 'Past Simple, sequence words (first, then, finally)',
      sampleOpener: 'Last weekend, I went to... First, we... The best part was...'
    },
    {
      id: 'sp-a2-2',
      level: 'A2',
      title: 'Your favourite food or café',
      uzHint: 'Sevimli taomingizni yoki qahvaxonangizni boshqalari bilan solishtiring va nega yoqishini ayting.',
      prepSec: 20,
      speakSec: 60,
      targetWords: 65,
      focus: 'Comparatives, because/so, countable & uncountable nouns',
      sampleOpener: 'My favourite food is... I prefer it because it is tastier than...'
    },
    {
      id: 'sp-b1-1',
      level: 'B1',
      title: 'Learning a skill online',
      uzHint: 'Yaqinda onlayn o‘rgangan ko‘nikmangiz va duch kelgan qiyinchiliklaringiz haqida gapiring.',
      prepSec: 30,
      speakSec: 90,
      targetWords: 95,
      focus: 'Present Perfect, modal verbs (should/can), however/although',
      sampleOpener: 'Recently, I have been learning... Although it was difficult at first...'
    },
    {
      id: 'sp-b1-2',
      level: 'B1',
      title: 'A person you admire',
      uzHint: 'Siz hurmat qiladigan inson kim, u nima qilgan va undan nima o‘rgangansiz?',
      prepSec: 30,
      speakSec: 90,
      targetWords: 95,
      focus: 'Relative clauses (who/which), used to, linking expressions',
      sampleOpener: 'Someone I truly admire is... What makes them special is that...'
    },
    {
      id: 'sp-b2-1',
      level: 'B2',
      title: 'Technology in everyday life',
      uzHint: 'Smartfon va sunʼiy intellekt hayotimizni osonlashtirdimi yoki chalg‘itmoqdami? Ikkala tomonni ayting.',
      prepSec: 30,
      speakSec: 120,
      targetWords: 130,
      focus: 'Second Conditional, Passive Voice, balanced arguments',
      sampleOpener: 'On the one hand, modern technology has made... On the other hand...'
    },
    {
      id: 'sp-b2-2',
      level: 'B2',
      title: 'Work-life balance in cities',
      uzHint: 'Katta shaharlarda ish va dam olish muvozanatini saqlash uchun nimalar qilish kerak?',
      prepSec: 30,
      speakSec: 120,
      targetWords: 130,
      focus: 'Modal deductions, participle clauses, discourse markers',
      sampleOpener: 'Maintaining a healthy balance can be tough... Having worked in...'
    },
    {
      id: 'sp-c1-1',
      level: 'C1',
      title: 'Should universities remain free?',
      uzHint: 'Oliy taʼlimni moliyalashtirish borasida muvozanatli va asosli nutq so‘zlang.',
      prepSec: 30,
      speakSec: 120,
      targetWords: 150,
      focus: 'Hedging (arguably, tends to), inversion, formal signposting',
      sampleOpener: 'Whether higher education should be fully subsidised is arguably...'
    },
    {
      id: 'sp-c1-2',
      level: 'C1',
      title: 'Adapting to rapid change',
      uzHint: 'Kasblar tez o‘zgarayotgan davrda moslashuvchanlik nega muhimligini misollar bilan tushuntiring.',
      prepSec: 30,
      speakSec: 120,
      targetWords: 150,
      focus: 'Cleft sentences (What matters is...), subjunctive, nuance',
      sampleOpener: 'What strikes me most about modern careers is how quickly...'
    },
    {
      id: 'sp-c2-1',
      level: 'C2',
      title: 'Tradition vs global culture',
      uzHint: 'Globallashuv milliy o‘zlikni boyitadimi yoki tekislab yuboradimi? Ritorik va teran javob bering.',
      prepSec: 30,
      speakSec: 120,
      targetWords: 170,
      focus: 'Correlative inversion, rhetorical framing, idiomatic precision',
      sampleOpener: 'Not only does globalisation connect distant societies, it also...'
    },
    {
      id: 'sp-c2-2',
      level: 'C2',
      title: 'The ethics of automation',
      uzHint: 'Avtomatlashtirish keltirib chiqaradigan ijtimoiy masʼuliyat haqida qisqa maʼruza qiling.',
      prepSec: 30,
      speakSec: 120,
      targetWords: 170,
      focus: 'Emphatic register, nuanced concessions, cohesive flow',
      sampleOpener: 'Compelling though the efficiency gains may be, we ought to...'
    }
  ];

  // Har bir darajadan 2 tadan savol olib, 12 savolli A1-C2 umumiy sinov testini tuzadi
  function getQuizQuestions(scopeKey) {
    if (scopeKey && scopeKey !== 'ALL') {
      return QUIZ_QUESTIONS.filter(function (q) {
        return q.level === scopeKey;
      });
    }
    const general = [];
    LEVELS.forEach(function (lvl) {
      const pool = QUIZ_QUESTIONS.filter(function (q) {
        return q.level === lvl.id;
      });
      // Tanlab olingan 2 ta savol (deterministic & balanced per level)
      if (pool.length >= 2) {
        general.push(pool[0], pool[Math.min(3, pool.length - 1)]);
      } else {
        pool.forEach(function (item) {
          general.push(item);
        });
      }
    });
    return general;
  }

  function getQuizQuestionById(questionId) {
    return QUIZ_QUESTIONS.find(function (q) { return q.id === questionId; }) || null;
  }

  function getQuizQuestionByRuleId(ruleId) {
    return QUIZ_QUESTIONS.find(function (q) { return q.ruleId === ruleId; }) || null;
  }

  function getWritingPromptsByLevel(levelId) {
    if (!levelId || levelId === 'ALL') return WRITING_PROMPTS.slice();
    return WRITING_PROMPTS.filter(function (p) { return p.level === levelId; });
  }

  function getSpeakingPromptsByLevel(levelId) {
    if (!levelId || levelId === 'ALL') return SPEAKING_PROMPTS.slice();
    return SPEAKING_PROMPTS.filter(function (p) { return p.level === levelId; });
  }

  function getLevelById(levelId) {
    return LEVELS.find(function (l) { return l.id === levelId; }) || null;
  }

  function getRuleById(ruleId) {
    return RULES.find(function (r) { return r.id === ruleId; }) || null;
  }

  function getRulesByLevel(levelId) {
    return RULES.filter(function (r) { return r.level === levelId; });
  }

  App.data = {
    TEXTS: {
      appTitle: 'GRAMMA',
      appSubtitle: 'A1 dan C2 gacha barcha qoidalar, testlar, yozish va nutq studiyasi',
      generalQuizLabel: 'Umumiy sinov testi (A1–C2)'
    },
    AI_CONFIG: AI_CONFIG,
    LEVELS: LEVELS,
    RULES: RULES,
    QUIZ_QUESTIONS: QUIZ_QUESTIONS,
    WRITING_PROMPTS: WRITING_PROMPTS,
    SPEAKING_PROMPTS: SPEAKING_PROMPTS,
    getLevelById: getLevelById,
    getRuleById: getRuleById,
    getRulesByLevel: getRulesByLevel,
    getQuizQuestions: getQuizQuestions,
    getQuizQuestionById: getQuizQuestionById,
    getQuizQuestionByRuleId: getQuizQuestionByRuleId,
    getWritingPromptsByLevel: getWritingPromptsByLevel,
    getSpeakingPromptsByLevel: getSpeakingPromptsByLevel
  };
})(window);
