export type LegalLocale = 'ru' | 'en' | 'ka';

export interface LegalSection {
  heading: string;
  paragraphs: string[];
  list?: string[];
}

export interface LegalDocument {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}

const contact = {
  ru: ['Telegram: @tirvy', 'Email: 8tirvy@gmail.com'],
  en: ['Telegram: @tirvy', 'Email: 8tirvy@gmail.com'],
  ka: ['Telegram: @tirvy', 'ელფოსტა: 8tirvy@gmail.com'],
};

const privacy: Record<LegalLocale, LegalDocument> = {
  ru: {
    title: 'Политика конфиденциальности',
    updated: 'Обновлено: 11 декабря 2026 г.',
    intro: 'Cartonis — платформа для организации настольных встреч и управления коллекциями игр. Мы собираем только те данные, которые нужны для работы сервиса, и не продаём их третьим лицам.',
    sections: [
      {
        heading: 'Какие данные мы собираем',
        paragraphs: [
          'Данные аккаунта: имя, имя пользователя и фото профиля, которые вы передаёте при входе через Telegram, либо адрес электронной почты при входе по email и паролю.',
          'Данные клуба и активности: членство в клубах, роли, посещаемость встреч, записи гостей, комментарии, расписания и таблицы.',
          'Данные коллекции: игры, которые вы добавляете в коллекцию клуба, включая названия и изображения, полученные из открытых источников BoardGameGeek и Tesera.',
          'Технические данные: необходимые cookies, идентификатор сессии и сведения об устройстве, нужные для безопасной работы сайта.',
        ],
      },
      {
        heading: 'Зачем мы обрабатываем данные',
        paragraphs: [
          'Чтобы предоставлять функции сервиса: вход, клубы, встречи, коллекции, расписания и уведомления.',
          'Чтобы обеспечивать безопасность, предотвращать злоупотребления и устранять ошибки.',
          'Чтобы улучшать сервис на основе обезличенной статистики использования — только при вашем согласии на дополнительные cookies.',
        ],
      },
      {
        heading: 'Cookies',
        paragraphs: [
          'Обязательные cookies нужны для входа и базовой работы сайта; их нельзя отключить.',
          'Дополнительные cookies помогают понимать, как используется сайт. Вы можете отключить их в настройках cookies или отказаться при первом посещении.',
        ],
      },
      {
        heading: 'Где хранятся данные и кто имеет доступ',
        paragraphs: [
          'Данные хранятся на серверах, доступ к которым ограничен администрацией сервиса.',
          'Администраторы вашего клуба видят данные, необходимые для организации встреч: имя, фото, комментарии и записи гостей.',
          'Мы не передаём персональные данные третьим лицам, кроме случаев, предусмотренных законом.',
        ],
      },
      {
        heading: 'Сторонние сервисы',
        paragraphs: [
          'Вход через Telegram обрабатывается Telegram в соответствии с его политикой конфиденциальности.',
          'Информация об играх может запрашиваться у BoardGameGeek и Tesera; им передаётся только поисковый запрос, без ваших персональных данных.',
          'Уведомления отправляются через Telegram.',
        ],
      },
      {
        heading: 'Сроки хранения и удаление',
        paragraphs: [
          'Данные хранятся, пока существует ваш аккаунт или пока они нужны для работы клуба.',
          'Вы можете запросить удаление аккаунта и связанных данных, написав нам по контактам ниже.',
        ],
      },
      {
        heading: 'Ваши права',
        paragraphs: [
          'Вы можете запросить доступ к своим данным, их исправление или удаление.',
          'Вы можете отозвать согласие на дополнительные cookies в любой момент.',
        ],
      },
      {
        heading: 'Изменения политики',
        paragraphs: [
          'Мы можем обновлять эту политику. О существенных изменениях сообщим на сайте при следующем посещении.',
        ],
      },
      {
        heading: 'Контакты',
        paragraphs: [],
        list: contact.ru,
      },
    ],
  },
  en: {
    title: 'Privacy Policy',
    updated: 'Last updated: 11 December 2026',
    intro: 'Cartonis is a platform for organizing board game meetups and managing game collections. We collect only the data needed to run the service and do not sell it to third parties.',
    sections: [
      {
        heading: 'What data we collect',
        paragraphs: [
          'Account data: the name, username and profile photo you provide when signing in with Telegram, or your email address when signing in with email and password.',
          'Club and activity data: club membership, roles, meetup attendance, guest records, comments, schedules and tables.',
          'Collection data: games you add to a club collection, including titles and images obtained from the public BoardGameGeek and Tesera sources.',
          'Technical data: essential cookies, a session identifier and device information needed for the site to work securely.',
        ],
      },
      {
        heading: 'Why we process data',
        paragraphs: [
          'To provide the service features: sign-in, clubs, meetups, collections, schedules and notifications.',
          'To keep the service secure, prevent abuse and fix errors.',
          'To improve the service using aggregated usage statistics — only if you consent to additional cookies.',
        ],
      },
      {
        heading: 'Cookies',
        paragraphs: [
          'Essential cookies are required for sign-in and the basic operation of the site; they cannot be disabled.',
          'Additional cookies help us understand how the site is used. You can disable them in the cookie settings or decline them on your first visit.',
        ],
      },
      {
        heading: 'Where data is stored and who can access it',
        paragraphs: [
          'Data is stored on servers with access limited to the service administrators.',
          'Administrators of your club can see the data needed to organize meetups: name, photo, comments and guest records.',
          'We do not share personal data with third parties except where required by law.',
        ],
      },
      {
        heading: 'Third-party services',
        paragraphs: [
          'Sign-in with Telegram is processed by Telegram under its own privacy policy.',
          'Game information may be requested from BoardGameGeek and Tesera; only the search query is sent, without your personal data.',
          'Notifications are delivered through Telegram.',
        ],
      },
      {
        heading: 'Retention and deletion',
        paragraphs: [
          'Data is kept while your account exists or while it is needed for the club to operate.',
          'You can request deletion of your account and related data by contacting us using the details below.',
        ],
      },
      {
        heading: 'Your rights',
        paragraphs: [
          'You can request access to your data, its correction or its deletion.',
          'You can withdraw consent to additional cookies at any time.',
        ],
      },
      {
        heading: 'Changes to this policy',
        paragraphs: [
          'We may update this policy. We will announce material changes on the site on your next visit.',
        ],
      },
      {
        heading: 'Contact',
        paragraphs: [],
        list: contact.en,
      },
    ],
  },
  ka: {
    title: 'კონფიდენციალურობის პოლიტიკა',
    updated: 'განახლდა: 2026 წლის 11 დეკემბერი',
    intro: 'Cartonis არის პლატფორმა სამაგიდო თამაშების შეხვედრების ორგანიზებისა და თამაშების კოლექციების მართვისთვის. ჩვენ ვაგროვებთ მხოლოდ იმ მონაცემებს, რომლებიც საჭიროა სერვისის მუშაობისთვის და არ ვყიდით მათ მესამე მხარეებზე.',
    sections: [
      {
        heading: 'რა მონაცემებს ვაგროვებთ',
        paragraphs: [
          'ანგარიშის მონაცემები: სახელი, მომხმარებლის სახელი და პროფილის ფოტო, რომლებსაც Telegram-ით შესვლისას გადმოგვცემთ, ან ელფოსტის მისამართი ელფოსტითა და პაროლით შესვლისას.',
          'კლუბისა და აქტივობის მონაცემები: კლუბებში წევრობა, როლები, შეხვედრებზე დასწრება, სტუმრების ჩანაწერები, კომენტარები, გრაფიკები და მაგიდები.',
          'კოლექციის მონაცემები: თამაშები, რომლებსაც კლუბის კოლექციაში ამატებთ, მათ შორის სახელები და სურათები ღია წყაროებიდან BoardGameGeek და Tesera.',
          'ტექნიკური მონაცემები: აუცილებელი cookies, სესიის იდენტიფიკატორი და მოწყობილობის შესახებ ინფორმაცია, რომელიც საჭიროა საიტის უსაფრთხო მუშაობისთვის.',
        ],
      },
      {
        heading: 'რატომ ვამუშავებთ მონაცემებს',
        paragraphs: [
          'სერვისის ფუნქციების უზრუნველსაყოფად: შესვლა, კლუბები, შეხვედრები, კოლექციები, გრაფიკები და შეტყობინებები.',
          'უსაფრთხოების უზრუნველსაყოფად, ბოროტად გამოყენების თავიდან ასაცილებლად და შეცდომების გამოსასწორებლად.',
          'სერვისის გასაუმჯობესებლად გამოყენების ანონიმური სტატისტიკის საფუძველზე — მხოლოდ დამატებით cookies-ზე თქვენი თანხმობით.',
        ],
      },
      {
        heading: 'Cookies',
        paragraphs: [
          'სავალდებულო cookies საჭიროა შესვლისა და საიტის ძირითადი მუშაობისთვის; მათი გამორთვა შეუძლებელია.',
          'დამატებითი cookies გვეხმარება გავიგოთ, როგორ გამოიყენება საიტი. შეგიძლიათ გამორთოთ ისინი cookies-ის პარამეტრებში ან უარი თქვათ პირველივე ვიზიტისას.',
        ],
      },
      {
        heading: 'სად ინახება მონაცემები და ვის აქვს წვდომა',
        paragraphs: [
          'მონაცემები ინახება სერვერებზე, რომლებზეც წვდომა შეზღუდულია სერვისის ადმინისტრაციისთვის.',
          'თქვენი კლუბის ადმინისტრატორები ხედავენ შეხვედრების ორგანიზებისთვის საჭირო მონაცემებს: სახელი, ფოტო, კომენტარები და სტუმრების ჩანაწერები.',
          'ჩვენ არ გადავცემთ პირად მონაცემებს მესამე მხარეებს, გარდა კანონით გათვალისწინებული შემთხვევებისა.',
        ],
      },
      {
        heading: 'მესამე მხარის სერვისები',
        paragraphs: [
          'Telegram-ით შესვლა მუშავდება Telegram-ის მიერ მისი კონფიდენციალურობის პოლიტიკის შესაბამისად.',
          'თამაშების შესახებ ინფორმაცია შეიძლება მოითხოვოს BoardGameGeek-მა და Tesera-მ; მათ გადაეცემა მხოლოდ საძიებო მოთხოვნა, თქვენი პირადი მონაცემების გარეშე.',
          'შეტყობინებები იგზავნება Telegram-ის მეშვეობით.',
        ],
      },
      {
        heading: 'შენახვის ვადა და წაშლა',
        paragraphs: [
          'მონაცემები ინახება მანამ, სანამ არსებობს თქვენი ანგარიში ან სანამ ისინი საჭიროა კლუბის მუშაობისთვის.',
          'შეგიძლიათ მოითხოვოთ ანგარიშისა და დაკავშირებული მონაცემების წაშლა, ქვემოთ მოცემული კონტაქტებით მოგვწერეთ.',
        ],
      },
      {
        heading: 'თქვენი უფლებები',
        paragraphs: [
          'შეგიძლიათ მოითხოვოთ თქვენი მონაცემების ნახვა, შესწორება ან წაშლა.',
          'შეგიძლიათ ნებისმიერ დროს გაიწვიოთ თანხმობა დამატებით cookies-ზე.',
        ],
      },
      {
        heading: 'პოლიტიკის ცვლილებები',
        paragraphs: [
          'შესაძლებელია ამ პოლიტიკის განახლება. მნიშვნელოვან ცვლილებებზე საიტზე შეგატყობინებთ შემდეგი ვიზიტისას.',
        ],
      },
      {
        heading: 'კონტაქტი',
        paragraphs: [],
        list: contact.ka,
      },
    ],
  },
};

const terms: Record<LegalLocale, LegalDocument> = {
  ru: {
    title: 'Условия использования',
    updated: 'Обновлено: 11 декабря 2026 г.',
    intro: 'Используя Cartonis, вы соглашаетесь с этими условиями. Если вы не согласны, пожалуйста, не используйте сервис.',
    sections: [
      {
        heading: 'О сервисе',
        paragraphs: [
          'Cartonis помогает настольным клубам и игрокам организовывать встречи, вести коллекции игр, расписания и бронирования.',
          'Сервис предоставляется как есть и может меняться.',
        ],
      },
      {
        heading: 'Аккаунт',
        paragraphs: [
          'Вы отвечаете за сохранность доступа к своему аккаунту и за действия, совершённые под ним.',
          'Указывайте достоверные данные и не выдавайте себя за других людей.',
          'Аккаунты, созданные для клубов, могут управляться администраторами клуба.',
        ],
      },
      {
        heading: 'Допустимое использование',
        paragraphs: [
          'Не нарушайте закон, права других пользователей и работу сервиса.',
          'Не публикуйте оскорбительный, незаконный или вредоносный контент.',
          'Не пытайтесь получить несанкционированный доступ к данным или инфраструктуре.',
        ],
      },
      {
        heading: 'Пользовательский контент',
        paragraphs: [
          'Вы сохраняете права на свои материалы (комментарии, описания, изображения) и отвечаете за них.',
          'Вы предоставляете сервису право хранить и показывать этот контент другим участникам в рамках работы сайта.',
        ],
      },
      {
        heading: 'Клубы и администраторы',
        paragraphs: [
          'Администраторы клуба управляют настройками, коллекцией и встречами клуба.',
          'Правила конкретного клуба могут дополнять эти условия; за их соблюдение отвечает клуб.',
        ],
      },
      {
        heading: 'Сторонние сервисы',
        paragraphs: [
          'Вход через Telegram, данные BoardGameGeek/Tesera и уведомления зависят от сторонних сервисов и их условий.',
        ],
      },
      {
        heading: 'Доступность и изменения',
        paragraphs: [
          'Мы стремимся поддерживать сервис доступным, но не гарантируем бесперебойную работу.',
          'Мы можем изменять или приостанавливать функции сервиса.',
        ],
      },
      {
        heading: 'Отказ от гарантий и ответственность',
        paragraphs: [
          'Сервис предоставляется без гарантий, в пределах, допускаемых законом.',
          'Мы не отвечаем за действия пользователей, содержание клубов и упущенные возможности.',
        ],
      },
      {
        heading: 'Изменения условий',
        paragraphs: [
          'Мы можем обновлять эти условия. Продолжая пользоваться сервисом после изменений, вы принимаете новую редакцию.',
        ],
      },
      {
        heading: 'Контакты',
        paragraphs: [],
        list: contact.ru,
      },
    ],
  },
  en: {
    title: 'Terms of Use',
    updated: 'Last updated: 11 December 2026',
    intro: 'By using Cartonis you agree to these terms. If you do not agree, please do not use the service.',
    sections: [
      {
        heading: 'About the service',
        paragraphs: [
          'Cartonis helps board game clubs and players organize meetups, manage game collections, schedules and reservations.',
          'The service is provided as is and may change.',
        ],
      },
      {
        heading: 'Account',
        paragraphs: [
          'You are responsible for keeping access to your account secure and for actions taken under it.',
          'Provide accurate information and do not impersonate other people.',
          'Accounts created for clubs may be managed by club administrators.',
        ],
      },
      {
        heading: 'Acceptable use',
        paragraphs: [
          'Do not violate the law, the rights of other users or the operation of the service.',
          'Do not publish offensive, illegal or harmful content.',
          'Do not attempt to gain unauthorized access to data or infrastructure.',
        ],
      },
      {
        heading: 'User content',
        paragraphs: [
          'You retain the rights to your materials (comments, descriptions, images) and are responsible for them.',
          'You grant the service the right to store and show this content to other participants as part of running the site.',
        ],
      },
      {
        heading: 'Clubs and administrators',
        paragraphs: [
          'Club administrators manage the club settings, collection and meetups.',
          'Rules of a specific club may add to these terms; the club is responsible for their enforcement.',
        ],
      },
      {
        heading: 'Third-party services',
        paragraphs: [
          'Sign-in with Telegram, BoardGameGeek/Tesera data and notifications depend on third-party services and their terms.',
        ],
      },
      {
        heading: 'Availability and changes',
        paragraphs: [
          'We aim to keep the service available but do not guarantee uninterrupted operation.',
          'We may change or suspend service features.',
        ],
      },
      {
        heading: 'Disclaimer and liability',
        paragraphs: [
          'The service is provided without warranties to the extent permitted by law.',
          'We are not responsible for user actions, club content or missed opportunities.',
        ],
      },
      {
        heading: 'Changes to these terms',
        paragraphs: [
          'We may update these terms. By continuing to use the service after changes, you accept the new version.',
        ],
      },
      {
        heading: 'Contact',
        paragraphs: [],
        list: contact.en,
      },
    ],
  },
  ka: {
    title: 'გამოყენების პირობები',
    updated: 'განახლდა: 2026 წლის 11 დეკემბერი',
    intro: 'Cartonis-ის გამოყენებით თქვენ ეთანხმებით ამ პირობებს. თუ არ ეთანხმებით, გთხოვთ, არ გამოიყენოთ სერვისი.',
    sections: [
      {
        heading: 'სერვისის შესახებ',
        paragraphs: [
          'Cartonis ეხმარება სამაგიდო კლუბებსა და მოთამაშეებს შეხვედრების ორგანიზებაში, თამაშების კოლექციების, გრაფიკებისა და დაჯავშნის მართვაში.',
          'სერვისი მოწოდებულია როგორც არის და შეიძლება შეიცვალოს.',
        ],
      },
      {
        heading: 'ანგარიში',
        paragraphs: [
          'თქვენ ხართ პასუხისმგებელი თქვენი ანგარიშის წვდომის უსაფრთხოებაზე და მასზე შესრულებულ ქმედებებზე.',
          'მიუთითეთ სანდო მონაცემები და ნუ წარმოადგენთ თავს სხვა ადამიანად.',
          'კლუბებისთვის შექმნილი ანგარიშები შეიძლება იმართოს კლუბის ადმინისტრატორების მიერ.',
        ],
      },
      {
        heading: 'დასაშვები გამოყენება',
        paragraphs: [
          'ნუ დაარღვევთ კანონს, სხვა მომხმარებლების უფლებებს და სერვისის მუშაობას.',
          'ნუ გამოაქვეყნებთ შეურაცხმყოფელ, უკანონო ან მავნე კონტენტს.',
          'ნუ შეეცდებით მონაცემებზე ან ინფრასტრუქტურაზე არასანქცირებულ წვდომას.',
        ],
      },
      {
        heading: 'მომხმარებლის კონტენტი',
        paragraphs: [
          'თქვენ ინარჩუნებთ უფლებებს თქვენს მასალებზე (კომენტარები, აღწერები, სურათები) და პასუხისმგებელი ხართ მათზე.',
          'თქვენ აძლევთ სერვისს უფლებას შეინახოს და აჩვენოს ეს კონტენტი სხვა მონაწილეებს საიტის მუშაობის ფარგლებში.',
        ],
      },
      {
        heading: 'კლუბები და ადმინისტრატორები',
        paragraphs: [
          'კლუბის ადმინისტრატორები მართავენ პარამეტრებს, კოლექციასა და კლუბის შეხვედრებს.',
          'კონკრეტული კლუბის წესები შეიძლება ავსებდეს ამ პირობებს; მათ დაცვაზე პასუხისმგებელია კლუბი.',
        ],
      },
      {
        heading: 'მესამე მხარის სერვისები',
        paragraphs: [
          'Telegram-ით შესვლა, BoardGameGeek/Tesera-ს მონაცემები და შეტყობინებები დამოკიდებულია მესამე მხარის სერვისებსა და მათ პირობებზე.',
        ],
      },
      {
        heading: 'ხელმისაწვდომობა და ცვლილებები',
        paragraphs: [
          'ვცდილობთ სერვისი იყოს ხელმისაწვდომი, მაგრამ არ ვიძლევით უწყვეტი მუშაობის გარანტიას.',
          'შესაძლებელია სერვისის ფუნქციების შეცვლა ან შეჩერება.',
        ],
      },
      {
        heading: 'გარანტიების უარყოფა და პასუხისმგებლობა',
        paragraphs: [
          'სერვისი მოწოდებულია გარანტიების გარეშე, კანონით დასაშვებ ფარგლებში.',
          'ჩვენ არ ვართ პასუხისმგებელი მომხმარებლების ქმედებებზე, კლუბების კონტენტზე და გამოტოვებულ შესაძლებლობებზე.',
        ],
      },
      {
        heading: 'პირობების ცვლილებები',
        paragraphs: [
          'შესაძლებელია ამ პირობების განახლება. ცვლილებების შემდეგ სერვისის გამოყენების გაგრძელებით თქვენ იღებთ ახალ რედაქციას.',
        ],
      },
      {
        heading: 'კონტაქტი',
        paragraphs: [],
        list: contact.ka,
      },
    ],
  },
};

export const legalContent = { privacy, terms };
