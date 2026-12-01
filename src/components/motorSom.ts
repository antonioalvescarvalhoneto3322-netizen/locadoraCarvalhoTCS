/**
 * O ronco do motor da corrida. Não usamos arquivo de áudio: o som é criado
 * na hora pelo navegador, com a Web Audio API.
 * Ele acelera, troca de marcha três vezes e depois tira o pé.
 * Devolve uma função que corta o som, caso a pessoa clique em Pular.
 */
export function tocarRoncoMotor(duracao = 3.6): () => void {
  let ctx: AudioContext;
  try {
    ctx = new AudioContext();
  } catch {
    return () => undefined; // navegador sem áudio? Então a corrida segue em silêncio, sem erro
  }
  void ctx.resume();
  const t0 = ctx.currentTime + 0.05;
  const fim = t0 + duracao;

  // Distorção: deixa o som mais "sujo" e agressivo, como escapamento de carro esportivo.
  const distorcao = ctx.createWaveShaper();
  const n = 1024;
  const curva = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curva[i] = ((Math.PI + 60) * x) / (Math.PI + 60 * Math.abs(x));
  }
  distorcao.curve = curva;

  const filtro = ctx.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.Q.value = 6;

  const volume = ctx.createGain();
  volume.gain.setValueAtTime(0, t0);
  volume.gain.linearRampToValueAtTime(0.35, t0 + 0.08);
  volume.gain.setValueAtTime(0.35, fim - 0.6);
  volume.gain.linearRampToValueAtTime(0, fim);

  distorcao.connect(filtro);
  filtro.connect(volume);
  volume.connect(ctx.destination);

  // Três geradores de onda tocando juntos. Um sozinho soaria fino, como um apito;
  // juntos fazem o som grave e encorpado de motor.
  const osciladores: { osc: OscillatorNode; mult: number }[] = [
    { osc: ctx.createOscillator(), mult: 1 },
    { osc: ctx.createOscillator(), mult: 0.5 },
    { osc: ctx.createOscillator(), mult: 2.01 },
  ];
  osciladores[0].osc.type = "sawtooth";
  osciladores[1].osc.type = "square";
  osciladores[2].osc.type = "sawtooth";

  // O "roteiro" da aceleração: em que segundo o motor chega em qual rotação.
  // Cada linha é [segundo, frequência, é troca de marcha?]. Na troca, a rotação cai de repente.
  const rotacao: [number, number, boolean][] = [
    [0, 34, false],
    [0.35, 38, false], // parado, só roncando
    [1.25, 135, false], // acelerando em 1ª
    [1.33, 82, true], // troca de marcha: a rotação cai
    [2.25, 158, false], // acelerando em 2ª
    [2.33, 104, true], // troca de marcha de novo
    [3.1, 172, false], // acelerando em 3ª
    [duracao, 70, false], // tirando o pé do acelerador
  ];

  for (const { osc, mult } of osciladores) {
    const ganho = ctx.createGain();
    ganho.gain.value = mult === 1 ? 0.6 : mult < 1 ? 0.5 : 0.18;
    osc.connect(ganho);
    ganho.connect(distorcao);
    osc.frequency.setValueAtTime(rotacao[0][1] * mult, t0);
    for (const [tempo, freq, brusca] of rotacao.slice(1)) {
      if (brusca) osc.frequency.exponentialRampToValueAtTime(freq * mult, t0 + tempo);
      else osc.frequency.linearRampToValueAtTime(freq * mult, t0 + tempo);
    }
    osc.start(t0);
    osc.stop(fim + 0.05);
  }

  // O filtro vai "abrindo" junto com a rotação. É isso que faz o som ficar
  // mais agudo conforme o carro acelera, como num motor de verdade.
  filtro.frequency.setValueAtTime(rotacao[0][1] * 8, t0);
  for (const [tempo, freq] of rotacao.slice(1)) {
    filtro.frequency.linearRampToValueAtTime(freq * 9, t0 + tempo);
  }

  // Um chiado baixinho por trás, que lembra vento e escapamento.
  const buffer = ctx.createBuffer(1, ctx.sampleRate * duracao, ctx.sampleRate);
  const dados = buffer.getChannelData(0);
  for (let i = 0; i < dados.length; i++) dados[i] = Math.random() * 2 - 1;
  const ruido = ctx.createBufferSource();
  ruido.buffer = buffer;
  const filtroRuido = ctx.createBiquadFilter();
  filtroRuido.type = "bandpass";
  filtroRuido.frequency.value = 500;
  const ganhoRuido = ctx.createGain();
  ganhoRuido.gain.value = 0.05;
  ruido.connect(filtroRuido);
  filtroRuido.connect(ganhoRuido);
  ganhoRuido.connect(volume);
  ruido.start(t0);

  const encerrar = window.setTimeout(() => void ctx.close(), (duracao + 0.3) * 1000);

  return () => {
    window.clearTimeout(encerrar);
    void ctx.close();
  };
}
