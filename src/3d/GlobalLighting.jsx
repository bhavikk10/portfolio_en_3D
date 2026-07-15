export default function GlobalLighting() {
  // SRS mandate: minimal global fill only. Every dramatic light in the world is a
  // deliberate, isolated source (Core nucleus, zone lights, route pylons) so the
  // darkness between them reads as depth.
  return <ambientLight color="#080818" intensity={0.4} />
}
