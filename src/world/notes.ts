import { Camera, Vector3 } from 'three'
import { journey, underText } from '../journey/journey'
import { noteOn, NOTES, PLACE } from './plan'
import { noteElements } from './noteElements'

const v = new Vector3()
const order = NOTES.map((_, i) => i).sort((a, b) => Number(!!NOTES[b].strong) - Number(!!NOTES[a].strong))
const taken: number[][] = []

/* Coloured notes are placed first. A note that would cover another moves up, or stays away if there is no room. */
export function placeNotes(camera: Camera, w: number, h: number) {
  taken.length = 0
  order.forEach((i) => {
    const note = NOTES[i]
    const el = noteElements[i]
    if (!el) return
    let on = noteOn(note, journey.now) && !journey.flight
    if (on) {
      const [x, z] = PLACE[note.place]
      v.set(x + note.p[0], note.p[1], z + note.p[2]).project(camera)
      const px = (v.x * 0.5 + 0.5) * w
      const tall = el.offsetHeight + 3
      let py = (-v.y * 0.5 + 0.5) * h
      const half = el.offsetWidth / 2 + 6
      const hit = () => taken.some(([x0, x1, y0, y1]) => px - half < x1 && px + half > x0 && py - tall < y1 && py > y0)
      for (let k = 0; k < 3 && hit(); k++) py -= tall
      on = v.z < 1 && px > half && px < w - half + 4 && py > 84 && py < h - 8 && !underText(px - half, py) && !hit()
      if (on) taken.push([px - half, px + half, py - tall, py])
      if (on) el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -100%)`
    }
    el.style.opacity = on ? '1' : '0'
  })
}
