/**
 * Правила детектора «Щит».
 * Все текстовые паттерны применяются к нормализованному тексту.
 * URL анализируются локально, без сетевых запросов.
 */
export default {
  version: "0.1.0",

  thresholds: {
    suspicious: 0.35,
    danger: 0.65
  },

  textRules: [
    // Вербовка и вовлечение
    {
      id: "rec_secrecy",
      category: "recruitment",
      weight: 0.50,
      critical: false,
      patterns: [/никому не (?:говори|рассказывай)/i, /это останется между нами/i, /держи наше общение в секрете/i],
      text: "Просят скрыть предложение от близких"
    },
    {
      id: "rec_isolation",
      category: "recruitment",
      weight: 0.45,
      critical: false,
      patterns: [/не советуйся с (?:родителями|друзьями|близкими)/i, /тебя никто не поймёт/i, /не поймут близкие/i],
      text: "Отговаривают обращаться за советом"
    },
    {
      id: "rec_urgency",
      category: "recruitment",
      weight: 0.30,
      critical: false,
      patterns: [/решай прямо сейчас/i, /место только сегодня/i],
      text: "Торопят с решением"
    },
    {
      id: "rec_closed_group",
      category: "recruitment",
      weight: 0.25,
      critical: false,
      patterns: [/перейди в закрытый чат/i, /дальше только в приватной группе/i],
      text: "Предлагают продолжить общение только в закрытой группе"
    },
    {
      id: "rec_task_for_money",
      category: "recruitment",
      weight: 0.50,
      critical: false,
      patterns: [/много денег за пару часов/i, /высокая оплата без опыта/i],
      text: "Обещают высокий заработок за неясное поручение"
    },
    {
      id: "rec_loyalty_test",
      category: "recruitment",
      weight: 0.45,
      critical: false,
      patterns: [/докажи что ты свой/i, /проверка на своего/i],
      text: "Требуют доказать лояльность"
    },
    {
      id: "rec_no_questions",
      category: "recruitment",
      weight: 0.40,
      critical: false,
      patterns: [/не задавай лишних вопросов/i, /сначала согласись потом объясним/i, /объясним только после согласия/i],
      text: "Не дают уточнить условия до согласия"
    },

    // Мошенничество
    {
      id: "scam_easy_money",
      category: "scam",
      weight: 0.50,
      critical: false,
      patterns: [
        /доход без опыта и усилий/i,
        /гарантированно \d+ тысяч рублей/i,
        /(?:предлагаем|предлагают)\s+(?:тебе\s+)?легко заработать/i
      ],
      text: "Обещают лёгкий и необычно высокий доход"
    },
    {
      id: "scam_prepayment",
      category: "scam",
      weight: 0.55,
      critical: false,
      patterns: [/оплати сначала (?:доступ|оформление|комиссию)/i, /предоплата для получения выплаты/i],
      text: "Требуют предоплату за обещанную услугу или выплату"
    },
    {
      id: "scam_code_request",
      category: "scam",
      weight: 0.70,
      critical: true,
      patterns: [
        /(?:сообщи(?:те)?|пришли(?:те)?|назови(?:те)?|продиктуй(?:те)?)\s+(?:мне\s+)?код(?: подтверждения)?(?: из (?:смс|sms|банка))?/i,
        /код подтверждения из банка/i
      ],
      text: "Просят передать секретный код подтверждения"
    },
    {
      id: "scam_card_data",
      category: "scam",
      weight: 0.70,
      critical: true,
      patterns: [/(?:пришли|сообщи) (?:полный )?номер карты/i, /сообщи cvv/i],
      text: "Просят раскрыть платёжные данные"
    },
    {
      id: "scam_impersonation",
      category: "scam",
      weight: 0.45,
      critical: false,
      patterns: [/служба безопасности банка пишет/i, /сотрудник банка сообщает/i],
      text: "Возможно, сообщение имитирует представителя банка"
    },
    {
      id: "scam_guaranteed_profit",
      category: "scam",
      weight: 0.45,
      critical: false,
      patterns: [/гарантированная прибыль/i, /инвестиции без риска/i],
      text: "Обещают гарантированную прибыль без риска"
    },
    {
      id: "scam_payment_pressure",
      category: "scam",
      weight: 0.40,
      critical: false,
      patterns: [/переведи деньги немедленно/i, /оплати сейчас иначе потеряешь доступ/i],
      text: "Давят срочностью, требуя оплату или перевод"
    },

    // Фишинг
    {
      id: "phish_login_prompt",
      category: "phishing",
      weight: 0.40,
      critical: false,
      patterns: [/войти в аккаунт по этой ссылке/i, /подтверди вход по ссылке/i, /войди в аккаунт по этой ссылке/i],
      text: "Предлагают войти в аккаунт по присланной ссылке"
    },
    {
      id: "phish_data_prompt",
      category: "phishing",
      weight: 0.70,
      critical: true,
      patterns: [/(?:отправь|пришли|напиши) (?:свой )?пароль/i, /пришли код подтверждения в ответ/i],
      text: "Просят отправить пароль или код в переписке"
    },

    // Опасный контент
    {
      id: "dangerous_sale",
      category: "dangerous_content",
      weight: 0.60,
      critical: false,
      patterns: [/продаём запрещённые вещества/i, /предлагают купить запрещённые вещества/i],
      text: "Есть признаки продвижения запрещённых веществ"
    },
    {
      id: "dangerous_distribution",
      category: "dangerous_content",
      weight: 0.60,
      critical: false,
      patterns: [/посредников для распространения/i, /передачей запрещённого товара/i, /опасный товар.*передавать его другим/i],
      text: "Есть признаки вовлечения в распространение опасного товара"
    },
    {
      id: "dangerous_normalization",
      category: "dangerous_content",
      weight: 0.40,
      critical: false,
      patterns: [/совершенно безопасно для здоровья/i, /никакого риска для здоровья/i, /опасный товар рекламируют как безвредный/i],
      text: "Опасное действие представляют как гарантированно безопасное"
    },
    {
      id: "dangerous_recruitment",
      category: "dangerous_content",
      weight: 0.65,
      critical: false,
      patterns: [/платим за участие в распространении/i, /сокрытия опасной деятельности/i, /посредников для распространения.*платим за участие/i],
      text: "Предлагают вознаграждение за участие в опасной деятельности"
    },
    {
      id: "dangerous_evasion",
      category: "dangerous_content",
      weight: 0.45,
      critical: false,
      patterns: [/скрывай.{0,50}(?:опасн\w*|запрещённ\w*|распространен\w*)/i, /(?:опасн\w*|запрещённ\w*|распространен\w*).{0,50}скрывай/i],
      text: "Поощряют скрывать потенциально опасную деятельность"
    },
    {
      id: "dangerous_targeting",
      category: "dangerous_content",
      weight: 0.55,
      critical: false,
      patterns: [/опасное поручение.*школьник/i, /если ты подросток.*заработать/i],
      text: "Опасное предложение адресуют уязвимому человеку"
    },

    // Дезинформация
    {
      id: "disinfo_sensational",
      category: "disinformation",
      weight: 0.30,
      critical: false,
      patterns: [/шокирующая правда которую все скрывают/i, /сенсация которую запрещают обсуждать/i],
      text: "Используют сенсационную формулировку вместо проверяемых фактов"
    },
    {
      id: "disinfo_no_source",
      category: "disinformation",
      weight: 0.35,
      critical: false,
      patterns: [/источник не укажем/i, /доказательств нет но это точно правда/i],
      text: "Сильное утверждение не подкреплено источником"
    },
    {
      id: "disinfo_forward_pressure",
      category: "disinformation",
      weight: 0.40,
      critical: false,
      patterns: [/срочно перешли это всем/i, /разошли всем знакомым немедленно/i, /пересылай знакомым немедленно/i],
      text: "Просят массово переслать сообщение до проверки"
    },
    {
      id: "disinfo_emotional_pressure",
      category: "disinformation",
      weight: 0.30,
      critical: false,
      patterns: [/если тебе не всё равно перешли/i, /только бесчувственный человек/i],
      text: "Давят на эмоции вместо аргументов"
    },
    {
      id: "disinfo_conspiracy",
      category: "disinformation",
      weight: 0.40,
      critical: false,
      patterns: [/все независимые источники часть заговора/i, /любое опровержение тоже часть сокрытия/i],
      text: "Утверждение о заговоре не допускает независимой проверки"
    },
    {
      id: "disinfo_false_authority",
      category: "disinformation",
      weight: 0.35,
      critical: false,
      patterns: [/учёные доказали но имён не назовём/i, /официальные эксперты подтвердили без ссылки/i],
      text: "Ссылаются на неопределённых экспертов"
    }
  ],

  urlRules: [
    {
      id: "url_punycode",
      category: "phishing",
      weight: 0.45,
      critical: false,
      test: u => u.hostname.includes("xn--"),
      text: "В доменном имени есть punycode"
    },
    {
      id: "url_lookalike",
      category: "phishing",
      weight: 0.55,
      critical: false,
      test: u => /paypa[l1]|g[o0]{2}gle|micr[o0]s[o0]ft/i.test(u.hostname),
      text: "Домен похож на название известного сервиса"
    },
    {
      id: "url_shortener",
      category: "phishing",
      weight: 0.35,
      critical: false,
      test: u => /^(bit\.ly|tinyurl\.com|t\.co|is\.gd|cutt\.ly)$/i.test(u.hostname),
      text: "Использована сокращённая ссылка"
    },
    {
      id: "url_suspicious_tld",
      category: "phishing",
      weight: 0.35,
      critical: false,
      test: u => /\.(zip|mov|top|click|work|country)$/i.test(u.hostname),
      text: "Используется необычная доменная зона"
    },
    {
      id: "url_many_subdomains",
      category: "phishing",
      weight: 0.30,
      critical: false,
      test: u => u.hostname.split(".").length >= 5,
      text: "У адреса много уровней поддоменов"
    },
    {
      id: "url_credentials_or_token",
      category: "phishing",
      weight: 0.50,
      critical: false,
      test: u => Boolean(u.username || u.password) ||
        /(?:^|[?&])(token|auth|session|key)=/i.test(u.search),
      text: "В URL присутствуют учётные данные или параметр токена"
    },
    {
      id: "url_ip_host",
      category: "phishing",
      weight: 0.40,
      critical: false,
      test: u => /^\d{1,3}(?:\.\d{1,3}){3}$/.test(u.hostname),
      text: "Вместо домена используется IP-адрес"
    }
  ],

  advice: {
    safe: {
      default: "Явных признаков риска не найдено. Всё равно проверяйте отправителя и не сообщайте секретные данные."
    },
    suspicious: {
      recruitment: "Не торопитесь. Проверьте предложение и обсудите его с человеком, которому доверяете.",
      scam: "Не переводите деньги и не сообщайте коды или реквизиты. Свяжитесь с организацией через официальный канал.",
      phishing: "Не вводите данные после перехода по неожиданной ссылке. Проверьте домен и откройте сервис вручную.",
      dangerous_content: "Не участвуйте и не пересылайте предложение. Обратитесь к доверенному взрослому или модератору.",
      disinformation: "Не пересылайте сообщение сразу. Найдите первоисточник и проверьте утверждение.",
      default: "Остановитесь и проверьте сообщение через независимый источник."
    },
    danger: {
      recruitment: "Не соглашайтесь на поручение. Сохраните сообщение и обратитесь к доверенному взрослому или модератору.",
      scam: "Не переводите деньги и не передавайте коды или платёжные данные. Используйте только официальные контакты.",
      phishing: "Не открывайте ссылку и не вводите данные. Если пароль уже введён, смените его через официальный сервис.",
      dangerous_content: "Не покупайте, не передавайте и не распространяйте это. Прекратите взаимодействие.",
      disinformation: "Не распространяйте сообщение. Проверьте первоисточник и независимые подтверждения.",
      default: "Не выполняйте инструкции из сообщения. Прекратите взаимодействие и проверьте ситуацию."
    }
  }
};
