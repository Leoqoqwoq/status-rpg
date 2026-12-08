import Body, { type ExtendedBodyPart, type Slug } from 'react-muscle-highlighter'
import type { BodySide } from '../lib/exercises.ts'

const SKIN = '#c9865a'
const HAIR = '#16110e'
const CLOTH = '#2a211c'
const BOOT = '#1c1612'
const RED = '#fe5b7f'

const MUSCLE: Partial<Record<Slug, string>> = {
  deltoids: 'ombros',
  chest: 'peito',
  biceps: 'biceps',
  abs: 'abdomen',
  obliques: 'abdomen',
  quadriceps: 'quadriceps',
  calves: 'panturrilha',
  tibialis: 'panturrilha',
  trapezius: 'trapezio',
  'upper-back': 'dorsais',
  triceps: 'triceps',
  'lower-back': 'lombar',
  gluteal: 'gluteos',
  hamstring: 'posteriores',
}

const LOOK: Partial<Record<Slug, string>> = {
  hair: HAIR,
  head: SKIN,
  neck: SKIN,
  hands: SKIN,
  forearm: SKIN,
  feet: BOOT,
  ankles: BOOT,
  knees: CLOTH,
  adductors: CLOTH,
  quadriceps: CLOTH,
  hamstring: CLOTH,
  gluteal: CLOTH,
  calves: BOOT,
  tibialis: BOOT,
}

function figure(selected: string): ExtendedBodyPart[] {
  const slugs = new Set<Slug>([...Object.keys(LOOK), ...Object.keys(MUSCLE)] as Slug[])
  return [...slugs].map((slug) => ({
    slug,
    color: MUSCLE[slug] === selected ? RED : (LOOK[slug] ?? SKIN),
  }))
}

export function MuscleMap({
  side,
  selected,
  onSelect,
}: {
  side: BodySide
  selected: string
  onSelect: (muscleId: string) => void
}) {
  return (
    <div className="character-doll mx-auto w-fit">
      <Body
        data={figure(selected)}
        side={side === 'frente' ? 'front' : 'back'}
        gender="male"
        scale={1.2}
        border="#5c4033"
        defaultFill={SKIN}
        onBodyPartPress={(part) => {
          const muscle = part.slug ? MUSCLE[part.slug] : undefined
          if (muscle) onSelect(muscle)
        }}
      />
    </div>
  )
}
