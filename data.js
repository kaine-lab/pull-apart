// What each muscle group shows. Offsets in model mm: x = its left, y = back, z = up.
// parts: [part name, offset, label, note]. Parts without a label just move along.
export const GEAR = ['No gear', 'Dumbbells', 'Full gym'];
export const GROUPS = {
  chest: {
    h: 'Chest', job: 'Pushes things away and hugs them back in.', cam: [20, 11.6, 19.5],
    parts: [['clavicular part of left pectoralis major', [45, -150, 95], 'Upper chest', 'Hangs from the collarbone'], ['sternocostal part of left pectoralis major', [105, -210, 5], 'Mid chest', 'The big fan off the breastbone'], ['abdominal part of left pectoralis major', [70, -170, -125], 'Lower chest', 'A thin strip that reaches the abs']],
    ex: [[['Push-up', '3 × 12'], ['Incline push-up', '3 × 15'], ['Decline push-up', '3 × 10'], ['Chair dip', '3 × 10']], [['Dumbbell bench press', '3 × 10'], ['Incline dumbbell press', '3 × 10'], ['Dumbbell fly', '3 × 12'], ['Floor press', '3 × 10']], [['Barbell bench press', '3 × 8'], ['Cable crossover', '3 × 12'], ['Machine chest press', '3 × 10'], ['Incline barbell press', '3 × 8']]],
    how: ['Hands a bit wider than your shoulders. Body in one straight line, chest down to a fist off the floor, then press.', 'Lie on a bench, dumbbells beside your chest. Press up until your arms are straight, lower slowly.', 'Shoulder blades back and down. Lower the bar to mid chest, press it up over your shoulders. Use a spotter or safeties.'],
  },
  back: {
    h: 'Back', job: 'Everything that pulls. Three layers deep.', cam: [186, 11, 22.8],
    parts: [['descending part of right trapezius', [-70, 150, 62], 'Trapezius', 'Neck to mid back, moves the shoulder blade'], ['transverse part of right trapezius', [-70, 170, 46]], ['ascending part of right trapezius', [-70, 170, 30]], ['right rhomboid major', [0, 34, 0], 'Rhomboids', 'Pull the shoulder blades together'], ['right rhomboid minor', [0, 34, 0]], ['latissimus dorsi right', [-95, 190, -100], 'Lats', 'They give your back its width'], ['right longissimus thoracis', [0, 26, 0], 'Erectors', 'Keep you upright all day'], ['right iliocostalis lumborum', [0, 26, 0]]],
    ex: [[['Superman hold', '3 × 30 s'], ['Towel row on a door', '3 × 12'], ['Reverse snow angel', '3 × 12'], ['Bird dog', '3 × 10 each']], [['One-arm row', '3 × 10 each'], ['Bent-over row', '3 × 10'], ['Dumbbell pullover', '3 × 12'], ['Chest-supported row', '3 × 10']], [['Lat pulldown', '3 × 10'], ['Seated cable row', '3 × 10'], ['Face pull', '3 × 15'], ['Back extension', '3 × 12']]],
    how: ['Lie face down, arms ahead. Lift arms, chest and legs a little off the floor and hold without holding your breath.', 'One hand and knee on a bench, back flat. Pull the dumbbell to your hip, lower it slowly.', 'Lean back slightly. Pull the bar to your upper chest, elbows down, then let it rise slowly.'],
  },
  delts: {
    h: 'Shoulders', job: 'One muscle, three heads. Train all three.', cam: [284, 12, 19.5],
    parts: [['acromial part of right deltoid', [-120, -10, 78], 'Side delt', 'Lifts the arm out to the side'], ['clavicular part of right deltoid', [-60, -115, 0], 'Front delt', 'Lifts the arm forward'], ['spinal part of right deltoid', [-50, 78, 0], 'Rear delt', 'Pulls it back']],
    ex: [[['Pike push-up', '3 × 8'], ['Wall walk', '3 × 4'], ['Plank shoulder tap', '3 × 20'], ['Prone Y raise', '3 × 12']], [['Lateral raise', '3 × 15'], ['Overhead press', '3 × 8'], ['Rear delt fly', '3 × 15'], ['Arnold press', '3 × 10']], [['Barbell overhead press', '3 × 8'], ['Cable lateral raise', '3 × 15'], ['Reverse pec deck', '3 × 15'], ['Machine shoulder press', '3 × 10']]],
    how: ['Hips high, body in an upside-down V. Lower the top of your head toward the floor, press back up.', 'Soft elbows. Raise the dumbbells out to the sides until they reach shoulder height, then lower them slowly.', 'Bar at your collarbone, ribs down. Press straight up and finish with the bar over the middle of your feet.'],
  },
  arms: {
    h: 'Arms', job: 'Biceps bend the elbow, triceps straighten it.', cam: [62, 11.2, 20],
    parts: [['long head of left biceps brachii', [50, -95, 50], 'Biceps, long head', 'The outer half of the peak'], ['short head of left biceps brachii', [-20, -135, -10], 'Biceps, short head', 'The inner half'], ['left brachialis', [70, -45, -60], 'Brachialis', 'Sits under the biceps, bends the elbow in any grip'], ['long head of left triceps brachii', [30, 85, 20], 'Triceps', 'Three heads, most of your upper arm'], ['lateral head of left triceps brachii', [75, 60, 20]], ['medial head of left triceps brachii', [50, 55, -20]]],
    ex: [[['Close-grip push-up', '3 × 10'], ['Chair dip', '3 × 10'], ['Towel curl', '3 × 12'], ['Chin-up', '3 × 6']], [['Dumbbell curl', '3 × 12'], ['Hammer curl', '3 × 12'], ['Overhead extension', '3 × 12'], ['Kickback', '3 × 15']], [['Cable curl', '3 × 12'], ['Triceps pushdown', '3 × 12'], ['Preacher curl', '3 × 10'], ['Skull crusher', '3 × 10']]],
    how: ['Hands under your chest. Keep the elbows close to your ribs all the way down and up.', 'Elbows stay at your sides. Curl up, turn the palms to the ceiling, lower for a slow count of three.', 'Stand tall, elbows pinned. Curl the handle to your shoulders and keep the cable tight on the way down.'],
  },
  core: {
    h: 'Core', job: 'Holds your trunk still while everything else moves.', cam: [24, 10.4, 21],
    parts: [['rectus abdominis left', [70, -190, 20], 'Rectus abdominis', 'The six-pack, bends the trunk forward'], ['left external oblique', [95, -60, -10], 'External oblique', 'Twists and side-bends'], ['left serratus anterior', [60, -30, 45], 'Serratus', 'The fingers along your ribs']],
    ex: [[['Plank', '3 × 40 s'], ['Dead bug', '3 × 10 each'], ['Side plank', '3 × 30 s each'], ['Bicycle crunch', '3 × 20']], [['Weighted dead bug', '3 × 10 each'], ['Suitcase carry', '3 × 30 s each'], ['Russian twist', '3 × 20'], ['Weighted crunch', '3 × 12']], [['Cable crunch', '3 × 12'], ['Pallof press', '3 × 12 each'], ['Hanging knee raise', '3 × 10'], ['Ab wheel', '3 × 8']]],
    how: ['Elbows under shoulders. Squeeze your glutes, keep a straight line from head to heels and breathe.', 'On your back, arms up with a light dumbbell. Lower the opposite arm and leg, lower back stays on the floor.', 'Kneel under the cable, rope by your ears. Curl your ribs toward your hips, hips stay still.'],
  },
  glutes: {
    h: 'Glutes', job: 'Drive the hips forward and keep the pelvis level.', noArms: 1, cam: [212, 8.2, 19],
    parts: [['right gluteus maximus', [-60, 210, 20], 'Gluteus maximus', 'The big one, straightens the hip'], ['right gluteus medius', [-140, 70, 80], 'Gluteus medius', 'Keeps the pelvis level when you walk'], ['right gluteus minimus', [-60, 30, 40], 'Gluteus minimus', 'The small one underneath'], ['right piriformis', [0, 70, -20], 'Piriformis', 'Turns the thigh outward']],
    ex: [[['Glute bridge', '3 × 15'], ['Single-leg bridge', '3 × 10 each'], ['Donkey kick', '3 × 15 each'], ['Side-lying leg raise', '3 × 15 each']], [['Dumbbell hip thrust', '3 × 12'], ['Romanian deadlift', '3 × 10'], ['Reverse lunge', '3 × 10 each'], ['Step-up', '3 × 10 each']], [['Barbell hip thrust', '3 × 8'], ['Cable kickback', '3 × 12 each'], ['Hip abduction machine', '3 × 15'], ['Leg press, feet high', '3 × 10']]],
    how: ['On your back, feet flat. Push through your heels, lift the hips, squeeze for a second at the top.', 'Upper back on a bench, dumbbell on your hips. Drive up until your trunk is level, chin tucked.', 'Pad the bar. Upper back on the bench, drive the hips up until your trunk is level with the floor.'],
  },
  quads: {
    h: 'Quads', job: 'Four muscles, one job: they straighten your knee.', cam: [28, 5.8, 23.5], noArms: 1,
    parts: [['left rectus femoris', [-6, -175, 62], 'Rectus femoris', 'The only one that also crosses the hip'], ['left vastus lateralis', [140, 20, 62], 'Vastus lateralis', 'Outer thigh, the biggest of the four'], ['left vastus medialis', [-95, -120, -40], 'Vastus medialis', 'The teardrop just above the knee'], ['left vastus intermedius', [74, -60, -20], 'Vastus intermedius', 'Hidden under the rectus femoris']],
    ex: [[['Bodyweight squat', '3 × 12'], ['Walking lunge', '3 × 10 each'], ['Wall sit', '3 × 40 s'], ['Split squat', '3 × 8 each']], [['Goblet squat', '3 × 10'], ['Dumbbell lunge', '3 × 8 each'], ['Bulgarian split squat', '3 × 8 each'], ['Heel-raised squat', '3 × 12']], [['Back squat', '3 × 8'], ['Leg press', '3 × 10'], ['Leg extension', '3 × 12'], ['Hack squat', '3 × 10']]],
    how: ['Feet shoulder width. Sit back and down until your thighs are level with the floor, then push up through the whole foot.', 'Hold one dumbbell against your chest. Squat between your knees, keep the chest tall, stand up.', 'Bar on your upper back, brace. Sit down between your hips, drive up. Set the safeties first.'],
  },
  hams: {
    h: 'Hamstrings', job: 'Bend the knee and pull the hip back.', cam: [200, 5.8, 22], noArms: 1,
    parts: [['long head of right biceps femoris', [-110, 150, 20], 'Biceps femoris', 'The outer one, two heads'], ['short head of right biceps femoris', [-90, 90, -30]], ['right semitendinosus', [-10, 190, 40], 'Semitendinosus', 'Ends in the long cord behind your knee'], ['right semimembranosus', [70, 110, -30], 'Semimembranosus', 'The wide flat one on the inside']],
    ex: [[['Sliding leg curl', '3 × 8'], ['Hamstring walkout', '3 × 8'], ['Single-leg bridge', '3 × 10 each'], ['Good morning', '3 × 15']], [['Romanian deadlift', '3 × 10'], ['Single-leg deadlift', '3 × 8 each'], ['Dumbbell leg curl', '3 × 12'], ['Dumbbell swing', '3 × 15']], [['Seated leg curl', '3 × 12'], ['Lying leg curl', '3 × 12'], ['Barbell Romanian deadlift', '3 × 8'], ['Cable pull-through', '3 × 12']]],
    how: ['On your back, heels on a towel, hips up. Slide the feet away slowly, pull them back.', 'Soft knees, flat back. Push the hips back, dumbbells close to your legs, stand up when you feel the stretch.', 'Set the pad just above your heels. Curl down fully, let it up slowly for a count of three.'],
  },
  calves: {
    h: 'Calves', job: 'Push you off the ground with every step.', cam: [204, 3.4, 18], noArms: 1,
    parts: [['medial head of right gastrocnemius', [40, 150, 40], 'Gastrocnemius', 'The two heads you can see'], ['lateral head of right gastrocnemius', [-110, 130, 40]], ['right soleus', [-20, 60, -10], 'Soleus', 'Wide and flat, works when the knee is bent'], ['right calcaneal tendon', [0, 90, -50], 'Achilles tendon', 'Ties both of them to the heel']],
    ex: [[['Calf raise', '3 × 20'], ['Single-leg calf raise', '3 × 12 each'], ['Bent-knee calf raise', '3 × 20'], ['Jump rope', '3 × 60 s']], [['Dumbbell calf raise', '3 × 15'], ['Seated dumbbell raise', '3 × 20'], ['Single-leg, loaded', '3 × 10 each'], ["Farmer's walk on toes", '3 × 30 s']], [['Standing calf machine', '3 × 12'], ['Seated calf machine', '3 × 15'], ['Leg press calf raise', '3 × 15'], ['Smith machine raise', '3 × 12']]],
    how: ['Stand on a step, heels hanging. Go all the way down, then rise as high as you can and pause.', 'Same move with a dumbbell in one hand and the other hand on a wall.', 'Full stretch at the bottom, one second pause at the top. No bouncing.'],
  },
};
// which model groups glow for a muscle group on the week screen, and which click opens it
export const GLOW = { chest: ['chest'], back: ['lats', 'traps', 'back', 'cuff'], delts: ['delts'], arms: ['biceps', 'triceps', 'forearms'], core: ['abs', 'obliques', 'serratus'], glutes: ['glutes'], quads: ['quads', 'sartorius', 'adductors'], hams: ['hams'], calves: ['calves', 'shins'] };
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
