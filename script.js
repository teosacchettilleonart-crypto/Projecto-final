/* ============================================
   EL PILOTO PERDIDO — GAME LOGIC
   Historia: Teo, piloto en entrenamiento,
   se estrella en isla misteriosa y debe escapar.
   ============================================ */

const game = (() => {

  // ── ESTADO ──
  let state = {
    playerName: '',
    lives: 3,
    score: 0,
    inventory: [],
    currentLevel: 1,
    ending: 'normal'
  };

  // ── AUDIO ──
  let audioCtx = null;

  function getAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
  }

  function playTone(freq, type, duration, volume = 0.3) {
    try {
      const ctx = getAudio();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch(e) {}
  }

  function sfxClick()   { playTone(440, 'sine', 0.12, 0.15); }
  function sfxItem()    { playTone(660, 'sine', 0.3, 0.2); setTimeout(()=>playTone(880,'sine',0.3,0.2),120); }
  function sfxDamage()  { playTone(120, 'sawtooth', 0.4, 0.4); }
  function sfxVictory() {
    [523,659,784,1046].forEach((f,i)=>setTimeout(()=>playTone(f,'sine',0.5,0.3),i*150));
  }
  function sfxDefeat()  {
    [400,300,200].forEach((f,i)=>setTimeout(()=>playTone(f,'sawtooth',0.5,0.25),i*200));
  }

  // ── HISTORIA ──
  const STORY = {

    // NIVEL 1: La Jungla
    level1_start: {
      scene: 'jungle',
      level: 'NIVEL 1 — LA JUNGLA',
      text: (name) => `${name}, te despiertas entre los restos de tu avión rodeado de jungla densa. Tu radio está rota y el sol ya se está poniendo. Entre los árboles escuchas un ruido extraño... algo se mueve cerca.`,
      choices: [
        { text: '🔍 Investigar el ruido con cautela', next: 'level1_investigate' },
        { text: '🏃 Alejarte rápido hacia la playa', next: 'level1_run' },
        { text: '🔧 Revisar el avión primero', next: 'level1_check_plane' }
      ]
    },

    level1_investigate: {
      scene: 'jungle',
      level: 'NIVEL 1 — LA JUNGLA',
      text: () => `Con cuidado te acercas... ¡es un jabalí enojado! Te gruñe amenazante. Justo entonces ves una linterna tirada en el suelo a tu lado y una ruta hacia el norte marcada con piedras.`,
      choices: [
        { text: '🔦 Tomar la linterna y huir al norte', next: 'level1_north', item: 'Linterna', points: 50 },
        { text: '🪨 Lanzar piedras para distraer al jabalí', next: 'level1_distract' }
      ]
    },

    level1_run: {
      scene: 'jungle',
      level: 'NIVEL 1 — LA JUNGLA',
      text: () => `Corres sin mirar atrás pero tropiezas con una raíz. Caes y te lastimas la rodilla. Pierdes una vida. Al levantarte notas que hay dos caminos: uno hacia las ruinas antiguas, otro hacia arriba por una colina.`,
      damage: true,
      choices: [
        { text: '🏛 Ir hacia las ruinas antiguas', next: 'level1_ruins_path' },
        { text: '⛰ Subir la colina para ver el panorama', next: 'level1_hill', points: 30 }
      ]
    },

    level1_check_plane: {
      scene: 'jungle',
      level: 'NIVEL 1 — LA JUNGLA',
      text: () => `Entre los restos encuentras tu kit de supervivencia: vendas, una brújula y una bengala. ¡Excelente! Con la brújula determinas que hay tierra alta al norte. También recuperas el manual de emergencias.`,
      choices: [
        { text: '🧭 Seguir la brújula al norte', next: 'level1_north', item: 'Kit de Supervivencia', points: 60 },
        { text: '🔥 Encender la bengala para pedir ayuda', next: 'level1_flare' }
      ]
    },

    level1_distract: {
      scene: 'jungle',
      level: 'NIVEL 1 — LA JUNGLA',
      text: () => `Lanzas piedras pero el jabalí carga contra ti. ¡Te golpea! Pierdes una vida. Sin embargo logras escapar trepando a un árbol. Desde arriba ves las ruinas mayas a lo lejos.`,
      damage: true,
      choices: [
        { text: '🏛 Descender y dirigirte a las ruinas', next: 'level1_ruins_path' }
      ]
    },

    level1_flare: {
      scene: 'jungle',
      level: 'NIVEL 1 — LA JUNGLA',
      text: () => `Disparas la bengala. Una luz roja ilumina el cielo, pero también atrae a animales de la jungla. Corres hacia el norte y llegas a un claro. ¡Ves las ruinas mayas en la distancia!`,
      choices: [
        { text: '🏛 Avanzar hacia las ruinas', next: 'level1_ruins_path', points: 20 }
      ]
    },

    level1_north: {
      scene: 'jungle',
      level: 'NIVEL 1 — LA JUNGLA',
      text: () => `Siguiendo al norte encuentras el borde de la jungla. Al salir ves unas imponentes ruinas mayas cubiertas de vegetación. En la entrada hay inscripciones antiguas... ¡y un guardián de piedra que bloquea el paso!`,
      choices: [
        { text: '📖 Intentar leer las inscripciones', next: 'level2_start' },
        { text: '⚔ Buscar una forma de rodear el guardián', next: 'level2_start_alt' }
      ]
    },

    level1_hill: {
      scene: 'jungle',
      level: 'NIVEL 1 — LA JUNGLA',
      text: () => `Desde la colina ves todo: las ruinas mayas al norte, la playa al sur donde está tu avión dañado, y una tormenta oscura acercándose desde el mar. ¡Tienes poco tiempo! Las ruinas son tu mejor apuesta.`,
      choices: [
        { text: '🏛 Correr hacia las ruinas', next: 'level2_start', points: 40 }
      ]
    },

    level1_ruins_path: {
      scene: 'ruins',
      level: 'NIVEL 1 — LA JUNGLA',
      text: () => `Llegas a las ruinas. Son más grandes de lo que pensabas. La entrada principal está bloqueada por una gran losa de piedra, pero hay un pasaje lateral oscuro y estrecho.`,
      choices: [
        { text: '🔦 Entrar por el pasaje lateral', next: 'level2_start_alt' },
        { text: '💪 Intentar mover la losa de piedra', next: 'level2_start' }
      ]
    },

    // NIVEL 2: Las Ruinas Mayas
    level2_start: {
      scene: 'ruins',
      level: 'NIVEL 2 — LAS RUINAS MAYAS',
      text: (name) => `Las ruinas son laberínticas. ${name}, mientras avanzas encuentras un altar con tres símbolos: un jaguar, un águila y una serpiente. En el centro hay una llave de metal oxidada. De pronto escuchas pasos... alguien más está aquí.`,
      choices: [
        { text: '🔑 Tomar la llave y correr', next: 'level2_key', item: 'Llave del Hangar', points: 80 },
        { text: '🕵 Esconderte y espiar quién viene', next: 'level2_spy' },
        { text: '🗣 Llamar a la persona', next: 'level2_call' }
      ]
    },

    level2_start_alt: {
      scene: 'cave',
      level: 'NIVEL 2 — LAS RUINAS MAYAS',
      text: (name) => `El pasaje lleva a una cueva subterránea llena de estalactitas. En el suelo hay inscripciones mayas que parecen ser un mapa. ${name}, al intentar fotografiarlo con tu teléfono roto, activas una trampa: ¡el suelo empieza a hundirse!`,
      choices: [
        { text: '⚡ Saltar rápido hacia la plataforma de piedra', next: 'level2_jump', points: 50 },
        { text: '🧗 Trepar por las estalactitas', next: 'level2_climb' }
      ]
    },

    level2_spy: {
      scene: 'ruins',
      level: 'NIVEL 2 — LAS RUINAS MAYAS',
      text: () => `Te escondes detrás de una columna. Ves a una anciana maya que coloca flores en el altar. Te mira de reojo y dice: "Sabía que vendrías, piloto perdido. Toma esto." Te da la llave. "La playa norte. El hangar. Date prisa."`,
      choices: [
        { text: '🙏 Agradecer y seguir sus instrucciones', next: 'level2_key_guided', item: 'Llave del Hangar', points: 100 }
      ]
    },

    level2_call: {
      scene: 'ruins',
      level: 'NIVEL 2 — LAS RUINAS MAYAS',
      text: () => `Llamas a la persona. Es un guarda de seguridad de una estación arqueológica cercana. ¡Hay personas en la isla! Pero él no puede ayudarte a escapar porque su bote está roto. Sin embargo te da un mapa del lugar y suministros.`,
      damage: false,
      choices: [
        { text: '🗺 Tomar el mapa y seguir hacia la playa', next: 'level2_key', item: 'Mapa de la Isla', points: 70 }
      ]
    },

    level2_key: {
      scene: 'ruins',
      level: 'NIVEL 2 — LAS RUINAS MAYAS',
      text: () => `Con la llave en mano avanzas por las ruinas. De repente cae una trampa del techo: ¡un bloque de piedra! Tienes que esquivarlo. Ves dos rutas de escape: por la izquierda hay una ventana, a la derecha un pasillo oscuro.`,
      choices: [
        { text: '🪟 Saltar por la ventana', next: 'level2_window', points: 30 },
        { text: '🌑 Correr por el pasillo oscuro', next: 'level2_dark' }
      ]
    },

    level2_key_guided: {
      scene: 'ruins',
      level: 'NIVEL 2 — LAS RUINAS MAYAS',
      text: () => `La anciana te indica el camino exacto. Navegas las ruinas con confianza. Llegas a una salida que da directamente hacia la playa norte. ¡Puedes ver algo metálico brillando en la distancia!`,
      choices: [
        { text: '✈ Correr hacia el objeto metálico', next: 'level3_start', points: 60 }
      ]
    },

    level2_jump: {
      scene: 'cave',
      level: 'NIVEL 2 — LAS RUINAS MAYAS',
      text: () => `Saltas justo a tiempo. La sección del suelo colapsa en un abismo oscuro. Desde la plataforma ves una salida iluminada por luz natural. El camino que llevas sale directamente a la playa norte. ¡Lo lograste!`,
      choices: [
        { text: '☀ Salir hacia la playa norte', next: 'level3_start', points: 50 }
      ]
    },

    level2_climb: {
      scene: 'cave',
      level: 'NIVEL 2 — LAS RUINAS MAYAS',
      text: () => `Trepas por las estalactitas pero una se rompe. Caes y te golpeas. Pierdes una vida. Logras aferrarte a otra y llegar a una salida. Afuera ves el mar y la silueta de un avión en la distancia.`,
      damage: true,
      choices: [
        { text: '✈ Correr hacia el avión', next: 'level3_start' }
      ]
    },

    level2_window: {
      scene: 'jungle',
      level: 'NIVEL 2 — LAS RUINAS MAYAS',
      text: () => `Saltas por la ventana y caes en arbustos. Te levantas rápido. Corres hacia el norte y el olor salado del mar te guía. Aparece ante ti una playa de arena oscura... y en el centro, un hangar militar abandonado.`,
      choices: [
        { text: '🏭 Acercarte al hangar', next: 'level3_start', points: 40 }
      ]
    },

    level2_dark: {
      scene: 'cave',
      level: 'NIVEL 2 — LAS RUINAS MAYAS',
      text: () => `El pasillo oscuro te lleva a una cámara secreta. Hay huesos antiguos y... ¡un radio de comunicaciones! Está viejo pero funciona. Sin embargo encenderlo activa una alarma. Debes decidir rápido.`,
      choices: [
        { text: '📻 Usar el radio para pedir ayuda', next: 'level2_radio', points: 60 },
        { text: '🏃 Abandonar el radio y salir corriendo', next: 'level3_start' }
      ]
    },

    level2_radio: {
      scene: 'cave',
      level: 'NIVEL 2 — LAS RUINAS MAYAS',
      text: () => `Transmites una señal de socorro. Una voz responde: "Piloto, hay un hangar en la playa norte. Hay un avión de emergencia. ¡Úsalo!" La alarma suena cada vez más fuerte. Sales corriendo hacia el norte.`,
      choices: [
        { text: '✈ Correr al hangar de la playa norte', next: 'level3_start', points: 80 }
      ]
    },

    // NIVEL 3: La Playa — El Escape
    level3_start: {
      scene: 'beach',
      level: 'NIVEL 3 — LA PLAYA DEL ESCAPE',
      text: (name) => `${name}, finalmente llegas a la playa. En el hangar hay una avioneta Cessna en aparente buen estado. La tormenta ya está llegando: vientos fuertes y relámpagos. Para despegar necesitas: combustible, revisar el motor y despejar la pista. Tienes tiempo para hacer DOS cosas.`,
      choices: [
        { text: '⛽ Buscar combustible en el hangar', next: 'level3_fuel', points: 40 },
        { text: '🔧 Revisar el motor primero', next: 'level3_engine', points: 40 },
        { text: '🛣 Despejar la pista de escombros', next: 'level3_runway', points: 40 }
      ]
    },

    level3_fuel: {
      scene: 'beach',
      level: 'NIVEL 3 — LA PLAYA DEL ESCAPE',
      text: () => `Encuentras dos tambos de combustible. Llenas el tanque de la avioneta. ¡Perfecto! Ahora la tormenta está casi aquí. Hay relámpagos en el horizonte. Aún necesitas revisar el motor o la pista.`,
      choices: [
        { text: '🔧 Revisar el motor', next: 'level3_preflight', points: 40 },
        { text: '🛣 Despejar la pista', next: 'level3_preflight', points: 30 }
      ]
    },

    level3_engine: {
      scene: 'beach',
      level: 'NIVEL 3 — LA PLAYA DEL ESCAPE',
      text: () => `El motor tiene una falla menor que reparas con tu kit de herramientas. Ahora enciende perfectamente. La tormenta cae más rápido de lo esperado. El cielo se pone verde oscuro.`,
      choices: [
        { text: '⛽ Conseguir combustible rápido', next: 'level3_preflight', points: 40 },
        { text: '🛣 Despejar la pista y despegar ya', next: 'level3_preflight', points: 25 }
      ]
    },

    level3_runway: {
      scene: 'storm',
      level: 'NIVEL 3 — LA PLAYA DEL ESCAPE',
      text: () => `Retiras ramas y rocas de la pista. La tormenta ya llegó: lluvia intensa y vientos de 80 km/h. El avión se sacude pero la pista está despejada. ¡Hay que actuar YA!`,
      choices: [
        { text: '⛽ Llenar combustible urgente', next: 'level3_preflight', points: 30 },
        { text: '🔧 Solo revisar motor y despegar', next: 'level3_preflight_risky', points: 20 }
      ]
    },

    level3_preflight: {
      scene: 'storm',
      level: 'NIVEL 3 — LA PLAYA DEL ESCAPE',
      text: (name) => `${name}, subes al cockpit. La tormenta ruge alrededor. Los instrumentos encienden. Motor: operativo. Combustible: suficiente. Pista: despejada. ¡Es ahora o nunca! Un rayo cae cerca sacudiendo todo.`,
      choices: [
        { text: '✈ DESPEGAR AHORA — full throttle', next: 'ending_good' },
        { text: '⏳ Esperar a que baje el viento un momento', next: 'ending_wait' }
      ]
    },

    level3_preflight_risky: {
      scene: 'storm',
      level: 'NIVEL 3 — LA PLAYA DEL ESCAPE',
      text: (name) => `${name}, subes al avión bajo la lluvia torrencial. El combustible es apenas suficiente. El viento golpea las alas. Tienes que hacer una apuesta arriesgada. ¿Qué decides?`,
      choices: [
        { text: '✈ Despegar y confiar en el entrenamiento', next: 'ending_risky' },
        { text: '🔙 Volver al hangar y esperar', next: 'ending_wait' }
      ]
    },

    // ── FINALES ──
    ending_good: {
      type: 'victory',
      title: '¡Despegue Exitoso!',
      badge: '🏅 FINAL COMPLETO — El Piloto Experto',
      text: (name, score) => `${name}, con manos firmes y cabeza fría, aceleras el motor al máximo. La avioneta sube entre las ráfagas de viento. Los relámpagos iluminan la noche mientras ganas altitud sobre la tormenta. El control aéreo recibe tu señal. Aterrizas de vuelta en Cancún con ${score} puntos. ¡Tu misión como piloto apenas comienza!`
    },

    ending_risky: {
      type: 'victory',
      title: '¡Escapaste por los pelos!',
      badge: '⚡ FINAL OSADO — El Piloto Valiente',
      text: (name, score) => `${name}, el motor tose pero no falla. Ruedas por la pista mojada ganando velocidad. A metros del final de la pista, la avioneta despega. Una ala roza las palmeras pero subes. El cielo oscuro se abre ante ti. Llegas con ${score} puntos. ¡Ese fue un aterrizaje que vas a contar muchas veces!`
    },

    ending_wait: {
      type: 'victory',
      title: 'Sobreviviste a la tormenta',
      badge: '🌤 FINAL CAUTELOSO — El Piloto Prudente',
      text: (name, score) => `${name}, decides esperar en el hangar. La tormenta arrecia por 6 horas pero luego pasa. Al amanecer, con calma y claridad, realizas el despegue perfecto. El cielo despejado te recibe. Llegas a Cancún con ${score} puntos. A veces la paciencia es la mejor decisión.`
    }
  };

  // ── HELPERS ──
  function $(id) { return document.getElementById(id); }

  function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    $(id).classList.add('active');
  }

  function updateHUD() {
    const livesDisplay = ['❤ ❤ ❤', '❤ ❤ 🖤', '❤ 🖤 🖤', '🖤 🖤 🖤'];
    $('hud-lives').innerHTML = livesDisplay[Math.max(0, 3 - state.lives)];
    $('hud-score').textContent = state.score;
    $('hud-name').textContent = state.playerName;
    $('hud-level').textContent = state.currentLevel + ' / 3';
  }

  function takeDamage() {
    state.lives--;
    sfxDamage();
    const overlay = $('damage-overlay');
    overlay.classList.remove('hidden');
    overlay.style.animation = 'none';
    setTimeout(() => {
      overlay.style.animation = '';
      overlay.classList.add('hidden');
    }, 700);
    updateHUD();
    if (state.lives <= 0) {
      setTimeout(() => showDefeat('Sin vidas', 'Quedaste sin fuerzas en la isla. El mar te venció.'), 800);
      return true;
    }
    return false;
  }

  function giveItem(name) {
    if (name && !state.inventory.includes(name)) {
      state.inventory.push(name);
      sfxItem();
      const toast = $('item-toast');
      toast.textContent = `✦ OBTENIDO: ${name}`;
      toast.classList.remove('hidden');
      setTimeout(() => toast.classList.add('hidden'), 2500);
    }
  }

  function addScore(pts) {
    if (!pts) return;
    state.score += pts;
    updateHUD();
  }

  function setScene(sceneKey) {
    const img = $('scene-image');
    img.className = 'scene-image';
    const map = {
      jungle: 'scene-jungle',
      ruins:  'scene-ruins',
      beach:  'scene-beach',
      cave:   'scene-cave',
      storm:  'scene-storm'
    };
    if (map[sceneKey]) img.classList.add(map[sceneKey]);
  }

  function renderNode(nodeKey) {
    const node = STORY[nodeKey];
    if (!node) return;

    // Detect level for HUD
    if (nodeKey.startsWith('level1')) state.currentLevel = 1;
    else if (nodeKey.startsWith('level2')) state.currentLevel = 2;
    else if (nodeKey.startsWith('level3') || nodeKey.startsWith('ending')) state.currentLevel = 3;
    updateHUD();

    // Handle endings
    if (node.type === 'victory') {
      sfxVictory();
      $('game-hud').classList.add('hidden');
      $('victory-title').textContent = node.title;
      $('victory-text').textContent = node.text(state.playerName, state.score);
      $('victory-score').textContent = state.score;
      $('ending-badge').textContent = node.badge;
      showScreen('screen-victory');
      return;
    }

    // Set scene image
    setScene(node.scene);

    // Set text
    $('level-tag').textContent = node.level || '';
    $('story-text').textContent = node.text(state.playerName, state.score);

    // Handle damage
    if (node.damage) {
      const dead = takeDamage();
      if (dead) return;
    }

    // Render choices
    const choicesEl = $('choices');
    choicesEl.innerHTML = '';
    (node.choices || []).forEach(choice => {
      const btn = document.createElement('button');
      btn.className = 'btn-choice';
      btn.innerHTML = `<span class="choice-arrow">▸</span>${choice.text}`;
      btn.addEventListener('click', () => {
        sfxClick();
        if (choice.item) giveItem(choice.item);
        if (choice.points) addScore(choice.points);
        renderNode(choice.next);
      });
      choicesEl.appendChild(btn);
    });

    showScreen('screen-game');
  }

  function showDefeat(title, text) {
    sfxDefeat();
    $('game-hud').classList.add('hidden');
    $('defeat-title').textContent = title || 'La isla ganó...';
    $('defeat-text').textContent = text || '';
    $('defeat-score').textContent = state.score;
    showScreen('screen-defeat');
  }

  // ── API PÚBLICA ──
  function goToNameScreen() {
    sfxClick();
    showScreen('screen-name');
    setTimeout(() => $('player-name-input').focus(), 300);
  }

  function setName() {
    const input = $('player-name-input').value.trim();
    if (!input || input.length < 2) {
      $('name-error').classList.remove('hidden');
      return;
    }
    $('name-error').classList.add('hidden');
    state.playerName = input;
    sfxClick();
    startGame();
  }

  function startGame() {
    $('game-hud').classList.remove('hidden');
    updateHUD();
    renderNode('level1_start');
  }

  function restart() {
    sfxClick();
    state = { playerName: '', lives: 3, score: 0, inventory: [], currentLevel: 1, ending: 'normal' };
    $('game-hud').classList.add('hidden');
    $('player-name-input').value = '';
    showScreen('screen-welcome');
  }

  // Enter key for name input
  document.addEventListener('DOMContentLoaded', () => {
    $('player-name-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') setName();
    });
  });

  return { goToNameScreen, setName, restart };

})();
