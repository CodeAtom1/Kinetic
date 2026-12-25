export const CATEGORIES = ['Flow', 'Standing', 'Balance', 'Backbend', 'Forward fold', 'Seated', 'Twist', 'Inversion', 'Rest', 'Pranayama'] as const
export type Category = (typeof CATEGORIES)[number]

export interface Pose {
  id: string
  name: string
  english: string
  category: Category
  /** Suggested hold in seconds, for each side or round. */
  holdSec: number
  rounds: number
  /** Held once on the left and once on the right. */
  sides: boolean
  steps: string[]
}

const pose = (id: string, name: string, english: string, category: Category, holdSec: number, rounds: number, sides: boolean, ...steps: string[]): Pose =>
  ({ id, name, english, category, holdSec, rounds, sides, steps })

/** The how-to steps were written by AI and have not been checked by a yoga teacher. */
export const POSES: readonly Pose[] = [
  pose('surya-namaskar', 'Surya Namaskar', 'Sun salutation', 'Flow', 60, 6, false,
    'Start standing with palms together.', 'Move with the breath: reach up, fold, step back to plank, lower, lift the chest, push back to downward dog.', 'Step forward, rise, and bring the palms together. That is one round.'),
  pose('cat-cow', 'Marjaryasana-Bitilasana', 'Cat and cow', 'Flow', 60, 1, false,
    'On hands and knees, wrists under shoulders.', 'Breathe in and let the belly drop as you look forward.', 'Breathe out and round the back.'),
  pose('tadasana', 'Tadasana', 'Mountain pose', 'Standing', 60, 1, false,
    'Stand with feet together or hip-width apart.', 'Spread the weight over both feet and lengthen up through the head.', 'Relax the shoulders and breathe slowly.'),
  pose('utkatasana', 'Utkatasana', 'Chair pose', 'Standing', 30, 2, false,
    'Bend the knees as if sitting back onto a chair.', 'Keep weight in the heels and raise the arms.', 'Keep the chest up.'),
  pose('virabhadrasana-1', 'Virabhadrasana I', 'Warrior one', 'Standing', 30, 1, true,
    'Step one foot well back and turn it out slightly.', 'Bend the front knee over the ankle, hips facing forward.', 'Raise the arms overhead.'),
  pose('virabhadrasana-2', 'Virabhadrasana II', 'Warrior two', 'Standing', 30, 1, true,
    'Stand wide, turn the front foot out.', 'Bend the front knee over the ankle.', 'Stretch the arms to the sides and look over the front hand.'),
  pose('trikonasana', 'Trikonasana', 'Triangle pose', 'Standing', 45, 1, true,
    'Stand wide with the front foot turned out and legs straight.', 'Reach forward, then lower the front hand to shin or floor.', 'Raise the other arm and open the chest.'),
  pose('parsvakonasana', 'Parsvakonasana', 'Side angle pose', 'Standing', 30, 1, true,
    'From a wide stance, bend the front knee.', 'Rest the forearm on the thigh or the hand beside the foot.', 'Reach the top arm over your ear.'),
  pose('vrikshasana', 'Vrikshasana', 'Tree pose', 'Balance', 45, 1, true,
    'Stand on one leg and place the other foot on the calf or inner thigh, not on the knee.', 'Bring palms together.', 'Look at one still point.'),
  pose('garudasana', 'Garudasana', 'Eagle pose', 'Balance', 30, 1, true,
    'Bend the knees and wrap one leg over the other.', 'Cross the opposite arm under and bring the hands together.', 'Sink a little and keep the back tall.'),
  pose('natarajasana', 'Natarajasana', 'Dancer pose', 'Balance', 30, 1, true,
    'Stand on one leg and hold the other ankle behind you.', 'Kick the foot back as the chest tips forward.', 'Reach the free arm ahead.'),
  pose('bhujangasana', 'Bhujangasana', 'Cobra pose', 'Backbend', 30, 3, false,
    'Lie on your front with hands under the shoulders.', 'Lift the chest using the back, pressing lightly with the hands.', 'Keep elbows close and shoulders down.'),
  pose('salabhasana', 'Salabhasana', 'Locust pose', 'Backbend', 20, 3, false,
    'Lie on your front with arms by your sides.', 'Lift the chest, arms and legs together.', 'Keep the neck long.'),
  pose('dhanurasana', 'Dhanurasana', 'Bow pose', 'Backbend', 20, 3, false,
    'Lie on your front and hold your ankles.', 'Kick back to lift the chest and thighs.', 'Keep breathing and lower slowly.'),
  pose('setu-bandhasana', 'Setu Bandhasana', 'Bridge pose', 'Backbend', 30, 3, false,
    'Lie on your back, knees bent, feet hip-width.', 'Press through the feet and lift the hips.', 'Keep the neck relaxed.'),
  pose('ustrasana', 'Ustrasana', 'Camel pose', 'Backbend', 30, 2, false,
    'Kneel with knees hip-width and hands on the lower back.', 'Lift the chest and lean back, reaching for the heels only if comfortable.', 'Come up chest first.'),
  pose('uttanasana', 'Uttanasana', 'Standing forward fold', 'Forward fold', 45, 1, false,
    'Fold from the hips with soft knees.', 'Let the head and arms hang.', 'Roll up slowly.'),
  pose('paschimottanasana', 'Paschimottanasana', 'Seated forward fold', 'Forward fold', 60, 1, false,
    'Sit with legs straight.', 'Hinge at the hips and reach towards the feet, back long.', 'Bend the knees if the hamstrings pull.'),
  pose('adho-mukha-svanasana', 'Adho Mukha Svanasana', 'Downward-facing dog', 'Forward fold', 45, 2, false,
    'From hands and knees, lift the hips up and back.', 'Press the floor away and lengthen the back.', 'Heels move towards the floor; knees may stay bent.'),
  pose('balasana', 'Balasana', 'Child’s pose', 'Rest', 60, 1, false,
    'Kneel, sit back on the heels and fold forward.', 'Rest the forehead down with arms ahead or by your sides.', 'Breathe into the back.'),
  pose('baddha-konasana', 'Baddha Konasana', 'Butterfly pose', 'Seated', 60, 1, false,
    'Sit and bring the soles of the feet together.', 'Let the knees fall out to the sides.', 'Sit tall, or lean forward gently.'),
  pose('vajrasana', 'Vajrasana', 'Thunderbolt pose', 'Seated', 60, 1, false,
    'Kneel and sit on your heels.', 'Rest the hands on the thighs.', 'Keep the back upright.'),
  pose('eka-pada-rajakapotasana', 'Eka Pada Rajakapotasana', 'Pigeon pose', 'Seated', 45, 1, true,
    'Bring one shin forward and stretch the other leg back.', 'Keep the hips level, using a cushion if needed.', 'Stay upright or fold over the front leg.'),
  pose('ardha-matsyendrasana', 'Ardha Matsyendrasana', 'Half spinal twist', 'Twist', 30, 1, true,
    'Sit and cross one foot over the other leg.', 'Sit tall and turn towards the raised knee.', 'Twist gently; do not force it.'),
  pose('supta-matsyendrasana', 'Supta Matsyendrasana', 'Lying twist', 'Twist', 45, 1, true,
    'Lie on your back and draw one knee in.', 'Guide it across the body.', 'Keep both shoulders down.'),
  pose('viparita-karani', 'Viparita Karani', 'Legs up the wall', 'Inversion', 180, 1, false,
    'Sit sideways against a wall, then swing the legs up as you lie back.', 'Rest the arms by your sides.', 'Breathe slowly.'),
  pose('sarvangasana', 'Sarvangasana', 'Shoulder stand', 'Inversion', 30, 1, false,
    'Lie on your back and lift the legs and hips, supporting the back with your hands.', 'Weight stays on the shoulders and arms, never turn the head.', 'Skip it with neck or blood pressure problems.'),
  pose('shavasana', 'Shavasana', 'Corpse pose', 'Rest', 300, 1, false,
    'Lie on your back with arms and legs relaxed.', 'Close the eyes and let the breath settle.', 'Roll to one side before sitting up.'),
  pose('anulom-vilom', 'Anulom Vilom', 'Alternate nostril breathing', 'Pranayama', 300, 1, false,
    'Sit tall. Close the right nostril and breathe in through the left.', 'Close the left, open the right and breathe out.', 'Breathe in through the right, then out through the left, without strain.'),
  pose('bhramari', 'Bhramari', 'Humming bee breath', 'Pranayama', 60, 3, false,
    'Sit tall and gently close the ears with your thumbs.', 'Breathe in, then hum softly while breathing out.', 'Keep the face relaxed.'),
  pose('kapalabhati', 'Kapalabhati', 'Skull-shining breath', 'Pranayama', 30, 3, false,
    'Sit tall. Snap the belly in to push each breath out; let the in-breath happen.', 'Start slowly and stop if dizzy.', 'Skip it if pregnant, or with heart or blood pressure problems.'),
]

const BY_ID = new Map(POSES.map((p) => [p.id, p]))
export const getPose = (id: string): Pose => BY_ID.get(id)!
export const isPoseId = (id: unknown): id is string => typeof id === 'string' && BY_ID.has(id)
