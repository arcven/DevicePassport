export const categories = [
  'Laptop',
  'Desktop computer',
  'Smartphone',
  'Tablet',
  'Monitor',
  'Gaming controller',
] as const
export type Category = (typeof categories)[number]
export const sources = ['Browser observed', 'Manually confirmed', 'Imported diagnostic report'] as const
export const results = ['Passed', 'Potential issue', 'Failed', 'Unsupported', 'Not tested'] as const
export type Result = (typeof results)[number]
export const ids = [
  'display',
  'keyboard',
  'pointer',
  'touch',
  'camera',
  'microphone',
  'speakers',
  'gamepad',
  'system',
  'battery',
  'capacity',
  'storage',
  'physical',
] as const
export type Id = (typeof ids)[number]
const [browser, manual, file] = sources
function check(name: string, method: string, limit: string, source: (typeof sources)[number] = browser) {
  return { name, method, limit, source }
}
export const catalog = {
  display: check(
    'Display',
    'Inspect solid colors and shading by eye. Sample browser frame intervals.',
    'Frames are browser rendering estimates. Only a person can confirm visible defects.',
    manual,
  ),
  keyboard: check(
    'Keyboard',
    'Press keys while the keyboard panel is focused. Try combinations and holds.',
    'System shortcuts, reserved keys and hardware rollover can hide presses. Repeats may come from the OS.',
  ),
  pointer: check(
    'Mouse & touchpad',
    'Move, click, drag and scroll inside the test pad.',
    'Event counts reflect browser delivery, not hardware polling rate or latency.',
  ),
  touch: check(
    'Touchscreen',
    'Sweep the grid with your fingers. Try multiple contacts.',
    'Only touched cells were observed. Edge gestures may be intercepted by the OS.',
  ),
  camera: check(
    'Camera',
    'Start the preview and check focus, clarity and color in steady light.',
    'A stream alone cannot verify image quality or rule out physical damage.',
    manual,
  ),
  microphone: check(
    'Microphone',
    'Allow microphone access, speak for a few seconds, then pause. Watch for a changing signal.',
    'Web Audio levels are relative to digital full scale. Processing may mask noise or clipping.',
  ),
  speakers: check(
    'Speakers',
    'Set a low device volume and listen to each channel and both together.',
    'Playback does not prove audibility. Routing and mono settings can affect separation.',
    manual,
  ),
  gamepad: check(
    'Gamepad',
    'Connect one controller, press a button, move both sticks and squeeze each trigger. Release sticks before sampling idle.',
    'Browser mappings and dead zones affect values. A brief idle sample cannot certify drift.',
  ),
  system: check(
    'System information',
    'Review values exposed by this browser. Confirm they match what you expect.',
    'Browser privacy controls may change these estimates. Memory is approximate and processor count is logical.',
  ),
  battery: check(
    'Battery status',
    'Read the current charge and power state from the Battery Status API.',
    'Charge percentage does not measure capacity or battery health.',
  ),
  capacity: check(
    'Battery report',
    'Import an English Windows battery report. Compare full-charge and design capacity.',
    'User-provided files can be edited. Capacity is an estimate for the first listed battery.',
    file,
  ),
  storage: check(
    'Storage report',
    'Import a smartctl JSON file and inspect its reported SMART readings.',
    'User-provided files can be edited. The browser cannot query SMART directly or predict failures.',
    file,
  ),
  physical: check(
    'Physical condition',
    'Check the exterior and included items. Record visible issues and known repairs.',
    'External observations only. Do not open the device, attempt repairs or handle damaged batteries.',
    manual,
  ),
} satisfies Record<Id, ReturnType<typeof check>>
const pc: Id[] = [
  'display',
  'keyboard',
  'pointer',
  'camera',
  'microphone',
  'speakers',
  'system',
  'storage',
  'physical',
]
const mobile: Id[] = [
  'display',
  'touch',
  'camera',
  'microphone',
  'speakers',
  'system',
  'battery',
  'physical',
]
export const plans: Record<Category, Id[]> = {
  Laptop: [...ids.filter((x) => x !== 'gamepad')],
  'Desktop computer': pc,
  Smartphone: mobile,
  Tablet: mobile,
  Monitor: ['display', 'speakers', 'physical'],
  'Gaming controller': ['gamepad', 'physical'],
}
export function checks(category: Category) {
  return [
    'Surface scratches',
    'Cracks',
    'Visible damage',
    'Ports',
    'Buttons',
    ...(category === 'Laptop' ? ['Hinges'] : []),
    ...(['Desktop computer', 'Monitor'].includes(category) ? [] : ['Charging behavior']),
    'Included accessories',
    'Repair history',
    'General condition',
  ]
}
