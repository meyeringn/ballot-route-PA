// Spanish text for the facts in data.js, keyed the same way. The facts themselves (dates,
// rules, sources) live only in data.js; this file only translates them. Where the
// Pennsylvania Department of State publishes a Spanish page, its URL replaces the English one.

const ES_BASE = 'https://www.pa.gov/agencies/vote/recursos-en-espanol';

export const ES = {
  electionName: 'Elección Primaria Municipal de 2027',
  pollsOpen: '7 a. m.',
  pollsClose: '8 p. m.',
  times: { '5 p.m.': '5 p. m.', '8 p.m.': '8 p. m.' },

  sourceUrls: {
    accessibleVoting: `${ES_BASE}/voter-support-spanish/accessible-voting-spanish`,
    alternativeBallot: `${ES_BASE}/voter-support-spanish/accessible-voting-spanish/alternative-ballot-spanish`,
    remoteBallot: `${ES_BASE}/voter-support-spanish/accessible-voting-spanish/accessible-remote-ballot-marking-solution-for-mail-voting-spanish`,
    mailBallot: `${ES_BASE}/voter-support-spanish/mail-and-absentee-ballot-spanish`,
    emergencyAbsentee: `${ES_BASE}/voter-support-spanish/mail-and-absentee-ballot-spanish`,
    designatedAgent: `${ES_BASE}/resources-spanish`,
    assistanceForm: `${ES_BASE}/resources-spanish`,
  },

  deadlines: {
    register: {
      label: 'Último día para inscribirse o cambiar de partido',
      rule: 'La inscripción cierra 15 días antes de la elección.',
    },
    applyMail: {
      label: 'Último día para solicitar una papeleta por correo, en ausencia o alternativa',
      rule: 'Las solicitudes cierran a las 5 p. m. del martes anterior a la elección.',
    },
    emergency: {
      label: 'Solicitudes de papeleta de emergencia (hospital, enfermedad o discapacidad repentina)',
      rule: 'Las solicitudes de emergencia deben llegar a la oficina electoral del condado antes de las 8 p. m. del día de las elecciones.',
    },
    returnMail: {
      label: 'El condado debe recibir las papeletas por correo',
      rule: 'El condado debe recibir la papeleta antes de las 8 p. m. El matasellos no es suficiente.',
    },
    electionDay: {
      label: 'Día de las elecciones: las urnas abren de 7 a. m. a 8 p. m.',
      rule: 'Las primarias se celebran el tercer martes de mayo en los años impares.',
    },
  },

  questions: {
    county: { legend: '¿En qué condado vive?', hint: 'Cada condado organiza sus propias elecciones. Así sabrá a quién llamar.' },
    registered: {
      legend: '¿Está inscrito para votar en su dirección actual?',
      options: { yes: 'Sí', no: 'No, o me mudé', unsure: 'No estoy seguro' },
    },
    party: {
      legend: '¿Está inscrito como demócrata o republicano?',
      hint: 'Las primarias de Pensilvania son cerradas. Solo preguntamos para mostrarle qué habrá en su papeleta. Nunca preguntamos a quién apoya.',
      options: { major: 'Sí, en uno de esos dos', other: 'No: independiente, sin partido u otro partido', unsure: 'No estoy seguro' },
    },
    method: {
      legend: '¿Cómo le gustaría votar?',
      options: { mail: 'Desde casa, por correo', person: 'En persona, en mi lugar de votación', unsure: 'Todavía no sé. Muéstreme mis opciones.' },
    },
    needs: {
      legend: '¿Qué le facilitaría votar?',
      hint: 'Elija todas las que correspondan, o ninguna. Sus respuestas se quedan en este dispositivo.',
      options: {
        entry: 'Entrar al edificio (escalones, estacionamiento, puertas, distancia)',
        print: 'Leer o marcar una papeleta de papel (ceguera, baja visión, uso limitado de las manos, discapacidad de aprendizaje)',
        helper: 'Que una persona de mi elección me ayude a votar',
        delivery: 'Llevar mi papeleta por correo a la oficina electoral',
        ride: 'Conseguir transporte',
        facility: 'Vivo en un hogar de ancianos o centro de cuidado',
        hospital: 'Podría estar en el hospital cerca del día de las elecciones',
      },
    },
    polling: {
      legend: '¿Su condado ha dicho que su lugar de votación no es accesible?',
      hint: 'Los condados deben informar al público qué lugares de votación consideran inaccesibles.',
      options: { no: 'No, es accesible', yes: 'Sí, no es accesible', unsure: 'No sé' },
      extra: 'Tengo 65 años o más',
    },
  },

  options: {
    mail: { name: 'Papeleta de voto por correo', plain: 'Cualquier votante inscrito puede votar por correo. No necesita dar ninguna razón.' },
    alternative: { name: 'Papeleta alternativa', plain: 'Una papeleta de papel que le envían por correo, para votantes discapacitados o de 65 años o más cuyo condado dice que su lugar de votación no es accesible. Puede usarla aunque pudiera entrar.' },
    remote: { name: 'Papeleta remota accesible', plain: 'Permite a los votantes discapacitados marcar una papeleta por correo en la pantalla con su propia tecnología de asistencia, y luego imprimirla y devolverla. Primero solicite una papeleta por correo y luego pida la papeleta remota.' },
    emergency: { name: 'Papeleta de emergencia de voto en ausencia', plain: 'Si se enferma, queda discapacitado o termina en el hospital después de la fecha límite para votar por correo, todavía puede solicitarla hasta las 8 p. m. del día de las elecciones. Una persona que usted autorice puede recogerla y entregarla.' },
    agent: { name: 'Agente designado', plain: 'Si una discapacidad le impide entregar su propia papeleta por correo, puede designar por escrito a una persona para que la entregue.' },
    helper: { name: 'Ayuda en el lugar de votación', plain: 'Puede llevar a una persona de su elección para que lo ayude a votar. No puede ser su empleador, su representante sindical ni el Juez de Elecciones. La primera vez, firmará una Declaración de la necesidad de asistencia para votar.' },
    machine: { name: 'Sistema de votación accesible', plain: 'Cada lugar de votación de Pensilvania debe tener al menos un sistema de votación accesible, por ejemplo con audio o teclas táctiles. Puede ver una demostración del sistema de su condado con anticipación.' },
  },

  doorCheck: {
    arrive: { title: 'Al llegar', items: {
      parking: 'Los espacios de estacionamiento accesible están marcados y libres',
      dropoff: 'Hay un lugar seguro para dejar pasajeros cerca de la entrada',
      path: 'El camino desde el estacionamiento o la acera no tiene escalones y está en buen estado',
      signs: 'Hay letreros que indican la entrada accesible',
    } },
    enter: { title: 'Entrada', items: {
      noStep: 'La entrada no tiene escalones, o hay una rampa instalada y utilizable',
      door: 'La puerta es fácil de abrir, automática o está abierta',
      threshold: 'No hay un umbral alto ni un desnivel en la puerta',
      unlocked: 'La entrada accesible está abierta durante el horario de votación',
    } },
    inside: { title: 'Adentro', items: {
      route: 'El camino hasta la sala de votación está despejado y es lo bastante ancho para una silla de ruedas',
      level: 'La sala de votación está en el piso de la entrada, o hay un ascensor que funciona',
      seating: 'Hay un lugar para sentarse mientras espera',
      lighting: 'La luz es suficiente para leer la papeleta',
    } },
    vote: { title: 'Al votar', items: {
      machineOn: 'El sistema de votación accesible está instalado y encendido',
      machinePrivate: 'El sistema accesible está ubicado de forma que el votante tenga privacidad',
      staffKnow: 'El personal electoral sabe cómo poner en marcha el sistema accesible',
      assistForm: 'Hay formularios de Declaración de la necesidad de asistencia para votar disponibles',
    } },
  },
};

/**
 * Return a copy of data.js with Spanish text and Spanish source pages swapped in.
 * English returns the original module untouched.
 */
export function localize(data, lang) {
  if (lang !== 'es') return data;
  const SOURCES = Object.fromEntries(Object.entries(data.SOURCES).map(([k, s]) => [k, { ...s, url: ES.sourceUrls[k] || s.url }]));
  const ELECTION = {
    ...data.ELECTION,
    name: ES.electionName,
    pollsOpen: ES.pollsOpen,
    pollsClose: ES.pollsClose,
    deadlines: data.ELECTION.deadlines.map((d) => ({ ...d, ...ES.deadlines[d.key], time: ES.times[d.time] ?? d.time })),
  };
  const QUESTIONS = data.QUESTIONS.map((q) => {
    const t = ES.questions[q.id];
    const out = { ...q, legend: t.legend };
    if (q.hint) out.hint = t.hint;
    if (q.options) out.options = q.options.map((o) => ({ ...o, label: t.options[o.value] }));
    if (q.extra) out.extra = { ...q.extra, label: t.extra };
    return out;
  });
  const OPTIONS = data.OPTIONS.map((o) => ({ ...o, ...ES.options[o.id] }));
  const DOOR_CHECK = data.DOOR_CHECK.map((g) => ({
    ...g,
    title: ES.doorCheck[g.id].title,
    items: g.items.map((it) => ({ ...it, text: ES.doorCheck[g.id].items[it.id] })),
  }));
  return { ...data, SOURCES, ELECTION, QUESTIONS, OPTIONS, DOOR_CHECK };
}
