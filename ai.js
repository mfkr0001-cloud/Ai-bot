(function (global) {
  'use strict';

  const COMMANDS = {
    follow: { title: 'Иди за мной', plan: 'Держись рядом с игроком и следуй за его перемещением.' },
    independent: { title: 'Действуй самостоятельно', plan: 'Самостоятельно выбирай дальнейшее действие в рамках заданного профиля.' },
    siteA: { title: 'Иди на точку A', plan: 'Построй маршрут к точке A и сообщи, когда достигнешь позиции.' },
    siteB: { title: 'Иди на точку B', plan: 'Построй маршрут к точке B и сообщи, когда достигнешь позиции.' },
    guard: { title: 'Охраняй позицию', plan: 'Оставайся на назначенной позиции и наблюдай за доступными направлениями.' },
    search: { title: 'Ищи противников', plan: 'Патрулируй доступную область и отмечай обнаруженные угрозы.' }
  };

  function createPlan(command, settings) {
    const profile = settings || {};
    const known = COMMANDS[command];
    if (!known) return { title: 'Своя команда', plan: 'Сохрани пользовательскую инструкцию и передай её игровому модулю после подключения.' };

    let plan = known.plan;
    if (profile.stayClose && command !== 'siteA' && command !== 'siteB' && command !== 'guard') {
      plan += ' По возможности не удаляйся далеко от игрока.';
    }
    if (profile.difficulty === 'easy') plan += ' Предпочитай более осторожные решения.';
    if (profile.difficulty === 'hard') plan += ' Выбирай более решительные игровые решения.';
    if (Number(profile.autonomy) >= 75) plan += ' Допускается больше самостоятельных решений.';
    if (Number(profile.autonomy) <= 25) plan += ' Строго придерживайся последней команды игрока.';

    return { title: known.title, plan: plan };
  }

  function createCustomPlan(text, settings) {
    const clean = String(text || '').trim().slice(0, 160);
    if (!clean) return null;
    const profile = settings || {};
    const normalized = clean.toLocaleLowerCase('ru-RU').replace(/[ё]/g, 'е');
    const intents = [];

    if (['за мной', 'со мной', 'следуй', 'рядом', 'держись'].some((word) => normalized.includes(word))) intents.push('следование за игроком');
    if (/точк[а-я]*\s*a(?:\W|$)|сайт[а-я]*\s*a(?:\W|$)|площадк[а-я]*\s*a(?:\W|$)|на\s+a(?:\W|$)/.test(normalized)) intents.push('движение к точке A');
    if (/точк[а-я]*\s*b(?:\W|$)|сайт[а-я]*\s*b(?:\W|$)|площадк[а-я]*\s*b(?:\W|$)|на\s+b(?:\W|$)/.test(normalized)) intents.push('движение к точке B');
    if (['охраняй', 'защищай', 'жди', 'стой', 'держи позицию'].some((word) => normalized.includes(word))) intents.push('удержание позиции');
    if (['ищи', 'найди', 'осматривай', 'патрулируй', 'противник', 'враг'].some((word) => normalized.includes(word))) intents.push('поиск и наблюдение');
    if (['прикрывай', 'прикрой', 'помогай', 'поддерживай'].some((word) => normalized.includes(word))) intents.push('поддержка игрока');
    if (['самостоятельно', 'решай сам', 'действуй сам'].some((word) => normalized.includes(word))) intents.push('самостоятельное принятие решений');

    let plan = 'Текст команды: «' + clean + '». ';
    plan += intents.length
      ? 'Локальный разбор распознал: ' + intents.join(', ') + '.'
      : 'Команда сохранена как пользовательская инструкция; её смысл пока не распознан локальными правилами.';
    if (profile.stayClose) plan += ' Учитывай предпочтение держаться рядом с игроком.';
    if (Number(profile.autonomy) >= 75) plan += ' При неоднозначности допускаются самостоятельные решения.';
    if (Number(profile.autonomy) <= 25) plan += ' Не отходи от явных указаний игрока.';
    return { title: clean.length > 32 ? clean.slice(0, 29) + '…' : clean, plan: plan, customText: clean, intents: intents };
  }

  global.Top4ikAI = { createPlan, createCustomPlan, commands: COMMANDS };
})(window);
