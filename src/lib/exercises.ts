import { WGER_EXERCISES } from './wgerCatalog.ts'

export type Difficulty = 'facil' | 'medio' | 'dificil'
export type BodySide = 'frente' | 'costas'

export type Muscle = {
  id: string
  name: string
  sides: BodySide[]
}

export type ExerciseVideo = {
  src: string
  author: string
  source: string
  credit: string
}

export type Exercise = {
  id: string
  name: string
  muscleId: string
  difficulty: Difficulty
  cue: string
  video?: ExerciseVideo
}

function clip(exerciseId: number, file: string): ExerciseVideo {
  return {
    src: `https://wger.de/media/exercise-video/${exerciseId}/${file}`,
    author: 'Goulart',
    source: `https://wger.de/en/exercise/${exerciseId}/view`,
    credit: 'CC BY-SA 4.0 · wger.de',
  }
}

function demo(src: string, author: string, source: string, credit: string): ExerciseVideo {
  return { src, author, source, credit }
}

export const DIFFICULTY_SCORE: Record<Difficulty, { label: string; xp: number; load: number }> = {
  facil: { label: 'Fácil', xp: 10, load: 15 },
  medio: { label: 'Médio', xp: 20, load: 25 },
  dificil: { label: 'Difícil', xp: 35, load: 40 },
}

export const MUSCLES: Muscle[] = [
  { id: 'ombros', name: 'Ombros', sides: ['frente'] },
  { id: 'peito', name: 'Peito', sides: ['frente'] },
  { id: 'biceps', name: 'Bíceps', sides: ['frente'] },
  { id: 'abdomen', name: 'Abdômen', sides: ['frente'] },
  { id: 'quadriceps', name: 'Quadríceps', sides: ['frente'] },
  { id: 'panturrilha', name: 'Panturrilha', sides: ['frente', 'costas'] },
  { id: 'trapezio', name: 'Trapézio', sides: ['costas'] },
  { id: 'dorsais', name: 'Dorsais', sides: ['costas'] },
  { id: 'triceps', name: 'Tríceps', sides: ['costas'] },
  { id: 'lombar', name: 'Lombar', sides: ['costas'] },
  { id: 'gluteos', name: 'Glúteos', sides: ['costas'] },
  { id: 'posteriores', name: 'Posteriores', sides: ['costas'] },
]

const CORE: Exercise[] = [
  {
    id: 'ombros-elevacao',
    name: 'Elevação lateral',
    muscleId: 'ombros',
    difficulty: 'facil',
    cue: 'Suba os braços até a linha dos ombros, com os cotovelos levemente dobrados.',
    video: clip(348, 'db747ec0-6f38-4735-a0e4-5e5048a7536c.mp4'),
  },
  {
    id: 'ombros-desenvolvimento',
    name: 'Desenvolvimento com halteres',
    muscleId: 'ombros',
    difficulty: 'medio',
    cue: 'Empurre os halteres de perto dos ombros até os braços ficarem acima da cabeça.',
    video: clip(567, 'ba7c85db-40f6-4dde-87f2-c44bc4ff2616.mp4'),
  },
  {
    id: 'ombros-militar',
    name: 'Desenvolvimento militar',
    muscleId: 'ombros',
    difficulty: 'dificil',
    cue: 'Empurre a barra a partir dos ombros, sem arquear a lombar.',
    video: clip(566, '7e0d9484-1226-486c-9c57-990fac0e258a.mp4'),
  },
  {
    id: 'peito-flexao',
    name: 'Flexão',
    muscleId: 'peito',
    difficulty: 'facil',
    cue: 'Desça o peito até perto do chão e empurre o corpo de volta.',
    video: demo(
      'https://videos.pexels.com/video-files/5195148/5195148-hd_1280_720_30fps.mp4',
      'Fabián Arturo Sosa García',
      'https://www.pexels.com/video/a-man-doing-push-ups-at-home-5195148/',
      'Licença Pexels',
    ),
  },
  {
    id: 'peito-halteres',
    name: 'Supino com halteres',
    muscleId: 'peito',
    difficulty: 'medio',
    cue: 'Desça os halteres até o peito e empurre até os braços estenderem.',
    video: clip(75, '80b9ff28-2c65-4c3d-8dfd-ed573ed60d2c.MP4'),
  },
  {
    id: 'peito-supino',
    name: 'Supino reto',
    muscleId: 'peito',
    difficulty: 'dificil',
    cue: 'Desça a barra até o peito e empurre com os pés firmes no chão.',
    video: clip(73, 'cfb72002-898f-443a-a124-a0bce8a2e6ad.MP4'),
  },
  {
    id: 'biceps-martelo',
    name: 'Rosca martelo',
    muscleId: 'biceps',
    difficulty: 'facil',
    cue: 'Dobre os cotovelos com as palmas voltadas uma para a outra.',
    video: clip(272, '90caa959-13da-4620-94cb-d99212158bb8.mp4'),
  },
  {
    id: 'biceps-direta',
    name: 'Rosca direta',
    muscleId: 'biceps',
    difficulty: 'medio',
    cue: 'Leve a barra até os ombros, sem balançar o tronco.',
    video: clip(91, '1dc0dbef-ae06-4938-991a-65c24cde5c38.mp4'),
  },
  {
    id: 'biceps-concentrada',
    name: 'Rosca concentrada',
    muscleId: 'biceps',
    difficulty: 'dificil',
    cue: 'Apoie o cotovelo na coxa e suba o halter só com o bíceps.',
    video: clip(584, 'b9e771b9-0a63-4157-9aa2-6c3ccbeccfc3.mp4'),
  },
  {
    id: 'abdomen-prancha',
    name: 'Prancha',
    muscleId: 'abdomen',
    difficulty: 'facil',
    cue: 'Mantenha o corpo reto, apoiado nos antebraços e nas pontas dos pés.',
    video: demo(
      'https://videos.pexels.com/video-files/6116152/6116152-hd_1280_720_50fps.mp4',
      'Harvey Tan Villarino',
      'https://www.pexels.com/video/people-doing-planking-6116152/',
      'Licença Pexels',
    ),
  },
  {
    id: 'abdomen-curto',
    name: 'Abdominal curto',
    muscleId: 'abdomen',
    difficulty: 'medio',
    cue: 'Suba só as escápulas do chão, sem puxar o pescoço.',
    video: demo(
      'https://upload.wikimedia.org/wikipedia/commons/f/f4/Muscle_Strengthening_at_Home_-_Sit-ups.webm',
      'Centers for Disease Control and Prevention',
      'https://commons.wikimedia.org/wiki/File:Muscle_Strengthening_at_Home_-_Sit-ups.webm',
      'Domínio público · CDC',
    ),
  },
  {
    id: 'abdomen-roda',
    name: 'Roda abdominal',
    muscleId: 'abdomen',
    difficulty: 'dificil',
    cue: 'Role para a frente com o corpo firme e volte sem desabar a lombar.',
    video: demo(
      'https://videos.pexels.com/video-files/8544662/8544662-hd_1280_720_25fps.mp4',
      'KoolShooters',
      'https://www.pexels.com/video/close-up-of-a-man-using-an-ab-roller-on-a-boardwalk-by-a-beach-8544662/',
      'Licença Pexels',
    ),
  },
  {
    id: 'quadriceps-banco',
    name: 'Agachamento no banco',
    muscleId: 'quadriceps',
    difficulty: 'facil',
    cue: 'Sente e levante do banco, com os joelhos na direção das pontas dos pés.',
    video: clip(615, '341081aa-218d-4011-8e71-fe3ffde3a20e.mp4'),
  },
  {
    id: 'quadriceps-goblet',
    name: 'Agachamento goblet',
    muscleId: 'quadriceps',
    difficulty: 'medio',
    cue: 'Segure um peso junto ao peito e desça até as coxas ficarem quase paralelas ao chão.',
    video: clip(615, '341081aa-218d-4011-8e71-fe3ffde3a20e.mp4'),
  },
  {
    id: 'quadriceps-frontal',
    name: 'Agachamento frontal',
    muscleId: 'quadriceps',
    difficulty: 'dificil',
    cue: 'Segure a barra à frente dos ombros e desça com o tronco alto.',
    video: clip(257, '01b07979-f498-45ec-b074-4b9bcac49f2d.mp4'),
  },
  {
    id: 'panturrilha-pe',
    name: 'Elevação em pé',
    muscleId: 'panturrilha',
    difficulty: 'facil',
    cue: 'Suba na ponta dos pés e desça o calcanhar com controle.',
    video: clip(622, '53776e4d-a2f3-4042-b3c1-b0f2be2d99af.mp4'),
  },
  {
    id: 'panturrilha-degrau',
    name: 'Elevação no degrau',
    muscleId: 'panturrilha',
    difficulty: 'medio',
    cue: 'Deixe o calcanhar descer abaixo do degrau e suba até a ponta do pé.',
    video: clip(622, '1eb8afcb-4c81-49d1-87be-bccec261473e.mp4'),
  },
  {
    id: 'panturrilha-unipodal',
    name: 'Elevação unipodal',
    muscleId: 'panturrilha',
    difficulty: 'dificil',
    cue: 'Faça a elevação sustentando o corpo em um pé só.',
    video: demo(
      'https://upload.wikimedia.org/wikipedia/commons/9/91/Muscle_Strengthening_at_Home_-_Toe_Lift.webm',
      'Centers for Disease Control and Prevention',
      'https://commons.wikimedia.org/wiki/File:Muscle_Strengthening_at_Home_-_Toe_Lift.webm',
      'Domínio público · CDC',
    ),
  },
  {
    id: 'trapezio-encolhimento',
    name: 'Encolhimento',
    muscleId: 'trapezio',
    difficulty: 'facil',
    cue: 'Eleve os ombros em direção às orelhas e desça sem girar.',
    video: clip(572, '06aa0297-4619-45d5-bc25-90cce4979d1a.mp4'),
  },
  {
    id: 'trapezio-remada',
    name: 'Remada alta',
    muscleId: 'trapezio',
    difficulty: 'medio',
    cue: 'Puxe a barra ao longo do corpo até a altura do peito.',
    video: clip(693, '61140d65-3014-49b6-9d18-f98f71153e03.mp4'),
  },
  {
    id: 'trapezio-barra',
    name: 'Encolhimento com barra',
    muscleId: 'trapezio',
    difficulty: 'dificil',
    cue: 'Segure a barra à frente do corpo e eleve os ombros sem dobrar os cotovelos.',
    video: clip(570, 'd79897e2-4593-4e50-8e8f-eb43a692c123.mp4'),
  },
  {
    id: 'dorsais-unilateral',
    name: 'Remada unilateral',
    muscleId: 'dorsais',
    difficulty: 'facil',
    cue: 'Apoie um joelho e puxe o halter em direção ao quadril.',
    video: clip(81, 'e77555c7-8165-44c9-904d-2007471d8232.mp4'),
  },
  {
    id: 'dorsais-curvada',
    name: 'Remada curvada',
    muscleId: 'dorsais',
    difficulty: 'medio',
    cue: 'Com o tronco inclinado, puxe a barra em direção à barriga.',
    video: clip(83, '3719fa1a-33f3-44f8-a521-44f26731f7cf.mp4'),
  },
  {
    id: 'dorsais-fixa',
    name: 'Barra fixa',
    muscleId: 'dorsais',
    difficulty: 'dificil',
    cue: 'Puxe o corpo até o queixo passar a barra e desça até os braços estenderem.',
    video: clip(475, '11ab2a25-ca6b-481f-9161-1043c17e2534.mp4'),
  },
  {
    id: 'triceps-banco',
    name: 'Mergulho no banco',
    muscleId: 'triceps',
    difficulty: 'facil',
    cue: 'Com as mãos no banco atrás do corpo, dobre os cotovelos e empurre de volta.',
    video: clip(194, '5a211a6c-18e4-4a71-ba99-a957f5eb53b0.mp4'),
  },
  {
    id: 'triceps-testa',
    name: 'Tríceps testa',
    muscleId: 'triceps',
    difficulty: 'medio',
    cue: 'Desça o peso em direção à testa e estenda os cotovelos.',
    video: clip(1480, 'c02011b0-2a2e-4fc1-a5d7-fb5c861b65ad.mp4'),
  },
  {
    id: 'triceps-paralelas',
    name: 'Paralelas',
    muscleId: 'triceps',
    difficulty: 'dificil',
    cue: 'Sustente o corpo nas barras e dobre os cotovelos até os ombros descerem.',
    video: clip(194, 'd039ec90-474d-47a9-a3ad-bf0b00828c82.MP4'),
  },
  {
    id: 'lombar-superman',
    name: 'Superman',
    muscleId: 'lombar',
    difficulty: 'facil',
    cue: 'Deitado de bruços, eleve o peito e as pernas ao mesmo tempo.',
    video: demo(
      'https://upload.wikimedia.org/wikipedia/commons/a/a4/Muscle_Strengthening_at_Home_-_Superman.webm',
      'Centers for Disease Control and Prevention',
      'https://commons.wikimedia.org/wiki/File:Muscle_Strengthening_at_Home_-_Superman.webm',
      'Domínio público · CDC',
    ),
  },
  {
    id: 'lombar-extensao',
    name: 'Extensão no chão',
    muscleId: 'lombar',
    difficulty: 'medio',
    cue: 'Eleve o peito do chão e desça sem esticar o pescoço.',
    video: demo(
      'https://upload.wikimedia.org/wikipedia/commons/a/a4/Muscle_Strengthening_at_Home_-_Superman.webm',
      'Centers for Disease Control and Prevention',
      'https://commons.wikimedia.org/wiki/File:Muscle_Strengthening_at_Home_-_Superman.webm',
      'Domínio público · CDC',
    ),
  },
  {
    id: 'lombar-boanoite',
    name: 'Boa-noite',
    muscleId: 'lombar',
    difficulty: 'dificil',
    cue: 'Incline o tronco à frente com as costas retas e volte até ficar em pé.',
    video: clip(184, '264851ae-0fa3-4ff8-9f55-4208c7fe1f2d.mp4'),
  },
  {
    id: 'gluteos-ponte',
    name: 'Ponte de glúteos',
    muscleId: 'gluteos',
    difficulty: 'facil',
    cue: 'Deitado, eleve o quadril até o corpo formar uma linha reta.',
    video: demo(
      'https://videos.pexels.com/video-files/8520042/8520042-hd_2048_840_25fps.mp4',
      'KoolShooters',
      'https://www.pexels.com/video/a-man-doing-glute-bridges-8520042/',
      'Licença Pexels',
    ),
  },
  {
    id: 'gluteos-pelve',
    name: 'Elevação pélvica',
    muscleId: 'gluteos',
    difficulty: 'medio',
    cue: 'Com os ombros apoiados, empurre o quadril para cima apertando os glúteos.',
    video: clip(294, '77b99a16-da82-4236-8f1c-54d51e8b9d57.mp4'),
  },
  {
    id: 'gluteos-bulgaro',
    name: 'Agachamento búlgaro',
    muscleId: 'gluteos',
    difficulty: 'dificil',
    cue: 'Com um pé apoiado atrás, desça até o joelho de trás quase tocar o chão.',
    video: clip(1706, 'b49070e3-e460-4ad5-be17-fbcaa13ba6e9.mp4'),
  },
  {
    id: 'posteriores-ponte',
    name: 'Ponte unilateral',
    muscleId: 'posteriores',
    difficulty: 'facil',
    cue: 'Eleve o quadril com um pé só, sem girar a pelve.',
    video: demo(
      'https://videos.pexels.com/video-files/8520042/8520042-hd_2048_840_25fps.mp4',
      'KoolShooters',
      'https://www.pexels.com/video/a-man-doing-glute-bridges-8520042/',
      'Licença Pexels',
    ),
  },
  {
    id: 'posteriores-stiff',
    name: 'Stiff com halteres',
    muscleId: 'posteriores',
    difficulty: 'medio',
    cue: 'Desça os halteres com as pernas quase retas e as costas firmes.',
    video: clip(507, 'b683ff23-5eb7-4631-bd82-12ca7cd61165.mp4'),
  },
  {
    id: 'posteriores-goodmorning',
    name: 'Good morning',
    muscleId: 'posteriores',
    difficulty: 'dificil',
    cue: 'Incline o tronco com a barra nas costas, sentindo a parte de trás das coxas.',
    video: clip(630, 'f5e3c55a-d660-446d-90ae-692b07cfaec0.mp4'),
  },
]

export const EXERCISES: Exercise[] = [...CORE, ...WGER_EXERCISES]

const byId = new Map(EXERCISES.map((exercise) => [exercise.id, exercise]))

export function exerciseById(id: string): Exercise | undefined {
  return byId.get(id)
}

export function muscleById(id: string): Muscle | undefined {
  return MUSCLES.find((muscle) => muscle.id === id)
}

export function isDifficulty(value: string): value is Difficulty {
  return value === 'facil' || value === 'medio' || value === 'dificil'
}
